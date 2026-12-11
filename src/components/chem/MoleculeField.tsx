"use client";

import { useEffect, useRef } from "react";

/**
 * Drifting atoms that form bonds when they come close and break them as they part, with the odd gold atom.
 * The cursor gently pulls nearby atoms. One small canvas: it pauses when off screen or in a hidden tab,
 * uses fewer atoms on phones, and draws a single still frame for reduced motion.
 */
export function MoleculeField({ className = "", density = 1 }: { className?: string; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    type Atom = { x: number; y: number; vx: number; vy: number; r: number; gold: boolean };
    let atoms: Atom[] = [];
    let w = 0, h = 0, raf = 0, visible = true;
    const mouse = { x: -9999, y: -9999 };
    const LINK = 130;

    const size = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width; h = rect.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(70, (w * h) / (w < 700 ? 22000 : 15000)) * density);
      atoms = Array.from({ length: n }, (_, i) => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.32, vy: (Math.random() - 0.5) * 0.32,
        r: 1.4 + Math.random() * 2.2, gold: i % 9 === 0,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const a of atoms) {
        if (!calm) {
          const dx = mouse.x - a.x, dy = mouse.y - a.y, d2 = dx * dx + dy * dy;
          if (d2 < 160 * 160) { a.vx += dx * 0.00002 * 6; a.vy += dy * 0.00002 * 6; }
          a.vx *= 0.995; a.vy *= 0.995;
          // keep a minimum drift so the field never freezes
          if (Math.abs(a.vx) + Math.abs(a.vy) < 0.08) { a.vx += (Math.random() - 0.5) * 0.05; a.vy += (Math.random() - 0.5) * 0.05; }
          a.x += a.vx; a.y += a.vy;
          if (a.x < -20) a.x = w + 20; else if (a.x > w + 20) a.x = -20;
          if (a.y < -20) a.y = h + 20; else if (a.y > h + 20) a.y = -20;
        }
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < atoms.length; i++) {
        for (let j = i + 1; j < atoms.length; j++) {
          const a = atoms[i], b = atoms[j];
          const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
          if (d < LINK) {
            const k = 1 - d / LINK;
            ctx.strokeStyle = a.gold || b.gold ? `rgba(245,184,61,${k * 0.45})` : `rgba(103,232,249,${k * 0.38})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      for (const a of atoms) {
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = a.gold ? "rgba(255,210,122,0.95)" : "rgba(103,232,249,0.85)";
        ctx.shadowColor = a.gold ? "rgba(245,184,61,0.9)" : "rgba(34,211,238,0.9)";
        ctx.shadowBlur = 8; ctx.fill(); ctx.shadowBlur = 0;
      }
    };

    const loop = () => { draw(); if (visible && !document.hidden) raf = requestAnimationFrame(loop); };
    const start = () => { cancelAnimationFrame(raf); if (calm) draw(); else raf = requestAnimationFrame(loop); };

    size(); start();
    const ro = new ResizeObserver(() => { size(); start(); });
    ro.observe(canvas);
    const io = new IntersectionObserver((es) => { visible = es.some((e) => e.isIntersecting); start(); });
    io.observe(canvas);
    const host = canvas.parentElement ?? canvas;
    const move = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    const leave = () => { mouse.x = mouse.y = -9999; };
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerleave", leave);
    const vis = () => start();
    document.addEventListener("visibilitychange", vis);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [density]);

  return <canvas ref={ref} className={`mol-field ${className}`} aria-hidden="true" />;
}
