# No name Prototype

Monorepo for the AI model lifecycle platform: **finetuning**, **targeted distillation**, and **inferencing/deployment** for GGUF and plain models.

```
No name Prototype/
├── web/       # Angular 21 dashboard
└── backend/   # Microservices + Docker workload scripts
```

## Will it work?

**Yes**, with Docker Desktop running on your machine. The stack is wired end-to-end:

1. Frontend submits jobs to the API gateway (`:8000/api`)
2. Jobs service persists the job and enqueues a Celery task
3. Orchestrator provisions a cluster (Terraform **stub** by default), runs the matching **Docker workload**, then tears down
4. Job status moves: `queued → provisioning → running → tearing_down → completed`

This is a **prototype**: workloads simulate training/deployment (they read truth data and write a `manifest.json`). Terraform runs in stub mode unless you enable real provisioning. No GPU or real model weights are required.

### Prerequisites

| Tool | Version | Required for |
|------|---------|--------------|
| Docker Desktop | Latest | Backend (recommended) |
| Node.js | 20+ | Frontend |
| npm | 9+ | Frontend |

Docker Desktop must be **running** before you start the backend. The orchestrator uses the Docker socket to launch workload containers.

## Quick start

### 1. Backend

One command builds workload images and starts all services:

```powershell
cd backend
docker compose --profile workloads up --build
```

Or as two steps:

```powershell
cd backend
.\scripts\build-workloads.ps1
docker compose up --build
```

Wait until all containers are healthy, then open:

- Gateway docs: [http://localhost:8000/docs](http://localhost:8000/docs)
- Health check: [http://localhost:8000/api/health](http://localhost:8000/api/health)

Expected health response — all services `"ok"`:

```json
{
  "status": "ok",
  "gateway": "api-gateway",
  "services": { "models": "ok", "uploads": "ok", "jobs": "ok" }
}
```

### 2. Frontend

```powershell
cd web
npm install
npm start
```

Dashboard: [http://localhost:4200/](http://localhost:4200/)

The frontend calls `http://localhost:8000/api` (see `web/src/app/core/config/api.config.ts`).

### 3. Run a job

1. Open **Finetuning**, **Distillation**, or **Inferencing**
2. Select model(s)
3. Upload a truth-data file (`.txt`, `.json`, `.jsonl`, or `.xml`) or enter a path
4. Submit — you should get a job ID and success message

Inspect the workload output:

```powershell
docker compose exec uploads ls /app/storage/workloads
```

Each completed job writes `manifest.json` under `/app/storage/workloads/{client_id}/{job_id}/`.

## Architecture

```
Angular (web :4200)
      │
      ▼ HTTP
API Gateway (:8000)
      ├── Models (:8001)     — GGUF / plain catalog
      ├── Uploads (:8002)    — truth-data files
      └── Jobs (:8003)       — PostgreSQL + Redis enqueue
                │
                ▼
         Orchestrator (Celery)
                │
                ├── Terraform stub (training / inferencing clusters)
                └── Docker workloads
                      ├── model-lifecycle-finetuning
                      ├── model-lifecycle-distillation
                      └── model-lifecycle-inferencing
```

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `Workload image not found` | Run `.\scripts\build-workloads.ps1` or `docker compose --profile workloads build` |
| Jobs stay `queued` | Check orchestrator logs: `docker compose logs orchestrator` |
| Jobs fail with `Docker is unavailable` | Ensure Docker Desktop is running; orchestrator needs `/var/run/docker.sock` |
| `api/health` shows a service `down` | `docker compose ps` — wait for postgres/redis, then restart: `docker compose up -d` |
| CORS errors in browser | Gateway must allow `http://localhost:4200` (default in compose) |
| Skip Docker workloads | Set `WORKLOAD_MODE=stub` on the orchestrator service |

## Common commands

| Area | Command | Description |
|------|---------|-------------|
| Backend | `cd backend; docker compose --profile workloads up --build` | Full stack |
| Backend | `docker compose logs -f orchestrator` | Watch job pipeline |
| Backend | `docker compose exec uploads ls /app/storage/workloads` | List job outputs |
| Frontend | `cd web; npm start` | Dev server on :4200 |
| Frontend | `cd web; npm run build` | Production build |

## Project docs

- Backend details: [backend/README.md](backend/README.md)
- Workload scripts: [backend/workloads/README.md](backend/workloads/README.md)

## License

Specify a license when you choose one.
