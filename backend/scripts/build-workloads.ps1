$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")
docker compose --profile workloads build finetuning-worker distillation-worker inferencing-worker
Write-Host "Workload images built (finetuning, distillation, inferencing)."
