from app.extensions import db


class FuelType(db.Model):
    FUEL_TYPES = ("diesel", "petrol", "electric", "hybrid", "lpg")
    __tablename__ = "fuel_types"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True)