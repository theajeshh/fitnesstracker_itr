from app.repositories.catalog_repository import CatalogRepository
from app.repositories.user_repository import UserRepository
from app.services.auth_service import AuthService
from app.services.calorie_service import CalorieService
from app.services.dashboard_service import DashboardService
from app.services.points_service import PointsService
from app.services.tracking_service import TrackingService

catalog_repository = CatalogRepository()
user_repository = UserRepository()
calorie_service = CalorieService(catalog_repository)
points_service = PointsService()
dashboard_service = DashboardService()
auth_service = AuthService(user_repository)
tracking_service = TrackingService(
    user_repository, calorie_service, points_service, dashboard_service
)
