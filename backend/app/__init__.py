from flask import Flask
from flask_cors import CORS

from app.config import Config
from app.routers.auth_router import auth_router
from app.routers.catalog_router import catalog_router
from app.routers.dashboard_router import dashboard_router
from app.routers.tracking_router import tracking_router


def create_app() -> Flask:
    Config.validate()
    app = Flask(__name__)
    app.config["SECRET_KEY"] = Config.SECRET_KEY
    app.config["SESSION_COOKIE_HTTPONLY"] = True
    app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
    CORS(
        app,
        resources={r"/api/*": {"origins": Config.CORS_ORIGINS}},
        supports_credentials=True,
    )
    app.register_blueprint(auth_router, url_prefix="/api/auth")
    app.register_blueprint(dashboard_router, url_prefix="/api")
    app.register_blueprint(tracking_router, url_prefix="/api")
    app.register_blueprint(catalog_router, url_prefix="/api")
    return app
