from datetime import datetime
import math

from app.errors import AppError
from app.models.records import FoodLog, WeightLog, WorkoutLog

MEALS = ("Breakfast", "Lunch", "Dinner", "Snacks")


class TrackingService:
    def __init__(self, users, calories, points, dashboard):
        self.users = users
        self.calories = calories
        self.points = points
        self.dashboard = dashboard

    def log_food(self, username: str, payload: dict) -> dict:
        user = self._user(username)
        meal = str(payload.get("meal") or "Lunch").strip()
        if meal not in MEALS:
            raise AppError("Choose Breakfast, Lunch, Dinner, or Snacks.")
        food_name = str(payload.get("food_name") or "").strip()
        if not food_name or len(food_name) > 80:
            raise AppError("Enter a food name up to 80 characters.")
        servings = _number(payload.get("servings", 1), "Servings", float, 0.5, 10)
        calories_per_serving = None
        if payload.get("calories_per_serving") is not None:
            calories_per_serving = int(
                _number(
                    payload.get("calories_per_serving"),
                    "Calories per serving",
                    int,
                    1,
                    5000,
                )
            )
        zero_waste = _flag(payload.get("zero_waste"))
        earned = self.points.for_food(zero_waste)
        now = datetime.now()
        entry = FoodLog(
            meal=meal,
            food_name=food_name,
            servings=servings,
            calories=self.calories.estimate_food(
                food_name, servings, calories_per_serving
            ),
            zero_waste=zero_waste,
            points_earned=earned,
            time=now.strftime("%H:%M"),
            date=now.strftime("%Y-%m-%d"),
        )
        updated = self.users.add_food(username, entry, earned)
        return {"entry": entry.to_dict(), "dashboard": self.dashboard.build(updated)}

    def log_workout(self, username: str, payload: dict) -> dict:
        user = self._user(username)
        activity = str(payload.get("activity") or "").strip()
        if not activity or len(activity) > 40:
            raise AppError("Choose an activity.")
        duration = int(_number(payload.get("duration", 30), "Duration", int, 5, 300))
        met = None
        if payload.get("met") is not None:
            met = _number(payload.get("met"), "MET", float, 0.5, 20)
        bottles = int(_number(payload.get("bottles_saved", 0), "Bottles saved", int, 0, 10))
        current_weight = user.weight_logs[-1].weight if user.weight_logs else user.start_weight
        earned = self.points.for_workout(bottles, duration)
        now = datetime.now()
        entry = WorkoutLog(
            activity=activity,
            duration=duration,
            met=met if met is not None else self.calories.workout_met(activity),
            calories_burned=self.calories.estimate_workout(
                activity, duration, current_weight, met
            ),
            bottles_saved=bottles,
            points_earned=earned,
            time=now.strftime("%H:%M"),
            date=now.strftime("%Y-%m-%d"),
        )
        updated = self.users.add_workout(username, entry, earned)
        return {"entry": entry.to_dict(), "dashboard": self.dashboard.build(updated)}

    def log_weight(self, username: str, payload: dict) -> dict:
        self._user(username)
        weight = _number(payload.get("weight"), "Weight", float, 30, 250)
        earned = self.points.for_weight()
        entry = WeightLog(date=datetime.now().strftime("%Y-%m-%d"), weight=float(weight))
        updated = self.users.add_weight(username, entry, earned)
        return {"entry": entry.to_dict(), "dashboard": self.dashboard.build(updated)}

    def _user(self, username: str):
        user = self.users.get(username or "")
        if user is None:
            raise AppError("Sign in to continue.", 401)
        return user


def _number(value, label: str, cast, low, high):
    try:
        number = cast(value)
    except (OverflowError, TypeError, ValueError):
        raise AppError(f"{label} must be a number.")
    if not math.isfinite(number) or number < low or number > high:
        raise AppError(f"{label} must be between {low} and {high}.")
    return number


def _flag(value) -> bool:
    if isinstance(value, bool):
        return value
    if isinstance(value, str):
        return value.strip().lower() in {"1", "true", "yes", "on"}
    return bool(value)
