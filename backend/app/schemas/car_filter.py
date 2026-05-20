from marshmallow import Schema, fields, validate, EXCLUDE
from sqlalchemy import func, select

from app.models import Brand, Car, FuelType, Model, Source


class CarFilterSchema(Schema):
    """Schema for car filter. Contains the lambda functions to apply when filtering."""
    #drop unknown params from request (like page/per_page)
    class Meta:
        unknown = EXCLUDE

    brand = fields.Str()
    model = fields.Str()
    fuel_type = fields.Str()
    source = fields.Str()
    min_price = fields.Int(validate=validate.Range(min=0))
    max_price = fields.Int(validate=validate.Range(min=0))
    min_mileage = fields.Int(validate=validate.Range(min=0))
    max_mileage = fields.Int(validate=validate.Range(min=0))
    registered_after = fields.Date()
    registered_before = fields.Date()
    latest_only = fields.Bool()

    #generic lambdas to apply when filtering
    FILTERS = {
        "brand":                lambda v: Brand.name.ilike(v),
        "model":                lambda v: Model.name.ilike(v),
        "fuel_type":            lambda v: FuelType.name.ilike(v),
        "source":               lambda v: Source.name.ilike(v),
        "min_price":            lambda v: Car.price >= v,
        "max_price":            lambda v: Car.price <= v,
        "min_mileage":          lambda v: Car.mileage_km >= v,
        "max_mileage":          lambda v: Car.mileage_km <= v,
        "registered_after":     lambda v: Car.registration_date >= v,
        "registered_before":    lambda v: Car.registration_date <= v,
    }

    def apply(self, query, filters):
        query = (query
            .join(Car.model)
            .join(Model.brand)
            .join(Car.fuel_type)
            .join(Car.source))

        #special case filter here instead of generic lambdas
        #does a max(registration_date) subquery and filters registration_date
        if filters.pop("latest_only", False):
            latest = (
                select(Car.model_id, Car.source_id, func.max(Car.registration_date).label("max_date"))
                .group_by(Car.model_id, Car.source_id)
                .subquery()
            )
            query = query.join(
                latest,
                (Car.model_id == latest.c.model_id)
                & (Car.source_id == latest.c.source_id)
                & (Car.registration_date == latest.c.max_date),
            )

        for key, value in filters.items():
            query = query.filter(self.FILTERS[key](value))
        return query
