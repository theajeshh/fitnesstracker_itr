from flask import request, session

from app.container import auth_service
from app.errors import AppError
from app.http import fail, ok


def login():
    payload = request.get_json(silent=True) or {}
    try:
        user = auth_service.login(payload.get("username", ""), payload.get("password", ""))
    except AppError as exc:
        return fail(exc.message, exc.status)
    session["user"] = user.username
    session.permanent = True
    return ok({"username": user.username, "name": user.name})


def register():
    payload = request.get_json(silent=True) or {}
    try:
        user = auth_service.register(payload)
    except AppError as exc:
        return fail(exc.message, exc.status)
    session["user"] = user.username
    session.permanent = True
    return ok({"username": user.username, "name": user.name}, 201)


def logout():
    session.pop("user", None)
    return ok({"signed_out": True})
