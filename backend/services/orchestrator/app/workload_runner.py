from pathlib import Path

import docker
from docker.errors import DockerException, ImageNotFound
from docker.types import Mount

from app.config import get_settings
from shared_lib.schemas import JobResponse


class WorkloadRunner:
    def __init__(self) -> None:
        self.settings = get_settings()

    def run(self, job: JobResponse) -> dict[str, str]:
        if self.settings.workload_mode == "stub":
            return {"mode": "stub", "message": "Workload skipped (stub mode)."}

        image = self._image_for_workflow(job.workflow)
        environment = self._environment_for_job(job)
        mounts = self._mounts_for_job(job)

        try:
            client = docker.from_env()
            client.images.get(image)
        except ImageNotFound as exc:
            raise RuntimeError(
                f"Workload image '{image}' not found. Build with: "
                "docker compose --profile workloads build"
            ) from exc
        except DockerException as exc:
            raise RuntimeError(f"Docker is unavailable: {exc}") from exc

        logs = client.containers.run(
            image=image,
            environment=environment,
            mounts=mounts,
            remove=True,
            detach=False,
        )
        log_text = logs.decode("utf-8", errors="replace") if isinstance(logs, bytes) else str(logs)
        output_dir = self._host_output_dir(job)
        return {
            "mode": "docker",
            "image": image,
            "output_dir": str(output_dir),
            "logs_tail": log_text[-2000:],
        }

    def _image_for_workflow(self, workflow: str) -> str:
        if workflow == "finetuning":
            return self.settings.finetuning_image
        if workflow == "distillation":
            return self.settings.distillation_image
        if workflow == "inferencing":
            return self.settings.inferencing_image
        raise ValueError(f"Unsupported workflow: {workflow}")

    def _environment_for_job(self, job: JobResponse) -> dict[str, str]:
        output_dir = f"/data/workloads/{job.client_id}/{job.id}"
        env = {
            "JOB_ID": job.id,
            "CLIENT_ID": job.client_id,
            "WORKFLOW": job.workflow,
            "TRUTH_DATA_PATH": self._container_truth_data_path(job.truth_data_path or ""),
            "TRUTH_DATA_FORMAT": job.truth_data_format or "",
            "OUTPUT_DIR": output_dir,
        }
        if job.workflow == "finetuning":
            env["MODEL_ID"] = job.model_id or ""
        elif job.workflow == "distillation":
            env["TEACHER_MODEL_ID"] = job.teacher_model_id or ""
            env["STUDENT_MODEL_ID"] = job.student_model_id or ""
        elif job.workflow == "inferencing":
            env["MODEL_ID"] = job.model_id or ""
            env["DEPLOYMENT_TARGET"] = job.deployment_target or "azure"
        return env

    def _mounts_for_job(self, job: JobResponse) -> list[Mount]:
        if self.settings.storage_volume_name:
            return [
                Mount(
                    source=self.settings.storage_volume_name,
                    target="/data",
                    type="volume",
                    read_only=False,
                )
            ]

        storage = Path(self.settings.storage_path).resolve()
        return [
            Mount(
                source=str(storage),
                target="/data",
                type="bind",
                read_only=False,
            )
        ]

    def _host_output_dir(self, job: JobResponse) -> Path:
        return Path(self.settings.workloads_output_path).resolve() / job.client_id / job.id

    def _container_truth_data_path(self, raw_path: str) -> str:
        if not raw_path:
            return ""
        if raw_path.startswith("file://"):
            raw_path = raw_path[7:]
        path = Path(raw_path)
        storage = Path(self.settings.storage_path).resolve()
        try:
            resolved = path.resolve()
            if str(resolved).startswith(str(storage)):
                relative = resolved.relative_to(storage)
                return f"/data/{relative.as_posix()}"
        except OSError:
            pass
        if raw_path.startswith("/app/storage/"):
            return raw_path.replace("/app/storage/", "/data/", 1)
        return raw_path
