import { Droplets, Flame, Leaf, Scale, Target } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth";
import { CalorieRing } from "../components/CalorieRing";

export function DashboardPage() {
  const { dashboard } = useAuth();
  const { profile, today, body, eco, food_logs: foods, workout_logs: workouts } = dashboard;
  const todayFood = foods.filter((item) => item.date === today.date);
  const todayWork = workouts.filter((item) => item.date === today.date);
  const hour = new Date().getHours();
  const hello = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const coach = coachLine(today.remaining_cal, today.goal);

  return (
    <div className="stack">
      <header className="page-head" data-tour="welcome">
        <div>
          <p className="kicker">{today.date}</p>
          <h1>{hello}, {profile.name.split(" ")[0]}.</h1>
          <p className="lede">{coach}</p>
        </div>
        <div className="head-actions" data-tour="quick-actions">
          <Link className="primary-btn" to="/log?tab=food">Log a meal</Link>
          <Link className="ghost-btn" to="/log?tab=train">Log a workout</Link>
        </div>
      </header>

      <section className="hero-grid">
        <article className="panel hero-ring" data-tour="calorie-summary">
          <div>
            <p className="kicker">Today’s fuel</p>
            <h2>Calories</h2>
            <p className="muted">Remaining = goal − food + exercise</p>
          </div>
          <CalorieRing remaining={today.remaining_cal} goal={today.goal} />
        </article>
        <div className="equation">
          <Metric icon={Target} label="Goal" value={`${today.goal.toLocaleString()} kcal`} />
          <Metric icon={Flame} label="Food" value={`${today.food_cal.toLocaleString()} kcal`} tone="food" />
          <Metric icon={DumbbellMark} label="Burned" value={`${today.workout_cal.toLocaleString()} kcal`} tone="burn" />
        </div>
      </section>

      <section className="stat-grid" data-tour="daily-stats">
        <Stat icon={Leaf} label="Zero-waste meals" value={eco.zero_waste_meals} note="+15 pts each" />
        <Stat icon={Droplets} label="Bottles saved" value={eco.bottles_saved} note="+10 pts each" />
        <Stat icon={Scale} label="Weight" value={`${body.current_weight} kg`} note={`BMI ${body.bmi} · ${body.bmi_label}`} />
        <Stat icon={Target} label="Eco points" value={eco.points} note={`Target ${body.target_weight} kg`} />
      </section>

      <section className="split">
        <article className="panel">
          <div className="panel-head">
            <h2>Meals today</h2>
            <Link to="/log?tab=food">Add</Link>
          </div>
          <EntryList
            empty="Nothing logged yet. Breakfast is a good start."
            items={todayFood.map((item) => ({
              key: `${item.time}-${item.food_name}`,
              title: item.food_name,
              meta: `${item.meal} · ${item.servings}× ${item.zero_waste ? "· zero waste" : ""}`,
              value: `${item.calories} kcal`,
            }))}
          />
        </article>
        <article className="panel">
          <div className="panel-head">
            <h2>Training today</h2>
            <Link to="/log?tab=train">Add</Link>
          </div>
          <EntryList
            empty="No session yet. Even a 20 minute walk counts."
            items={todayWork.map((item) => ({
              key: `${item.time}-${item.activity}`,
              title: item.activity,
              meta: `${item.duration} min · ${item.bottles_saved} bottles`,
              value: `${item.calories_burned} kcal`,
            }))}
          />
        </article>
      </section>
    </div>
  );
}

function coachLine(remaining, goal) {
  if (remaining < 0) return "You are past today’s goal. A walk still adds points and burn.";
  if (remaining < goal * 0.25) return "Almost there. Keep the next meal smaller.";
  if (remaining > goal * 0.7) return "Plenty of room left. Log food as you eat it.";
  return "You are in a good range. Keep the session going.";
}

function Metric({ icon: Icon, label, value, tone }) {
  return (
    <article className={`panel metric ${tone || ""}`}>
      <Icon size={18} />
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

function DumbbellMark(props) {
  return (
    <svg viewBox="0 0 24 24" width={props.size || 18} height={props.size || 18} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M6 9v6M18 9v6M3 10v4M21 10v4M6 12h12" />
    </svg>
  );
}

function Stat({ icon: Icon, label, value, note }) {
  return (
    <article className="panel stat">
      <Icon size={18} />
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{note}</span>
    </article>
  );
}

function EntryList({ items, empty }) {
  if (!items.length) return <p className="empty">{empty}</p>;
  return (
    <ul className="entries">
      {items.map((item) => (
        <li key={item.key}>
          <div>
            <strong>{item.title}</strong>
            <span>{item.meta}</span>
          </div>
          <b>{item.value}</b>
        </li>
      ))}
    </ul>
  );
}
