import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { locales, isLocale } from "@/i18n/config";
import { getDict } from "@/lib/content";
import { getSite } from "@/lib/settings";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/lib/jsonld";
import { servicesPageSchema } from "@/lib/schema";
import { InquiryForm } from "@/components/InquiryForm";

export const revalidate = 300;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

type P = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = await getDict(locale);
  return pageMetadata({ locale, path: "/services", title: d.services.metaTitle, description: d.services.metaDesc });
}

export default async function ServicesPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [d, site] = await Promise.all([getDict(locale), getSite()]);
  const s = d.services;
  const num = (i: number) => String(i + 1).padStart(2, "0");

  return (
    <>
      {servicesPageSchema(locale, d).map((x, i) => (
        <JsonLd key={i} data={x} />
      ))}
      <section className="page-hero">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href={`/${locale}`}>{d.product.home}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{d.nav.services}</span>
          </nav>
          <div className="section-label">{s.label}</div>
          <h1 className="headline">{s.title}</h1>
          <p className="lede">{s.lede}</p>
          <div className="hero-ctas">
            <a className="btn-primary" href="#quote">{d.nav.quote}</a>
            <a className="btn-ghost" href={site.whatsapp} target="_blank" rel="noopener noreferrer">{d.hero.ctaCall}</a>
          </div>
        </div>
      </section>

      <section id="quality-control">
        <div className="wrap">
          <div className="section-head">
            <div className="section-label">{s.qc.label}</div>
            <h2 className="section-title">{s.qc.title}</h2>
            <p>{s.qc.intro}</p>
          </div>
          <div className="cat-grid">
            {s.qc.items.map((it, i) => (
              <div className="cat-card" key={it.t}>
                <span className="cat-tab">{num(i)}</span>
                <h3>{it.t}</h3>
                <p>{it.d}</p>
              </div>
            ))}
          </div>
          <p className="muted small" style={{ marginTop: 20 }}>{s.qc.area}</p>
        </div>
      </section>

      <section id="consulting" className="alt">
        <div className="wrap">
          <div className="section-head">
            <div className="section-label">{s.consult.label}</div>
            <h2 className="section-title">{s.consult.title}</h2>
            <p>{s.consult.intro}</p>
            <p style={{ marginTop: 16 }}>
              {s.consult.partnerLabel} <strong>{s.consult.partner}</strong>, {s.consult.partnerRole}
            </p>
          </div>
          <div className="cat-grid">
            {s.consult.items.map((it, i) => (
              <div className="cat-card" key={it.t}>
                <span className="cat-tab">{num(i)}</span>
                <h3>{it.t}</h3>
                <p>{it.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="process">
        <div className="wrap">
          <div className="section-head">
            <div className="section-label">{s.approach.label}</div>
            <h2 className="section-title">{s.approach.title}</h2>
          </div>
          <ol className="steps" style={{ "--n": s.approach.steps.length } as React.CSSProperties}>
            {s.approach.steps.map((st, i) => (
              <li className="step" key={st.t}>
                <div className="num">{num(i)}</div>
                <h3>{st.t}</h3>
                <p>{st.d}</p>
              </li>
            ))}
          </ol>
          <p style={{ marginTop: 32 }}>{s.approach.formats}</p>
        </div>
      </section>

      <section className="alt">
        <div className="wrap faq-wrap">
          <h2 className="section-title">{s.faqTitle}</h2>
          <div className="faq">
            {s.faq.map((f) => (
              <details key={f.q} open>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="quote">
        <div className="wrap narrow">
          <h2 className="section-title">{s.ctaTitle}</h2>
          <p className="muted">{s.ctaText}</p>
          <InquiryForm t={d.form} locale={locale} defaultProduct={s.formProduct} idPrefix="sv" />
        </div>
      </section>
    </>
  );
}
