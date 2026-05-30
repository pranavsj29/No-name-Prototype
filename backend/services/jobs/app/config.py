from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./jobs.db"
    redis_url: str = "redis://localhost:6379/0"
    default_client_id: str = "default-client"
    orchestrator_task_name: str = "orchestrator.run_job_pipeline"
    orchestrator_queue: str = "orchestrator"


@lru_cache
def get_settings() -> Settings:
    return Settings()
