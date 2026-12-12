import { useEffect, useRef, useState } from "react";
import anime from "animejs";
import { CircleHelp, ClipboardPlus, LayoutDashboard, LogOut, Menu, Moon, Sun, TrendingUp, UserRound, X } from "lucide-react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { request } from "../api";
import { useAuth } from "../auth";
import { GuidedTour } from "./GuidedTour";

const LINKS = [
  { to: "/", label: "Today", icon: LayoutDashboard, end: true },
  { to: "/log", label: "Log", icon: ClipboardPlus },
  { to: "/progress", label: "Progress", icon: TrendingUp },
  { to: "/profile", label: "Profile", icon: UserRound },
];

export function Shell({ children }) {
  const { dashboard, theme, setTheme } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [tourPending, setTourPending] = useState(false);
  const profile = dashboard.profile;
  const pageRef = useRef(null);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (localStorage.getItem("fittrack-tour-pending") !== "1") return;
    localStorage.removeItem("fittrack-tour-pending");
    setTourOpen(true);
  }, []);

  useEffect(() => {
    if (!tourPending || location.pathname !== "/") return;
    setTourPending(false);
    setTourOpen(true);
  }, [location.pathname, tourPending]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !pageRef.current) return;
    const animation = anime({
      targets: pageRef.current.querySelectorAll(".page-head, .panel, .seg, .choice"),
      opacity: [0, 1],
      translateY: [12, 0],
      delay: anime.stagger(35),
      duration: 420,
      easing: "easeOutCubic",
    });
    return () => animation.pause();
  }, [location.pathname]);

  async function signOut() {
    await request("/api/auth/logout", { method: "POST" });
    navigate("/login");
    window.location.reload();
  }

  function openTour() {
    if (location.pathname !== "/") {
      setTourPending(true);
      navigate("/");
      return;
    }
    setTourOpen(true);
  }

  return (
    <div className="app-shell">
      <aside className={open ? "sidenav open" : "sidenav"}>
        <div className="brand">
          <span className="mark">FT</span>
          <div>
            <strong>FitTrack</strong>
            <em>Train. Eat. Repeat.</em>
          </div>
          <button className="icon-btn close-nav" onClick={() => setOpen(false)} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>
        <nav className="side-links" data-tour="navigation">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className="side-link">
              <link.icon size={18} />
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="side-foot">
          <p className="kicker">Eco points</p>
          <strong className="points">{dashboard.eco.points}</strong>
          <button className="ghost-btn" onClick={signOut}>
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>
      {open && <button className="nav-scrim" aria-label="Close menu" onClick={() => setOpen(false)} />}

      <div className="workspace">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={18} />
          </button>
          <div className="topbar-actions" data-tour="account-controls">
            <button className="icon-btn guide-btn" onClick={openTour} aria-label="Open app guide" title="App guide">
              <CircleHelp size={18} />
            </button>
            <button
              className="icon-btn theme-btn"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="who">
              <span className="avatar">{initials(profile.name)}</span>
              <div>
                <strong>{profile.name}</strong>
                <em>{profile.username}</em>
              </div>
            </div>
          </div>
        </header>
        <main className="page" key={location.pathname} ref={pageRef}>
          {children}
        </main>
      </div>

      <nav className="tabbar" data-tour="navigation">
        {LINKS.map((link) => (
          <NavLink key={link.to} to={link.to} end={link.end} className="tab-link">
            <link.icon size={18} />
            {link.label}
          </NavLink>
        ))}
      </nav>
      <GuidedTour open={tourOpen} onClose={() => setTourOpen(false)} />
    </div>
  );
}

function initials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}
