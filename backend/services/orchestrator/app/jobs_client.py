import httpx

from shared_lib.schemas import JobResponse, JobUpdateRequest


class JobsClient:
    def __init__(self, base_url: str) -> None:
        self.base_url = base_url.rstrip("/")

    def get_job(self, job_id: str) -> JobResponse | None:
        with httpx.Client(timeout=30.0) as client:
            response = client.get(f"{self.base_url}/internal/jobs/{job_id}")
            if response.status_code == 404:
                return None
            response.raise_for_status()
            return JobResponse.model_validate(response.json())

    def update_job(self, job_id: str, **fields: str | None) -> JobResponse:
        payload = JobUpdateRequest(**{key: value for key, value in fields.items() if value is not None})
        with httpx.Client(timeout=30.0) as client:
            response = client.patch(
                f"{self.base_url}/internal/jobs/{job_id}",
                json=payload.model_dump(exclude_unset=True),
            )
            response.raise_for_status()
            return JobResponse.model_validate(response.json())
