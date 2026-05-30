from fastapi import FastAPI, File, UploadFile

from app.storage import save_truth_data_upload
from shared_lib.schemas import HealthResponse, TruthDataUploadResponse

app = FastAPI(title="Uploads Service", version="0.1.0")


@app.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(service="uploads-service")


@app.post("/uploads/truth-data", response_model=TruthDataUploadResponse)
async def upload_truth_data(file: UploadFile = File(...)) -> TruthDataUploadResponse:
    uri, path, detected_format, size = await save_truth_data_upload(file)
    return TruthDataUploadResponse(
        uri=uri,
        path=path,
        format=detected_format,
        filename=file.filename or "upload",
        size=size,
    )
