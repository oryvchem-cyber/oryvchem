"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

/** Blocks that glide in the first time they scroll into view. */
const REVEAL = [
  "main .section-head",
  ".facts",
  ".cat-card",
  ".capability .cat-card",
  ".feat-list li",
  ".flow li",
  ".pc",
  ".labx",
  ".market",
  ".compliance-list li",
  ".compliance-note",
  ".faq details",
  ".contact-info",
  ".prose > *",
].join(",");

/**
 * Progressive enhancement only (without JS, or with reduced motion, everything is visible and static):
 * - header gets a "scrolled" state
 * - the process route and the payment track draw themselves once, the first time they scroll into view
 * - content blocks below the fold glide in once as they are reached
 */
export function Enhance() {
  const pathname = usePathname();
  const router = useRouter();

  // Buttons: a liquid fills the button from the point clicked, with a few bubbles. Purely visual, never delays the action.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onDown = (e: PointerEvent) => {
      const btn = (e.target as HTMLElement).closest<HTMLElement>(".btn-primary, .nav-cta, .btn-ghost, .btn-wa, .labx-btn");
      if (!btn || (btn as HTMLButtonElement).disabled) return;
      const r = btn.getBoundingClientRect();
      const fx = document.createElement("span");
      fx.className = "btn-pour";
      fx.setAttribute("aria-hidden", "true");
      fx.style.setProperty("--x", `${e.clientX - r.left}px`);
      for (let i = 0; i < 5; i++) {
        const b = document.createElement("i");
        b.style.left = `${12 + Math.random() * 76}%`;
        b.style.animationDelay = `${120 + i * 70}ms`;
        fx.appendChild(b);
      }
      btn.appendChild(fx);
      window.setTimeout(() => fx.remove(), 1100);
    };
    document.addEventListener("pointerdown", onDown, { passive: true });
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  // Category links: a short molecular burst from the card before its page opens (about 0.4 s; skipped for
  // new-tab clicks, keyboard-less modifiers and reduced motion, so the link always works as a link).
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a.cat-card, .cat-switch a, .feat-list a, .pc a");
      if (!a || a.target || !a.href.startsWith(location.origin) || a.getAttribute("aria-current") === "page") return;
      e.preventDefault();
      const veil = document.createElement("div");
      veil.className = "mol-veil";
      veil.setAttribute("aria-hidden", "true");
      veil.style.setProperty("--x", `${e.clientX}px`);
      veil.style.setProperty("--y", `${e.clientY}px`);
      veil.innerHTML =
        `<svg viewBox="-60 -60 120 120"><polygon points="0,-34 29.4,-17 29.4,17 0,34 -29.4,17 -29.4,-17"/><circle r="15"/>` +
        [0, 60, 120, 180, 240, 300].map((d) => `<line x1="0" y1="-34" x2="0" y2="-52" transform="rotate(${d})"/><circle cy="-55" r="3.4" transform="rotate(${d})"/>`).join("") +
        `</svg>`;
      document.body.appendChild(veil);
      a.classList.add("is-opening");
      const url = new URL(a.href);
      window.setTimeout(() => router.push(url.pathname + url.search + url.hash), 380);
      window.setTimeout(() => { veil.classList.add("out"); a.classList.remove("is-opening"); }, 900);
      window.setTimeout(() => veil.remove(), 1500);
    };
    // capture phase: runs before the Link's own handler, which then sees defaultPrevented and leaves navigation to us
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  useEffect(() => {
    const onScroll = () => document.querySelector("header.nav")?.classList.toggle("scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window);
    const tracks = Array.from(document.querySelectorAll<HTMLElement>(".steps, .pay-track"));
    if (calm) {
      tracks.forEach((t) => t.classList.add("drawn"));
      return;
    }

    const observers: IntersectionObserver[] = [];

    for (const track of tracks) {
      track.classList.add("will-draw");
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            track.classList.add("drawn");
            io.disconnect();
          }
        },
        { threshold: 0.35 },
      );
      io.observe(track);
      observers.push(io);
    }

    // Only hide what is still below the fold, so nothing on screen flickers.
    const fold = window.innerHeight * 0.92;
    const items = Array.from(document.querySelectorAll<HTMLElement>(REVEAL)).filter(
      (el) => el.getBoundingClientRect().top > fold && !el.classList.contains("rv"),
    );
    const seen = new Map<Element, number>();
    for (const el of items) {
      const parent = el.parentElement;
      const i = parent ? (seen.get(parent) ?? 0) : 0;
      if (parent) seen.set(parent, i + 1);
      // category cards come in one by one, a little slower than the rest
      const step = el.matches(".cat-card, .pc") ? 110 : 70;
      el.style.setProperty("--rv-delay", `${Math.min(i % 6, 5) * step}ms`);
      el.classList.add("rv");
    }
    const done = (e: TransitionEvent) => {
      const el = e.currentTarget as HTMLElement;
      if (e.propertyName !== "opacity") return;
      el.classList.remove("rv", "rv-in");
      el.style.removeProperty("--rv-delay");
      el.removeEventListener("transitionend", done);
    };
    const rio = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.addEventListener("transitionend", done);
          el.classList.add("rv-in");
          rio.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    items.forEach((el) => rio.observe(el));
    observers.push(rio);

    return () => observers.forEach((o) => o.disconnect());
  }, [pathname]);

  return null;
}
