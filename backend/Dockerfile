FROM python:3.14-slim

WORKDIR /app

COPY pip-freeze.txt .
RUN pip install --no-cache-dir -r pip-freeze.txt

COPY . .

EXPOSE 5000 5678

CMD ["python", "run.py"]
