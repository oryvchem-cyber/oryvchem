"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, localeMeta, type Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";

export function Header({ locale, t, phone, phoneHref, pages = [] }: { locale: Locale; t: Dict["nav"]; phone: string; phoneHref: string; pages?: { slug: string; title: string }[] }) {
  const pathname = usePathname() || `/${locale}`;
  // Articles have their own slug in each language, so the switcher sends them to the Insights list instead of a 404.
  const rest = pathname.replace(/^\/(en|ar|fr)/, "").replace(/^\/insights\/.+$/, "/insights");
  const home = `/${locale}`;
  // Few top-level links keep the bar calm and the quote button always visible; the rest sit under "More".
  const primary: [string, string][] = [
    [`${home}#categories`, t.categories],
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
  const links = [...primary, ...secondary];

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

  return (
    <header className="nav">
      <a className="skip" href="#main">{t.skip}</a>
      <div className="wrap nav-inner">
        <Link href={home} className="brand" aria-label="Oryvchem">
          <span className="mark" />
          Oryvchem
        </Link>
        <nav className="links" aria-label="Primary">
          {primary.map(([href, label]) => (
            <Link key={href} href={href}>{label}</Link>
          ))}
          <details className="more-menu">
            <summary>{t.more}</summary>
            <div className="more-panel">
              {secondary.map(([href, label]) => (
                <Link key={href} href={href}>{label}</Link>
              ))}
            </div>
          </details>
        </nav>
        <div className="nav-right">
          {langSwitch("lang")}
          <a className="nav-phone" href={phoneHref} dir="ltr">☎ {phone}</a>
          {/* Short label on phones so the quote button stays visible next to the menu. */}
          <Link className="nav-cta" href={`${home}#contact`} aria-label={t.quote}>
            <span className="cta-long" aria-hidden="true">{t.quote}</span>
            <span className="cta-short" aria-hidden="true">{t.quoteShort}</span>
          </Link>
          <details className="burger">
            <summary aria-label={t.menu}><span /><span /><span /></summary>
            <div className="burger-panel">
              {links.map(([href, label]) => (
                <Link key={href} href={href}>{label}</Link>
              ))}
              <Link href={`${home}#contact`}>{t.contact}</Link>
              <a href={phoneHref} dir="ltr">☎ {phone}</a>
              {langSwitch("lang burger-lang")}
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
