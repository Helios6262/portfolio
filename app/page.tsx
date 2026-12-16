import Link from "next/link";
import { site } from "@/content/site";
import { collections } from "@/content/projects";
import { Photo } from "@/components/Photo";
import { Rich } from "@/components/Rich";
import { Bookshelf } from "@/components/Bookshelf";
import { AwayStrip } from "@/components/AwayStrip";
import { PlacesMap } from "@/components/PlacesMap";
import { Showcase, type Slide } from "@/components/Showcase";
import { SectionRail } from "@/components/SectionRail";
import { ProjectCards } from "@/components/ProjectCards";
import { AboutCard } from "@/components/AboutCard";
import { RoleRow } from "@/components/Roles";
import { Education } from "@/components/Education";
import { Results } from "@/components/Results";
import { ContactPanel } from "@/components/ContactPanel";

// The first screen: a slideshow of what I have designed, live in 3D, in the order of site.showcase.
const slides: Slide[] = site.showcase.flatMap((sc) => {
  for (const c of collections) for (const p of c.projects) if (p.slug === sc.project && p.model3d)
    return [{ href: `/projects/${c.slug}/${p.slug}/`, kicker: sc.kicker, title: sc.title, model: p.model3d, board: p.model3dBoard, poster: p.image, distance: sc.distance ?? p.model3dDistance, moving: sc.moving, ms: sc.ms }];
  return [];
});

export default function Home() {
  const { hero, experience, results, shelf, away } = site;
  // The 3 latest roles show; the rest open under "Show all", so the page stays short.
  const top = experience.entries.slice(0, 3), rest = experience.entries.slice(3);
  return (
    <main className="home">
      <SectionRail />
      <section className="row hero">
        <div className="wrap">
          <div className="hero-grid">
            <div className="hero-photo">
              {slides.length > 0 ? <Showcase slides={slides} /> : <Photo src={hero.image} hint={hero.imageHint} alt={site.name} />}
            </div>
            <div className="hero-text">
              <h1><span className="hl">Hi, I'm</span> <span className="hl">{site.shortName}</span></h1>
              <p>
                <Rich text={hero.intro} />
              </p>
              <div className="actions">
                <Link className="btn solid go" href="/#projects">View projects <i aria-hidden="true">→</i></Link>
                <Link className="btn" href="/#contact">Get in touch</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="row" id="projects">
        <div className="wrap">
          <h2 className="center mid">My projects</h2>
          <ProjectCards />
        </div>
      </section>

      <section className="row" id="map">
        <div className="wrap">
          <PlacesMap title={site.places.title} items={site.places.items} sponsors={site.sponsors} />
        </div>
      </section>

      <section className="row" id="about">
        <div className="wrap">
          <AboutCard />
        </div>
      </section>

      <section className="row" id="experience">
        <div className="wrap">
          <div className={`side bubble${experience.images.some((im) => im.image) ? "" : " solo"}`}>
            <div>
              <h2 className="mid">Work experience</h2>
              <div className="rows">
                {top.map((e) => <RoleRow e={e} key={e.title + e.dates} />)}
                {rest.length > 0 && (
                  <details className="more-roles">
                    <summary><span className="btn small">Show all {experience.entries.length} roles</span></summary>
                    {rest.map((e) => <RoleRow e={e} key={e.title + e.dates} />)}
                  </details>
                )}
              </div>
            </div>
            {experience.images.some((im) => im.image) && (
              <div className="photos">
                {experience.images.filter((im) => im.image).slice(0, 1).map((im, i) => (
                  <Photo key={i} className="tall" src={im.image} hint={im.hint} alt="" />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="row" id="education">
        <div className="wrap">
          <Education />
        </div>
      </section>

      {results.show && (
        <section className="row" id="results">
          <div className="wrap">
            <Results />
          </div>
        </section>
      )}

      <section className="row" id="shelf">
        <div className="wrap">
          <div className="bubble">
            <h2 className="mid">On my shelf</h2>
            <Bookshelf books={shelf} />
          </div>
        </div>
      </section>

      <section className="row" id="away">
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
