from flask import Flask, render_template, request, jsonify, session, redirect, url_for
from datetime import datetime

app = Flask(__name__)
app.secret_key = "fittrack_secret_key_for_project"

# ==============================================================================
# IN-MEMORY DATABASE (For Demonstration)
# ==============================================================================
users_db = {
    "student1": {
        "password": "pass123",
        "name": "Arjun Kumar",
        "student_id": "STU2026-042",
        "calorie_goal": 2200,
        "start_weight": 75.0,
        "target_weight": 68.0,
        "height_cm": 175.0,
        "points": 50,
        "food_logs": [],
        "workout_logs": [],
        "weight_logs": [{"date": "2026-12-01", "weight": 75.0}]
    }
}

# Lookup tables for approximate calorie estimation
FOOD_CALORIE_DB = {
    "idli (2 pcs)": 140,
    "masala dosa": 380,
    "rice & dal bowl": 420,
    "chapati (2 pcs) & sabzi": 310,
    "grilled chicken breast": 280,
    "oats & banana": 290,
    "boiled eggs (2)": 155,
    "salad bowl": 180
}

WORKOUT_MET_DB = {
    "walking": 3.5,
    "running": 8.5,
    "cycling": 6.5,
    "weight training": 5.0,
    "yoga": 2.5,
    "hiit": 9.0
}

# ==============================================================================
# PYTHON FUNCTIONS (Modular Logic)
# ==============================================================================

def estimate_food_calories(food_name: str, servings: float) -> int:
    """Calculates approximate food calories using dictionary lookup and arithmetic operations."""
    key = food_name.strip().lower()
    base_cal = FOOD_CALORIE_DB.get(key, 250)  # Default 250 kcal if custom food
    # Arithmetic operation: base calories * servings
    return round(base_cal * servings)


def estimate_workout_calories(activity: str, duration_mins: int, weight_kg: float) -> int:
    """Calculates approximate calories burned using MET formula: MET * Weight(kg) * Time(hrs)."""
    key = activity.strip().lower()
    met = WORKOUT_MET_DB.get(key, 4.5)
    hours = duration_mins / 60.0
    # Arithmetic operation
    burned = met * weight_kg * hours
    return round(burned)


def calculate_student_eco_points(zero_food_waste: bool, plastic_bottles_saved: int, workout_mins: int) -> int:
    """
    Calculates reward points based on 'Student, Waste, Points' parameters.
    Uses conditional and arithmetic operations.
    """
    points = 5  # Base student activity logging points
    if zero_food_waste:
        points += 15  # Bonus for zero plate/food waste
    if plastic_bottles_saved > 0:
        points += (plastic_bottles_saved * 10)  # 10 pts per reusable bottle used
    if workout_mins >= 30:
        points += 10  # Fitness milestone bonus
    return points


def compute_dashboard_summary(user_data: dict) -> dict:
    """
    Uses Python LOOPS to aggregate food calories, workout calories,
    waste metrics, and net remaining calories.
    """
    total_food_cal = 0
    zero_waste_meals = 0

    # LOOP 1: Iterate through all food logs
    for item in user_data["food_logs"]:
        total_food_cal += item["calories"]
        if item.get("zero_waste", False):
            zero_waste_meals += 1

    total_workout_cal = 0
    total_bottles_saved = 0

    # LOOP 2: Iterate through all workout logs
    for workout in user_data["workout_logs"]:
        total_workout_cal += workout["calories_burned"]
        total_bottles_saved += workout.get("bottles_saved", 0)

    # LOOP 3: Find latest weight from weight history
    current_weight = user_data["start_weight"]
    for entry in user_data["weight_logs"]:
        current_weight = entry["weight"]

    # OPERATIONS: MyFitnessPal Remaining Calories Equation
    # Remaining = Goal - Food + Exercise
    goal = user_data["calorie_goal"]
    remaining_calories = goal - total_food_cal + total_workout_cal

    # BMI Calculation: weight / (height_m ^ 2)
    height_m = user_data["height_cm"] / 100.0
    bmi = round(current_weight / (height_m ** 2), 1)

    return {
        "goal": goal,
        "food_cal": total_food_cal,
        "workout_cal": total_workout_cal,
        "remaining_cal": remaining_calories,
        "current_weight": current_weight,
        "bmi": bmi,
        "points": user_data["points"],
        "zero_waste_meals": zero_waste_meals,
        "bottles_saved": total_bottles_saved
    }


