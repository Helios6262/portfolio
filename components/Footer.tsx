import Link from "next/link";
import { site } from "@/content/site";
import { collections } from "@/content/projects";

// Every page ends with the whole map of the site, so there is always a way on:
// the five pages of the menu first, then the pages inside them.
export function Footer() {
  return (
    <footer className="row foot">
      <div className="wrap">
        <nav className="foot-links" aria-label="Site">
          <Link href="/">Home</Link>
          {site.sections.map((s) => <Link key={s.id} href={s.href}>{s.title}</Link>)}
          <Link href="/#contact">Get in touch</Link>
        </nav>
        <nav className="foot-links sub" aria-label="Inside the sections">
          {collections.map((c) => <Link key={c.slug} href={`/projects/${c.slug}/`}>{c.title}</Link>)}
          <Link href="/away/">Away from the desk</Link>
        </nav>
        <div className="foot-base">
          <span className="label">© {site.name}</span>
          {site.draftBar && <span className="label">Draft · no pictures yet</span>}
          <a className="label to-top" href="#top">↑ Back to top</a>
        </div>
      </div>
    </footer>
  );
}
