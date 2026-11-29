import type { Locale } from "@/i18n/config";

/**
 * Hero visual: two slowly scrolling columns of material tiles, each tagged like a sample jar
 * (product name + key spec). Decorative only: the same products are listed as text in the
 * catalogue, so the wall is hidden from assistive tech.
 * `id` refers to an image uploaded in /admin/media; tiles with `swatch` are drawn in CSS instead
 * (used where no clean, neutral photo is available yet).
 */
type Tile = { id?: number; swatch?: readonly string[]; name: Record<Locale, string>; spec: string };

/** Iron oxide pigment colours (red, yellow, black, brown), drawn as powder swatches. */
export const IRON_OXIDE_SWATCH = ["#a0402a", "#c8902f", "#2b2826", "#6e4429"] as const;

const TILES: Tile[] = [
  { id: 15, name: { en: "Kaolin", fr: "Kaolin", ar: "الكاولين" }, spec: "Al₂O₃ 30–37%" },
  { swatch: IRON_OXIDE_SWATCH, name: { en: "Iron oxide pigments", fr: "Oxydes de fer", ar: "أكاسيد الحديد" }, spec: "Fe₂O₃ ≥ 95%" },
  { id: 24, name: { en: "Activated carbon", fr: "Charbon actif", ar: "الكربون المنشّط" }, spec: "I₂ 800–1100 mg/g" },
  { id: 21, name: { en: "Ceramic pigments", fr: "Pigments céramiques", ar: "أصباغ السيراميك" }, spec: "≤ 1250 °C" },
  { id: 29, name: { en: "Titanium dioxide", fr: "Dioxyde de titane", ar: "ثاني أكسيد التيتانيوم" }, spec: "TiO₂ ≥ 94%" },
  { id: 25, name: { en: "Ion exchange resin", fr: "Résine échangeuse d'ions", ar: "راتنج التبادل الأيوني" }, spec: "0.3–1.2 mm" },
  { id: 28, name: { en: "Surfactants", fr: "Tensioactifs", ar: "المواد الفعّالة سطحياً" }, spec: "LABSA · SLES · AOS" },
  { id: 22, name: { en: "Aluminium sulfate", fr: "Sulfate d'aluminium", ar: "كبريتات الألومنيوم" }, spec: "Al₂O₃ ≥ 15.6%" },
  { id: 31, name: { en: "Talc", fr: "Talc", ar: "التلك" }, spec: "800–5000 mesh" },
  { id: 23, name: { en: "Ferric chloride", fr: "Chlorure ferrique", ar: "كلوريد الحديديك" }, spec: "FeCl₃ ≥ 96%" },
];

export function Swatch({ colors }: { colors: readonly string[] }) {
  return (
    <span className="swatch">
      {colors.map((c) => (
        <i key={c} style={{ "--c": c } as React.CSSProperties} />
      ))}
    </span>
  );
}

function Column({ tiles, locale, reverse }: { tiles: Tile[]; locale: Locale; reverse?: boolean }) {
  // Rendered twice so the CSS loop (translateY -50%) is seamless.
  const loop = [...tiles, ...tiles];
  return (
    <div className={reverse ? "wall-col rev" : "wall-col"}>
      <div className="wall-track">
        {loop.map((t, i) => (
          <figure className="tile" key={`${t.id ?? t.spec}-${i}`}>
            {t.swatch ? (
              <Swatch colors={t.swatch} />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={`/media/${t.id}`} alt="" loading={i < 3 ? "eager" : "lazy"} decoding="async" />
            )}
            <figcaption>
              <b>{t.name[locale]}</b>
              <span dir="ltr">{t.spec}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export function MaterialWall({ locale }: { locale: Locale }) {
  const half = Math.ceil(TILES.length / 2);
  return (
    <div className="wall" aria-hidden="true">
      <Column tiles={TILES.slice(0, half)} locale={locale} />
      <Column tiles={TILES.slice(half)} locale={locale} reverse />
    </div>
  );
}

/** Cover photo per category slug (media library ids), used on the home category cards. */
export const CATEGORY_COVERS: Record<string, number> = {
  "ceramic-raw-materials": 15,
  "water-treatment": 24,
  "surfactants-detergents": 28,
  "plastics-rubber": 30,
  "textile-auxiliaries": 14,
  "hookah-charcoal": 2,
};

/** Categories drawn as a CSS swatch instead of a photo. */
const CATEGORY_SWATCHES: Record<string, readonly string[]> = {
  "paints-coatings": IRON_OXIDE_SWATCH,
};

/**
 * The 16:9 visual at the top of a category card: a photo when there is one, a pigment swatch,
 * or a styled block with an icon and the category code, so every card in the grid has the same shape.
 */
export function CategoryVisual({ slug, code }: { slug: string; code?: string }) {
  const cover = CATEGORY_COVERS[slug];
  const swatch = CATEGORY_SWATCHES[slug];
  if (cover)
    return (
      <span className="cat-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/media/${cover}`} alt="" loading="lazy" decoding="async" />
      </span>
    );
  if (swatch)
    return (
      <span className="cat-photo">
        <Swatch colors={swatch} />
      </span>
    );
  return (
    <span className="cat-photo cat-photo-icon" aria-hidden="true">
      {slug === "custom-sourcing" ? (
        <svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="6" y="20" width="30" height="24" rx="2" />
          <path d="M6 28h30M16 20v8M26 20v8" />
          <circle cx="42" cy="38" r="12" />
          <path d="M51 47l8 8" />
          <path d="M37 38h10M42 33v10" />
        </svg>
      ) : (
        <b>{code || slug.slice(0, 3).toUpperCase()}</b>
      )}
    </span>
  );
}
