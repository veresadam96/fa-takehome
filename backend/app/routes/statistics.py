from flasgger import swag_from
from flask import jsonify
from sqlalchemy import func

from app import db
from app.models import Brand, Car, Model
from app.routes import bp


@bp.route("/statistics/top", methods=["GET"])
@swag_from("api_docs/statistics_top.yml")
def top_models():
    results = (db.session
        .query(
            Brand.name.label("brand"),
            Model.name.label("model"),
            func.max(Car.price).label("max_price"),
        )
        .select_from(Car)
        .join(Car.model)
        .join(Model.brand)
        .group_by(Brand.name, Model.name)
        .order_by(func.max(Car.price).desc())
        .limit(5)
        .all()
    )
    return jsonify([
        {"brand": r.brand, "model": r.model, "max_price": r.max_price}
        for r in results
    ])
