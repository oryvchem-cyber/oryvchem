"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

export type CatalogItem = {
  key: string;
  name: string;
  code?: string;
  href?: string;
  grade?: string;
  form?: string;
  packing?: string;
  cas?: string;
  tags: string[];
  /** Extra search terms (synonyms, CAS, HS). */
  terms?: string;
};

export type CatalogLabels = {
  search: string;
  all: string;
  results: string;
  none: string;
  view: string;
  quote: string;
  filter: string;
  grade: string;
  form: string;
  packing: string;
  cas: string;
};

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Product grid of one category, with text search and application filters. Works without JS as a plain list. */
export function CategoryCatalog({ items, labels, quoteHref = "#quote" }: { items: CatalogItem[]; labels: CatalogLabels; quoteHref?: string }) {
  const [q, setQ] = useState("");
  const [tag, setTag] = useState<string | null>(null);

  const tags = useMemo(() => {
    const count = new Map<string, number>();
    items.forEach((it) => it.tags.forEach((t) => count.set(t, (count.get(t) ?? 0) + 1)));
    // Only tags shared by 2+ products are useful as filters; cap the row so it stays calm.
    return [...count.entries()].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t]) => t);
  }, [items]);

  const shown = useMemo(() => {
    const nq = norm(q.trim());
    return items.filter((it) => {
      if (tag && !it.tags.includes(tag)) return false;
      if (!nq) return true;
      return norm([it.name, it.code, it.grade, it.form, it.cas, it.terms, ...it.tags].filter(Boolean).join(" ")).includes(nq);
    });
  }, [items, q, tag]);

  return (
    <div className="catalog">
      <div className="catalog-bar">
        <label className="catalog-search">
          <span className="sr-only">{labels.search}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={labels.search} />
        </label>
        <p className="catalog-count" aria-live="polite">{labels.results.replace("{n}", String(shown.length))}</p>
      </div>
      {tags.length > 0 && (
        <div className="catalog-tags" role="group" aria-label={labels.filter}>
          <button type="button" className={tag === null ? "on" : undefined} aria-pressed={tag === null} onClick={() => setTag(null)}>{labels.all}</button>
          {tags.map((t) => (
            <button key={t} type="button" className={tag === t ? "on" : undefined} aria-pressed={tag === t} onClick={() => setTag(tag === t ? null : t)}>{t}</button>
          ))}
        </div>
      )}

      {shown.length === 0 ? (
        <p className="catalog-none">{labels.none}</p>
      ) : (
        <ul className="catalog-grid">
          {shown.map((it) => {
            const body = (
              <>
                <span className="pc-top">
                  {it.code && <span className="pc-code" dir="ltr">{it.code}</span>}
                  {it.cas && <span className="pc-cas" dir="ltr">{labels.cas} {it.cas}</span>}
                </span>
                <strong className="pc-name">{it.name}</strong>
                {(it.grade || it.form || it.packing) && (
                  <dl className="pc-specs">
                    {it.grade && <div><dt>{labels.grade}</dt><dd>{it.grade}</dd></div>}
                    {it.form && <div><dt>{labels.form}</dt><dd>{it.form}</dd></div>}
                    {it.packing && <div><dt>{labels.packing}</dt><dd>{it.packing}</dd></div>}
                  </dl>
                )}
                <span className="pc-go">{it.href ? labels.view : labels.quote} <b aria-hidden="true">→</b></span>
              </>
            );
            return (
              <li key={it.key} className="pc">
                {it.href ? <Link href={it.href}>{body}</Link> : <a href={quoteHref}>{body}</a>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
