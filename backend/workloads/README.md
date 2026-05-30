# Workloads

Python Docker containers executed by the orchestrator after Terraform provisioning.

These are **prototype scripts** — they validate truth data, simulate workflow steps, and write a JSON manifest. They do not download or train real model weights.

## Layout

```
workloads/
├── common/workload_utils.py   # shared truth-data + manifest helpers
├── finetuning/                # fine-tune base model on truth data
├── distillation/              # targeted teacher → student distillation
└── inferencing/               # deploy model + warm-up inference
```

## Build

Included in the main stack build:

```powershell
docker compose --profile workloads up --build
```

Or build images only:

```powershell
..\scripts\build-workloads.ps1
```

## Run manually

```powershell
..\scripts\run-workload.ps1 -Workflow finetuning
..\scripts\run-workload.ps1 -Workflow distillation
..\scripts\run-workload.ps1 -Workflow inferencing
```

Each container expects:

| Variable | Finetuning | Distillation | Inferencing |
|----------|------------|--------------|-------------|
| `JOB_ID` | ✓ | ✓ | ✓ |
| `CLIENT_ID` | ✓ | ✓ | ✓ |
| `TRUTH_DATA_PATH` | ✓ | ✓ | ✓ |
| `TRUTH_DATA_FORMAT` | ✓ | ✓ | ✓ |
| `MODEL_ID` | ✓ | | ✓ |
| `TEACHER_MODEL_ID` | | ✓ | |
| `STUDENT_MODEL_ID` | | ✓ | |
| `DEPLOYMENT_TARGET` | | | ✓ |
| `OUTPUT_DIR` | optional | optional | optional |

When run by the orchestrator, storage is mounted at `/data` from the `model-lifecycle-storage` Docker volume. Output is written to `/data/workloads/{client_id}/{job_id}/manifest.json`.
