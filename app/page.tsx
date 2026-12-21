import Link from "next/link";
import { site } from "@/content/site";
import { collections } from "@/content/projects";
import { Photo } from "@/components/Photo";
import { Rich } from "@/components/Rich";
import { AwayStrip } from "@/components/AwayStrip";
import { Showcase, type Slide } from "@/components/Showcase";
import { SectionRail } from "@/components/SectionRail";
import { SectionSquares } from "@/components/SectionSquares";
import { ContactPanel } from "@/components/ContactPanel";
import MovedAnchors from "@/components/MovedAnchors";

// The first screen: my portrait beside my name, then a wide band with a slideshow of what I have designed, live in 3D,
// in the order of site.showcase.
const slides: Slide[] = site.showcase.flatMap((sc) => {
  for (const c of collections) for (const p of c.projects) if (p.slug === sc.project && p.model3d)
    return [{ href: `/projects/${c.slug}/${p.slug}/`, kicker: sc.kicker, title: sc.title, model: p.model3d, board: p.model3dBoard, poster: p.image, distance: sc.distance ?? p.model3dDistance, moving: sc.moving, ms: sc.ms }];
  return [];
});

const RAIL: [string, string][] = [["top", "Top"], ["sections", "Sections"], ["away", "Away from the desk"], ["contact", "Contact"]];

// The front page is short on purpose: the first screen, one square per section of the menu (each opens its
// page, and its rows open the parts of that page), the pictures from away from the desk, and how to reach me.
// Everything else lives on the section pages.
export default function Home() {
  const { hero, away } = site;
  return (
    <main className="home">
      <SectionRail sections={RAIL} />
      <MovedAnchors />
      <section className="row hero">
        <div className="wrap">
          <div className="hero-grid">
            <div className="hero-photo">
              <Photo src={hero.image} hint={hero.imageHint} alt={site.name} className="portrait" />
            </div>
            <div className="hero-text">
              <h1><span className="hl">Hi, I'm</span> <span className="hl">{site.shortName}</span></h1>
              <p>
                <Rich text={hero.intro} />
              </p>
              <div className="actions">
                <Link className="btn solid go" href="/projects/">View projects <i aria-hidden="true">→</i></Link>
                <Link className="btn" href="/#contact">Get in touch</Link>
              </div>
            </div>
          </div>
          {slides.length > 0 && (
            <div className="hero-band">
              <Showcase slides={slides} />
            </div>
          )}
        </div>
      </section>

      <section className="row ix" id="sections">
        <div className="wrap">
          <SectionSquares />
        </div>
      </section>

      <section className="row ix" id="away">
        <div className="wrap">
          <AwayStrip tags={away.tags} groups={away.groups} />
        </div>
      </section>

      <section className="row contact-row" id="contact">
        <div className="wrap">
          <ContactPanel />
        </div>
      </section>
    </main>
  );
}
