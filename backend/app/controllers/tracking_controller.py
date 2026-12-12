from flask import request, session

from app.container import tracking_service
from app.errors import AppError
from app.http import fail, ok


def log_food():
    return _run(tracking_service.log_food)


def log_workout():
    return _run(tracking_service.log_workout)


def log_weight():
    return _run(tracking_service.log_weight)


def _run(action):
    username = session.get("user")
    if not username:
        return fail("Sign in to continue.", 401)
    payload = request.get_json(silent=True) or {}
    try:
        result = action(username, payload)
    except AppError as exc:
        return fail(exc.message, exc.status)
    return ok(result, 201)
