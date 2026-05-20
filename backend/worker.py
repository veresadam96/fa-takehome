from rq import Worker

from app.extensions import redis_conn, task_queue


if __name__ == "__main__":
    Worker([task_queue], connection=redis_conn).work()
