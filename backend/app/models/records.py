from dataclasses import asdict, dataclass, field


@dataclass
class FoodLog:
    meal: str
    food_name: str
    servings: float
    calories: int
    zero_waste: bool
    points_earned: int
    time: str
    date: str

    def to_dict(self) -> dict:
        return asdict(self)


@dataclass
class WorkoutLog:
    activity: str
    duration: int
    calories_burned: int
    bottles_saved: int
    points_earned: int
    time: str
    date: str
    met: float = 4.5

    def to_dict(self) -> dict:
        return asdict(self)


@dataclass
class WeightLog:
    date: str
    weight: float

    def to_dict(self) -> dict:
        return asdict(self)


@dataclass
class User:
    username: str
    password_hash: str
    name: str
    email: str
    contact: str
    interests: list[str]
    calorie_goal: int
    start_weight: float
    target_weight: float
    height_cm: float
    points: int = 0
    food_logs: list[FoodLog] = field(default_factory=list)
    workout_logs: list[WorkoutLog] = field(default_factory=list)
    weight_logs: list[WeightLog] = field(default_factory=list)

    def public(self) -> dict:
        return {
            "username": self.username,
            "name": self.name,
            "email": self.email,
            "contact": self.contact,
            "interests": self.interests,
            "calorie_goal": self.calorie_goal,
            "start_weight": self.start_weight,
            "target_weight": self.target_weight,
            "height_cm": self.height_cm,
            "points": self.points,
        }
