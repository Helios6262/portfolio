"use client";
// Eased scrolling on computers: the mouse wheel glides instead of jumping in steps (Lenis).
// Phones and tablets keep their own native scrolling, which is already smooth, and so does anyone
// who asked their system for reduced motion. Links to a section on the same page glide there on every device.
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Sections keep clear of the sticky menu bar through their CSS scroll-margin-top, which Lenis respects.

export function SmoothScroll() {
  const lenis = useRef<Lenis | null>(null);
  const back = useRef(false); // true while the browser's back/forward is restoring a position
  const pathname = usePathname();

  // Phones and tablets: same-page section links slide there in one smooth, eased move (no jump, no stops on the way).
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const stop = () => cancelAnimationFrame(raf);
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || !a.hash || a.target) return;
      const url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname || url.origin !== location.origin) return;
      const el = url.hash === "#top" ? null : document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (url.hash !== "#top" && !el) return;
      e.preventDefault();
      const margin = el ? parseFloat(getComputedStyle(el).scrollMarginTop) || 0 : 0;
      const from = window.scrollY;
      const to = el ? Math.max(0, Math.min(el.getBoundingClientRect().top + from - margin, document.documentElement.scrollHeight - innerHeight)) : 0;
      const dist = Math.abs(to - from);
      const ms = Math.min(1100, 520 + dist * 0.12);
      const t0 = performance.now();
      stop();
      window.dispatchEvent(new CustomEvent("section-glide", { detail: { ms } }));
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / ms), k = 1 - Math.pow(1 - t, 4);
        window.scrollTo({ top: from + (to - from) * k, behavior: "instant" as ScrollBehavior }); // not the CSS smooth scroll, which would fight each step
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
      history.replaceState(history.state, "", url.hash === "#top" ? location.pathname : url.hash);
    };
    document.addEventListener("click", click, true);
    window.addEventListener("touchstart", stop, { passive: true }); // a finger on the screen takes over
    return () => { stop(); document.removeEventListener("click", click, true); window.removeEventListener("touchstart", stop); };
  }, []);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const l = new Lenis({ lerp: 0.11, wheelMultiplier: 1, smoothWheel: true });
    lenis.current = l;
    let raf = requestAnimationFrame(function loop(t) { l.raf(t); raf = requestAnimationFrame(loop); });

    // Same-page section links (/#projects, #top): glide instead of jumping.
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || !a.hash || a.target) return;
      const url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname || url.origin !== location.origin) return;
      const target = url.hash === "#top" ? 0 : document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (target === null) return;
      e.preventDefault();
      window.dispatchEvent(new CustomEvent("section-glide", { detail: { ms: 1100 } }));
      l.scrollTo(target, { offset: 0, duration: 1.1, easing: (x) => 1 - Math.pow(1 - x, 4) });
      history.replaceState(history.state, "", url.hash === "#top" ? location.pathname : url.hash);
    };
    // Capture phase, so this runs before the router's own link handling.
    document.addEventListener("click", click, true);
    return () => { cancelAnimationFrame(raf); document.removeEventListener("click", click, true); l.destroy(); lenis.current = null; };
  }, []);

  // Back and forward: the browser puts the page where it was, so nothing below should move it.
  useEffect(() => {
    const pop = () => { back.current = true; };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);

  // After a page change, start from wherever the new page put the scroll (top, or a #section).
  useEffect(() => {
    const l = lenis.current;
    const wasBack = back.current;
    back.current = false;
    if (!l) {
      // Phones and tablets: a link to a #section on another page (/experience/#abb). The router scrolls there
      // before the page has settled at its final width (the viewport tag is rewritten on every page change,
      // see app/layout.tsx), so it lands short. Line it up again once the layout is final.
      const el = !wasBack && location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      if (!el || el.closest(".dr")) return;
      let n = 0, raf = 0;
      const align = () => {
        el.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" });
        if (++n < 3) raf = requestAnimationFrame(align);
      };
      raf = requestAnimationFrame(align);
      return () => cancelAnimationFrame(raf);
    }
    requestAnimationFrame(() => {
      l.resize();
      if (wasBack) { l.scrollTo(window.scrollY, { immediate: true, force: true }); return; }
      // A new page opens at its top, or at the #section its link names.
      const el = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      if (el && !el.closest(".dr")) l.scrollTo(el, { immediate: true, force: true });
      else l.scrollTo(0, { immediate: true, force: true });
    });
  }, [pathname]);
  return null;
}
