# FitTrack

FitTrack is a student fitness app for daily calories, workouts, weight, and eco-points. The interface is a React app. The API is a Flask service split into routers, controllers, services, and repositories. Configuration lives in environment variables, not in source code.

## What you can do

- Sign in or create a profile with email, contact number, fitness interests, calorie goal, height, and target weight.
- Log meals from a food board or a custom dish with custom calories per serving. Servings and a zero-waste toggle are on the same card.
- Log workouts (walk, run, cycle, weights, yoga, HIIT) or custom activities with a MET value, duration, and reusable bottles saved.
- See today’s remaining calories: **goal − food + exercise**.
- Track weight against a target, with BMI.
- Earn eco-points for logging, clean plates, bottles, longer workouts, and weigh-ins.
- Choose a persistent light or dark theme. Use the app on a phone or desktop; navigation adapts to the screen.
- New accounts get a one-time guided tour; reopen it any time from the help icon.

The sign-in screen plays a looping gym video (barbell squats). Footage is by [Tima Miroshnichenko](https://www.pexels.com/video/side-view-of-a-man-doing-barbell-squats-5319759/) on Pexels.

Demo account: `student1` / `pass123`

## Project layout

```
backend/
  .env                  local secrets (not committed)
  .env.example
  run.py                starts the API
  app/
    config.py           reads environment variables
    container.py        wires repositories and services
    models/             user and log records
    repositories/       in-memory users and the food/workout catalog
    services/           auth, calories, points, dashboard, tracking
    controllers/        HTTP handlers
    routers/            URL routes
frontend/
  src/                  React pages, shell, and styles
  public/media/         login background video
```

Accounts and logs are stored in memory and reset when the API process stops. Passwords are hashed with Werkzeug. This is a local demo, not a production database.

## Requirements

- Python 3.11 or newer
- Node.js 20 or newer

## Run it

Use two terminals.

**API**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# set SECRET_KEY in .env
python run.py
```

The API listens on `http://127.0.0.1:5050` (port 5000 is often taken by AirPlay on macOS).

**Web app**

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` to the Flask server, so the browser stays on one origin and the session cookie works.

## Environment

| Variable | Purpose |
| --- | --- |
| `SECRET_KEY` | Flask session signing key. Required. |
| `PORT` | API port. Default `5050`. |
| `DEBUG` | `true` reloads the API while you edit Python. |
| `CORS_ORIGINS` | Comma-separated origins allowed to call the API with cookies. |

Copy `backend/.env.example` to `backend/.env`. Do not commit `.env`.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Sign in |
| `POST` | `/api/auth/register` | Create an account and sign in |
| `POST` | `/api/auth/logout` | Clear the session |
| `GET` | `/api/dashboard` | Today’s calories, body stats, points, and logs |
| `GET` | `/api/catalog` | Food calories and workout MET values |
| `POST` | `/api/food` | Log a meal |
| `POST` | `/api/workouts` | Log a workout |
| `POST` | `/api/weight` | Log weight |
| `GET` | `/api/health` | API status |

Protected routes use the session cookie. A missing session returns `401`.

## How the numbers work

**Food.** Preset foods have a calorie value. Custom foods use the calories per serving entered with the log. Calories are `base × servings`.

**Workout.** Burned calories use MET × weight (kg) × hours. Custom activities use the MET value entered with the log; unmatched API activities without a custom MET use 4.5.

| Activity | MET |
| --- | --- |
| Walking | 3.5 |
| Weight training | 5.0 |
| Cycling | 6.5 |
| Running | 8.5 |
| HIIT | 9.0 |
| Yoga | 2.5 |

Weight is the latest logged weight.

**Remaining calories** are for the current day only: `calorie goal − food today + exercise today`.

**Eco-points**

- 5 points for logging a meal or a workout
- +15 for a zero-waste meal
- +10 for each reusable bottle
- +10 when a workout is 30 minutes or longer
- +10 for a weigh-in
- 20 welcome points on registration

**BMI** is weight (kg) / height (m)².
