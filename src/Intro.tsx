import { useEffect, useState } from "react";
import { PLACE } from "./site";

const KEY = "naksha-intro";

/** Once per visit, and not with reduced motion. `?intro` forces it. */
function wanted() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return new URLSearchParams(location.search).has("intro") || !sessionStorage.getItem(KEY);
  } catch {
    return false;
  }
}

/** A floor plan draws itself, then the site opens. */
export default function Intro() {
  const [open, setOpen] = useState(wanted);

  const close = () => {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      /* private mode: the intro will just show again */
    }
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add("intro");
    const timer = setTimeout(close, 2600);
    return () => {
      clearTimeout(timer);
      document.documentElement.classList.remove("intro");
    };
  }, [open]);

  if (!open) return null;
  return (
    <div className="intro-screen" role="status" aria-label={`Loading ${PLACE.name}`}>
      <svg viewBox="0 0 320 240" aria-hidden>
        {/* Outer walls, inner walls, doors and furniture, then the dimension lines. */}
        <path pathLength="1" d="M20 30H300V210H20Z" />
        <path pathLength="1" style={{ animationDelay: "0.3s" }} d="M180 30V118M180 150V210M180 118H300M20 130H88M120 130H180" />
        <path pathLength="1" style={{ animationDelay: "0.6s" }} d="M88 130a32 32 0 0 1 32 32M180 118a32 32 0 0 1 32 32M40 45h110v34H40zM70 92h50v22H70zM205 44h75v55h-75zM34 160h30v36H34zM200 168h82v24h-82z" />
        <path pathLength="1" style={{ animationDelay: "0.9s" }} d="M20 18H300M20 12v12M300 12v12M310 30V210M304 30h12M304 210h12" />
      </svg>
      <p>{PLACE.name}</p>
      <button type="button" onClick={close}>Skip</button>
    </div>
  );
}
