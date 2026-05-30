from datetime import datetime
from typing import Literal

from pydantic import BaseModel

ModelFormat = Literal["gguf", "plain"]
TruthDataFormat = Literal["text", "json", "xml"]
DeploymentTarget = Literal["azure", "local"]
WorkflowType = Literal["finetuning", "distillation", "inferencing"]
JobStatus = Literal["queued", "provisioning", "running", "completed", "failed", "tearing_down"]
ClusterType = Literal["training", "inferencing"]


class ModelInfo(BaseModel):
    id: str
    name: str
    format: ModelFormat
    size: str
    description: str


class JobSubmissionResult(BaseModel):
    job_id: str
    message: str


class TruthDataUploadResponse(BaseModel):
    uri: str
    path: str
    format: TruthDataFormat
    filename: str
    size: int


class FinetuningJobRequest(BaseModel):
    model_id: str
    truth_data_path: str
    truth_data_format: TruthDataFormat
    client_id: str | None = None


class DistillationJobRequest(BaseModel):
    teacher_model_id: str
    student_model_id: str
    truth_data_path: str
    truth_data_format: TruthDataFormat
    client_id: str | None = None


class DeploymentJobRequest(BaseModel):
    model_id: str
    target: DeploymentTarget = "azure"
    truth_data_path: str
    truth_data_format: TruthDataFormat
    client_id: str | None = None


class JobUpdateRequest(BaseModel):
    status: JobStatus | None = None
    message: str | None = None
    error: str | None = None
    terraform_workspace: str | None = None
    cluster_endpoint: str | None = None


class JobResponse(BaseModel):
    id: str
    client_id: str
    workflow: WorkflowType
    status: JobStatus
    cluster_type: ClusterType
    model_id: str | None = None
    teacher_model_id: str | None = None
    student_model_id: str | None = None
    deployment_target: DeploymentTarget | None = None
    truth_data_path: str | None = None
    truth_data_format: TruthDataFormat | None = None
    message: str | None = None
    error: str | None = None
    terraform_workspace: str | None = None
    cluster_endpoint: str | None = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class HealthResponse(BaseModel):
    status: str = "ok"
    service: str

class GatewayHealthResponse(BaseModel):
    status: str
    gateway: str
    services: dict[str, str]
