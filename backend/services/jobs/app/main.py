from contextlib import asynccontextmanager
from typing import Generator

from fastapi import Depends, FastAPI, HTTPException, status
from sqlalchemy.orm import Session

from app.db import SessionLocal, init_db
from app.services import (
    build_submission_message,
    create_deployment_job,
    create_distillation_job,
    create_finetuning_job,
    get_job,
    update_job,
)
from app.storage_validation import validate_truth_data_source
from shared_lib.schemas import (
    DeploymentJobRequest,
    DistillationJobRequest,
    FinetuningJobRequest,
    HealthResponse,
    JobResponse,
    JobSubmissionResult,
    JobUpdateRequest,
)

@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


app = FastAPI(title="Jobs Service", version="0.1.0", lifespan=lifespan)


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(service="jobs-service")


@app.post("/jobs/finetuning", response_model=JobSubmissionResult, status_code=status.HTTP_202_ACCEPTED)
def submit_finetuning(payload: FinetuningJobRequest, db: Session = Depends(get_db)) -> JobSubmissionResult:
    validate_truth_data_source(payload.truth_data_path)
    job = create_finetuning_job(db, payload)
    return JobSubmissionResult(job_id=job.id, message=build_submission_message(job))


@app.post("/jobs/distillation", response_model=JobSubmissionResult, status_code=status.HTTP_202_ACCEPTED)
def submit_distillation(payload: DistillationJobRequest, db: Session = Depends(get_db)) -> JobSubmissionResult:
    if payload.teacher_model_id == payload.student_model_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Teacher and student models must be different.",
        )
    validate_truth_data_source(payload.truth_data_path)
    job = create_distillation_job(db, payload)
    return JobSubmissionResult(job_id=job.id, message=build_submission_message(job))


@app.post("/deployments", response_model=JobSubmissionResult, status_code=status.HTTP_202_ACCEPTED)
def submit_deployment(payload: DeploymentJobRequest, db: Session = Depends(get_db)) -> JobSubmissionResult:
    validate_truth_data_source(payload.truth_data_path)
    job = create_deployment_job(db, payload)
    return JobSubmissionResult(job_id=job.id, message=build_submission_message(job))


@app.get("/jobs/{job_id}", response_model=JobResponse)
def get_job_status(job_id: str, db: Session = Depends(get_db)) -> JobResponse:
    job = get_job(db, job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")
    return JobResponse.model_validate(job)


@app.get("/internal/jobs/{job_id}", response_model=JobResponse)
def get_job_internal(job_id: str, db: Session = Depends(get_db)) -> JobResponse:
    job = get_job(db, job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")
    return JobResponse.model_validate(job)


@app.patch("/internal/jobs/{job_id}", response_model=JobResponse)
def patch_job_internal(job_id: str, payload: JobUpdateRequest, db: Session = Depends(get_db)) -> JobResponse:
    job = get_job(db, job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")
    updated = update_job(db, job, payload.model_dump(exclude_unset=True))
    return JobResponse.model_validate(updated)
