import os

from flask_sqlalchemy import SQLAlchemy
from flasgger import Swagger
from redis import Redis
from rq import Queue

db = SQLAlchemy()
redis_conn = Redis.from_url(os.environ.get("REDIS_URL", "redis://localhost:6379/0"))
task_queue = Queue("uploads", connection=redis_conn)

swagger = Swagger(
    config={
        "headers": [],
        "specs": [{"endpoint": "apispec", "route": "/apispec.json"}],
        "static_url_path": "/flasgger_static",
        "swagger_ui": True,
        "specs_route": "/apidocs/",
        "openapi": "3.0.3",
    },
    template={
        "openapi": "3.0.3",
        "info": {
            "title": "Cars API",
            "version": "1.0.0",
        },
        "components": {
            "schemas": {
                "Car": {
                    "type": "object",
                    "properties": {
                        "brand": {"type": "string"},
                        "model": {"type": "string"},
                        "price": {"type": "integer"},
                        "registration_date": {"type": "string", "format": "date"},
                        "mileage_km": {"type": "integer"},
                        "fuel_type": {"type": "string"},
                        "source": {"type": "string"},
                    },
                },
                "Pagination": {
                    "type": "object",
                    "properties": {
                        "page": {"type": "integer"},
                        "per_page": {"type": "integer"},
                        "total": {"type": "integer"},
                        "total_pages": {"type": "integer"},
                    },
                },
                "TopModel": {
                    "type": "object",
                    "properties": {
                        "brand": {"type": "string"},
                        "model": {"type": "string"},
                        "max_price": {"type": "integer"},
                    },
                },
                "CarImportError": {
                    "type": "object",
                    "properties": {
                        "id": {"type": "integer"},
                        "time": {"type": "string", "format": "date-time"},
                        "error": {"type": "string"},
                    },
                },
            },
        },
    },
)
