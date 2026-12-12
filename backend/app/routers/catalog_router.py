from flask import Blueprint

from app.controllers import catalog_controller

catalog_router = Blueprint("catalog", __name__)
catalog_router.add_url_rule("/catalog", view_func=catalog_controller.catalog, methods=["GET"])
catalog_router.add_url_rule("/health", view_func=catalog_controller.health, methods=["GET"])
