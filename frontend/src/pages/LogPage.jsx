import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Droplets, Leaf, Minus, Plus } from "lucide-react";
import { request } from "../api";
import { useAuth } from "../auth";
import { FoodIcon, WorkoutIcon } from "../icons";
import { useToast } from "../toast";

const MEALS = ["Breakfast", "Lunch", "Dinner", "Snacks"];
const DURATIONS = [20, 30, 45, 60];

export function LogPage() {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "train" ? "train" : "food";
  const { dashboard, setDashboard } = useAuth();
  const push = useToast();
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    request("/api/catalog").then((result) => {
      if (result.ok) setCatalog(result.data);
    });
  }, []);

  return (
    <div className="stack">
      <header className="page-head">
        <div>
          <p className="kicker">Quick log</p>
          <h1>{tab === "food" ? "What did you eat?" : "What did you train?"}</h1>
          <p className="lede">Tap a card, set the amount, and save. Estimates update before you commit.</p>
        </div>
      </header>

      <div className="seg" role="tablist">
        <button className={tab === "food" ? "on" : ""} onClick={() => setParams({ tab: "food" })}>Fuel</button>
        <button className={tab === "train" ? "on" : ""} onClick={() => setParams({ tab: "train" })}>Train</button>
      </div>

      {!catalog ? <p className="empty">Loading the gym board…</p> : tab === "food" ? (
        <FoodForm
          catalog={catalog}
          dashboard={dashboard}
          setDashboard={setDashboard}
          push={push}
          error={error}
          setError={setError}
        />
      ) : (
        <TrainForm
          catalog={catalog}
          dashboard={dashboard}
          setDashboard={setDashboard}
          push={push}
          error={error}
          setError={setError}
        />
      )}
    </div>
  );
}

