# Model Lifecycle Platform — Backend (Microservices)

FastAPI microservices that orchestrate per-client Terraform cluster provisioning and Python Docker workloads for:

- **Finetuning** (training cluster)
- **Targeted distillation** (training cluster)
- **Inferencing** (inferencing cluster)

The Angular frontend in `../web` talks to the **API gateway** on port **8000** (`/api/*`).

## Will it work?

Yes, when **Docker Desktop is running**. The full job pipeline is implemented:

```
Submit job → Jobs DB → Celery → Orchestrator
  → Terraform stub (provision)
  → Docker workload container (finetuning / distillation / inferencing)
  → Terraform destroy (tear down)
  → Job completed
```

**Prototype scope** — what is real vs simulated:

| Component | Default behavior |
|-----------|------------------|
| API / gateway / jobs | Fully functional |
| Truth-data upload | Files stored in Docker volume `model-lifecycle-storage` |
| Terraform | **Stub** — no cloud resources (`TERRAFORM_ENABLED=false`) |
| Workloads | **Simulated** — read truth data, log steps, write `manifest.json` |
| Model weights | Not downloaded or trained (catalog is static metadata) |

## Architecture

```
Frontend (:4200)
      │
      ▼
 API Gateway (:8000)
      ├── Models Service (:8001)     — model catalog
      ├── Uploads Service (:8002)    — truth-data file storage
      └── Jobs Service (:8003)       — job CRUD + PostgreSQL
                │
                ▼ Redis queue
         Orchestrator (Celery worker)
                │
                ├── PATCH jobs-service /internal/jobs/{id}
                ├── Terraform (training / inferencing modules)
                └── Docker workload containers (via docker.sock)
                      ├── model-lifecycle-finetuning
                      ├── model-lifecycle-distillation
                      └── model-lifecycle-inferencing
```

| Service | Port | Responsibility |
|---------|------|----------------|
| `gateway` | 8000 | CORS, routing, aggregate health |
| `models` | 8001 | Static GGUF/plain model catalog |
| `uploads` | 8002 | Truth data uploads (`.txt`, `.json`, `.jsonl`, `.xml`) |
| `jobs` | 8003 | Job persistence, enqueue orchestrator tasks |
| `orchestrator` | — | Celery worker: provision → run Docker workload → tear down |

Shared Pydantic schemas and catalog live in `shared/shared_lib/`.

Storage uses a **named Docker volume** (`model-lifecycle-storage`) so workload containers spawned via the Docker socket can access the same files on Windows, macOS, and Linux.

## Quick start (Docker)

**Recommended — single command:**

```powershell
cd backend
docker compose --profile workloads up --build
```

This builds the three workload images and starts gateway, models, uploads, jobs, orchestrator, postgres, and redis.

Verify:

```powershell
curl http://localhost:8000/api/health
curl http://localhost:8000/api/models
```

