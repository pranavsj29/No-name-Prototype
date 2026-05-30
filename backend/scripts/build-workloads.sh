#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
docker compose --profile workloads build finetuning-worker distillation-worker inferencing-worker
echo "Workload images built (finetuning, distillation, inferencing)."
