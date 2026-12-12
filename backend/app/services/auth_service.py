from datetime import datetime
import math
import re

from werkzeug.security import check_password_hash, generate_password_hash

from app.errors import AppError
from app.models.records import User, WeightLog

INTEREST_OPTIONS = (
    "Strength",
    "Cardio",
    "Nutrition",
    "Weight management",
    "Flexibility",
    "General wellness",
)


class AuthService:
    def __init__(self, users):
        self.users = users

    def login(self, username: str, password: str) -> User:
        username = (username or "").strip()
        user = self.users.get(username)
        if user is None or not check_password_hash(user.password_hash, password or ""):
            raise AppError("Invalid username or password.", 401)
        return user

    def register(self, payload: dict) -> User:
        username = _text(payload.get("username"), "Username", 3, 24)
        if not username.replace("_", "").isalnum():
            raise AppError("Username can use letters, numbers, and underscores.")
        if self.users.exists(username):
            raise AppError("That username is already taken.", 409)

        password = _text(payload.get("password"), "Password", 4, 64)
        name = _text(payload.get("name"), "Name", 2, 60)
        email = _text(payload.get("email"), "Email", 3, 254).lower()
        if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
            raise AppError("Enter a valid email address.")
        contact = _text(payload.get("contact"), "Contact number", 7, 20)
        if (
            not re.fullmatch(r"[+()\-\d\s]{7,20}", contact)
            or not 7 <= len(re.sub(r"\D", "", contact)) <= 15
        ):
            raise AppError("Enter a valid contact number.")
        interests = payload.get("interests")
        if not isinstance(interests, list):
            raise AppError("Choose at least one interest.")
        interests = list(dict.fromkeys(str(item).strip() for item in interests))
        if not interests or any(item not in INTEREST_OPTIONS for item in interests):
            raise AppError("Choose at least one valid interest.")
        weight = _number(payload.get("weight"), "Weight", float, 30, 250)
        target = _number(payload.get("target_weight"), "Target weight", float, 30, 250)
        height = _number(payload.get("height", 170), "Height", float, 100, 230)
        goal = _number(payload.get("calorie_goal", 2000), "Calorie goal", int, 800, 6000)

        user = User(
            username=username,
            password_hash=generate_password_hash(password),
            name=name,
            email=email,
            contact=contact,
            interests=interests,
            calorie_goal=int(goal),
            start_weight=float(weight),
            target_weight=float(target),
            height_cm=float(height),
            points=20,
            weight_logs=[
                WeightLog(date=datetime.now().strftime("%Y-%m-%d"), weight=float(weight))
            ],
        )
        return self.users.create(user)


def _text(value, label: str, low: int, high: int) -> str:
    text = str(value or "").strip()
    if len(text) < low or len(text) > high:
        raise AppError(f"{label} must be {low}-{high} characters.")
    return text


def _number(value, label: str, cast, low, high):
    try:
        number = cast(value)
    except (OverflowError, TypeError, ValueError):
        raise AppError(f"{label} must be a number.")
    if not math.isfinite(number) or number < low or number > high:
        raise AppError(f"{label} must be between {low} and {high}.")
    return number
