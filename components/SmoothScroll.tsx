"use client";
// Eased scrolling on computers: the mouse wheel glides instead of jumping in steps (Lenis).
// Phones and tablets keep their own native scrolling, which is already smooth, and so does anyone
// who asked their system for reduced motion. Links to a section on the same page glide there too.
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Sections keep clear of the sticky menu bar through their CSS scroll-margin-top, which Lenis respects.

export function SmoothScroll() {
  const lenis = useRef<Lenis | null>(null);
  const back = useRef(false); // true while the browser's back/forward is restoring a position
  const pathname = usePathname();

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
      l.scrollTo(target, { offset: 0, duration: 1.1, easing: (x) => 1 - Math.pow(1 - x, 4) });
      history.replaceState(history.state, "", url.hash === "#top" ? location.pathname : url.hash);
    };
    // Capture phase, so this runs before the router's own link handling.
    document.addEventListener("click", click, true);
    const pop = () => { back.current = true; };
    window.addEventListener("popstate", pop);
    return () => { cancelAnimationFrame(raf); document.removeEventListener("click", click, true); window.removeEventListener("popstate", pop); l.destroy(); lenis.current = null; };
  }, []);

  // After a page change, start from wherever the new page put the scroll (top, or a #section).
  useEffect(() => {
    const l = lenis.current;
    if (!l) return;
    const wasBack = back.current;
    back.current = false;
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
