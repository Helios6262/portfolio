import Link from "next/link";
import { site } from "@/content/site";
import { collections } from "@/content/projects";
import { Photo } from "@/components/Photo";
import { Rich } from "@/components/Rich";
import { Bookshelf } from "@/components/Bookshelf";
import { AwayStrip } from "@/components/AwayStrip";
import { Showcase, type Slide } from "@/components/Showcase";
import { SectionRail } from "@/components/SectionRail";
import { ProjectCards } from "@/components/ProjectCards";
import { IndexHead } from "@/components/IndexHead";
import { MapDoor } from "@/components/MapDoor";
import { ContactPanel } from "@/components/ContactPanel";
import MovedAnchors from "@/components/MovedAnchors";

// The first screen: a slideshow of what I have designed, live in 3D, in the order of site.showcase.
const slides: Slide[] = site.showcase.flatMap((sc) => {
  for (const c of collections) for (const p of c.projects) if (p.slug === sc.project && p.model3d)
    return [{ href: `/projects/${c.slug}/${p.slug}/`, kicker: sc.kicker, title: sc.title, model: p.model3d, board: p.model3dBoard, poster: p.image, distance: sc.distance ?? p.model3dDistance, moving: sc.moving, ms: sc.ms }];
  return [];
});

const RAIL: [string, string][] = [["top", "Top"], ...site.sections.map((s) => [s.id, s.title] as [string, string]), ["contact", "Contact"]];

// The front page is the index of the site: the first screen, then one numbered block per section of the menu.
// Each block shows the best of its section and opens the section's own page.
export default function Home() {
  const { hero, about, experience, results, shelf, away } = site;
  const sec = (id: string) => site.sections.find((s) => s.id === id)!;
  const total = collections.reduce((n, c) => n + c.projects.length, 0);
  const feature = results.rows.find((r) => "feature" in r && r.feature);
  return (
    <main className="home">
      <SectionRail sections={RAIL} />
      <MovedAnchors />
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
                <Link className="btn solid go" href="/projects/">View projects <i aria-hidden="true">→</i></Link>
                <Link className="btn" href="/#contact">Get in touch</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="row ix" id="projects">
        <div className="wrap">
          <IndexHead {...sec("projects")} all={`All ${total} projects`} />
          <ProjectCards />
        </div>
      </section>

      <section className="row ix" id="about">
        <div className="wrap">
          <IndexHead {...sec("about")} all="More about me" />
          <div className="ix-two">
            <Link className="bubble dcard about-door" href="/about/">
              <p className="door-say"><Rich text={sec("about").say} /></p>
              <dl className="door-facts">
                {about.facts.map((f) => <div key={f.k}><dt>{f.k}</dt><dd>{f.v}</dd></div>)}
                <div><dt>Languages</dt><dd>{about.languages.map((l) => l.name).join(" · ")}</dd></div>
              </dl>
              <span className="dgo" aria-hidden="true">About me <i>→</i></span>
            </Link>
            <MapDoor title={site.places.title} items={site.places.items} />
          </div>
        </div>
      </section>

      <section className="row ix" id="experience">
        <div className="wrap">
          <IndexHead {...sec("experience")} all="All roles and results" />
          <div className="bubble xp-door">
            <div className="xrows">
              {experience.entries.slice(0, 3).map((e) => (
                <Link className="xrow" href={`/experience/#${e.id}`} key={e.id}>
                  <span className="label"><Rich text={e.dates} /></span>
                  <span className="row-main">
                    <b><Rich text={e.title} /></b>
                    <span><Rich text={e.org} /></span>
                  </span>
                  <i aria-hidden="true">→</i>
                </Link>
              ))}
            </div>
            {results.show && feature && (
              <Link className="rk-tile feature xp-feat" href="/experience/#results">
                <span className="rk-ev">{feature.event} <i>{feature.year}</i></span>
                <b className="rk-big w"><span className="rk-star" aria-hidden>★</span>{feature.big}</b>
                <span className="rk-what">{feature.what}</span>
                <span className="rk-line">{results.summary}</span>
                <span className="xp-go" aria-hidden="true">All results <i>→</i></span>
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="row ix" id="interests">
        <div className="wrap">
          <IndexHead {...sec("interests")} all="Interests page" />
          <div className="sec-stack">
            <div className="bubble" id="shelf">
              <h2 className="mid">On my shelf</h2>
              <Bookshelf books={shelf} />
            </div>
            <div id="away"><AwayStrip tags={away.tags} groups={away.groups} /></div>
          </div>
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
