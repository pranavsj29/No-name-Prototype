from shared_lib.catalog import MODEL_CATALOG
from shared_lib.schemas import HealthResponse, ModelInfo

from fastapi import FastAPI

app = FastAPI(title="Models Service", version="0.1.0")


@app.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(service="models-service")


@app.get("/models", response_model=list[ModelInfo])
def list_models() -> list[ModelInfo]:
    return [ModelInfo(**model) for model in MODEL_CATALOG]
