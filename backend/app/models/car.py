from app.extensions import db


class Car(db.Model):
    __tablename__ = "cars"
    id = db.Column(db.Integer, primary_key=True)
    model_id = db.Column(db.Integer, db.ForeignKey('models.id'), nullable=False)
    price = db.Column(db.Integer, nullable=False)
    registration_date = db.Column(db.Date, nullable=False)
    mileage_km = db.Column(db.Integer, nullable=False)
    fuel_type_id = db.Column(db.Integer, db.ForeignKey('fuel_types.id'), nullable=False)
    source_id = db.Column(db.Integer, db.ForeignKey('sources.id'), nullable=False)
    __table_args__ = (db.UniqueConstraint("model_id", "price", "registration_date", "mileage_km", "source_id"),)

    model = db.relationship("Model", lazy="joined")
    fuel_type = db.relationship("FuelType", lazy="joined")
    source = db.relationship("Source", lazy="joined")