Open gateway docs: [http://localhost:8000/docs](http://localhost:8000/docs)

### Submit a test job (curl)

```powershell
# Upload truth data
curl -F "file=@storage/truth-data/sample.txt" http://localhost:8000/api/uploads/truth-data

# Use the "path" from the response in the next call, e.g. /app/storage/truth-data/sample.txt
curl -X POST http://localhost:8000/api/jobs/finetuning `
  -H "Content-Type: application/json" `
  -d '{"model_id":"llama-3-8b-plain","truth_data_path":"/app/storage/truth-data/sample.txt","truth_data_format":"text"}'

# Poll status (replace JOB_ID)
curl http://localhost:8000/api/jobs/JOB_ID
```

> **Note:** If `storage/truth-data/sample.txt` is missing locally, create any `.txt` file or upload via the frontend.

## Workload Docker images

Each workflow runs in its own Python Docker container under `workloads/`:

| Image | Script | Purpose |
|-------|--------|---------|
| `model-lifecycle-finetuning:latest` | `workloads/finetuning/run.py` | Fine-tune a base model on truth data |
| `model-lifecycle-distillation:latest` | `workloads/distillation/run.py` | Targeted distillation (teacher → student) |
| `model-lifecycle-inferencing:latest` | `workloads/inferencing/run.py` | Deploy model and run warm-up inference |

Build only the workload images:

```powershell
.\scripts\build-workloads.ps1
```

Test a workload in isolation (uses local `./storage` bind mount):

```powershell
.\scripts\run-workload.ps1 -Workflow finetuning
.\scripts\run-workload.ps1 -Workflow distillation
.\scripts\run-workload.ps1 -Workflow inferencing
```

### Job output location

After a job completes:

```powershell
docker compose exec uploads ls /app/storage/workloads
docker compose exec uploads cat /app/storage/workloads/default-client/JOB_ID/manifest.json
```

Set `WORKLOAD_MODE=stub` on the orchestrator to skip Docker execution (jobs complete without running workload containers).

## Troubleshooting

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| Job status `failed`, error mentions workload image | Images not built | `docker compose --profile workloads build` |
| Job status `failed`, Docker unavailable | Docker Desktop stopped or socket not mounted | Start Docker Desktop; check orchestrator has `docker.sock` volume |
| Job stuck in `queued` | Orchestrator not running or Celery disconnected | `docker compose logs orchestrator` |
| Upload works, workload can't read file | Path mismatch | Upload via API/frontend (stores under `/app/storage/`); don't use arbitrary host paths |
| Health shows `jobs: down` | Postgres not ready | Wait and retry, or `docker compose restart jobs` |

## Local development (without full Docker stack)

Run individual services with Python 3.12+. You still need **Redis** for job orchestration and **Docker Desktop** if `WORKLOAD_MODE=docker`.

```powershell
cd backend
$env:PYTHONPATH = "shared"

# Terminal 1 — jobs
$env:DATABASE_URL = "sqlite:///./jobs.db"
$env:REDIS_URL = "redis://localhost:6379/0"
uvicorn app.main:app --app-dir services/jobs/app --port 8003

# Terminal 2 — orchestrator
$env:PYTHONPATH = "shared"
$env:JOBS_SERVICE_URL = "http://localhost:8003"
$env:STORAGE_PATH = "./storage"
$env:WORKLOAD_MODE = "docker"
celery -A app.celery_app worker --loglevel=info -Q orchestrator --workdir services/orchestrator/app

# Terminal 3 — gateway, models, uploads (ports 8000, 8001, 8002)
```

Copy `.env.example` to `.env` and adjust values.

## API overview (via gateway)

| Method | Path | Backend service |
|--------|------|-----------------|
| GET | `/api/health` | Gateway (aggregates all services) |
| GET | `/api/models` | Models |
| POST | `/api/uploads/truth-data` | Uploads |
| POST | `/api/jobs/finetuning` | Jobs |
| POST | `/api/jobs/distillation` | Jobs |
| POST | `/api/deployments` | Jobs |
| GET | `/api/jobs/{job_id}` | Jobs |

Jobs service internal endpoints (orchestrator only):

- `GET /internal/jobs/{job_id}`
- `PATCH /internal/jobs/{job_id}`

## Repository layout

```
backend/
├── docker-compose.yml
├── shared/shared_lib/          # Pydantic schemas + model catalog
├── services/
│   ├── gateway/
│   ├── models/
│   ├── uploads/
│   ├── jobs/
│   └── orchestrator/
├── workloads/                  # Finetuning, distillation, inferencing Docker scripts
├── terraform/                  # Cluster modules (stub by default)
└── scripts/                    # build-workloads.ps1, run-workload.ps1
```

## Terraform

```
terraform/
├── modules/
│   ├── training-cluster/      # finetuning + distillation
│   └── inferencing-cluster/   # serving
└── live/                      # generated per client/job at runtime
```

Set `TERRAFORM_ENABLED=true` on the orchestrator when Terraform CLI and cloud credentials are configured.

## Environment

Copy `.env.example` to `.env`. Docker Compose sets inter-service URLs automatically.

Key orchestrator variables:

| Variable | Default | Purpose |
|----------|---------|---------|
| `WORKLOAD_MODE` | `docker` | `docker` runs workload containers; `stub` skips them |
| `STORAGE_VOLUME_NAME` | `model-lifecycle-storage` | Named volume shared with workload containers |
| `TERRAFORM_ENABLED` | `false` | Stub vs real Terraform |
| `FINETUNING_IMAGE` | `model-lifecycle-finetuning:latest` | Docker image for finetuning jobs |
