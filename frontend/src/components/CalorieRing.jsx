export function CalorieRing({ remaining, goal }) {
  const safeGoal = goal > 0 ? goal : 1;
  const ratio = Math.min(Math.max(remaining / safeGoal, 0), 1);
  const radius = 86;
  const circumference = 2 * Math.PI * radius;
  const over = remaining < 0;

  return (
    <div className={`ring-wrap ${over ? "is-over" : ""}`}>
      <svg viewBox="0 0 220 220" className="ring" aria-hidden="true">
        <circle className="ring-track" cx="110" cy="110" r={radius} />
        <circle
          className="ring-value"
          cx="110"
          cy="110"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - (over ? 1 : ratio))}
        />
      </svg>
      <div className="ring-copy">
        <span>{over ? "Over" : "Left"}</span>
        <strong>{Math.abs(remaining).toLocaleString()}</strong>
        <em>kcal</em>
      </div>
    </div>
  );
}
