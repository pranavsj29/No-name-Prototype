#!/usr/bin/env bash
# Run a workload container locally for testing (finetuning | distillation | inferencing).
set -euo pipefail

WORKFLOW="${1:-}"
if [[ -z "$WORKFLOW" ]]; then
  echo "Usage: $0 <finetuning|distillation|inferencing>"
  exit 1
fi

cd "$(dirname "$0")/.."
STORAGE="$(pwd)/storage"
OUTPUT="$(pwd)/storage/workloads/test-run"
mkdir -p "$OUTPUT"

case "$WORKFLOW" in
  finetuning)
    docker run --rm \
      -v "${STORAGE}:/data:ro" \
      -v "${OUTPUT}:/output/test-client/test-job:rw" \
      -e JOB_ID=test-job \
      -e CLIENT_ID=test-client \
      -e MODEL_ID=llama-3-8b-plain \
      -e TRUTH_DATA_PATH=/data/truth-data/sample.txt \
      -e TRUTH_DATA_FORMAT=text \
      model-lifecycle-finetuning:latest
    ;;
  distillation)
    docker run --rm \
      -v "${STORAGE}:/data:ro" \
      -v "${OUTPUT}:/output/test-client/test-job:rw" \
      -e JOB_ID=test-job \
      -e CLIENT_ID=test-client \
      -e TEACHER_MODEL_ID=mistral-7b-plain \
      -e STUDENT_MODEL_ID=phi-3-mini-plain \
      -e TRUTH_DATA_PATH=/data/truth-data/sample.txt \
      -e TRUTH_DATA_FORMAT=text \
      model-lifecycle-distillation:latest
    ;;
  inferencing)
    docker run --rm \
      -v "${STORAGE}:/data:ro" \
      -v "${OUTPUT}:/output/test-client/test-job:rw" \
      -e JOB_ID=test-job \
      -e CLIENT_ID=test-client \
      -e MODEL_ID=custom-finetuned-gguf-v1 \
      -e DEPLOYMENT_TARGET=local \
      -e TRUTH_DATA_PATH=/data/truth-data/sample.txt \
      -e TRUTH_DATA_FORMAT=text \
      model-lifecycle-inferencing:latest
    ;;
  *)
    echo "Unknown workflow: $WORKFLOW"
    exit 1
    ;;
esac

echo "Manifest written under ${OUTPUT}"
