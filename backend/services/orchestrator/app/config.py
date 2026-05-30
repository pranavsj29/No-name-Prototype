from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    redis_url: str = "redis://localhost:6379/0"
    jobs_service_url: str = "http://localhost:8003"
    terraform_bin: str = "terraform"
    terraform_root: str = "./terraform"
    terraform_enabled: bool = False
    workload_mode: str = "docker"
    storage_path: str = "/app/storage"
    storage_volume_name: str = ""
    workloads_output_path: str = "/app/storage/workloads"
    finetuning_image: str = "model-lifecycle-finetuning:latest"
    distillation_image: str = "model-lifecycle-distillation:latest"
    inferencing_image: str = "model-lifecycle-inferencing:latest"


@lru_cache
def get_settings() -> Settings:
    return Settings()
