/**
 * Oryvchem mark: an aromatic ring (hexagon + inner circle) with one gold node,
 * the same sign used in the brand video. Decorative; the link around it carries the name.
 */
export function BrandMark({ size = 30 }: { size?: number }) {
  return (
    <svg className="brand-mark" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <polygon points="20,3 34.7,11.5 34.7,28.5 20,37 5.3,28.5 5.3,11.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="20" cy="20" r="8.2" fill="none" stroke="currentColor" strokeWidth="1.8" opacity="0.85" />
      <circle cx="34.7" cy="11.5" r="3.4" className="brand-node" />
    </svg>
  );
}

/** Word mark: ORYV in white, CHEM in cyan, as in the video end card. */
export function BrandWord() {
  return (
    <span className="brand-word" aria-hidden="true">
      ORYV<span>CHEM</span>
    </span>
  );
}
