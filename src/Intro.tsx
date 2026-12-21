import { useEffect, useRef, useState } from "react";
import { PLACE } from "./site";

const KEY = "naksha-intro";
/** Fired when the opening screen is gone. */
export const INTRO_DONE = "naksha-intro-done";
/** Seconds in the film when the next word lights up, and when the name appears. */
const STEPS = [1.35, 2.3, 3.45, 4.6];
const WORDS = ["Plan", "Build", "Paint", "Furnish"];

/** Once per visit, and not with reduced motion. `?intro` forces it. */
function wanted() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return new URLSearchParams(location.search).has("intro") || !sessionStorage.getItem(KEY);
  } catch {
    return false;
  }
}

/** Decided once, so the room behind knows whether the visitor is about to watch the film. */
export const showsIntro = wanted();

/** True when the visitor asked the browser to save data, so no film is fetched. */
const savingData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/**
 * A floor plan is drawn, the walls rise, they are painted and the room is furnished, then the
 * site opens. The film is a video drawn from the site's own 3D room (src/room/film.ts).
 * If it cannot play, a drawn floor plan stands in.
 */
export default function Intro() {
  const [open, setOpen] = useState(showsIntro);
  const [drawn, setDrawn] = useState(savingData);
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const playing = useRef(false);

  const close = () => {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      /* private mode: the intro will just show again */
    }
    setOpen(false);
    document.documentElement.dataset.introDone = "";
    dispatchEvent(new Event(INTRO_DONE));
  };

  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add("intro");
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("keydown", key);
    return () => {
      removeEventListener("keydown", key);
      document.documentElement.classList.remove("intro");
    };
  }, [open]);

  // The film: start it, follow it, and give up on it if it does not start soon.
  useEffect(() => {
    if (!open || drawn || leaving) return;
    const film = video.current!;
    film.muted = true;
    film.play().catch(() => setDrawn(true));
    let frame = requestAnimationFrame(function follow() {
      setStep(STEPS.filter((at) => film.currentTime >= at).length);
      frame = requestAnimationFrame(follow);
    });
    const slow = setTimeout(() => !playing.current && setDrawn(true), 2500);
    const stuck = setTimeout(() => setLeaving(true), 10000);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(slow);
      clearTimeout(stuck);
    };
  }, [open, drawn, leaving]);

  useEffect(() => {
    if (!open || !drawn) return;
    const timer = setTimeout(() => setLeaving(true), 2300);
    return () => clearTimeout(timer);
  }, [open, drawn]);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(close, 450);
    return () => clearTimeout(timer);
  }, [leaving]);

  if (!open) return null;
  return (
    <div className="intro-screen" data-leaving={leaving || undefined} role="status" aria-label={`Loading ${PLACE.name}`}>
      {drawn ? (
        <div className="intro-drawn">
          <svg viewBox="0 0 320 240" aria-hidden>
            {/* Outer walls, inner walls, doors and furniture, then the dimension lines. */}
            <path pathLength="1" d="M20 30H300V210H20Z" />
            <path pathLength="1" style={{ animationDelay: "0.3s" }} d="M180 30V118M180 150V210M180 118H300M20 130H88M120 130H180" />
            <path pathLength="1" style={{ animationDelay: "0.6s" }} d="M88 130a32 32 0 0 1 32 32M180 118a32 32 0 0 1 32 32M40 45h110v34H40zM70 92h50v22H70zM205 44h75v55h-75zM34 160h30v36H34zM200 168h82v24h-82z" />
            <path pathLength="1" style={{ animationDelay: "0.9s" }} d="M20 18H300M20 12v12M300 12v12M310 30V210M304 30h12M304 210h12" />
          </svg>
          <p className="intro-name">{PLACE.name}</p>
        </div>
      ) : (
        <div className="intro-stage">
          <video
            ref={video}
            src={`${import.meta.env.BASE_URL}intro.mp4`}
            muted
            playsInline
            preload="auto"
            aria-hidden
            onPlaying={() => (playing.current = true)}
            onEnded={() => setLeaving(true)}
            onError={() => setDrawn(true)}
          />
          <div className="intro-words" aria-hidden>
            <ol data-hidden={step === 4 || undefined}>
              {WORDS.map((word, i) => <li key={word} data-on={i === step || undefined} data-done={i < step || undefined}>{word}</li>)}
            </ol>
            <p className="intro-name" data-on={step === 4 || undefined}>{PLACE.name}</p>
          </div>
        </div>
      )}
      <button type="button" onClick={close}>Skip</button>
    </div>
  );
}
