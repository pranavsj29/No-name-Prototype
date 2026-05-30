FROM python:3.12-slim
WORKDIR /app
ENV PYTHONPATH=/shared:/app
COPY shared /shared
COPY services/uploads/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY services/uploads/app ./app
RUN mkdir -p /app/storage/truth-data
EXPOSE 8002
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8002"]
