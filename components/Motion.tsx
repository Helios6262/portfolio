"use client";
// Soft entrances: blocks fade in and rise a few pixels as they scroll into view.
// Only opacity and transform change, which the browser animates without redrawing the page,
// and no element moves from its place in the layout.
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const TARGETS = [
  ".row h2", ".col-head", ".tile", ".card", ".about-card", ".rows", ".side > :last-child", ".shelf .shelf-info", ".away",
  ".sheet-head", ".view-grid > *", ".metrics", ".media figure", ".contact",
].join(",");

export function Motion() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>(TARGETS)).filter((el) => !el.closest(".rv"));
    const io = new IntersectionObserver(
      (entries) => {
        // Items that enter together come in one after another.
        let i = 0;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.style.transitionDelay = `${Math.min(i++, 5) * 70}ms`;
          el.classList.add("in");
          io.unobserve(el);
          el.addEventListener("transitionend", () => { el.style.transitionDelay = ""; }, { once: true });
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    for (const el of els) {
      // Whatever is already on screen stays put: the page itself fades in (app/template.tsx).
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) continue;
      el.classList.add("rv");
      io.observe(el);
    }
    return () => io.disconnect();
  }, [pathname]);
  return null;
}
