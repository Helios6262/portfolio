"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

// The rounded menu bar. A white pill slides under the section you are looking at.
const items = [
  { id: "top", label: "Home", href: "/" },
  { id: "projects", label: "Projects", href: "/#projects" },
  { id: "about", label: "About", href: "/#about" },
  { id: "experience", label: "Experience", href: "/#experience" },
  { id: "shelf", label: "Interests", href: "/#shelf" },
];

export function Nav() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const [active, setActive] = useState(onHome ? "top" : pathname.startsWith("/projects") ? "projects" : pathname.startsWith("/away") ? "shelf" : "");
  const bar = useRef<HTMLElement>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);

  // On the front page, follow the scroll: the last section whose top has passed the menu wins.
  useEffect(() => {
    if (!onHome) {
      setActive(pathname.startsWith("/projects") ? "projects" : pathname.startsWith("/away") ? "shelf" : "");
      return;
    }
    // Sections in page order, and the menu item each one lights up.
    const sections: [string, string][] = [
      ["projects", "projects"], ["about", "about"], ["map", "about"], ["experience", "experience"], ["shelf", "shelf"], ["away", "shelf"], ["contact", ""],
    ];
    // Read positions at most once per frame.
    let queued = 0;
    const onScroll = () => {
      if (queued) return;
      queued = requestAnimationFrame(measure);
    };
    // While a menu tap is sliding the page, the pill stays on the tapped item (no flicker through the ones passed).
    let lock = 0;
    const glide = (e: Event) => { lock = performance.now() + ((e as CustomEvent).detail?.ms ?? 1000) + 120; };
    const release = () => { lock = 0; };
    const measure = () => {
      queued = 0;
      if (performance.now() < lock) return;
      let current = "top";
      for (const [id, item] of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.35) current = item;
      }
      setActive(current);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("section-glide", glide);
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchstart", release, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll); window.removeEventListener("section-glide", glide);
      window.removeEventListener("wheel", release); window.removeEventListener("touchstart", release); cancelAnimationFrame(queued);
    };
  }, [onHome, pathname]);

  useLayoutEffect(() => {
    const el = bar.current?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    setPill(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
  }, [active]);

  return (
    <nav className="menu" aria-label="Main" ref={bar}>
      <span
        className="menu-pill"
        aria-hidden="true"
        style={pill ? { transform: `translateX(${pill.left}px)`, width: pill.width, opacity: 1 } : { opacity: 0 }}
      />
      {items.map((it) => (
        <Link
          key={it.id}
          data-id={it.id}
          href={it.href}
          className={active === it.id ? "on" : undefined}
          aria-current={active === it.id ? "true" : undefined}
          onClick={() => setActive(it.id)}
        >
          {it.id === "top" && (
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <path d="M2.5 7.2 8 2.5l5.5 4.7V13a.5.5 0 0 1-.5.5H9.6V10H6.4v3.5H3a.5.5 0 0 1-.5-.5Z" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
            </svg>
          )}
          {it.label}
        </Link>
      ))}
    </nav>
  );
}
