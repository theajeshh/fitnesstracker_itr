import { useEffect, useRef, useState } from "react";
import anime from "animejs";
import { ArrowLeft, ArrowRight, X } from "lucide-react";

const STEPS = [
  {
    target: "welcome",
    title: "Your daily overview",
    description: "Start here for a quick check-in and a short daily coaching tip.",
  },
  {
    target: "calorie-summary",
    title: "Calories at a glance",
    description: "This ring shows what remains after food and exercise are included.",
  },
  {
    target: "quick-actions",
    title: "Log as you go",
    description: "Use these shortcuts to record a meal or workout. You can also add custom entries.",
  },
  {
    target: "daily-stats",
    title: "Your daily stats",
    description: "Track eco points, saved bottles, weight, and zero-waste meals here.",
  },
  {
    target: "navigation",
    title: "Explore FitTrack",
    description: "Use the navigation to open your logs, progress chart, and profile.",
  },
  {
    target: "account-controls",
    title: "Make it yours",
    description: "Switch themes, reopen this guide whenever you need it, and see your account.",
  },
];

export function GuidedTour({ open, onClose }) {
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState(null);
  const cardRef = useRef(null);
  const step = STEPS[index];

  useEffect(() => {
    if (!open) return;
    setIndex(0);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    const selector = step.target === "navigation"
      ? window.matchMedia("(max-width: 640px)").matches ? ".tabbar" : ".side-links"
      : `[data-tour="${step.target}"]`;
    const target = document.querySelector(selector);
    if (!target) {
      setRect(null);
      return undefined;
    }

    const bounds = target.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
      target.scrollIntoView({
        block: "center",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    }

    const updateRect = () => {
      const current = target.getBoundingClientRect();
      setRect({
        left: current.left - 8,
        top: current.top - 8,
        width: current.width + 16,
        height: current.height + 16,
        bottom: current.bottom + 8,
      });
    };
    const frame = requestAnimationFrame(updateRect);
    const timeout = window.setTimeout(updateRect, 420);
    window.addEventListener("resize", updateRect);
    window.addEventListener("scroll", updateRect, true);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect, true);
    };
  }, [index, open, step.target]);

  useEffect(() => {
    if (!open || !rect || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !cardRef.current) {
      return undefined;
    }
    const animation = anime({
      targets: cardRef.current,
      opacity: [0, 1],
      translateY: [8, 0],
      duration: 220,
      easing: "easeOutCubic",
    });
    return () => animation.pause();
  }, [Boolean(rect), index, open]);

  useEffect(() => {
    if (!open) return undefined;
    function onKeyDown(event) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") setIndex((current) => Math.min(current + 1, STEPS.length - 1));
      if (event.key === "ArrowLeft") setIndex((current) => Math.max(current - 1, 0));
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, open]);

  if (!open || !rect) return null;

  const width = Math.min(340, window.innerWidth - 32);
  const left = Math.min(
    Math.max(16, rect.left + rect.width / 2 - width / 2),
    window.innerWidth - width - 16,
  );
  const estimatedHeight = 220;
  const top = rect.bottom + estimatedHeight + 16 <= window.innerHeight
    ? rect.bottom + 16
    : Math.max(16, rect.top - estimatedHeight - 16);

  return (
    <div className="tour-overlay">
      <div
        className="tour-spotlight"
        style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}
      />
      <section
        className="tour-card"
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        style={{ left, top, width }}
      >
        <button className="tour-close" type="button" onClick={onClose} aria-label="Close guide">
          <X size={17} />
        </button>
        <p className="kicker">FitTrack guide · {index + 1} of {STEPS.length}</p>
        <h2 id="tour-title">{step.title}</h2>
        <p className="tour-description">{step.description}</p>
        <div className="tour-actions">
          <button type="button" className="tour-skip" onClick={onClose}>Skip guide</button>
          <div>
            <button
              type="button"
              className="tour-step"
              onClick={() => setIndex((current) => Math.max(current - 1, 0))}
              disabled={index === 0}
              aria-label="Previous guide step"
            >
              <ArrowLeft size={17} />
            </button>
            <button
              type="button"
              className="tour-step"
              onClick={() => index === STEPS.length - 1 ? onClose() : setIndex((current) => current + 1)}
              aria-label={index === STEPS.length - 1 ? "Finish guide" : "Next guide step"}
            >
              {index === STEPS.length - 1 ? <X size={17} /> : <ArrowRight size={17} />}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
