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
import { MaterialWall, CategoryVisual } from "@/components/MaterialWall";
import { isOtherProduct } from "@/lib/site";
import { materials } from "@/lib/materials";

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
  // Home grid: industrial categories only. Custom sourcing gets its own full-width card;
  // "other" products (e.g. hookah charcoal) keep their pages but are linked from one line under the grid.
  const gridCats = cats.filter((c) => c.slug !== "custom-sourcing" && !isOtherProduct(c.slug));
  const customCat = cats.find((c) => c.slug === "custom-sourcing");
  const otherCats = cats.filter((c) => isOtherProduct(c.slug));
  // Every figure comes from content already on the site: grid categories, material pages, the four working
  // languages listed in the facts (EN, AR, FR, ZH) and the market regions.
  const statValues = [String(gridCats.length), String(materials.length), "4", String(d.markets.regions.length)];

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
    <section id="categories">
      <div className="wrap">
        <div className="section-head">
          <div className="section-label">{d.categories.label}</div>
          <h2 className="section-title">{d.categories.title}</h2>
          <p>{d.categories.intro}</p>
        </div>
        <div className="cat-grid">
          {gridCats.map((c) => (
            <Link key={c.slug} href={`/${locale}/products/${c.slug}`} className="cat-card has-photo">
              <CategoryVisual slug={c.slug} code={c.code} />
              {c.code && <span className="cat-tab">{c.code}</span>}
              <h3>{c.name}</h3>
              <p>{c.short}</p>
              <div className="cat-examples">{c.examples.join(" · ")}</div>
              <span className="more">{d.categories.more} <b aria-hidden="true">→</b></span>
            </Link>
          ))}
        </div>
        {customCat && (
          <Link href={`/${locale}/products/${customCat.slug}`} className="cat-card has-photo cat-wide">
            <CategoryVisual slug={customCat.slug} code={customCat.code} />
            <div className="cat-wide-body">
              {customCat.code && <span className="cat-tab">{customCat.code}</span>}
              <h3>{customCat.name}</h3>
              <p>{customCat.short}</p>
              <div className="cat-examples">{customCat.examples.join(" · ")}</div>
              <span className="more">{d.categories.more} <b aria-hidden="true">→</b></span>
            </div>
          </Link>
        )}
        {otherCats.length > 0 && (
          <p className="other-products">
            <span>{d.categories.other}:</span>{" "}
            {otherCats.map((c, i) => (
              <Fragment key={c.slug}>
                {i > 0 && " · "}
                <Link href={`/${locale}/products/${c.slug}`}>{c.name}</Link>
              </Fragment>
            ))}
          </p>
        )}
      </div>
    </section>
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
    payment: (
    <section id="payment" className="payment">
      <div className="wrap">
        <div className="section-head">
          <div className="section-label">{d.payment.label}</div>
          <h2 className="section-title">{d.payment.title}</h2>
          <p>{d.payment.intro}</p>
        </div>
        <ol className="pay-track" style={{ "--n": d.payment.items.length } as React.CSSProperties}>
          <li className="pay-cargo" aria-hidden="true" />
          {d.payment.items.map((it, i) => {
            const pct = it.t.match(/\d+\s?%/)?.[0];
            return (
              <li className="pay-stop" key={it.t}>
                <span className="pay-dot">{String(i + 1).padStart(2, "0")}</span>
                {pct ? <b className="pay-pct" dir="ltr">{pct.replace(/\s/, "")}</b> : <b className="pay-pct pay-pct-blank" aria-hidden="true" />}
                <h3>{it.t}</h3>
                <p>{it.d}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
    ),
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
      <section className="hero">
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
          <MaterialWall locale={locale} />
          </div>
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track" dir="ltr">
          {ticker.map((t, i) => (
            <span key={i}><em>{t.split(/(\d[\d-]*\d)/).map((part, j) => (j % 2 ? <bdi key={j} dir="ltr">{part}</bdi> : part))}</em><i /></span>
          ))}
        </div>
      </div>

      <section className="trust" aria-labelledby="trust-title">
        <div className="wrap">
          <dl className="stats">
            {d.trust.stats.map(([label, sub], i) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <b dir="ltr">{statValues[i]}</b>
                  <span>{sub}</span>
                </dd>
              </div>
            ))}
          </dl>
          <div className="flow-head">
            <div className="section-label">{d.trust.label}</div>
            <h2 className="flow-title" id="trust-title">{d.trust.title}</h2>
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
