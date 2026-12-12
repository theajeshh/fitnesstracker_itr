from flask import Blueprint

from app.controllers import auth_controller

auth_router = Blueprint("auth", __name__)
auth_router.add_url_rule("/login", view_func=auth_controller.login, methods=["POST"])
auth_router.add_url_rule("/register", view_func=auth_controller.register, methods=["POST"])
auth_router.add_url_rule("/logout", view_func=auth_controller.logout, methods=["POST"])
