from flasgger import swag_from
from flask import jsonify, request

from app import db
from app.models import CarImportError
from app.schemas import CarImportErrorSchema
from app.routes import bp


@bp.route("/import_errors", methods=["GET"])
@swag_from("api_docs/import_errors.yml")
def list_import_errors():
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 20, type=int)

    query = db.session.query(CarImportError).order_by(CarImportError.id.desc())
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    schema = CarImportErrorSchema(many=True)
    return jsonify({
        "data": schema.dump(pagination.items),
        "pagination": {
            "page": pagination.page,
            "per_page": pagination.per_page,
            "total": pagination.total,
            "total_pages": pagination.pages,
        },
    })
