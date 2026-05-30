import httpx
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from shared_lib.schemas import GatewayHealthResponse

settings = get_settings()

app = FastAPI(title="API Gateway", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

HOP_BY_HOP = {"connection", "keep-alive", "proxy-authenticate", "proxy-authorization", "te", "trailers", "transfer-encoding", "upgrade"}


async def proxy_request(request: Request, base_url: str, path: str) -> Response:
    url = f"{base_url.rstrip('/')}/{path.lstrip('/')}"
    if request.url.query:
        url = f"{url}?{request.url.query}"

    headers = {
        key: value
        for key, value in request.headers.items()
        if key.lower() not in {"host", "content-length"}
    }
    body = await request.body()

    async with httpx.AsyncClient(timeout=120.0) as client:
        upstream = await client.request(request.method, url, content=body, headers=headers)

    response_headers = {
        key: value
        for key, value in upstream.headers.items()
        if key.lower() not in HOP_BY_HOP
    }
    return Response(
        content=upstream.content,
        status_code=upstream.status_code,
        headers=response_headers,
        media_type=upstream.headers.get("content-type"),
    )


@app.get("/api/health", response_model=GatewayHealthResponse)
async def health() -> GatewayHealthResponse:
    service_urls = {
        "models": f"{settings.models_service_url}/health",
        "uploads": f"{settings.uploads_service_url}/health",
        "jobs": f"{settings.jobs_service_url}/health",
    }
    statuses: dict[str, str] = {}

    async with httpx.AsyncClient(timeout=5.0) as client:
        for name, url in service_urls.items():
            try:
                response = await client.get(url)
                statuses[name] = "ok" if response.status_code == 200 else "degraded"
            except httpx.HTTPError:
                statuses[name] = "down"

    overall = "ok" if all(value == "ok" for value in statuses.values()) else "degraded"
    return GatewayHealthResponse(status=overall, gateway="api-gateway", services=statuses)


@app.api_route("/api/models", methods=["GET"])
async def list_models(request: Request) -> Response:
    return await proxy_request(request, settings.models_service_url, "/models")


@app.api_route("/api/uploads/truth-data", methods=["POST"])
async def upload_truth_data(request: Request) -> Response:
    return await proxy_request(request, settings.uploads_service_url, "/uploads/truth-data")


@app.api_route("/api/jobs/finetuning", methods=["POST"])
async def submit_finetuning(request: Request) -> Response:
    return await proxy_request(request, settings.jobs_service_url, "/jobs/finetuning")


@app.api_route("/api/jobs/distillation", methods=["POST"])
async def submit_distillation(request: Request) -> Response:
    return await proxy_request(request, settings.jobs_service_url, "/jobs/distillation")


@app.api_route("/api/deployments", methods=["POST"])
async def submit_deployment(request: Request) -> Response:
    return await proxy_request(request, settings.jobs_service_url, "/deployments")


@app.api_route("/api/jobs/{job_id}", methods=["GET"])
async def get_job_status(request: Request, job_id: str) -> Response:
    return await proxy_request(request, settings.jobs_service_url, f"/jobs/{job_id}")
