"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type LabLabels = {
  pour: string;
  powder: string;
  react: string;
  reset: string;
  idle: string;
  pouring: string;
  adding: string;
  reacting: string;
  done: string;
};

type Phase = "idle" | "pour" | "powder" | "react";

// Interior of the Erlenmeyer flask: the liquid surface sits at FLOOR - level * SPAN.
const FLOOR = 345;
const SPAN = 200;
const GRAINS = Array.from({ length: 22 }, (_, i) => ({ x: 314 + ((i * 37) % 22), d: (i * 0.071) % 0.9, r: 1.6 + (i % 3) * 0.7 }));
const BUBBLES = Array.from({ length: 14 }, (_, i) => ({ x: 262 + ((i * 53) % 120), y: 330 - ((i * 29) % 40), r: 2.5 + (i % 4), d: (i * 0.37) % 3 }));

/**
 * A small working bench: pour a solution into the Erlenmeyer flask, tip in a powder, then run the reaction
 * (colour change, glow, bubbling, vapour). Plain SVG + CSS transitions driven by React state: no animation
 * library, and with reduced motion the same steps just jump to their end state.
 */
export function LabExperiment({ labels, autoplay = true }: { labels: LabLabels; autoplay?: boolean }) {
  const [level, setLevel] = useState(0.18);
  const [powder, setPowder] = useState(0);
  const [beaker, setBeaker] = useState(1);
  const [reacted, setReacted] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [stream, setStream] = useState(false);
  const timers = useRef<number[]>([]);
  const touched = useRef(false);
  const autoplayed = useRef(false);
  const root = useRef<HTMLDivElement>(null);

  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const pour = useCallback(
    (then?: () => void) => {
      if (phase !== "idle") return;
      setPhase("pour");
      later(450, () => {
        setStream(true);
        setLevel((l) => Math.min(0.92, l + 0.36));
        setBeaker((b) => Math.max(0.12, b - 0.3));
      });
      later(2300, () => setStream(false));
      later(2900, () => {
        setPhase("idle");
        then?.();
      });
    },
    [phase],
  );

  const addPowder = () => {
    if (phase !== "idle") return;
    touched.current = true;
    setPhase("powder");
    later(500, () => setPowder((p) => Math.min(1, p + 0.5)));
    later(2600, () => setPhase("idle"));
  };

  const react = () => {
    if (phase !== "idle") return;
    touched.current = true;
    const run = () => {
      setPhase("react");
      setReacted(true);
      later(900, () => setPowder(0));
      later(4200, () => setPhase("idle"));
    };
    if (level < 0.3) pour(run);
    else run();
  };

  const reset = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    touched.current = true;
    setPhase("idle");
    setStream(false);
    setLevel(0.18);
    setPowder(0);
    setBeaker(1);
    setReacted(false);
  };

  // First time the bench scrolls into view, pour once on its own so visitors see what it does.
  useEffect(() => {
    if (!autoplay || autoplayed.current || !root.current || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          io.disconnect();
          if (autoplayed.current) return;
          autoplayed.current = true;
          window.setTimeout(() => !touched.current && pour(), 700);
        }
      },
      { threshold: 0.5 },
    );
    io.observe(root.current);
    return () => io.disconnect();
  }, [autoplay, pour]);

  const surface = FLOOR - level * SPAN;
  const status = { idle: reacted ? labels.done : labels.idle, pour: labels.pouring, powder: labels.adding, react: labels.reacting }[phase];
  const busy = phase !== "idle";

  return (
    <div ref={root} className={`labx phase-${phase}${reacted ? " reacted" : ""}`}>
      <svg className="labx-svg" viewBox="0 -78 520 458" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="lx-flask">
            <path d="M303 122 L303 191 L236 331 Q231 344 244 345 L396 345 Q409 344 404 331 L337 191 L337 122 Z" />
          </clipPath>
          <clipPath id="lx-beaker">
            <path d="M197 62 L202 150 Q202 158 210 158 L292 158 Q300 158 300 150 L304 62 Z" />
          </clipPath>
          <linearGradient id="lx-glass" x1="0" x2="1">
            <stop offset="0" stopColor="#bdf3ff" stopOpacity="0.2" />
            <stop offset="0.45" stopColor="#bdf3ff" stopOpacity="0.03" />
            <stop offset="1" stopColor="#bdf3ff" stopOpacity="0.14" />
          </linearGradient>
          <linearGradient id="lx-stream" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--lx-a)" stopOpacity="0.95" />
            <stop offset="1" stopColor="var(--lx-a)" stopOpacity="0.55" />
          </linearGradient>
          <filter id="lx-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
          <radialGradient id="lx-halo" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="var(--lx-a)" stopOpacity="0.5" />
            <stop offset="1" stopColor="var(--lx-a)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* bench */}
        <ellipse className="labx-halo" cx="320" cy="350" rx="150" ry="26" fill="url(#lx-halo)" />
        <line x1="20" y1="350" x2="500" y2="350" className="labx-bench" />

        {/* test tubes, gently bubbling */}
        <g className="labx-rack">
          {["#22d3ee", "#f5b83d", "#3b82f6", "#a7f3d0"].map((c, i) => (
            <g key={c} transform={`translate(${40 + i * 30} 222)`}>
              <rect x="0" y="0" width="18" height="120" rx="9" className="labx-glass" />
              <clipPath id={`lx-tube${i}`}><rect x="2" y="2" width="14" height="116" rx="7" /></clipPath>
              <g clipPath={`url(#lx-tube${i})`}>
                <rect x="0" y={40 + i * 12} width="18" height="90" fill={c} opacity="0.75" />
                {[0, 1, 2].map((b) => (
                  <circle key={b} cx={6 + b * 3} cy="112" r={1.6 + b * 0.5} className="labx-tbub" style={{ animationDelay: `${i * 0.5 + b * 0.8}s` }} />
                ))}
              </g>
              <rect x="-3" y="-4" width="24" height="6" rx="3" className="labx-rim" />
            </g>
          ))}
          <rect x="30" y="300" width="132" height="7" rx="3" className="labx-rim" />
          <rect x="30" y="340" width="132" height="7" rx="3" className="labx-rim" />
        </g>

        {/* vapour above the neck */}
        <g className="labx-vapour" filter="url(#lx-blur)">
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${312 + i * 9} 112 C ${300 + i * 14} 90, ${336 - i * 8} 70, ${318 + i * 6} 40`} style={{ animationDelay: `${i * 0.7}s` }} />
          ))}
        </g>

        {/* Erlenmeyer flask */}
        <g className="labx-flask">
          <path d="M300 120 L300 190 L232 330 Q226 346 242 348 L398 348 Q414 346 408 330 L340 190 L340 120" className="labx-glass" />
          <g clipPath="url(#lx-flask)">
            {/* powder bed */}
            <rect x="220" y={FLOOR - powder * 26} width="200" height="40" className="labx-powder" />
            {/* liquid */}
            <g className="labx-liquid" style={{ transform: `translateY(${surface - 145}px)` }}>
              <path className="labx-wave" d="M180 145 Q215 137 250 145 T320 145 T390 145 T460 145 L460 420 L180 420 Z" />
              <rect x="180" y="150" width="280" height="270" className="labx-liquid-body" />
            </g>
            {level > 0.05 && BUBBLES.map((b, i) => (
              <circle key={i} cx={b.x} cy={b.y} r={b.r} className="labx-bub" style={{ animationDelay: `${b.d}s`, ["--rise" as string]: `${Math.max(30, b.y - surface - 6)}px` }} />
            ))}
          </g>
          <rect x="294" y="112" width="52" height="10" rx="4" className="labx-rim" />
          {[250, 280, 310].map((y) => (
            <line key={y} x1={y === 280 ? 262 : 270} y1={y} x2="284" y2={y} className="labx-tick" transform={`translate(${(y - 250) * -0.47} 0)`} />
          ))}
          <path d="M310 140 L310 196 L254 316" className="labx-shine" />
        </g>

        {/* the poured stream */}
        <line x1="306" y1="-4" x2="306" y2={surface} className={`labx-stream${stream ? " on" : ""}`} />

        {/* pouring beaker: held above the flask, tilts about its spout */}
        <g transform="translate(0 -70)">
        <g className="labx-beaker">
          <path d="M194 60 L199 152 Q199 162 209 162 L293 162 Q303 162 303 152 L306 62 L312 58" className="labx-glass" />
          <g clipPath="url(#lx-beaker)">
            <rect x="180" y={158 - beaker * 70} width="140" height="120" className="labx-beaker-liquid" />
          </g>
          {[90, 110, 130].map((y) => (
            <line key={y} x1="206" y1={y} x2="218" y2={y} className="labx-tick" />
          ))}
        </g>
        </g>

        {/* powder vial + falling grains */}
        <g transform="translate(0 -70)">
        <g className="labx-vial">
          <path d="M334 62 L334 132 Q334 140 342 140 L388 140 Q396 140 396 132 L396 62" className="labx-glass" />
          <rect x="336" y="96" width="58" height="42" rx="6" className="labx-powder" />
          <rect x="330" y="56" width="70" height="8" rx="3" className="labx-rim" />
        </g>
        </g>
        <g className="labx-grains">
          {GRAINS.map((g, i) => (
            <circle key={i} cx={g.x} cy="0" r={g.r} style={{ animationDelay: `${0.45 + g.d}s`, ["--fall" as string]: `${surface - 2}px` }} />
          ))}
        </g>
      </svg>

      <div className="labx-ui">
        <p className="labx-status" aria-live="polite"><span className="labx-led" />{status}</p>
        <div className="labx-btns">
          <button type="button" className="labx-btn" onClick={() => { touched.current = true; pour(); }} disabled={busy || level > 0.85}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h9l-1 4M6 4l1.5 15a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1L16 8" /><path d="M19 9v6" className="drip" /></svg>
            {labels.pour}
          </button>
          <button type="button" className="labx-btn" onClick={addPowder} disabled={busy || powder >= 1}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h8v5l-2 2v10H10V10L8 8z" /><circle cx="12" cy="14" r=".8" /><circle cx="11" cy="17" r=".8" /></svg>
            {labels.powder}
          </button>
          <button type="button" className="labx-btn gold" onClick={react} disabled={busy || reacted}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6M10 3v6L4.5 18.5A1.8 1.8 0 0 0 6 21h12a1.8 1.8 0 0 0 1.5-2.5L14 9V3" /><path d="M7.5 15h9" /></svg>
            {labels.react}
          </button>
          <button type="button" className="labx-btn ghost" onClick={reset} disabled={busy && phase !== "react"}>{labels.reset}</button>
        </div>
      </div>
    </div>
  );
}
