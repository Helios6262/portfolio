"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SectionIcon } from "@/components/SectionIcon";

// The rounded menu bar. Each item is a page; a white pill slides under the page you are on,
// and that item shows its symbol.
const items = [
  { id: "home", label: "Home", href: "/" },
  { id: "projects", label: "Projects", href: "/projects/" },
  { id: "about", label: "About", href: "/about/" },
  { id: "experience", label: "Experience", href: "/experience/" },
  { id: "interests", label: "Interests", href: "/interests/" },
];
const pageOf = (p: string) =>
  p === "/" ? "home"
  : p.startsWith("/projects") ? "projects"
  : p.startsWith("/about") ? "about"
  : p.startsWith("/experience") ? "experience"
  : p.startsWith("/interests") || p.startsWith("/away") ? "interests"
  : "";

export function Nav() {
  const pathname = usePathname();
  const [active, setActive] = useState(pageOf(pathname));
  const bar = useRef<HTMLElement>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  const was = useRef(new Map<string, number>()); // where each name sat before the last change

  useEffect(() => { setActive(pageOf(pathname)); }, [pathname]);

  // The symbol makes its item wider, so the names beside it move. They glide to their new place
  // (measured once, moved with a transform) instead of jumping, and the pill slides to the item.
  const place = (glide: boolean) => {
    const nav = bar.current;
    if (!nav) return;
    for (const a of Array.from(nav.querySelectorAll<HTMLElement>("a[data-id]"))) {
      const t = a.querySelector<HTMLElement>(".menu-t");
      if (!t) continue;
      const now = a.offsetLeft + t.offsetLeft, before = was.current.get(a.dataset.id!);
      was.current.set(a.dataset.id!, now);
      if (glide && before !== undefined && before !== now) {
        t.style.transition = "none";
        t.style.transform = `translateX(${before - now}px)`;
        void t.offsetWidth;
        t.style.transition = "";
        t.style.transform = "";
      }
    }
    const el = nav.querySelector<HTMLElement>(`[data-id="${active}"]`);
    setPill(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
  };
  useLayoutEffect(() => { place(true); }, [active]); // eslint-disable-line react-hooks/exhaustive-deps
  // Fonts arriving or the window changing can move the items: measure again, without motion.
  useEffect(() => {
    const again = () => place(false);
    document.fonts?.ready.then(again);
    window.addEventListener("resize", again);
    return () => window.removeEventListener("resize", again);
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps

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
          aria-current={active === it.id ? "page" : undefined}
          onClick={() => setActive(it.id)}
        >
          {active === it.id && <span className="menu-ic"><SectionIcon id={it.id} /></span>}
          <span className="menu-t">{it.label}</span>
        </Link>
      ))}
    </nav>
  );
}
