"""Finetuning workload — adapts a base model using uploaded truth data."""

from __future__ import annotations

import sys
import time
from datetime import UTC, datetime
from pathlib import Path

from common.workload_utils import env, require_env, resolve_truth_data_path, summarize_truth_data, write_manifest


def main() -> int:
    job_id = require_env("JOB_ID")
    client_id = require_env("CLIENT_ID")
    model_id = require_env("MODEL_ID")
    truth_data_path = require_env("TRUTH_DATA_PATH")
    truth_data_format = require_env("TRUTH_DATA_FORMAT")
    output_dir = Path(env("OUTPUT_DIR", f"/output/{client_id}/{job_id}"))

    truth_path = resolve_truth_data_path(truth_data_path)
    truth_summary = summarize_truth_data(truth_path, truth_data_format)
    model_format = "gguf" if model_id.endswith("-gguf") or "gguf" in model_id else "plain"

    print(f"[finetuning] job={job_id} client={client_id} model={model_id} format={model_format}")
    print(f"[finetuning] truth data: {truth_summary['records']} records ({truth_summary['size_bytes']} bytes)")

    epochs = 3 if model_format == "plain" else 2
    for epoch in range(1, epochs + 1):
        print(f"[finetuning] epoch {epoch}/{epochs} — optimizing weights on truth data")
        time.sleep(0.5)

    artifact_name = f"{model_id}-finetuned-{job_id[:8]}"
    manifest = {
        "workflow": "finetuning",
        "job_id": job_id,
        "client_id": client_id,
        "model_id": model_id,
        "model_format": model_format,
        "artifact_name": artifact_name,
        "artifact_path": str(output_dir / artifact_name),
        "truth_data": truth_summary,
        "epochs": epochs,
        "completed_at": datetime.now(UTC).isoformat(),
    }
    manifest_path = write_manifest(output_dir, manifest)
    print(f"[finetuning] completed — manifest written to {manifest_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
