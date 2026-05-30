from celery import Celery
from sqlalchemy.orm import Session

from app.config import get_settings
from app.db import ClusterType, Job, JobStatus, SessionLocal, WorkflowType
from shared_lib.schemas import DeploymentJobRequest, DistillationJobRequest, FinetuningJobRequest

settings = get_settings()
celery_client = Celery("jobs_producer", broker=settings.redis_url, backend=settings.redis_url)


def _resolve_client_id(client_id: str | None) -> str:
    return client_id or settings.default_client_id


def _enqueue(job_id: str) -> None:
    celery_client.send_task(
        settings.orchestrator_task_name,
        args=[job_id],
        queue=settings.orchestrator_queue,
    )


def build_submission_message(job: Job) -> str:
    if job.error:
        return job.error
    if job.message:
        return job.message
    return f"Job {job.id} is {job.status}."


def create_finetuning_job(db: Session, payload: FinetuningJobRequest) -> Job:
    job = Job(
        client_id=_resolve_client_id(payload.client_id),
        workflow=WorkflowType.finetuning.value,
        status=JobStatus.queued.value,
        cluster_type=ClusterType.training.value,
        model_id=payload.model_id,
        truth_data_path=payload.truth_data_path,
        truth_data_format=payload.truth_data_format,
        message="Finetuning job queued.",
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    _enqueue(job.id)
    return job


def create_distillation_job(db: Session, payload: DistillationJobRequest) -> Job:
    job = Job(
        client_id=_resolve_client_id(payload.client_id),
        workflow=WorkflowType.distillation.value,
        status=JobStatus.queued.value,
        cluster_type=ClusterType.training.value,
        teacher_model_id=payload.teacher_model_id,
        student_model_id=payload.student_model_id,
        truth_data_path=payload.truth_data_path,
        truth_data_format=payload.truth_data_format,
        message="Distillation job queued.",
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    _enqueue(job.id)
    return job


def create_deployment_job(db: Session, payload: DeploymentJobRequest) -> Job:
    job = Job(
        client_id=_resolve_client_id(payload.client_id),
        workflow=WorkflowType.inferencing.value,
        status=JobStatus.queued.value,
        cluster_type=ClusterType.inferencing.value,
        model_id=payload.model_id,
        deployment_target=payload.target,
        truth_data_path=payload.truth_data_path,
        truth_data_format=payload.truth_data_format,
        message="Inferencing deployment queued.",
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    _enqueue(job.id)
    return job


def get_job(db: Session, job_id: str) -> Job | None:
    return db.get(Job, job_id)


def update_job(db: Session, job: Job, fields: dict) -> Job:
    for key, value in fields.items():
        if value is not None:
            setattr(job, key, value)
    db.commit()
    db.refresh(job)
    return job
