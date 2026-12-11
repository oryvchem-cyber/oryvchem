"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, localeMeta, type Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { BrandMark, BrandWord } from "./chem/Brand";

type NavCat = { slug: string; name: string; code: string };

export function Header({
  locale,
  t,
  allLabel,
  phone,
  phoneHref,
  cats = [],
  pages = [],
}: {
  locale: Locale;
  t: Dict["nav"];
  allLabel: string;
  phone: string;
  phoneHref: string;
  cats?: NavCat[];
  pages?: { slug: string; title: string }[];
}) {
  const pathname = usePathname() || `/${locale}`;
  // Articles have their own slug in each language, so the switcher sends them to the Insights list instead of a 404.
  const rest = pathname.replace(/^\/(en|ar|fr)/, "").replace(/^\/insights\/.+$/, "/insights");
  const home = `/${locale}`;
  const catHref = (slug: string) => `${home}/products/${slug}`;
  const onCat = (slug: string) => pathname.startsWith(catHref(slug));
  // Products open a panel with one link per category page; a few other links stay top-level, the rest sit under "More".
  const primary: [string, string][] = [
    [`${home}/services`, t.services],
    [`${home}#process`, t.process],
    [`${home}#markets`, t.markets],
  ];
  const secondary: [string, string][] = [
    [`${home}#capability`, t.capability],
    [`${home}#compliance`, t.compliance],
    [`${home}#faq`, t.faq],
    ...pages.map((p): [string, string] => [`${home}/${encodeURIComponent(p.slug)}`, p.title]),
  ];

  const langSwitch = (className: string) => (
    <div className={className} role="group" aria-label={t.language}>
      {locales.map((l) => (
        <Link
          key={l}
          href={l === locale ? pathname : `/${l}${rest}`}
          hrefLang={localeMeta[l].hreflang}
          lang={l}
          aria-current={l === locale ? "true" : undefined}
          className={l === locale ? "on" : undefined}
        >
          {l === "en" ? "EN" : l === "ar" ? "ع" : "FR"}
        </Link>
      ))}
    </div>
  );

  // Close an open <details> menu after a link inside it is chosen (client navigation keeps the header mounted).
  const closeMenus = (e: React.MouseEvent) => {
    const d = (e.target as HTMLElement).closest("details");
    if (d) d.open = false;
  };

  return (
    <header className="nav">
      <a className="skip" href="#main">{t.skip}</a>
      <div className="wrap nav-inner">
        <Link href={home} className="brand" aria-label="Oryvchem">
          <BrandMark />
          <BrandWord />
        </Link>
        <nav className="links" aria-label="Primary">
          <details className="more-menu prod-menu">
            <summary className={pathname.includes("/products/") ? "on" : undefined}>{t.categories}</summary>
            <div className="more-panel prod-panel" onClick={closeMenus}>
              {cats.map((c) => (
                <Link key={c.slug} href={catHref(c.slug)} aria-current={onCat(c.slug) ? "page" : undefined}>
                  {c.code && <span className="pp-code" dir="ltr">{c.code}</span>}
                  <span>{c.name}</span>
                </Link>
              ))}
              <Link href={`${home}#categories`} className="pp-all">{allLabel} →</Link>
            </div>
          </details>
          {primary.map(([href, label]) => (
            <Link key={href} href={href}>{label}</Link>
          ))}
          <details className="more-menu">
            <summary>{t.more}</summary>
            <div className="more-panel" onClick={closeMenus}>
              {secondary.map(([href, label]) => (
                <Link key={href} href={href}>{label}</Link>
              ))}
            </div>
          </details>
        </nav>
        <div className="nav-right">
          {langSwitch("lang")}
          <a className="nav-phone" href={phoneHref} dir="ltr">{phone}</a>
          {/* Short label on phones so the quote button stays visible next to the menu. */}
          <Link className="nav-cta" href={`${home}#contact`} aria-label={t.quote}>
            <span className="cta-long" aria-hidden="true">{t.quote}</span>
            <span className="cta-short" aria-hidden="true">{t.quoteShort}</span>
          </Link>
          <details className="burger">
            <summary aria-label={t.menu}><span /><span /><span /></summary>
            <div className="burger-panel" onClick={closeMenus}>
              <span className="burger-h">{t.categories}</span>
              {cats.map((c) => (
                <Link key={c.slug} href={catHref(c.slug)} className="burger-cat" aria-current={onCat(c.slug) ? "page" : undefined}>
                  {c.code && <span className="pp-code" dir="ltr">{c.code}</span>}
                  {c.name}
                </Link>
              ))}
              <span className="burger-h">{t.more}</span>
              {[...primary, ...secondary].map(([href, label]) => (
                <Link key={href} href={href}>{label}</Link>
              ))}
              <Link href={`${home}#contact`}>{t.contact}</Link>
              <a href={phoneHref} dir="ltr">{phone}</a>
              {langSwitch("lang burger-lang")}
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
