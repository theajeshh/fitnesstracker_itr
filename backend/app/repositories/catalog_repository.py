class CatalogRepository:
    """Preset foods and activities used to estimate calories."""

    FOODS = (
        {"id": "idli", "name": "Idli (2 pcs)", "calories": 140, "tag": "Breakfast", "icon": "idli"},
        {"id": "dosa", "name": "Masala Dosa", "calories": 380, "tag": "Breakfast", "icon": "dosa"},
        {"id": "rice", "name": "Rice & Dal Bowl", "calories": 420, "tag": "Meal", "icon": "rice"},
        {"id": "chapati", "name": "Chapati (2 pcs) & Sabzi", "calories": 310, "tag": "Meal", "icon": "chapati"},
        {"id": "chicken", "name": "Grilled Chicken Breast", "calories": 280, "tag": "Protein", "icon": "chicken"},
        {"id": "oats", "name": "Oats & Banana", "calories": 290, "tag": "Breakfast", "icon": "oats"},
        {"id": "eggs", "name": "Boiled Eggs (2)", "calories": 155, "tag": "Protein", "icon": "eggs"},
        {"id": "salad", "name": "Salad Bowl", "calories": 180, "tag": "Light", "icon": "salad"},
    )

    WORKOUTS = (
        {"id": "walking", "name": "Walking", "met": 3.5, "intensity": "Easy", "icon": "walking"},
        {"id": "running", "name": "Running", "met": 8.5, "intensity": "Hard", "icon": "running"},
        {"id": "cycling", "name": "Cycling", "met": 6.5, "intensity": "Steady", "icon": "cycling"},
        {"id": "weights", "name": "Weight Training", "met": 5.0, "intensity": "Strength", "icon": "weights"},
        {"id": "yoga", "name": "Yoga", "met": 2.5, "intensity": "Restore", "icon": "yoga"},
        {"id": "hiit", "name": "HIIT", "met": 9.0, "intensity": "Max", "icon": "hiit"},
    )

    DEFAULT_FOOD_CALORIES = 250
    DEFAULT_MET = 4.5

    def foods(self) -> list[dict]:
        return [dict(item) for item in self.FOODS]

    def workouts(self) -> list[dict]:
        return [dict(item) for item in self.WORKOUTS]

    def food_calories(self, food_name: str) -> int:
        key = food_name.strip().lower()
        for item in self.FOODS:
            if item["name"].lower() == key:
                return item["calories"]
        return self.DEFAULT_FOOD_CALORIES

    def workout_met(self, activity: str) -> float:
        key = activity.strip().lower()
        for item in self.WORKOUTS:
            if item["name"].lower() == key or item["id"] == key:
                return item["met"]
        return self.DEFAULT_MET
