import { useState } from "react";
import { request } from "../api";
import { useAuth } from "../auth";
import { WeightChart } from "../components/WeightChart";
import { useToast } from "../toast";

export function ProgressPage() {
  const { dashboard, setDashboard } = useAuth();
  const push = useToast();
  const { body, weight_logs: logs } = dashboard;
  const [weight, setWeight] = useState(String(body.current_weight));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const delta = (body.current_weight - body.start_weight).toFixed(1);
  const toGoal = (body.current_weight - body.target_weight).toFixed(1);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const result = await request("/api/weight", {
      method: "POST",
      body: { weight: Number(weight) },
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setDashboard(result.data.dashboard);
    push({ title: "Weight logged", detail: `${result.data.entry.weight} kg · +10 pts` });
  }

  return (
    <div className="stack">
      <header className="page-head">
        <div>
          <p className="kicker">Body trend</p>
          <h1>Weight progress</h1>
          <p className="lede">
            {Number(delta) === 0 ? "Holding your start weight." : `${delta} kg from the day you started.`}
            {" "}{toGoal} kg from the target.
          </p>
        </div>
      </header>

      <section className="stat-grid three">
        <article className="panel stat"><p>Start</p><strong>{body.start_weight} kg</strong></article>
        <article className="panel stat"><p>Now</p><strong>{body.current_weight} kg</strong><span>BMI {body.bmi} · {body.bmi_label}</span></article>
        <article className="panel stat"><p>Target</p><strong>{body.target_weight} kg</strong></article>
      </section>

      <section className="panel chart-panel">
        <div className="panel-head">
          <h2>History</h2>
          <form className="inline-form" onSubmit={submit}>
            <input type="number" step="0.1" min="30" max="250" value={weight} onChange={(event) => setWeight(event.target.value)} aria-label="Weight in kilograms" />
            <button className="primary-btn" disabled={busy}>{busy ? "Saving…" : "Log kg"}</button>
          </form>
        </div>
        {error && <p className="form-error">{error}</p>}
        <WeightChart logs={logs} target={body.target_weight} />
      </section>
    </div>
  );
}
