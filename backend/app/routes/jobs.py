from flasgger import swag_from
from flask import jsonify

from rq.exceptions import NoSuchJobError
from rq.job import Job

from app.extensions import redis_conn
from app.routes import bp


@bp.route("/jobs/<job_id>", methods=["GET"])
@swag_from("api_docs/jobs.yml")
def get_job_status(job_id):
    try:
        job = Job.fetch(job_id, connection=redis_conn)
    except NoSuchJobError:
        return jsonify({"error": "job not found"}), 404

    return jsonify({
        "job_id": job.id,
        "status": job.get_status(),
        "result": job.return_value(),
        "error": job.latest_result() if job.is_failed else None,
    })
