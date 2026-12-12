from flask import session

from app.container import dashboard_service, user_repository
from app.http import fail, ok


def dashboard():
    username = session.get("user")
    user = user_repository.get(username) if username else None
    if user is None:
        return fail("Sign in to continue.", 401)
    return ok(dashboard_service.build(user))
