"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, localeMeta, type Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";

export function Header({ locale, t, phone, phoneHref, pages = [] }: { locale: Locale; t: Dict["nav"]; phone: string; phoneHref: string; pages?: { slug: string; title: string }[] }) {
  const pathname = usePathname() || `/${locale}`;
  // Articles have their own slug in each language, so the switcher sends them to the Insights list instead of a 404.
  const rest = pathname.replace(/^\/(en|ar|fr)/, "").replace(/^\/insights\/.+$/, "/insights");
  const home = `/${locale}`;
  // Kept short so the header never crowds the quote button; the rest sits under "More" (and in the mobile menu).
  const primary: [string, string][] = [
    [`${home}#categories`, t.categories],
    [`${home}#capability`, t.capability],
    [`${home}#process`, t.process],
    [`${home}/insights`, t.insights],
  ];
  const secondary: [string, string][] = [
    [`${home}#markets`, t.markets],
    [`${home}#compliance`, t.compliance],
    [`${home}#faq`, t.faq],
    ...pages.map((p): [string, string] => [`${home}/${encodeURIComponent(p.slug)}`, p.title]),
  ];

  const moreRef = useRef<HTMLDetailsElement>(null);
  const burgerRef = useRef<HTMLDetailsElement>(null);
  const closeAll = () => {
    moreRef.current?.removeAttribute("open");
    burgerRef.current?.removeAttribute("open");
  };

  // Menus close on navigation, on a click outside them and on Escape.
  useEffect(closeAll, [pathname]);
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      for (const el of [moreRef.current, burgerRef.current]) if (el?.open && !el.contains(e.target as Node)) el.removeAttribute("open");
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const open = [moreRef.current, burgerRef.current].find((el) => el?.open);
      if (!open) return;
      open.removeAttribute("open");
      open.querySelector("summary")?.focus();
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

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
          <details className="nav-more" ref={moreRef}>
            <summary>{t.more}<span className="caret" aria-hidden="true" /></summary>
            <div className="nav-more-panel">
              {secondary.map(([href, label]) => (
                <Link key={href} href={href} onClick={closeAll}>{label}</Link>
              ))}
            </div>
          </details>
        </nav>
        <div className="nav-right">
          {langSwitch("lang")}
          <a className="nav-phone" href={phoneHref} dir="ltr">{phone}</a>
          <Link className="nav-cta" href={`${home}#contact`} aria-label={t.quote}>
            <span className="cta-long" aria-hidden="true">{t.quote}</span>
            <span className="cta-short" aria-hidden="true">{t.quoteShort}</span>
          </Link>
          <details className="burger" ref={burgerRef}>
            <summary aria-label={t.menu}><span /><span /><span /></summary>
            <div className="burger-panel">
              {[...primary, ...secondary].map(([href, label]) => (
                <Link key={href} href={href} onClick={closeAll}>{label}</Link>
              ))}
              <Link href={`${home}#contact`} onClick={closeAll}>{t.contact}</Link>
              <a href={phoneHref} dir="ltr">☎ {phone}</a>
              {langSwitch("lang burger-lang")}
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
