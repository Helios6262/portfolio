import Link from "next/link";
import { site } from "@/content/site";
import { collections } from "@/content/projects";

// Every page ends with the whole map of the site, so there is always a way on.
export function Footer() {
  return (
    <footer className="row foot">
      <div className="wrap">
        <nav className="foot-links" aria-label="Site">
          <Link href="/">Home</Link>
          {collections.map((c) => <Link key={c.slug} href={`/projects/${c.slug}/`}>{c.title}</Link>)}
          <Link href="/away/">Away from the desk</Link>
          <Link href="/#contact">Get in touch</Link>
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
