from celery import Celery

from app.config import get_settings

settings = get_settings()

celery_app = Celery("orchestrator", broker=settings.redis_url, backend=settings.redis_url)
celery_app.conf.task_routes = {
    "orchestrator.run_job_pipeline": {"queue": "orchestrator"},
}

import app.tasks  # noqa: E402, F401
