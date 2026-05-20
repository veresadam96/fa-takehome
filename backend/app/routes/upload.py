import os
import uuid

from flasgger import swag_from
from flask import current_app, jsonify, request

from app import db
from app.extensions import task_queue
from app.models import CarImportError
from app.routes import bp


@bp.route("/upload", methods=["POST"])
@swag_from("api_docs/upload.yml")
def upload_cars():
    if "file" not in request.files:
        return jsonify({"error": "missing 'file' in form data"}), 400

    file = request.files["file"]
    if not file.filename or not file.filename.lower().endswith(".csv"):
        return jsonify({"error": "file must have a .csv extension"}), 400

    #clear errors from previous imports so only the latest run's errors are listed
    db.session.query(CarImportError).delete()
    db.session.commit()

    #stream the upload to disk and enqueue the job with the path
    upload_dir = current_app.config["UPLOAD_DIR"]
    os.makedirs(upload_dir, exist_ok=True)
    path = os.path.join(upload_dir, f"{uuid.uuid4().hex}.csv")
    file.save(path)

    #queue upload job for up to 30 minutes
    job = task_queue.enqueue(
        "app.jobs.upload.process_upload",
        path,
        job_timeout="30m",
        result_ttl="30m",
    )

    return jsonify({
        "job_id": job.id,
        "status_url": f"/api/jobs/{job.id}",
    }), 202
