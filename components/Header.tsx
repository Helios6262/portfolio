import Link from "next/link";
import { site } from "@/content/site";
import { Nav } from "@/components/Nav";

export function Header() {
  return (
    <>
      {site.draftBar && (
        <div className="preview-bar">
          <div className="wrap">
            <b>DRAFT</b> · Hatched boxes are where pictures go. <b>[Brackets]</b> mark what is still to confirm.
          </div>
        </div>
      )}
      <header className="site-head">
        <div className="progress" aria-hidden="true" />
        <div className="wrap">
          <Link className="site-name" href="/">
            {site.name}
          </Link>
          <Nav items={[{ id: "home", label: "Home", href: "/" }, ...site.sections.map((s) => ({ id: s.id, label: s.title, href: s.href }))]} />
        </div>
      </header>
    </>
  );
}
