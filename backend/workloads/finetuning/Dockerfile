FROM python:3.12-slim
WORKDIR /app
ENV PYTHONPATH=/app
COPY workloads/common /app/common
COPY workloads/finetuning/run.py /app/run.py
COPY workloads/finetuning/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
ENV OUTPUT_DIR=/output
ENTRYPOINT ["python", "/app/run.py"]
