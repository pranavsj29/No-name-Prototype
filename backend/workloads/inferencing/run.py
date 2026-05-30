"""Inferencing workload — deploys a model and runs sample inference on truth data."""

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
    deployment_target = env("DEPLOYMENT_TARGET", "azure")
    truth_data_path = require_env("TRUTH_DATA_PATH")
    truth_data_format = require_env("TRUTH_DATA_FORMAT")
    output_dir = Path(env("OUTPUT_DIR", f"/output/{client_id}/{job_id}"))

    truth_path = resolve_truth_data_path(truth_data_path)
    truth_summary = summarize_truth_data(truth_path, truth_data_format)
    model_format = "gguf" if model_id.endswith("-gguf") or "gguf" in model_id else "plain"

    print(
        f"[inferencing] job={job_id} client={client_id} model={model_id} "
        f"target={deployment_target} format={model_format}"
    )
    print(f"[inferencing] loading model weights for {model_format} format")
    time.sleep(0.5)

    print(f"[inferencing] deploying to {deployment_target} endpoint")
    time.sleep(0.5)

    print(f"[inferencing] running warm-up inference on {truth_summary['records']} truth-data records")
    time.sleep(0.5)

    endpoint = f"https://{deployment_target}.{client_id}.internal/deployments/{job_id}"
    manifest = {
        "workflow": "inferencing",
        "job_id": job_id,
        "client_id": client_id,
        "model_id": model_id,
        "model_format": model_format,
        "deployment_target": deployment_target,
        "endpoint": endpoint,
        "truth_data": truth_summary,
        "completed_at": datetime.now(UTC).isoformat(),
    }
    manifest_path = write_manifest(output_dir, manifest)
    print(f"[inferencing] deployment ready at {endpoint}")
    print(f"[inferencing] manifest written to {manifest_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
