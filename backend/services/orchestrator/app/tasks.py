import time

from app.celery_app import celery_app
from app.config import get_settings
from app.jobs_client import JobsClient
from app.terraform_runner import TerraformRunner
from app.workload_runner import WorkloadRunner
from shared_lib.schemas import JobResponse

def _workflow_label(job: JobResponse) -> str:
    if job.workflow == "finetuning":
        return "Finetuning"
    if job.workflow == "distillation":
        return "Distillation"
    return "Inferencing deployment"


@celery_app.task(name="orchestrator.run_job_pipeline")
def run_job_pipeline(job_id: str) -> str:
    settings = get_settings()
    jobs = JobsClient(settings.jobs_service_url)
    job = jobs.get_job(job_id)
    if not job:
        return f"missing:{job_id}"

    runner = TerraformRunner()
    variables = {
        "client_id": job.client_id,
        "job_id": job.id,
        "workflow": job.workflow,
        "truth_data_path": job.truth_data_path or "",
        "truth_data_format": job.truth_data_format or "",
    }

    try:
        jobs.update_job(
            job_id,
            status="provisioning",
            message=f"Provisioning {job.cluster_type} cluster via Terraform.",
        )

        result = runner.apply(
            client_id=job.client_id,
            job_id=job.id,
            cluster_type=job.cluster_type,
            variables=variables,
        )

        jobs.update_job(
            job_id,
            status="running",
            message=f"Running {_workflow_label(job)} workload in Python Docker.",
            terraform_workspace=result.get("workspace"),
            cluster_endpoint=result.get("cluster_endpoint"),
        )

        workload = WorkloadRunner()
        workload_result = workload.run(job)
        if workload_result.get("mode") == "docker":
            jobs.update_job(
                job_id,
                message=(
                    f"{_workflow_label(job)} Docker workload finished. "
                    f"Output: {workload_result.get('output_dir', 'n/a')}"
                ),
            )
        else:
            time.sleep(1)

        jobs.update_job(job_id, status="tearing_down", message="Tearing down ephemeral cluster.")
        runner.destroy(client_id=job.client_id, job_id=job.id, cluster_type=job.cluster_type)

        updated = jobs.get_job(job_id)
        label = _workflow_label(updated) if updated else _workflow_label(job)
        client_id = updated.client_id if updated else job.client_id
        cluster_type = updated.cluster_type if updated else job.cluster_type

        jobs.update_job(
            job_id,
            status="completed",
            message=f"{label} completed for client {client_id}. Cluster type: {cluster_type}.",
        )
        return job_id
    except Exception as exc:  # noqa: BLE001
        jobs.update_job(job_id, status="failed", error=str(exc), message="Job failed.")
        raise
