from sqlalchemy.sql import func

from app.extensions import db


class CarImportError(db.Model):
    __tablename__ = "car_import_errors"
    id = db.Column(db.Integer, primary_key=True)
    time = db.Column(db.DateTime, server_default=func.now(), nullable=False)
    error = db.Column(db.String(500), nullable=False)
