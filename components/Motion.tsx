"use client";
// Site-wide motion, all in one place:
// - blocks fade in and rise a few pixels as they scroll into view;
// - each ruled section line draws itself across once when it arrives;
// - pictures fade in when they have loaded, instead of popping in;
// - key numbers count up when they come into view;
// - the menu bar gets a soft shadow once the page is scrolled.
// Only opacity and transform animate (the line uses transform too), so the browser does the work
// without redrawing the page, and no element moves from its place in the layout.
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const TARGETS = [
  ".ix-head", ".row h2", ".col-head", ".tile", ".pcard", ".card", ".about-card", ".rows", ".side > :last-child", ".shelf .shelf-info", ".away",
  ".sheet-head", ".view-grid > *", ".metrics", ".media figure", ".contact", ".part", ".own",
  ".dcard", ".xp-door", ".pgroup-side", ".plist", ".svc-body", ".svc-media",
].join(",");
const PICTURES = "main img";
const NUMBERS = ".metric .val, .rk-num, .svc-nums dt";

const ease = (x: number) => 1 - Math.pow(1 - x, 3);

function countUp(el: HTMLElement) {
  const text = el.textContent ?? "";
  const m = text.match(/^(\D*?)(\d+(?:[.,]\d+)?)(.*)$/s);
  if (!m) return;
  const [, pre, num, post] = m;
  const sep = num.includes(",") ? "," : ".";
  const decimals = num.split(/[.,]/)[1]?.length ?? 0;
  const target = parseFloat(num.replace(",", "."));
  if (!isFinite(target) || target === 0) return;
  const t0 = performance.now(), dur = 1100;
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / dur);
    const v = (target * ease(k)).toFixed(decimals).replace(".", sep);
    el.textContent = pre + v + post;
    if (k < 1) requestAnimationFrame(step);
    else el.textContent = text;
  };
  requestAnimationFrame(step);
}

export function Motion() {
  const pathname = usePathname();

  // Menu bar shadow once the page has moved.
  useEffect(() => {
    const root = document.documentElement;
    let queued = 0;
    // Reading progress line. Chrome and Firefox drive it from the scroll on their own (CSS scroll timeline, globals.css).
    // Safari's version of that (all browsers on iPhone and iPad) lags and ghosts on fast phone scrolls, so there it is
    // set here once per frame, which on a free main thread follows the finger exactly.
    const webkit = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Android|Edg\//.test(navigator.userAgent) || /CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
    const bar = webkit ? document.querySelector<HTMLElement>(".progress") : null;
    if (bar) root.classList.add("js-progress");
    const set = () => {
      queued = 0;
      root.classList.toggle("scrolled", window.scrollY > 8);
      if (bar) {
        const max = root.scrollHeight - window.innerHeight;
        bar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
      }
    };
    const onScroll = () => { if (!queued) queued = requestAnimationFrame(set); };
    set();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(queued); };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onScreen = (el: Element) => { const r = el.getBoundingClientRect(); return r.top < window.innerHeight && r.bottom > 0; };

    // Pictures: hidden until loaded, then fade in (and settle from a slight zoom inside their frame).
    const shown = (img: HTMLImageElement) => img.classList.remove("ld");
    for (const img of Array.from(document.querySelectorAll<HTMLImageElement>(PICTURES))) {
      if (img.complete && img.naturalWidth) continue;
      img.classList.add("ld");
      img.addEventListener("load", () => shown(img), { once: true });
      img.addEventListener("error", () => shown(img), { once: true });
    }

    const touchDev = window.matchMedia("(pointer: coarse)").matches;
    const io = new IntersectionObserver(
      (entries) => {
        // Items that enter together come in one after another.
        let i = 0;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          io.unobserve(el);
          if (el.matches(NUMBERS)) { countUp(el); continue; }
          if (el.classList.contains("ln")) { el.classList.add("drawn"); continue; }
          el.style.transitionDelay = `${Math.min(i++, touchDev ? 2 : 5) * (touchDev ? 50 : 70)}ms`;
          el.classList.add("in");
          el.addEventListener("transitionend", () => { el.style.transitionDelay = ""; }, { once: true });
        }
      },
      // Phones start the fade a little before a block comes on screen, so you never scroll onto an empty space.
      { rootMargin: document.documentElement.classList.contains("phone") || document.documentElement.classList.contains("tablet") ? "0px 0px 12% 0px" : "0px 0px -8% 0px" },
    );

    // Whatever is already on screen stays put: the page itself fades in (app/template.tsx).
    for (const el of Array.from(document.querySelectorAll<HTMLElement>(TARGETS))) {
      if (el.closest(".rv") || onScreen(el)) continue;
      el.classList.add("rv");
      io.observe(el);
    }
    for (const el of Array.from(document.querySelectorAll<HTMLElement>("main .row:not(.hero):not(.page)"))) {
      if (onScreen(el)) continue;
      el.classList.add("ln");
      io.observe(el);
    }
    for (const el of Array.from(document.querySelectorAll<HTMLElement>(NUMBERS))) io.observe(el);
    return () => io.disconnect();
  }, [pathname]);
  return null;
}
