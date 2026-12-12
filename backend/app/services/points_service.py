class PointsService:
    """Student eco-points: logging, zero waste, reusable bottles, and workout time."""

    def for_food(self, zero_waste: bool) -> int:
        return self._score(zero_waste=zero_waste, bottles_saved=0, workout_mins=0)

    def for_workout(self, bottles_saved: int, workout_mins: int) -> int:
        return self._score(zero_waste=False, bottles_saved=bottles_saved, workout_mins=workout_mins)

    def for_weight(self) -> int:
        return 10

    def _score(self, zero_waste: bool, bottles_saved: int, workout_mins: int) -> int:
        points = 5
        if zero_waste:
            points += 15
        if bottles_saved > 0:
            points += bottles_saved * 10
        if workout_mins >= 30:
            points += 10
        return points
