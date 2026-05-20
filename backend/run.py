import os

from app import flask_app


#start debugpy in the reloader child so breakpoints work after restarts
if os.environ.get("ENABLE_DEBUGPY") == "1" and os.environ.get("WERKZEUG_RUN_MAIN") == "true":
    import debugpy
    debugpy.listen(("0.0.0.0", 5678))
    print("debugpy listening on 0.0.0.0:5678", flush=True)

if __name__ == "__main__":
    flask_app.run(host="0.0.0.0", debug=True)
