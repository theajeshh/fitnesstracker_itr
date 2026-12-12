from flask import Blueprint

from app.controllers import dashboard_controller

dashboard_router = Blueprint("dashboard", __name__)
dashboard_router.add_url_rule("/dashboard", view_func=dashboard_controller.dashboard, methods=["GET"])
