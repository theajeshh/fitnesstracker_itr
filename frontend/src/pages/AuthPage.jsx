import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Dumbbell, Flame, Leaf, Pause, Play } from "lucide-react";
import { request } from "../api";
import { useAuth } from "../auth";

const INTERESTS = ["Strength", "Cardio", "Nutrition", "Weight management", "Flexibility", "General wellness"];

export function AuthPage({ mode }) {
  const loginMode = mode === "login";
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const videoRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    username: loginMode ? "student1" : "",
    password: loginMode ? "pass123" : "",
    name: "",
    email: "",
    contact: "",
    interests: [],
    weight: "70",
    target_weight: "65",
    height: "170",
    calorie_goal: "2100",
  });

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) {
      setPaused(true);
      videoRef.current?.pause();
    }
  }, []);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function toggleInterest(interest) {
    setForm((current) => ({
      ...current,
      interests: current.interests.includes(interest)
        ? current.interests.filter((item) => item !== interest)
        : [...current.interests, interest],
    }));
  }

  function toggleVideo() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
      setPaused(false);
    } else {
      video.pause();
      setPaused(true);
    }
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (!loginMode && form.interests.length === 0) {
      setError("Choose at least one interest.");
      return;
    }
    setBusy(true);
    setError("");
    const path = loginMode ? "/api/auth/login" : "/api/auth/register";
    const body = loginMode
      ? { username: form.username, password: form.password }
      : {
          ...form,
          weight: Number(form.weight),
          target_weight: Number(form.target_weight),
          height: Number(form.height),
          calorie_goal: Number(form.calorie_goal),
        };
    const result = await request(path, { method: "POST", body });
    if (!result.ok) {
      setError(result.message);
      setBusy(false);
      return;
    }
    if (!loginMode) localStorage.setItem("fittrack-tour-pending", "1");
    await refresh();
    navigate("/");
  }

  return (
    <section className="auth-screen">
      <div className="auth-fallback" aria-hidden="true" />
      {!videoFailed && (
        <video
          ref={videoRef}
          className="auth-video"
          autoPlay
          muted
          loop
          playsInline
          onError={() => setVideoFailed(true)}
        >
          <source src="/media/login-loop.mp4" type="video/mp4" />
        </video>
      )}
      <div className="auth-scrim" />
      <div className="auth-grain" />

      <div className="auth-layout">
        <div className="auth-copy">
          <p className="kicker">Student fitness</p>
          <h1>Show up. Log it. Keep moving.</h1>
          <p className="lede">
            Calories, training, and zero-waste points in one place. Built for the days you actually train.
          </p>
          <ul className="auth-points">
            <li><Flame size={16} /> Daily calories that stay in range</li>
            <li><Dumbbell size={16} /> Workouts scored from your body weight</li>
            <li><Leaf size={16} /> Points for clean plates and reusable bottles</li>
          </ul>
        </div>

        <form className="auth-card" onSubmit={onSubmit}>
          <div className="auth-tabs">
            <Link to="/login" className={loginMode ? "on" : ""}>Sign in</Link>
            <Link to="/register" className={!loginMode ? "on" : ""}>Join</Link>
          </div>
          <h2>{loginMode ? "Back to training" : "Create your profile"}</h2>

          {!loginMode && (
            <div className="form-grid">
              <label>Full name<input name="name" value={form.name} onChange={update} required placeholder="Priya S" /></label>
              <label>Email<input name="email" type="email" value={form.email} onChange={update} required placeholder="you@example.com" autoComplete="email" /></label>
              <label>Contact number<input name="contact" type="tel" value={form.contact} onChange={update} required placeholder="+1 555 123 4567" autoComplete="tel" /></label>
            </div>
          )}
          <label>Username<input name="username" value={form.username} onChange={update} required autoComplete="username" /></label>
          <label>Password<input name="password" type="password" value={form.password} onChange={update} required autoComplete={loginMode ? "current-password" : "new-password"} /></label>

          {!loginMode && (
            <>
              <fieldset className="interest-field">
                <legend>What are you interested in?</legend>
                <div className="interest-options">
                  {INTERESTS.map((interest) => (
                    <label key={interest} className={form.interests.includes(interest) ? "interest-option on" : "interest-option"}>
                      <input
                        type="checkbox"
                        checked={form.interests.includes(interest)}
                        onChange={() => toggleInterest(interest)}
                      />
                      {interest}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="form-grid four">
                <label>Weight<input name="weight" type="number" step="0.1" value={form.weight} onChange={update} required /></label>
                <label>Target<input name="target_weight" type="number" step="0.1" value={form.target_weight} onChange={update} required /></label>
                <label>Height<input name="height" type="number" step="0.1" value={form.height} onChange={update} required /></label>
                <label>Calorie Goal<input name="calorie_goal" type="number" value={form.calorie_goal} onChange={update} required /></label>
              </div>
            </>
          )}

          {error && <p className="form-error">{error}</p>}
          <button className="primary-btn" type="submit" disabled={busy}>
            {busy ? "One sec…" : loginMode ? "Enter the gym" : "Start tracking"}
          </button>
          {loginMode && <p className="hint">Demo account <b>student1</b> / <b>pass123</b></p>}
        </form>
      </div>

      <div className="video-meta">
        <button type="button" className="video-toggle" onClick={toggleVideo}>
          {paused ? <Play size={14} /> : <Pause size={14} />}
          {paused ? "Play footage" : "Pause footage"}
        </button>
        <span>Footage: Tima Miroshnichenko / Pexels</span>
      </div>
    </section>
  );
}
