import { createContext, useContext, useEffect, useState } from "react";
import { request } from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [dashboard, setDashboard] = useState(null);
  const [ready, setReady] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("fittrack-theme") === "light" ? "light" : "dark");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("fittrack-theme", theme);
  }, [theme]);

  async function refresh() {
    const result = await request("/api/dashboard");
    setDashboard(result.ok ? result.data : null);
    return result;
  }

  useEffect(() => {
    refresh().finally(() => setReady(true));
  }, []);

  return (
    <AuthContext.Provider value={{ dashboard, setDashboard, ready, refresh, theme, setTheme }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
