param(
    [Parameter(Mandatory = $true)]
    [ValidateSet("finetuning", "distillation", "inferencing")]
    [string]$Workflow
)

$ErrorActionPreference = "Stop"
$Root = Join-Path $PSScriptRoot ".."
$Storage = Join-Path $Root "storage"
$Output = Join-Path $Root "storage\workloads\test-run"
New-Item -ItemType Directory -Force -Path $Output | Out-Null

$common = @(
    "-v", "${Storage}:/data:ro",
    "-v", "${Output}:/output/test-client/test-job:rw",
    "-e", "JOB_ID=test-job",
    "-e", "CLIENT_ID=test-client",
    "-e", "TRUTH_DATA_PATH=/data/truth-data/sample.txt",
    "-e", "TRUTH_DATA_FORMAT=text"
)

switch ($Workflow) {
    "finetuning" {
        docker run --rm @common `
            -e "MODEL_ID=llama-3-8b-plain" `
            model-lifecycle-finetuning:latest
    }
    "distillation" {
        docker run --rm @common `
            -e "TEACHER_MODEL_ID=mistral-7b-plain" `
            -e "STUDENT_MODEL_ID=phi-3-mini-plain" `
            model-lifecycle-distillation:latest
    }
    "inferencing" {
        docker run --rm @common `
            -e "MODEL_ID=custom-finetuned-gguf-v1" `
            -e "DEPLOYMENT_TARGET=local" `
            model-lifecycle-inferencing:latest
    }
}

Write-Host "Manifest written under $Output"