# ==============================================================================
# FLASK ROUTES (API & PAGE SERVING)
# ==============================================================================

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/login", methods=["POST"])
def login():
    data = request.json
    username = data.get("username", "").strip()
    password = data.get("password", "")

    if username in users_db and users_db[username]["password"] == password:
        session["user"] = username
        return jsonify({"success": True, "message": "Login successful!"})
    return jsonify({"success": False, "message": "Invalid Student ID / Username or Password."}), 401


@app.route("/api/register", methods=["POST"])
def register():
    data = request.json
    username = data.get("username", "").strip()
    if not username or username in users_db:
        return jsonify({"success": False, "message": "Username already exists or invalid."}), 400

    users_db[username] = {
        "password": data.get("password", "1234"),
        "name": data.get("name", username),
        "student_id": data.get("student_id", "STU-NEW"),
        "calorie_goal": int(data.get("calorie_goal", 2000)),
        "start_weight": float(data.get("weight", 70.0)),
        "target_weight": float(data.get("target_weight", 65.0)),
        "height_cm": float(data.get("height", 170.0)),
        "points": 20,  # Welcome points
        "food_logs": [],
        "workout_logs": [],
        "weight_logs": [{"date": datetime.now().strftime("%Y-%m-%d"), "weight": float(data.get("weight", 70.0))}]
    }
    session["user"] = username
    return jsonify({"success": True})


@app.route("/api/logout", methods=["POST"])
def logout():
    session.pop("user", None)
    return jsonify({"success": True})


@app.route("/api/dashboard", methods=["GET"])
def get_dashboard():
    username = session.get("user")
    if not username or username not in users_db:
        return jsonify({"authenticated": False}), 401

    user = users_db[username]
    summary = compute_dashboard_summary(user)
    return jsonify({
        "authenticated": True,
        "profile": {
            "username": username,
            "name": user["name"],
            "student_id": user["student_id"],
            "start_weight": user["start_weight"],
            "target_weight": user["target_weight"],
            "height_cm": user["height_cm"]
        },
        "summary": summary,
        "food_logs": user["food_logs"],
        "workout_logs": user["workout_logs"],
        "weight_logs": user["weight_logs"]
    })


@app.route("/api/log_food", methods=["POST"])
def log_food():
    username = session.get("user")
    if not username:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.json
    meal = data.get("meal", "Lunch")
    food_name = data.get("food_name", "Custom Meal")
    servings = float(data.get("servings", 1.0))
    zero_waste = bool(data.get("zero_waste", False))

    calories = estimate_food_calories(food_name, servings)
    earned_pts = calculate_student_eco_points(zero_waste, 0, 0)

    user = users_db[username]
    user["points"] += earned_pts
    user["food_logs"].append({
        "meal": meal,
        "food_name": food_name,
        "servings": servings,
        "calories": calories,
        "zero_waste": zero_waste,
        "points_earned": earned_pts,
        "time": datetime.now().strftime("%H:%M")
    })
    return jsonify({"success": True, "calories": calories, "points_earned": earned_pts})


@app.route("/api/log_workout", methods=["POST"])
def log_workout():
    username = session.get("user")
    if not username:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.json
    activity = data.get("activity", "Walking")
    duration = int(data.get("duration", 30))
    bottles_saved = int(data.get("bottles_saved", 0))

    user = users_db[username]
    summary = compute_dashboard_summary(user)
    burned = estimate_workout_calories(activity, duration, summary["current_weight"])
    earned_pts = calculate_student_eco_points(False, bottles_saved, duration)

    user["points"] += earned_pts
    user["workout_logs"].append({
        "activity": activity,
        "duration": duration,
        "calories_burned": burned,
        "bottles_saved": bottles_saved,
        "points_earned": earned_pts,
        "time": datetime.now().strftime("%H:%M")
    })
    return jsonify({"success": True, "calories_burned": burned, "points_earned": earned_pts})


@app.route("/api/log_weight", methods=["POST"])
def log_weight():
    username = session.get("user")
    if not username:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.json
    new_weight = float(data.get("weight"))
    user = users_db[username]
    user["weight_logs"].append({
        "date": datetime.now().strftime("%Y-%m-%d"),
        "weight": new_weight
    })
    user["points"] += 10  # Consistency points
    return jsonify({"success": True})


if __name__ == "__main__":
    app.run(debug=True, port=5000)