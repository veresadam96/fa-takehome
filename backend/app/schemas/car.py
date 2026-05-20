from marshmallow import Schema, fields


class CarSchema(Schema):
    brand = fields.Function(lambda obj: obj.model.brand.name)
    model = fields.Function(lambda obj: obj.model.name)
    price = fields.Int()
    registration_date = fields.Date()
    mileage_km = fields.Int()
    fuel_type = fields.Function(lambda obj: obj.fuel_type.name)
    source = fields.Function(lambda obj: obj.source.name)