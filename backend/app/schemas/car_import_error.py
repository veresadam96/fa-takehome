from marshmallow import Schema, fields


class CarImportErrorSchema(Schema):
    id = fields.Int()
    time = fields.DateTime()
    error = fields.Str()
