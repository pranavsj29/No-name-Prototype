FROM python:3.12-slim
WORKDIR /app
ENV PYTHONPATH=/app
COPY workloads/common /app/common
COPY workloads/inferencing/run.py /app/run.py
COPY workloads/inferencing/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
ENV OUTPUT_DIR=/output
ENTRYPOINT ["python", "/app/run.py"]
