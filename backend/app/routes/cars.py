from flasgger import swag_from
from flask import jsonify, request

from app import db
from app.models import Car, FuelType
from app.schemas import CarFilterSchema, CarSchema
from app.routes import bp


@bp.route("/cars", methods=["GET"])
@swag_from("api_docs/cars.yml")
def list_cars():
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 20, type=int)

    filter_schema = CarFilterSchema()
    filters = filter_schema.load(request.args)
    query = filter_schema.apply(db.session.query(Car), filters)

    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    schema = CarSchema(many=True)
    return jsonify({
        "data": schema.dump(pagination.items),
        "pagination": {
            "page": pagination.page,
            "per_page": pagination.per_page,
            "total": pagination.total,
            "total_pages": pagination.pages,
        },
    })


@bp.route("/cars/fuel_types", methods=["GET"])
@swag_from("api_docs/cars_fuel_types.yml")
def list_fuel_types():
    fuel_types = db.session.query(FuelType).order_by(FuelType.id).all()
    return jsonify([{"id": ft.id, "name": ft.name} for ft in fuel_types])