import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { locales, isLocale } from "@/i18n/config";
import { getDict } from "@/lib/content";
import { getCategories, getCategory, getCategorySlugs } from "@/lib/categories";
import { SITE } from "@/lib/site";
import { getSite } from "@/lib/settings";
import { pageMetadata, snippet } from "@/lib/seo";
import { JsonLd } from "@/lib/jsonld";
import { productPageSchema } from "@/lib/schema";
import { InquiryForm } from "@/components/InquiryForm";
import { getMaterials } from "@/lib/materials";
import { CategoryArt } from "@/components/chem/CategoryArt";
import { MoleculeField } from "@/components/chem/MoleculeField";
import { CategoryCatalog, type CatalogItem } from "@/components/CategoryCatalog";

export const revalidate = 300;

export async function generateStaticParams() {
  const slugs = await getCategorySlugs();
  return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

type P = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const c = await getCategory(locale, slug);
  if (!c) return {};
  return pageMetadata({
    locale,
    path: `/products/${slug}`,
    title: `${c.name} — Oryvchem`,
    description: snippet(c.intro),
    keywords: [...c.examples, c.name],
  });
}

const shortName = (n: string) => n.replace(/\s*\(.*\)\s*$/, "");

export default async function ProductPage({ params }: P) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const [d, cats, site] = await Promise.all([getDict(locale), getCategories(locale), getSite()]);
  const c = cats.find((x) => x.slug === slug);
  if (!c) notFound();
  const mats = getMaterials(slug);

  // Product pages first (with specs), then the other products of the category, which are quoted on request.
  const items: CatalogItem[] = [
    ...mats.map((m) => {
      const t = m.text[locale];
      return {
        key: m.slug,
        name: shortName(t.name),
        code: m.code,
        href: `/${locale}/products/${slug}/${m.slug}`,
        grade: t.grade,
        form: t.form,
        packing: t.packing,
        cas: m.cas,
        tags: t.uses,
        terms: [t.name, m.hs, m.formula, ...m.aka].filter(Boolean).join(" "),
      };
    }),
    ...c.examples
      // Skip examples that already have a product page (matched on name, code or synonyms).
      .filter((e) => {
        const k = e.toLowerCase().replace(/\s*\(.*\)\s*$/, "");
        const abbr = e.match(/\(([^)]+)\)\s*$/)?.[1].toLowerCase();
        return !mats.some((m) =>
          (abbr && abbr === m.code.toLowerCase()) ||
          [m.text[locale].name, m.text.en.name, m.code, ...m.aka].some((s) => {
            const v = s.toLowerCase();
            return v === k || v.startsWith(k + " ") || v.startsWith(k + "(") || k.startsWith(v + " ");
          }),
        );
      })
      .map((e) => ({ key: `ex-${e}`, name: e, tags: [] as string[] })),
  ];

  const stats: [string, string][] = [
    [String(mats.length || c.examples.length), mats.length ? d.catalog.sheets : d.catalog.sourced],
    [String(c.uses.length), d.product.uses],
    ["COA · SDS · TDS", d.catalog.docs],
  ];

  return (
    <>
      {productPageSchema(locale, c, d).map((s, i) => (
        <JsonLd key={i} data={s} />
      ))}
      <section className="page-hero cat-hero">
        <MoleculeField className="hero-field" density={0.7} />
        <div className="wrap cat-hero-grid">
          <div>
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link href={`/${locale}`}>{d.product.home}</Link>
              <span aria-hidden="true">/</span>
              <Link href={`/${locale}#categories`}>{d.product.products}</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{c.name}</span>
            </nav>
            {c.code && <span className="cat-tab" dir="ltr">{c.code}</span>}
            <h1 className="headline">{c.name}</h1>
            <p className="lede">{c.intro}</p>
            <div className="hero-ctas">
              <a className="btn-primary" href="#catalogue">{d.catalog.catalogue}</a>
              <a className="btn-ghost" href="#quote">{d.product.quoteFor}</a>
            </div>
            <ul className="cat-stats">
              {stats.map(([v, k]) => (
                <li key={k}><b dir="ltr">{v}</b><span>{k}</span></li>
              ))}
            </ul>
          </div>
          <div className="cat-hero-art">
            <CategoryArt slug={slug} />
          </div>
        </div>
      </section>

      <nav className="cat-switch" aria-label={d.catalog.switcher}>
        <div className="wrap">
          <ul>
            {cats.map((x) => (
              <li key={x.slug}>
                <Link href={`/${locale}/products/${x.slug}`} aria-current={x.slug === slug ? "page" : undefined}>
                  {x.code && <span dir="ltr">{x.code}</span>}
                  {x.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <section id="catalogue" className="catalogue-band">
        <div className="wrap">
          <div className="section-head">
            <div className="section-label">{d.catalog.catalogue.toUpperCase()}</div>
            <h2 className="section-title">{mats.length ? d.material.sheets : d.product.examples}</h2>
          </div>
          <CategoryCatalog
            items={items}
            labels={{
              search: d.catalog.search,
              all: d.catalog.all,
              results: d.catalog.results,
              none: d.catalog.none,
              view: d.catalog.view,
              quote: d.catalog.quote,
              filter: d.catalog.filter,
              grade: d.material.grade,
              form: d.material.form,
              packing: d.material.packing,
              cas: "CAS",
            }}
          />
        </div>
      </section>

      <section className="alt">
        <div className="wrap two-col">
          <div>
            <h2 className="section-title sm">{d.product.uses}</h2>
            <ul className="uses">
              {c.uses.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="section-title sm">{d.product.examples}</h2>
            <ul className="chips">
              {c.examples.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {c.faq.length > 0 && (
        <section>
          <div className="wrap faq-wrap">
            <h2 className="section-title">{d.product.faq}</h2>
            <div className="faq">
              {c.faq.map((f) => (
                <details key={f.q} open>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="quote" className="quote-band">
        <div className="wrap contact-grid">
          <div>
            <h2 className="section-title">{d.product.ctaTitle}</h2>
            <p className="muted">{d.product.ctaText}</p>
            <InquiryForm t={d.form} locale={locale} defaultProduct={c.name} idPrefix="pq" />
          </div>
          <div>
            <h2 className="section-title sm">{d.product.related}</h2>
            <ul className="related">
              {cats.filter((x) => x.slug !== slug).map((x) => (
                <li key={x.slug}>
                  <Link href={`/${locale}/products/${x.slug}`}>
                    {x.code && <span className="cat-tab" dir="ltr">{x.code}</span>} {x.name}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="muted small">{d.product.updated}: {SITE.updated}</p>
            <a className="btn-wa" href={site.whatsapp} target="_blank" rel="noopener noreferrer">{d.contactInfo.whatsapp}</a>
          </div>
        </div>
      </section>
    </>
  );
}
