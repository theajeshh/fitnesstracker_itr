from flask import Blueprint

from app.controllers import tracking_controller

tracking_router = Blueprint("tracking", __name__)
tracking_router.add_url_rule("/food", view_func=tracking_controller.log_food, methods=["POST"])
tracking_router.add_url_rule("/workouts", view_func=tracking_controller.log_workout, methods=["POST"])
tracking_router.add_url_rule("/weight", view_func=tracking_controller.log_weight, methods=["POST"])
