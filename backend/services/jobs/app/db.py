import enum
import uuid
from datetime import datetime

from sqlalchemy import DateTime, String, Text, create_engine, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker

from app.config import get_settings

settings = get_settings()
connect_args = {"check_same_thread": False} if settings.database_url.startswith("sqlite") else {}
engine = create_engine(settings.database_url, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


class WorkflowType(str, enum.Enum):
    finetuning = "finetuning"
    distillation = "distillation"
    inferencing = "inferencing"


class JobStatus(str, enum.Enum):
    queued = "queued"
    provisioning = "provisioning"
    running = "running"
    completed = "completed"
    failed = "failed"
    tearing_down = "tearing_down"


class ClusterType(str, enum.Enum):
    training = "training"
    inferencing = "inferencing"


class Job(Base):
    __tablename__ = "jobs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    client_id: Mapped[str] = mapped_column(String(128), index=True)
    workflow: Mapped[str] = mapped_column(String(32), index=True)
    status: Mapped[str] = mapped_column(String(32), default=JobStatus.queued.value, index=True)
    cluster_type: Mapped[str] = mapped_column(String(32))

    model_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    teacher_model_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    student_model_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    deployment_target: Mapped[str | None] = mapped_column(String(32), nullable=True)

    truth_data_path: Mapped[str | None] = mapped_column(Text, nullable=True)
    truth_data_format: Mapped[str | None] = mapped_column(String(16), nullable=True)

    message: Mapped[str | None] = mapped_column(Text, nullable=True)
    error: Mapped[str | None] = mapped_column(Text, nullable=True)
    terraform_workspace: Mapped[str | None] = mapped_column(String(256), nullable=True)
    cluster_endpoint: Mapped[str | None] = mapped_column(String(512), nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


def init_db() -> None:
    Base.metadata.create_all(bind=engine)
