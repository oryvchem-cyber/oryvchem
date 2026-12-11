import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDict } from "@/lib/content";
import { getCategories } from "@/lib/categories";
import { getSite } from "@/lib/settings";
import { getHomeLayout, type HomeSectionId } from "@/lib/homeLayout";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/lib/jsonld";
import { homeSchema } from "@/lib/schema";
import { InquiryForm } from "@/components/InquiryForm";
import { MaterialWall, CATEGORY_COVERS } from "@/components/MaterialWall";
import { materials } from "@/lib/materials";
import { LabScene } from "@/components/chem/LabScene";
import { CategoryArt } from "@/components/chem/CategoryArt";
import { MoleculeField } from "@/components/chem/MoleculeField";
import { LabExperiment } from "@/components/chem/LabExperiment";

/** Consumer-goods lines that stay online but are kept off the industrial home grid. */
const OFF_GRID = new Set(["hookah-charcoal"]);

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = await getDict(locale);
  return pageMetadata({ locale, title: d.meta.title, description: d.meta.description, keywords: d.meta.keywords });
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [d, cats, site, layout] = await Promise.all([getDict(locale), getCategories(locale), getSite(), getHomeLayout()]);
  const ticker = [...d.ticker, ...d.ticker];
  const faqVisible = layout.some((l) => l.id === "faq" && l.visible);
  const gridCats = cats.filter((c) => !OFF_GRID.has(c.slug));
  const extraCats = cats.filter((c) => OFF_GRID.has(c.slug));
  const trust: [string, string][] = [
    [`${materials.length}+`, d.trust.products],
    [String(gridCats.length), d.trust.categories],
    ["4", d.trust.languages],
    ["COA · SDS · TDS", d.trust.documents],
  ];
  // Featured: the first product pages of each category that has them, from the real catalogue data.
  const featuredCats = gridCats.filter((c) => materials.some((m) => m.category === c.slug));
  const featured = featuredCats.flatMap((c) => materials.filter((m) => m.category === c.slug).slice(0, 3));

  const sections: Record<HomeSectionId, React.ReactNode> = {
    answer: (
    <section className="answer" id="about">
      <div className="wrap answer-grid">
        <div>
          <div className="section-label">{d.answer.label}</div>
          <h2 className="section-title">{d.answer.title}</h2>
          <p className="answer-body">{d.answer.body}</p>
        </div>
        <dl className="facts">
          {d.answer.facts.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </div>
    </section>
    ),
    categories: (
    <>
    <section id="categories" className="cats-band">
      <div className="wrap">
        <div className="section-head">
          <div className="section-label">{d.categories.label}</div>
          <h2 className="section-title">{d.categories.title}</h2>
          <p>{d.categories.intro}</p>
        </div>
        <div className="cat-grid">
          {gridCats.map((c) => {
            const cover = CATEGORY_COVERS[c.slug];
            const count = materials.filter((m) => m.category === c.slug).length;
            return (
              <Link key={c.slug} href={`/${locale}/products/${c.slug}`} className="cat-card has-photo">
                <span className="cat-photo" aria-hidden="true">
                  {cover && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={typeof cover === "string" ? cover : `/media/${cover}`} alt="" loading="lazy" decoding="async" />
                  )}
                  <CategoryArt slug={c.slug} />
                </span>
                <span className="cat-meta">
                  {c.code && <span className="cat-tab" dir="ltr">{c.code}</span>}
                  {count > 0 && <span className="cat-count">{count} {d.catalog.sheets.toLowerCase()}</span>}
                </span>
                <h3>{c.name}</h3>
                <p>{c.short}</p>
                <div className="cat-examples">{c.examples.join(" · ")}</div>
                <span className="more">{d.catalog.explore} <b aria-hidden="true">→</b></span>
              </Link>
            );
          })}
        </div>
        {extraCats.length > 0 && (
          <p className="cat-also">
            {d.trust.also}{" "}
            {extraCats.map((c, i) => (
              <Fragment key={c.slug}>
                {i > 0 && " · "}
                <Link href={`/${locale}/products/${c.slug}`}>{c.name}</Link>
              </Fragment>
            ))}
          </p>
        )}
      </div>
    </section>
    {featured.length > 0 && (
      <section id="featured" className="featured">
        <div className="wrap featured-grid">
          <div>
            <div className="section-head">
              <div className="section-label">{d.featured.label}</div>
              <h2 className="section-title">{d.featured.title}</h2>
              <p>{d.featured.intro}</p>
            </div>
            <ul className="feat-list">
              {featured.map((m) => {
                const t = m.text[locale];
                return (
                  <li key={m.slug}>
                    <Link href={`/${locale}/products/${m.category}/${m.slug}`}>
                      <span className="pc-code" dir="ltr">{m.code}</span>
                      <strong>{t.name.replace(/\s*\(.*\)\s*$/, "")}</strong>
                      <span className="feat-spec">{t.grade}</span>
                      {m.cas && <span className="feat-cas" dir="ltr">CAS {m.cas}</span>}
                      <b aria-hidden="true">→</b>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="feat-more">
              {featuredCats.map((c, i) => (
                <Fragment key={c.slug}>
                  {i > 0 && " · "}
                  <Link href={`/${locale}/products/${c.slug}`}>{d.featured.all.replace("{category}", c.name)}</Link>
                </Fragment>
              ))}
            </p>
          </div>
          <div className="featured-visual">
            <MaterialWall locale={locale} />
          </div>
        </div>
      </section>
    )}
    <section id="lab" className="lab-band">
      <MoleculeField className="lab-band-field" density={0.6} />
      <div className="wrap lab-grid">
        <div className="section-head">
          <div className="section-label">{d.lab.label}</div>
          <h2 className="section-title">{d.lab.title}</h2>
          <p>{d.lab.intro}</p>
        </div>
        <LabExperiment labels={d.lab} />
      </div>
    </section>
    </>
    ),
    capability: (
    <section id="capability" className="alt">
      <div className="wrap">
        <div className="section-head">
          <div className="section-label">{d.capability.label}</div>
          <h2 className="section-title">{d.capability.title}</h2>
          <p>{d.capability.intro}</p>
        </div>
        <div className="cat-grid">
          {d.capability.items.map((it, i) => (
            <div className="cat-card" key={it.t}>
              <span className="cat-tab">{String(i + 1).padStart(2, "0")}</span>
              <h3>{it.t}</h3>
              <p>{it.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
    ),
    process: (
    <section id="process" className="process">
      <div className="wrap">
        <div className="section-head">
          <div className="section-label">{d.process.label}</div>
          <h2 className="section-title">{d.process.title}</h2>
        </div>
        <ol className="steps" style={{ "--n": d.process.steps.length } as React.CSSProperties}>
          {d.process.steps.map((s, i) => (
            <li className="step" key={s.t}>
              <div className="num">{String(i + 1).padStart(2, "0")}</div>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
    ),
    markets: (
    <section id="markets">
      <div className="wrap">
        <div className="section-head">
          <div className="section-label">{d.markets.label}</div>
          <h2 className="section-title">{d.markets.title}</h2>
          <p>{d.markets.intro}</p>
        </div>
        <div className="markets">
          {d.markets.regions.map((r) => (
            <div className="market" key={r.name}>
              <h3>{r.name}</h3>
              <p>{r.countries}</p>
            </div>
          ))}
        </div>
        <p className="muted small">{d.markets.note}</p>
      </div>
    </section>
    ),
    cta: (
    <section className="cta-band">
      <div className="wrap cta-grid">
        <div>
          <h2 className="section-title">{d.cta.title}</h2>
          <p>{d.cta.text}</p>
        </div>
        <InquiryForm t={d.form} locale={locale} variant="callback" idPrefix="cb" />
      </div>
    </section>
    ),
    compliance: (
    <section id="compliance">
      <div className="wrap compliance-grid">
        <div>
          <div className="section-label">{d.compliance.label}</div>
          <h2 className="section-title">{d.compliance.title}</h2>
          <p className="muted">{d.compliance.intro}</p>
          <div className="compliance-note">
            <div className="label">{d.compliance.noteLabel}</div>
            {d.compliance.note}
          </div>
        </div>
        <ul className="compliance-list">
          {d.compliance.items.map((it) => (
            <li key={it.t}>
              <span className="icon" />
              <div><strong>{it.t}</strong><span>{it.d}</span></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
    ),
    // Payment terms are agreed per client, so they are not published on the site.
    payment: null,
    faq: (
    <section id="faq" className="alt">
      <div className="wrap faq-wrap">
        <div className="section-head">
          <div className="section-label">{d.faq.label}</div>
          <h2 className="section-title">{d.faq.title}</h2>
        </div>
        <div className="faq">
          {d.faq.items.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
    ),
    contact: (
    <section id="contact">
      <div className="wrap contact-grid">
        <div>
          <div className="section-label">{d.nav.contact.toUpperCase()}</div>
          <h2 className="section-title">{d.form.title}</h2>
          <p className="muted">{d.form.intro}</p>
          <InquiryForm t={d.form} locale={locale} idPrefix="q" />
        </div>
        <div className="contact-info">
          <dl>
            <dt>{d.contactInfo.office}</dt>
            <dd>{d.contactInfo.officeV}</dd>
            <dt>{d.contactInfo.phone}</dt>
            <dd><a href={site.phoneHref} dir="ltr">{site.phone}</a></dd>
            {site.phone2 && <dd><a href={site.phone2Href} dir="ltr">{site.phone2}</a></dd>}
            <dt>{d.contactInfo.email}</dt>
            <dd><a href={`mailto:${site.email}`}>{site.email}</a></dd>
            <dt>{d.contactInfo.response}</dt>
            <dd>{d.contactInfo.responseV}</dd>
            <dt>{d.contactInfo.scope}</dt>
            <dd>{d.contactInfo.scopeV}</dd>
            <dt>{d.contactInfo.what}</dt>
            <dd>{d.contactInfo.whatV}</dd>
          </dl>
          <a className="btn-wa" href={site.whatsapp} target="_blank" rel="noopener noreferrer">{d.contactInfo.whatsapp}</a>
        </div>
      </div>
    </section>
    ),
  };

  return (
    <>
      {homeSchema(locale, d, cats)
        .filter((s) => faqVisible || (s as { "@type"?: string })["@type"] !== "FAQPage")
        .map((s, i) => (
          <JsonLd key={i} data={s} />
        ))}

      {/* HERO */}
      <section className="hero has-photo">
        {/* Lab photo behind the hero; it is the page's largest image, so it loads first. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="hero-photo"
          src="/hero/lab-hero-v2.webp"
          srcSet="/hero/lab-hero-v2-900.webp 900w, /hero/lab-hero-v2.webp 1535w"
          sizes="100vw"
          alt=""
          fetchPriority="high"
          decoding="async"
        />
        <MoleculeField className="hero-field" />
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><span className="dot" />{d.hero.eyebrow}</div>
            <h1 className="headline">{d.hero.title}</h1>
            <p className="lede">{d.hero.lede}</p>
            <div className="hero-ctas">
              <a className="btn-primary" href="#contact">{d.hero.ctaQuote}</a>
              <a className="btn-ghost" href="#categories">{d.hero.ctaProducts}</a>
              <a className="btn-ghost" href={site.whatsapp} target="_blank" rel="noopener noreferrer">{d.hero.ctaCall}</a>
            </div>
            <ul className="badges">
              {d.hero.badges.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
          <div className="hero-visual">
            <LabScene glassware={false} />
          </div>
        </div>
      </section>

      <div className="trust">
        <ul className="wrap trust-row">
          {trust.map(([v, label]) => (
            <li key={label}>
              <b dir="ltr">{v}</b>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track" dir="ltr">
          {ticker.map((t, i) => (
            <span key={i}><em>{t.split(/(\d[\d-]*\d)/).map((part, j) => (j % 2 ? <bdi key={j} dir="ltr">{part}</bdi> : part))}</em><i /></span>
          ))}
        </div>
      </div>

      <section className="flow-band" aria-labelledby="flow-title">
        <div className="wrap">
          <div className="flow-head">
            <div className="section-label">{d.trust.label}</div>
            <h2 className="flow-title" id="flow-title">{d.trust.title}</h2>
          </div>
          <ol className="flow">
            {d.trust.steps.map((s, i) => (
              <li key={s.t}>
                <span className="flow-num" dir="ltr">{String(i + 1).padStart(2, "0")}</span>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
          <div className="docs-line">
            <span className="docs-label">{d.trust.docsLabel}</span>
            <ul>
              {d.trust.docs.map((x) => (
                <li key={x} dir="ltr">{x}</li>
              ))}
            </ul>
            <span className="docs-note">{d.trust.docsNote}</span>
            <span className="docs-insp">{d.trust.inspection}</span>
          </div>
        </div>
      </section>

      {layout.filter((l) => l.visible).map((l) => (
        <Fragment key={l.id}>{sections[l.id]}</Fragment>
      ))}
    </>
  );
}
