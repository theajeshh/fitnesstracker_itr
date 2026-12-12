class CalorieService:
    def __init__(self, catalog):
        self.catalog = catalog

    def estimate_food(
        self, food_name: str, servings: float, calories_per_serving: int | None = None
    ) -> int:
        base = (
            calories_per_serving
            if calories_per_serving is not None
            else self.catalog.food_calories(food_name)
        )
        return round(base * servings)

    def estimate_workout(
        self, activity: str, duration_mins: int, weight_kg: float, met: float | None = None
    ) -> int:
        met = met if met is not None else self.catalog.workout_met(activity)
        hours = duration_mins / 60.0
        return round(met * weight_kg * hours)

    def workout_met(self, activity: str) -> float:
        return self.catalog.workout_met(activity)
