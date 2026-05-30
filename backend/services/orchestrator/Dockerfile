FROM python:3.12-slim
WORKDIR /app
ENV PYTHONPATH=/shared:/app
COPY shared /shared
COPY services/orchestrator/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY services/orchestrator/app ./app
COPY terraform /app/terraform
CMD ["celery", "-A", "app.celery_app", "worker", "--loglevel=info", "-Q", "orchestrator"]
