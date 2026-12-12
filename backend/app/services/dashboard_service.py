from datetime import date


def bmi_label(bmi: float) -> str:
    if bmi < 18.5:
        return "Underweight"
    if bmi < 25:
        return "Healthy"
    if bmi < 30:
        return "Overweight"
    return "Above range"


class DashboardService:
    def build(self, user) -> dict:
        today = date.today().isoformat()
        food_today = [item for item in user.food_logs if item.date == today]
        workout_today = [item for item in user.workout_logs if item.date == today]

        food_cal = sum(item.calories for item in food_today)
        workout_cal = sum(item.calories_burned for item in workout_today)
        remaining = user.calorie_goal - food_cal + workout_cal

        current_weight = user.start_weight
        if user.weight_logs:
            current_weight = user.weight_logs[-1].weight

        height_m = user.height_cm / 100.0
        bmi = round(current_weight / (height_m ** 2), 1) if height_m else 0

        return {
            "profile": user.public(),
            "today": {
                "date": today,
                "goal": user.calorie_goal,
                "food_cal": food_cal,
                "workout_cal": workout_cal,
                "remaining_cal": remaining,
            },
            "body": {
                "current_weight": current_weight,
                "start_weight": user.start_weight,
                "target_weight": user.target_weight,
                "height_cm": user.height_cm,
                "bmi": bmi,
                "bmi_label": bmi_label(bmi),
            },
            "eco": {
                "points": user.points,
                "zero_waste_meals": sum(1 for item in user.food_logs if item.zero_waste),
                "bottles_saved": sum(item.bottles_saved for item in user.workout_logs),
            },
            "food_logs": [item.to_dict() for item in user.food_logs],
            "workout_logs": [item.to_dict() for item in user.workout_logs],
            "weight_logs": [item.to_dict() for item in user.weight_logs],
        }
