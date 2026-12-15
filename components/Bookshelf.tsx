"use client";

import { useEffect, useRef, useState } from "react";
import { Rich } from "@/components/Rich";

export type Book = {
  title: string;
  spine?: string;
  author: string;
  year: string | null;
  line: string;
  color: string;
  cover?: string; // the real cover, as sold; if it fails to load, the drawn cover shows instead
};

// Text in [brackets] is a placeholder. On the spines and covers the brackets are dropped so the books stay clean.
const plain = (s: string) => s.replace(/[[\]]/g, "");

// Spine sizes vary a little so the shelf looks real. They repeat if there are more books.
const sizes = [
  { h: 232, w: 46 },
  { h: 208, w: 38 },
  { h: 244, w: 50 },
  { h: 214, w: 40 },
  { h: 236, w: 44 },
  { h: 222, w: 42 },
  { h: 240, w: 40 },
];

// Micro-animations, all with transform and opacity only:
// - the books drop onto the plank one by one the first time the shelf scrolls into view;
// - a hovered book lifts and tips a little, and its shadow on the plank softens;
// - a pressed book gives a little; the chosen one turns to show its cover and rises;
// - its neighbours wobble as it is pulled out; the last book leans on the others;
// - the open cover tilts toward the pointer, with a soft glare.
export function Bookshelf({ books }: { books: Book[] }) {
  const [open, setOpen] = useState(0);
  const [stage, setStage] = useState<"wait" | "drop" | "settled">("wait");
  const [jostle, setJostle] = useState<number[]>([]);
  const [noCover, setNoCover] = useState<number[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const b = books[open];
  const last = books.length - 1;

  // Drop the books in when the shelf first comes into view.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStage("settled");
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setStage("drop");
        window.setTimeout(() => setStage("settled"), 900 + books.length * 80);
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [books.length]);

  useEffect(() => {
    if (!jostle.length) return;
    const t = window.setTimeout(() => setJostle([]), 650);
    return () => window.clearTimeout(t);
  }, [jostle]);

  const choose = (i: number) => {
    if (i === open) return;
    setOpen(i);
    setJostle([i - 1, i + 1, open].filter((n) => n >= 0 && n <= last && n !== i));
  };

  const onKey = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const n = (open + step + books.length) % books.length;
    choose(n);
    tabs.current[n]?.focus();
  };

  // The open cover follows the pointer a few degrees.
  const tilt = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${(x * 14).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${(-y * 10).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(0)}%`);
    el.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(0)}%`);
  };
  const untilt = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    el.style.removeProperty("--ry");
    el.style.removeProperty("--rx");
  };

  return (
    <div className={`shelf shelf-${stage}`} ref={root}>
      <div className="shelf-stage">
        <div className="shelf-books" role="tablist" aria-label="Books" onKeyDown={onKey}>
          {books.map((bk, i) => {
            const s = sizes[i % sizes.length];
            const isOpen = i === open;
            const cls = ["slot", isOpen && "open", i === last && !isOpen && "lean", jostle.includes(i) && "jostle"]
              .filter(Boolean)
              .join(" ");
            return (
              <span
                key={i}
                className={cls}
                style={{ "--h": `${s.h}px`, "--w": `${s.w}px`, "--c": bk.color, "--i": i } as React.CSSProperties}
              >
                <span className="slot-shadow" aria-hidden="true" />
                <button
                  ref={(el) => { tabs.current[i] = el; }}
                  type="button"
                  role="tab"
                  aria-selected={isOpen}
                  tabIndex={isOpen ? 0 : -1}
                  aria-label={`${plain(bk.title)}, ${plain(bk.author)}`}
                  className="book"
                  onClick={() => choose(i)}
                  onPointerMove={isOpen ? tilt : undefined}
                  onPointerLeave={untilt}
                >
                  <span className="book-body">
                    <span className="book-spine">
                      <span className="spine-title">{plain(bk.spine ?? bk.title)}</span>
                      <span className="spine-author">{plain(bk.author).split(" ").slice(-1)[0]}</span>
                    </span>
                    <span className="book-cover" aria-hidden="true">
                      {bk.cover && !noCover.includes(i) ? (
                        <img
                          className="cover-img"
                          src={bk.cover}
                          alt=""
                          referrerPolicy="no-referrer"
                          ref={(el) => {
                            // An image that failed before the page became interactive never fires onError.
                            if (el && el.complete && el.naturalWidth === 0) setNoCover((n) => (n.includes(i) ? n : [...n, i]));
                          }}
                          onError={() => setNoCover((n) => (n.includes(i) ? n : [...n, i]))}
                        />
                      ) : (
                        <>
                          <span className="cover-title">{plain(bk.title)}</span>
                          <span className="cover-rule" />
                          <span className="cover-author">{plain(bk.author)}</span>
                        </>
                      )}
                    </span>
                    <span className="book-glare" aria-hidden="true" />
                  </span>
                </button>
              </span>
            );
          })}
        </div>
        <div className="shelf-plank" aria-hidden="true" />
      </div>
      <div className="shelf-info" role="tabpanel" aria-live="polite" key={open}>
        <span className="label">
          {b.year ? <>Published <Rich text={b.year} /></> : <>Book {open + 1} of {books.length}</>}
        </span>
        <h3><Rich text={b.title} /></h3>
        <span className="shelf-author"><Rich text={b.author} /></span>
        {b.line && <p><Rich text={b.line} /></p>}
        <span className="shelf-hint label">Click a book to pull it out</span>
      </div>
    </div>
  );
}
