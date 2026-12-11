/**
 * Line-art chemistry motifs, one per product category. Each one draws a real structure from that field
 * (kaolinite tetrahedra, water / aluminium, the LAS surfactant, a PVC chain, rutile TiO2, an azo dye,
 * indole-3-acetic acid...). Decorative: the category name and text carry the meaning.
 */
type Pt = [number, number];

const hexPts = (cx: number, cy: number, r: number, rot = 30): Pt[] =>
  Array.from({ length: 6 }, (_, i) => {
    const a = ((60 * i + rot) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
const poly = (p: Pt[]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

function Ring({ cx, cy, r = 22, aromatic = true, rot = 30 }: { cx: number; cy: number; r?: number; aromatic?: boolean; rot?: number }) {
  return (
    <g>
      <polygon points={poly(hexPts(cx, cy, r, rot))} className="ca-bond" />
      {aromatic && <circle cx={cx} cy={cy} r={r * 0.55} className="ca-bond ca-soft" />}
    </g>
  );
}
const Atom = ({ x, y, l, gold }: { x: number; y: number; l: string; gold?: boolean }) => (
  <g className={gold ? "ca-atom ca-gold" : "ca-atom"}>
    <circle cx={x} cy={y} r={9} />
    <text x={x} y={y + 3.6} textAnchor="middle">{l}</text>
  </g>
);
const Bond = ({ a, b, double }: { a: Pt; b: Pt; double?: boolean }) => {
  if (!double) return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="ca-bond" />;
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  const ox = (-dy / len) * 2.6, oy = (dx / len) * 2.6;
  return (
    <g>
      <line x1={a[0] + ox} y1={a[1] + oy} x2={b[0] + ox} y2={b[1] + oy} className="ca-bond" />
      <line x1={a[0] - ox} y1={a[1] - oy} x2={b[0] - ox} y2={b[1] - oy} className="ca-bond" />
    </g>
  );
};
const zig = (x0: number, y0: number, n: number, step = 16, amp = 9): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => [x0 + i * step, y0 + (i % 2 ? -amp : amp)]);
const Chain = ({ pts }: { pts: Pt[] }) => <polyline points={poly(pts)} className="ca-bond" fill="none" />;

const MOTIFS: Record<string, { formula: string; draw: () => React.ReactNode }> = {
  // Kaolinite: SiO4 tetrahedra sharing corners
  "ceramic-raw-materials": {
    formula: "Al₂Si₂O₅(OH)₄",
    draw: () => (
      <>
        {[60, 120, 180].map((x, i) => (
          <g key={x}>
            <polygon points={`${x},${50 + (i % 2) * 6} ${x - 26},${96} ${x + 26},${96}`} className="ca-bond" />
            <Bond a={[x, 50 + (i % 2) * 6]} b={[x, 80]} />
            <Bond a={[x - 26, 96]} b={[x, 80]} />
            <Bond a={[x + 26, 96]} b={[x, 80]} />
            <Atom x={x} y={80} l="Si" gold={i === 1} />
            <Atom x={x} y={50 + (i % 2) * 6} l="O" />
          </g>
        ))}
        <Atom x={34} y={96} l="O" /><Atom x={86} y={96} l="O" /><Atom x={146} y={96} l="O" /><Atom x={206} y={96} l="O" />
        <Chain pts={[[34, 118], [206, 118]]} />
        <text x={120} y={134} textAnchor="middle" className="ca-label">Al–OH layer</text>
      </>
    ),
  },
  // Water + aluminium coagulant
  "water-treatment": {
    formula: "Al₂(SO₄)₃ · [Al₂(OH)ₙCl₆₋ₙ]ₘ",
    draw: () => (
      <>
        <Bond a={[62, 76]} b={[40, 100]} /><Bond a={[62, 76]} b={[86, 100]} />
        <Atom x={62} y={76} l="O" /><Atom x={40} y={100} l="H" /><Atom x={86} y={100} l="H" />
        <text x={63} y={124} textAnchor="middle" className="ca-label">104.5°</text>
        {[[150, 46], [196, 46], [150, 106], [196, 106], [128, 76], [218, 76]].map(([x, y], i) => (
          <g key={i}><Bond a={[173, 76]} b={[x, y]} /><Atom x={x} y={y} l="O" /></g>
        ))}
        <Atom x={173} y={76} l="Al" gold />
      </>
    ),
  },
  // LAS: C12 alkyl tail, benzene ring, sulfonate head
  "surfactants-detergents": {
    formula: "C₁₂H₂₅–C₆H₄–SO₃Na",
    draw: () => (
      <>
        <Chain pts={zig(18, 82, 7, 15)} />
        <Ring cx={146} cy={80} r={20} rot={0} />
        <Bond a={[166, 80]} b={[190, 80]} />
        <Atom x={198} y={80} l="S" gold />
        <Bond a={[198, 71]} b={[198, 50]} double /><Atom x={198} y={44} l="O" />
        <Bond a={[198, 89]} b={[198, 110]} double /><Atom x={198} y={116} l="O" />
        <Bond a={[207, 80]} b={[222, 80]} /><Atom x={228} y={80} l="O⁻" />
      </>
    ),
  },
  // PVC repeat unit
  "plastics-rubber": {
    formula: "–[CH₂–CHCl]ₙ–",
    draw: () => {
      const p = zig(26, 84, 11, 17, 12);
      return (
        <>
          <Chain pts={p} />
          {p.filter((_, i) => i % 2 === 1).map(([x, y], i) => (
            <g key={i}><Bond a={[x, y]} b={[x, y - 26]} /><Atom x={x} y={y - 32} l="Cl" gold={i === 2} /></g>
          ))}
          <text x={14} y={92} className="ca-label">[</text><text x={222} y={92} className="ca-label">]ₙ</text>
        </>
      );
    },
  },
  // Rutile TiO2: octahedral Ti
  "paints-coatings": {
    formula: "TiO₂ (rutile)",
    draw: () => (
      <>
        {[[120, 36], [120, 124], [78, 80], [162, 80], [96, 58], [144, 102]].map(([x, y], i) => (
          <g key={i}><Bond a={[120, 80]} b={[x, y]} /><Atom x={x} y={y} l="O" /></g>
        ))}
        <polygon points="120,36 162,80 120,124 78,80" className="ca-bond ca-soft" />
        <Atom x={120} y={80} l="Ti" gold />
        <Ring cx={36} cy={56} r={14} aromatic={false} /><Ring cx={204} cy={108} r={14} aromatic={false} />
      </>
    ),
  },
  // Azobenzene chromophore
  "textile-auxiliaries": {
    formula: "Ar–N=N–Ar",
    draw: () => (
      <>
        <Ring cx={58} cy={80} r={24} rot={0} />
        <Bond a={[82, 80]} b={[100, 80]} />
        <Atom x={108} y={80} l="N" /><Bond a={[117, 80]} b={[124, 80]} double /><Atom x={132} y={80} l="N" gold />
        <Bond a={[141, 80]} b={[158, 80]} />
        <Ring cx={182} cy={80} r={24} rot={0} />
        <Bond a={[206, 80]} b={[224, 80]} /><text x={228} y={84} className="ca-label">R</text>
      </>
    ),
  },
  // Indole-3-acetic acid (IAA)
  "plant-growth-regulators": {
    formula: "C₁₀H₉NO₂ · IAA",
    draw: () => {
      const b = hexPts(70, 84, 24, 30);
      return (
        <>
          <Ring cx={70} cy={84} r={24} />
          {/* pyrrole ring fused on the right edge */}
          <polyline points={poly([b[5], [114, 50], [128, 76], [111, 96], b[0]])} className="ca-bond" fill="none" />
          <Atom x={111} y={98} l="N" gold />
          <Bond a={[114, 50]} b={[140, 36]} /><Bond a={[140, 36]} b={[166, 50]} />
          <Bond a={[166, 50]} b={[166, 24]} double /><Atom x={166} y={18} l="O" />
          <Bond a={[166, 50]} b={[190, 62]} /><Atom x={198} y={66} l="OH" />
        </>
      );
    },
  },
  // Activated carbon / charcoal: graphitic lattice
  "hookah-charcoal": {
    formula: "C",
    draw: () => (
      <>
        {[0, 1, 2, 3].flatMap((c) => [0, 1].map((r) => <Ring key={`${c}-${r}`} cx={56 + c * 38 + (r % 2) * 19} cy={58 + r * 33} r={22} aromatic={false} />))}
      </>
    ),
  },
};

// Anything else (custom sourcing, new admin categories): fused aromatic rings
const DEFAULT = {
  formula: "C · H · N · O",
  draw: () => (
    <>
      <Ring cx={82} cy={80} r={24} /><Ring cx={124} cy={80} r={24} /><Ring cx={166} cy={80} r={24} />
      <Atom x={124} y={38} l="N" gold />
    </>
  ),
};

export function CategoryArt({ slug, className = "", showFormula = true }: { slug: string; className?: string; showFormula?: boolean }) {
  const m = MOTIFS[slug] ?? DEFAULT;
  return (
    <svg className={`cat-art ${className}`} viewBox="0 0 240 160" aria-hidden="true" focusable="false">
      <g className="ca-draw">{m.draw()}</g>
      {showFormula && (
        <text x="232" y="152" textAnchor="end" className="ca-formula">{m.formula}</text>
      )}
    </svg>
  );
}
