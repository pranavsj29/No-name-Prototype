FROM python:3.12-slim
WORKDIR /app
ENV PYTHONPATH=/shared:/app
COPY shared /shared
COPY services/jobs/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY services/jobs/app ./app
EXPOSE 8003
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8003"]
