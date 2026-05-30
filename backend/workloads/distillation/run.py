"""Targeted distillation workload — transfers knowledge from teacher to student on truth data."""

from __future__ import annotations

import sys
import time
from datetime import UTC, datetime
from pathlib import Path

from common.workload_utils import env, require_env, resolve_truth_data_path, summarize_truth_data, write_manifest

# Simulated layer groups for targeted distillation (attention vs MLP vs output).
TARGET_GROUPS = ("attention", "mlp", "output")


def main() -> int:
    job_id = require_env("JOB_ID")
    client_id = require_env("CLIENT_ID")
    teacher_model_id = require_env("TEACHER_MODEL_ID")
    student_model_id = require_env("STUDENT_MODEL_ID")
    truth_data_path = require_env("TRUTH_DATA_PATH")
    truth_data_format = require_env("TRUTH_DATA_FORMAT")
    output_dir = Path(env("OUTPUT_DIR", f"/output/{client_id}/{job_id}"))

    truth_path = resolve_truth_data_path(truth_data_path)
    truth_summary = summarize_truth_data(truth_path, truth_data_format)

    print(
        f"[distillation] job={job_id} client={client_id} "
        f"teacher={teacher_model_id} student={student_model_id}"
    )
    print(f"[distillation] truth data: {truth_summary['records']} records ({truth_summary['size_bytes']} bytes)")

    temperature = 2.0
    for group in TARGET_GROUPS:
        print(f"[distillation] targeted pass — aligning {group} layers (temperature={temperature})")
        time.sleep(0.5)

    artifact_name = f"{student_model_id}-distilled-{job_id[:8]}"
    manifest = {
        "workflow": "distillation",
        "job_id": job_id,
        "client_id": client_id,
        "teacher_model_id": teacher_model_id,
        "student_model_id": student_model_id,
        "artifact_name": artifact_name,
        "artifact_path": str(output_dir / artifact_name),
        "targeted_layers": list(TARGET_GROUPS),
        "temperature": temperature,
        "truth_data": truth_summary,
        "completed_at": datetime.now(UTC).isoformat(),
    }
    manifest_path = write_manifest(output_dir, manifest)
    print(f"[distillation] completed — manifest written to {manifest_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
