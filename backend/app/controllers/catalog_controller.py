from app.container import catalog_repository
from app.http import ok


def catalog():
    return ok(
        {
            "foods": catalog_repository.foods(),
            "workouts": catalog_repository.workouts(),
            "custom_food_calories": catalog_repository.DEFAULT_FOOD_CALORIES,
            "custom_met": catalog_repository.DEFAULT_MET,
        }
    )


def health():
    return ok({"status": "ok"})
