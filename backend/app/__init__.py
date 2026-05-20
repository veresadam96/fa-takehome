import os

from flask import Flask, jsonify
from flask_cors import CORS
from marshmallow import ValidationError
from werkzeug.exceptions import RequestEntityTooLarge

from app.extensions import db, swagger
from app.models import *
from app.routes import bp


#preseed fuel_types fix rows
def seed_fuel_types():
    for name in FuelType.FUEL_TYPES:
        if not db.session.query(FuelType).filter_by(name=name).first():
            rec = FuelType()
            rec.name = name
            db.session.add(rec)
    db.session.commit()

flask_app = Flask(__name__)
#setup db connection
flask_app.config["SQLALCHEMY_DATABASE_URI"] = os.environ.get(
    "DATABASE_URL", "postgresql://admin:admin@localhost:5432/mydb"
)
#upgrade openapi specs from 2.x to 3.x
flask_app.config["SWAGGER"] = {
    'title': 'API',
    'openapi': '3.0.2'
}

#register blueprint routes (/api prefix)
flask_app.register_blueprint(bp, url_prefix="/api")

#enable cors for frontend
cors = CORS(flask_app, resources={r"/api/*": {"origins": "http://localhost:3000"}})
flask_app.config['CORS_HEADERS'] = 'Content-Type'

#file upload limit & storage dir
flask_app.config["MAX_CONTENT_LENGTH"] = 200 * 1024 * 1024
flask_app.config["UPLOAD_DIR"] = "/tmp/uploads"

#redis connection
flask_app.config["REDIS_URL"] = os.environ.get(
    "REDIS_URL", "redis://localhost:6379/0"
)

#convert 500 request validation errors to send 400 client error response
@flask_app.errorhandler(ValidationError)
def on_validation_error(err):
    return jsonify({"errors": err.messages}), 400

#large file error as 413 content too large
@flask_app.errorhandler(RequestEntityTooLarge)
def on_request_entity_too_large(err):
    return jsonify({"errors": "request entity too large"}), 413

db.init_app(flask_app)
swagger.init_app(flask_app)

with flask_app.app_context():
    db.create_all()
    seed_fuel_types()
