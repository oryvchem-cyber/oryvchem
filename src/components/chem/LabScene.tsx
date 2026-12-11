/**
 * Hero illustration: laboratory glassware (Erlenmeyer flask, beaker, test tubes) under a floating
 * benzene / skeletal-formula network, drawn as glowing line art on the navy hex grid.
 * Pure SVG + CSS (transform/opacity animations only), so it stays light and crisp on every screen.
 * Decorative only.
 */
const FORMULAS: [string, number, number][] = [
  ["C₆H₆", 70, 92],
  ["Al₂(SO₄)₃", 398, 64],
  ["TiO₂", 470, 300],
  ["SiO₂", 40, 360],
  ["CaCO₃", 420, 520],
  ["C₁₀H₉NO₂", 22, 520],
];

/** glassware=false draws only the molecule and formulas, for use over a photo that already shows the flasks. */
export function LabScene({ glassware = true }: { glassware?: boolean }) {
  return (
    <svg className="lab" viewBox="0 0 520 600" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="lq" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#22d3ee" stopOpacity="0.85" />
          <stop offset="1" stopColor="#1d4ed8" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="lqg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f5b83d" stopOpacity="0.8" />
          <stop offset="1" stopColor="#b9771a" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9be7ff" stopOpacity="0.22" />
          <stop offset="0.5" stopColor="#9be7ff" stopOpacity="0.04" />
          <stop offset="1" stopColor="#9be7ff" stopOpacity="0.16" />
        </linearGradient>
        <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#22d3ee" stopOpacity="0.35" />
          <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
        <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <clipPath id="flaskIn"><path d="M232 268 L232 330 L150 486 Q142 504 162 508 L378 508 Q398 504 390 486 L308 330 L308 268 Z" /></clipPath>
        <clipPath id="beakerIn"><path d="M372 400 L372 512 Q372 522 382 522 L470 522 Q480 522 480 512 L480 400 Z" /></clipPath>
      </defs>

      {glassware && (<>
      {/* bench glow + reflection grid */}
      <ellipse cx="270" cy="520" rx="230" ry="40" fill="url(#halo)" />
      <g className="lab-grid">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <line key={i} x1={40 + i * 75} y1="528" x2={10 + i * 85} y2="590" />
        ))}
        <line x1="30" y1="540" x2="510" y2="540" /><line x1="15" y1="565" x2="515" y2="565" />
      </g>

      </>)}

      {/* molecular network, floating */}
      <g className="lab-mol" filter="url(#glow)">
        <g className="lab-spin">
          <polygon points="270,70 304,90 304,130 270,150 236,130 236,90" className="lab-bond" />
          <circle cx="270" cy="110" r="22" className="lab-bond lab-soft" />
        </g>
        <line x1="304" y1="90" x2="346" y2="66" className="lab-bond" />
        <line x1="346" y1="66" x2="384" y2="90" className="lab-bond" />
        <line x1="384" y1="90" x2="384" y2="132" className="lab-bond" />
        <line x1="236" y1="130" x2="196" y2="152" className="lab-bond" />
        <line x1="196" y1="152" x2="158" y2="130" className="lab-bond" />
        <line x1="158" y1="130" x2="120" y2="152" className="lab-bond" />
        <line x1="270" y1="70" x2="270" y2="30" className="lab-bond" />
        {([[346, 66], [384, 90], [384, 132], [196, 152], [158, 130], [120, 152], [270, 30]] as [number, number][]).map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i === 2 ? 6 : 4.2} className={i === 2 ? "lab-node lab-node-gold" : "lab-node"} />
        ))}
        <text x="392" y="138" className="lab-atom">O</text>
        <text x="276" y="26" className="lab-atom">N</text>
      </g>

      {glassware && (<>
      {/* test tubes in a rack */}
      <g className="lab-rack">
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${62 + i * 34} 330)`}>
            <rect x="0" y="0" width="20" height="150" rx="10" className="lab-glass" />
            <rect x="2" y={60 + i * 18} width="16" height={88 - i * 18} rx="8" fill={i === 1 ? "url(#lqg)" : "url(#lq)"} className="lab-liquid" />
            <rect x="-3" y="-4" width="26" height="6" rx="3" className="lab-rim" />
          </g>
        ))}
        <rect x="48" y="420" width="120" height="8" rx="3" className="lab-rim" />
        <rect x="48" y="478" width="120" height="8" rx="3" className="lab-rim" />
      </g>

      {/* Erlenmeyer flask */}
      <g className="lab-flask">
        <path d="M228 262 L228 330 L146 486 Q136 512 164 514 L376 514 Q404 512 394 486 L312 330 L312 262" className="lab-glass" />
        <rect x="222" y="252" width="96" height="14" rx="5" className="lab-rim" />
        <g clipPath="url(#flaskIn)">
          <path className="lab-wave" d="M120 420 Q170 408 220 420 T320 420 T420 420 L420 520 L120 520 Z" fill="url(#lq)" />
          {[[230, 480, 0], [270, 470, 1.2], [300, 492, 2.1], [250, 500, 0.6], [330, 476, 1.7]].map(([x, y, d], i) => (
            <circle key={i} cx={x} cy={y} r={i % 2 ? 4 : 6} className="lab-bubble" style={{ animationDelay: `${d}s` }} />
          ))}
        </g>
        {[360, 400, 440].map((y) => (
          <line key={y} x1={y === 400 ? 200 : 214} y1={y} x2={y === 400 ? 226 : 230} y2={y} className="lab-tick" transform={`translate(${(y - 360) * -0.45} 0)`} />
        ))}
        <path d="M244 300 L244 336 L176 470" className="lab-shine" />
      </g>

      {/* beaker */}
      <g className="lab-beaker">
        <path d="M366 392 L370 512 Q370 526 384 526 L468 526 Q482 526 482 512 L486 392 L496 384" className="lab-glass" />
        <g clipPath="url(#beakerIn)">
          <rect x="360" y="452" width="140" height="80" fill="url(#lqg)" className="lab-liquid" />
        </g>
        {[420, 444, 468, 492].map((y) => (
          <line key={y} x1="376" y1={y} x2={y % 48 === 12 ? 396 : 388} y2={y} className="lab-tick" />
        ))}
      </g>

      </>)}

      {/* floating formulas */}
      <g className="lab-formulas">
        {FORMULAS.map(([f, x, y], i) => (
          <text key={f} x={x} y={y} className="lab-formula" style={{ animationDelay: `${i * 0.9}s` }}>{f}</text>
        ))}
      </g>
    </svg>
  );
}
