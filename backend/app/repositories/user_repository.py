import copy
import threading

from werkzeug.security import generate_password_hash

from app.models.records import FoodLog, User, WeightLog, WorkoutLog


class UserRepository:
    """In-memory user store. Data resets when the server process restarts."""

    def __init__(self):
        self._lock = threading.Lock()
        self._users: dict[str, User] = {
            "student1": User(
                username="student1",
                password_hash=generate_password_hash("pass123"),
                name="Arjun Kumar",
                email="arjun@example.com",
                contact="+91 98765 43210",
                interests=["Strength", "Cardio"],
                calorie_goal=2200,
                start_weight=75.0,
                target_weight=68.0,
                height_cm=175.0,
                points=50,
                food_logs=[],
                workout_logs=[],
                weight_logs=[WeightLog(date="2026-12-01", weight=75.0)],
            )
        }

    def get(self, username: str) -> User | None:
        with self._lock:
            user = self._users.get(username)
            return copy.deepcopy(user) if user else None

    def exists(self, username: str) -> bool:
        with self._lock:
            return username in self._users

    def create(self, user: User) -> User:
        with self._lock:
            if user.username in self._users:
                raise ValueError("Username already exists.")
            self._users[user.username] = user
            return copy.deepcopy(user)

    def add_food(self, username: str, entry: FoodLog, points: int) -> User:
        with self._lock:
            user = self._require(username)
            user.food_logs.append(entry)
            user.points += points
            return copy.deepcopy(user)

    def add_workout(self, username: str, entry: WorkoutLog, points: int) -> User:
        with self._lock:
            user = self._require(username)
            user.workout_logs.append(entry)
            user.points += points
            return copy.deepcopy(user)

    def add_weight(self, username: str, entry: WeightLog, points: int) -> User:
        with self._lock:
            user = self._require(username)
            user.weight_logs.append(entry)
            user.points += points
            return copy.deepcopy(user)

    def _require(self, username: str) -> User:
        user = self._users.get(username)
        if user is None:
            raise KeyError(username)
        return user
