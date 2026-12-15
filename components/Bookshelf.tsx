"use client";

import { useState } from "react";
import { Rich } from "@/components/Rich";

export type Book = {
  title: string;
  spine?: string;
  author: string;
  year: string | null;
  line: string;
  color: string;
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

export function Bookshelf({ books }: { books: Book[] }) {
  const [open, setOpen] = useState(0);
  const b = books[open];
  return (
    <div className="shelf">
      <div className="shelf-stage">
        <div className="shelf-books" role="tablist" aria-label="Books">
          {books.map((bk, i) => {
            const s = sizes[i % sizes.length];
            const isOpen = i === open;
            return (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={isOpen}
                aria-label={`${plain(bk.title)}, ${plain(bk.author)}`}
                className={`book${isOpen ? " open" : ""}`}
                style={{ "--h": `${s.h}px`, "--w": `${s.w}px`, "--c": bk.color } as React.CSSProperties}
                onClick={() => setOpen(i)}
              >
                <span className="book-spine">
                  <span className="spine-title">{plain(bk.spine ?? bk.title)}</span>
                  <span className="spine-author">{plain(bk.author).split(" ").slice(-1)[0]}</span>
                </span>
                <span className="book-cover" aria-hidden="true">
                  <span className="cover-title">{plain(bk.title)}</span>
                  <span className="cover-rule" />
                  <span className="cover-author">{plain(bk.author)}</span>
                </span>
              </button>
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
