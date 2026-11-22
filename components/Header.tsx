import Link from "next/link";
import { site } from "@/content/site";

export function Header() {
  return (
    <>
      {site.draft && (
        <div className="preview-bar">
          <div className="wrap">
            <b>DRAFT</b> · Hatched boxes are where pictures go. <b>[Brackets]</b> mark what is still to confirm.
          </div>
        </div>
      )}
      <header className="site-head">
        <div className="wrap">
          <Link className="site-name" href="/">
            {site.name}
          </Link>
          <nav className="nav" aria-label="Main">
            <Link className="btn small" href="/">
              Home
            </Link>
            <Link className="btn small" href="/#projects">
              View projects
            </Link>
            <Link className="btn small" href="/#contact">
              Get in touch
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}