function FoodForm({ catalog, dashboard, setDashboard, push, error, setError }) {
  const [meal, setMeal] = useState("Lunch");
  const [selected, setSelected] = useState(catalog.foods[0].id);
  const [customMode, setCustomMode] = useState(false);
  const [custom, setCustom] = useState("");
  const [customCalories, setCustomCalories] = useState(String(catalog.custom_food_calories));
  const [servings, setServings] = useState(1);
  const [zeroWaste, setZeroWaste] = useState(true);
  const [busy, setBusy] = useState(false);
  const food = catalog.foods.find((item) => item.id === selected) || catalog.foods[0];
  const name = customMode ? custom.trim() || "Custom meal" : food.name;
  const estimate = useMemo(() => {
    const base = customMode ? Number(customCalories) || 0 : food.calories;
    return Math.round(base * servings);
  }, [customMode, customCalories, food.calories, servings]);
  const points = 5 + (zeroWaste ? 15 : 0);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const result = await request("/api/food", {
      method: "POST",
      body: {
        meal,
        food_name: name,
        servings,
        zero_waste: zeroWaste,
        ...(customMode ? { calories_per_serving: Number(customCalories) } : {}),
      },
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setDashboard(result.data.dashboard);
    setCustom("");
    setCustomMode(false);
    push({ title: "Meal logged", detail: `${name} · ${result.data.entry.calories} kcal · +${result.data.entry.points_earned} pts` });
  }

  const today = dashboard.food_logs.filter((item) => item.date === dashboard.today.date);

  return (
    <form className="log-layout" onSubmit={submit}>
      <div className="stack">
        <div className="chip-row">
          {MEALS.map((item) => (
            <button type="button" key={item} className={meal === item ? "chip on" : "chip"} onClick={() => setMeal(item)}>
              {item}
            </button>
          ))}
        </div>
        <div className="choice-grid">
          {catalog.foods.map((item) => (
            <button
              type="button"
              key={item.id}
              className={selected === item.id && !customMode ? "choice on" : "choice"}
              onClick={() => {
                setSelected(item.id);
                setCustomMode(false);
                setCustom("");
              }}
            >
              <FoodIcon id={item.icon} />
              <strong>{item.name}</strong>
              <span>{item.calories} kcal · {item.tag}</span>
            </button>
          ))}
          <button
            type="button"
            className={customMode ? "choice on" : "choice"}
            onClick={() => setCustomMode(true)}
          >
            <FoodIcon id="custom" />
            <strong>Custom food</strong>
            <span>Enter the food and calories</span>
          </button>
        </div>
        {customMode && (
          <div className="form-grid custom-fields">
            <label className="block-field">
              Food name
              <input value={custom} onChange={(event) => setCustom(event.target.value)} placeholder="e.g. Homemade smoothie" maxLength={80} required />
            </label>
            <label className="block-field">
              Calories per serving
              <input type="number" min="1" max="5000" value={customCalories} onChange={(event) => setCustomCalories(event.target.value)} required />
            </label>
          </div>
        )}
      </div>
      <aside className="panel log-side">
        <p className="kicker">{meal}</p>
        <h2>{name}</h2>
        <p className="estimate">{estimate}<span> kcal</span></p>
        <div className="stepper">
          <button type="button" onClick={() => setServings((value) => Math.max(0.5, roundHalf(value - 0.5)))} aria-label="Fewer servings"><Minus size={16} /></button>
          <strong>{servings}×</strong>
          <button type="button" onClick={() => setServings((value) => Math.min(10, roundHalf(value + 0.5)))} aria-label="More servings"><Plus size={16} /></button>
        </div>
        <button type="button" className={zeroWaste ? "toggle on" : "toggle"} onClick={() => setZeroWaste((value) => !value)}>
          <Leaf size={16} />
          Zero food waste
          <em>+15 pts</em>
        </button>
        <p className="muted">This entry is worth about {points} eco points.</p>
        {error && <p className="form-error">{error}</p>}
        <button className="primary-btn" disabled={busy}>{busy ? "Saving…" : "Add meal"}</button>
        <TodayList items={today.map((item) => `${item.meal}: ${item.food_name}`)} empty="No meals yet today." />
      </aside>
    </form>
  );
}

function TrainForm({ catalog, dashboard, setDashboard, push, error, setError }) {
  const [selectedActivity, setSelectedActivity] = useState(catalog.workouts[1].name);
  const [customMode, setCustomMode] = useState(false);
  const [customActivity, setCustomActivity] = useState("");
  const [customMet, setCustomMet] = useState(String(catalog.custom_met));
  const [duration, setDuration] = useState(30);
  const [bottles, setBottles] = useState(1);
  const [busy, setBusy] = useState(false);
  const activity = customMode ? customActivity.trim() || "Custom workout" : selectedActivity;
  const workout = customMode
    ? { met: Number(customMet) || 0, intensity: "Custom", icon: "custom" }
    : catalog.workouts.find((item) => item.name === activity) || catalog.workouts[0];
  const weight = dashboard.body.current_weight;
  const burned = Math.round(workout.met * weight * (duration / 60));
  const points = 5 + bottles * 10 + (duration >= 30 ? 10 : 0);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const result = await request("/api/workouts", {
      method: "POST",
      body: { activity, duration, bottles_saved: bottles, ...(customMode ? { met: Number(customMet) } : {}) },
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setDashboard(result.data.dashboard);
    setCustomActivity("");
    setCustomMode(false);
    push({ title: "Session logged", detail: `${activity} · ${result.data.entry.calories_burned} kcal burned · +${result.data.entry.points_earned} pts` });
  }

  const today = dashboard.workout_logs.filter((item) => item.date === dashboard.today.date);

  return (
    <form className="log-layout" onSubmit={submit}>
      <div className="stack">
        <div className="choice-grid">
          {catalog.workouts.map((item) => (
            <button
              type="button"
              key={item.id}
              className={!customMode && selectedActivity === item.name ? "choice on" : "choice"}
              onClick={() => {
                setSelectedActivity(item.name);
                setCustomMode(false);
              }}
            >
              <WorkoutIcon id={item.icon} />
              <strong>{item.name}</strong>
              <span>{item.intensity} · MET {item.met}</span>
            </button>
          ))}
          <button
            type="button"
            className={customMode ? "choice on" : "choice"}
            onClick={() => setCustomMode(true)}
          >
            <WorkoutIcon id="custom" />
            <strong>Custom workout</strong>
            <span>Enter an activity and MET value</span>
          </button>
        </div>
        {customMode && (
          <div className="form-grid custom-fields">
            <label className="block-field">
              Activity
              <input value={customActivity} onChange={(event) => setCustomActivity(event.target.value)} placeholder="e.g. Swimming" maxLength={40} required />
            </label>
            <label className="block-field">
              MET value
              <input type="number" min="0.5" max="20" step="0.1" value={customMet} onChange={(event) => setCustomMet(event.target.value)} required />
            </label>
          </div>
        )}
      </div>
      <aside className="panel log-side">
        <p className="kicker">{workout.intensity}</p>
        <h2>{activity}</h2>
        <p className="estimate">{burned}<span> kcal</span></p>
        <p className="muted">MET {workout.met} × {weight} kg × {duration} min</p>
        <div className="chip-row">
          {DURATIONS.map((item) => (
            <button type="button" key={item} className={duration === item ? "chip on" : "chip"} onClick={() => setDuration(item)}>
              {item}m
            </button>
          ))}
        </div>
        <label className="block-field">
          Minutes
          <input type="range" min="5" max="120" value={duration} onChange={(event) => setDuration(Number(event.target.value))} />
        </label>
        <div className="stepper">
          <button type="button" onClick={() => setBottles((value) => Math.max(0, value - 1))} aria-label="Fewer bottles"><Minus size={16} /></button>
          <strong><Droplets size={14} /> {bottles}</strong>
          <button type="button" onClick={() => setBottles((value) => Math.min(10, value + 1))} aria-label="More bottles"><Plus size={16} /></button>
        </div>
        <p className="muted">Reusable bottles avoided. About {points} eco points.</p>
        {error && <p className="form-error">{error}</p>}
        <button className="primary-btn" disabled={busy}>{busy ? "Saving…" : "Add workout"}</button>
        <TodayList items={today.map((item) => `${item.activity} · ${item.duration} min`)} empty="No training yet today." />
      </aside>
    </form>
  );
}

function TodayList({ items, empty }) {
  return (
    <div className="today-mini">
      <p className="kicker">Today</p>
      {items.length === 0 ? <p className="muted">{empty}</p> : (
        <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
      )}
    </div>
  );
}

function roundHalf(value) {
  return Math.round(value * 2) / 2;
}
