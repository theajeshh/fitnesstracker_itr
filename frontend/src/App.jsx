import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth";
import { Shell } from "./components/Shell";
import { AuthPage } from "./pages/AuthPage";
import { DashboardPage } from "./pages/DashboardPage";
import { LogPage } from "./pages/LogPage";
import { ProfilePage } from "./pages/ProfilePage";
import { ProgressPage } from "./pages/ProgressPage";

function Gate({ children, signedIn }) {
  const { ready, dashboard } = useAuth();
  if (!ready) {
    return (
      <div className="splash">
        <div className="mark">FT</div>
        <p>Warming up…</p>
      </div>
    );
  }
  const authed = Boolean(dashboard);
  if (signedIn && !authed) return <Navigate to="/login" replace />;
  if (!signedIn && authed) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Gate signedIn={false}><AuthPage mode="login" /></Gate>} />
      <Route path="/register" element={<Gate signedIn={false}><AuthPage mode="register" /></Gate>} />
      <Route element={<Gate signedIn><Shell><Outlet /></Shell></Gate>}>
        <Route index element={<DashboardPage />} />
        <Route path="log" element={<LogPage />} />
        <Route path="progress" element={<ProgressPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
