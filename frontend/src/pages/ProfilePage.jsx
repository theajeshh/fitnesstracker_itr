import { Droplets, Leaf, Trophy } from "lucide-react";
import { useAuth } from "../auth";

export function ProfilePage() {
  const { dashboard } = useAuth();
  const { profile, body, eco, food_logs: foods, workout_logs: workouts } = dashboard;

  return (
    <div className="stack">
      <header className="page-head">
        <div>
          <p className="kicker">Athlete card</p>
          <h1>{profile.name}</h1>
          <p className="lede">{profile.username} · {profile.email} · {profile.contact}</p>
        </div>
      </header>

      <section className="profile-hero panel">
        <div className="avatar xl">{initials(profile.name)}</div>
        <div className="profile-metrics">
          <div><span>Height</span><strong>{profile.height_cm} cm</strong></div>
          <div><span>Daily goal</span><strong>{profile.calorie_goal} kcal</strong></div>
          <div><span>Weight path</span><strong>{body.start_weight} → {body.target_weight} kg</strong></div>
          <div><span>BMI</span><strong>{body.bmi} {body.bmi_label}</strong></div>
        </div>
      </section>

      <section className="panel interest-panel">
        <div className="panel-head"><h2>Your interests</h2></div>
        <div className="interest-tags">
          {profile.interests.map((interest) => <span className="interest-tag" key={interest}>{interest}</span>)}
        </div>
      </section>

      <section className="split">
        <article className="panel">
          <div className="panel-head"><h2><Trophy size={18} /> How points work</h2></div>
          <ul className="rules">
            <li><Leaf size={16} /> Every log starts at 5 points.</li>
            <li><Leaf size={16} /> A finished plate with zero waste adds 15.</li>
            <li><Droplets size={16} /> Each reusable bottle adds 10.</li>
            <li><Trophy size={16} /> Workouts of 30 minutes or more add 10.</li>
            <li><Trophy size={16} /> Logging weight adds 10.</li>
          </ul>
          <p className="points-total">{eco.points} total points</p>
        </article>
        <article className="panel">
          <div className="panel-head"><h2>All sessions</h2></div>
          <ul className="entries">
            {foods.length === 0 && workouts.length === 0 && <li className="empty">Logs will collect here.</li>}
            {foods.map((item) => (
              <li key={`${item.date}-${item.time}-${item.food_name}`}>
                <div>
                  <strong>{item.food_name}</strong>
                  <span>{item.date} · {item.meal} · {item.zero_waste ? "zero waste" : "standard"}</span>
                </div>
                <b>{item.calories} kcal</b>
              </li>
            ))}
            {workouts.map((item) => (
              <li key={`${item.date}-${item.time}-${item.activity}`}>
                <div>
                  <strong>{item.activity}</strong>
                  <span>{item.date} · {item.duration} min · MET {item.met} · {item.bottles_saved} bottles</span>
                </div>
                <b>{item.calories_burned} kcal</b>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </div>
  );
}

function initials(name) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}
