import Link from "next/link";
import { site } from "@/content/site";
import { collections } from "@/content/projects";
import { Photo } from "@/components/Photo";
import { Rich } from "@/components/Rich";
import { ContactForm } from "@/components/ContactForm";
import { Bookshelf } from "@/components/Bookshelf";
import { AwayStrip } from "@/components/AwayStrip";
import { LoopVideo } from "@/components/LoopVideo";
import { PlacesMap } from "@/components/PlacesMap";
import { Showcase, type Slide } from "@/components/Showcase";
import { SectionRail } from "@/components/SectionRail";
import { Languages } from "@/components/Languages";

// The first screen: a slideshow of what I have designed, live in 3D, in the order of site.showcase.
const slides: Slide[] = site.showcase.flatMap((sc) => {
  for (const c of collections) for (const p of c.projects) if (p.slug === sc.project && p.model3d)
    return [{ href: `/projects/${c.slug}/${p.slug}/`, kicker: sc.kicker, title: sc.title, model: p.model3d, board: p.model3dBoard, poster: p.image, distance: sc.distance ?? p.model3dDistance, moving: sc.moving, ms: sc.ms }];
  return [];
});

export default function Home() {
  const { hero, about, experience, education, results, shelf, away, contact } = site;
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
          <div className="pcards">
            {collections.map((c, i) => {
              // Cover: the collection's own picture, else the first project picture in it; else a list of what is inside.
              const cover = c.tile.image ?? c.projects.find((p) => p.image)?.image ?? null;
              return (
                <Link className={`pcard${cover ? "" : " list"}`} key={c.slug} href={`/projects/${c.slug}/`}>
                  <div className="pcard-cover">
                    {cover ? (
                      <img src={cover} alt="" loading="lazy" />
                    ) : (
                      <ol>
                        {c.projects.slice(0, 4).map((p) => <li key={p.slug}>{p.title}</li>)}
                        {c.projects.length > 4 && <li className="more-n">+ {c.projects.length - 4} more</li>}
                      </ol>
                    )}
                    <span className="pcard-n">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <div className="pcard-body">
                    <h3>{c.title}</h3>
                    <span className="label">{c.projects.length} {c.projects.length === 1 ? "project" : "projects"}</span>
                    <span className="pcard-go" aria-hidden="true">Open <i>→</i></span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="row" id="map">
        <div className="wrap">
          <PlacesMap title={site.places.title} items={site.places.items} sponsors={site.sponsors} />
        </div>
      </section>

      <section className="row" id="about">
        <div className="wrap">
          <div className={`about-card bubble${about.image ? "" : " solo"}`}>
            <div className="about-text">
              <h2>About me</h2>
              <p className="sub">{about.subtitle}</p>
              {about.paragraphs.map((t, i) => (
                <p key={i}>
                  <Rich text={t} />
                </p>
              ))}
              <Languages items={about.languages} />
            </div>
            {about.image && (
              <div className="about-photo">
                <Photo src={about.image} hint={about.imageHint} alt="" />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="row" id="experience">
        <div className="wrap">
          <div className={`side bubble${experience.images.some((im) => im.image) ? "" : " solo"}`}>
            <div>
              <h2 className="mid">Work experience</h2>
              <div className="rows">
                {(() => {
                const role = (e: (typeof experience.entries)[number]) => {
                  const points = "points" in e && e.points ? e.points : [];
                  const hasMedia = "media" in e && !!e.media;
                  const head = (
                    <>
                      <span className="label"><Rich text={e.dates} /></span>
                      <span className="row-main">
                        <b><Rich text={e.title} />{hasMedia && <span className="tag has-media">Photos and video</span>}</b>
                        <span><Rich text={e.org} /></span>
                      </span>
                    </>
                  );
                  // Each role is one line. The detail opens on click, so the page stays short.
                  return e.text || points.length > 0 ? (
                    <details className="fold" key={e.title + e.dates}>
                      <summary>{head}<span className="more" aria-hidden="true" /></summary>
                      <div className="fold-body">
                        {e.text && <p><Rich text={e.text} /></p>}
                        {points.length > 0 && (
                          <ul className="points">
                            {points.map((pt) => <li key={pt}><Rich text={pt} /></li>)}
                          </ul>
                        )}
                      {"media" in e && e.media && (
                        <div className="entry-media">
                          {e.media.map((m) =>
                            "sound" in m && m.sound ? (
                              <video key={m.src} className="wide" src={m.src} poster={m.poster} aria-label={m.alt} autoPlay muted loop controls playsInline preload="none" />
                            ) : "poster" in m && m.poster ? (
                              <LoopVideo key={m.src} src={m.src} poster={m.poster} label={m.alt} />
                            ) : (
                              <img key={m.src} src={m.src} alt={m.alt} loading="lazy" />
                            )
                          )}
                        </div>
                      )}
                      </div>
                    </details>
                  ) : (
                    <div className="fold" key={e.title + e.dates}><div className="fold-line">{head}</div></div>
                  );
                };
                // The 3 latest roles show; the rest open under "Show all", so the page stays short.
                const top = experience.entries.slice(0, 3), rest = experience.entries.slice(3);
                return (
                  <>
                    {top.map(role)}
                    {rest.length > 0 && (
                      <details className="more-roles">
                        <summary><span className="btn small">Show all {experience.entries.length} roles</span></summary>
                        {rest.map(role)}
                      </details>
                    )}
                  </>
                );
                })()}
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
          <div className={`side edu bubble${education.image ? "" : " solo"}`}>
            <div>
              <h2 className="mid">Education</h2>
              <div className="rows">
                {education.entries.map((e) => (
                  <details className="fold" key={e.title}>
                    <summary>
                      <span className="row-main"><b><Rich text={e.title} /></b><span><Rich text={e.lines[0]} /></span></span>
                      <span className="more" aria-hidden="true" />
                    </summary>
                    <div className="fold-body">
                      {e.lines.slice(1).map((l) => <span key={l}><Rich text={l} /></span>)}
                      <p><Rich text={e.text} /></p>
                    </div>
                  </details>
                ))}
              </div>
            </div>
            {education.image && (
              <div className="photos">
                <Photo className="wide-photo" src={education.image} hint={education.imageHint} alt="" />
              </div>
            )}
          </div>
        </div>
      </section>

      {results.show && (
        <section className="row" id="results">
          <div className="wrap">
            <div className="bubble">
              <h2 className="mid">Competition results</h2>
              {results.summary && <p className="rk-sum">{results.summary}</p>}
              <div className="rk">
                {results.rows.filter((r) => "feature" in r && r.feature).map((r) => (
                  <div className={`rk-tile${"feature" in r && r.feature ? " feature" : ""}`} key={r.event + r.year}>
                    <span className="rk-ev">{r.event} <i>{r.year}</i></span>
                    <b className={/^\d/.test(r.big) ? "rk-big n" : "rk-big w"}>{"feature" in r && r.feature && <span className="rk-star" aria-hidden>★</span>}<span className={/^\d/.test(r.big) ? "rk-num" : ""}>{r.big.split("/")[0]}</span>{r.big.includes("/") && <small>/{r.big.split("/")[1]}</small>}</b>
                    <span className="rk-what">{r.what}</span>
                    {"entry" in r && r.entry && <span className="rk-entry">{r.entry}</span>}
                    {"tags" in r && r.tags && r.tags.filter((t) => t.startsWith("★")).map((t) => <span className="rk-tag star" key={t}><i aria-hidden>★</i>{t.slice(1).trim()}</span>)}
                    {"tags" in r && r.tags && r.tags.some((t) => !t.startsWith("★")) && <span className="rk-tags">{r.tags.filter((t) => !t.startsWith("★")).map((t) => <span className="rk-tag" key={t}>{t}</span>)}</span>}
                    <span className="rk-line"><span className="rk-ov">Overall</span><em className="rk-num">{r.line.split(" of ")[0]}</em><small> / {r.line.split(" of ")[1]}</small></span>
                  </div>
                ))}
                <div className="rk-row">
                  {results.rows.filter((r) => !("feature" in r && r.feature)).map((r) => (
                  <div className={`rk-tile${"feature" in r && r.feature ? " feature" : ""}`} key={r.event + r.year}>
                    <span className="rk-ev">{r.event} <i>{r.year}</i></span>
                    <b className={/^\d/.test(r.big) ? "rk-big n" : "rk-big w"}>{"feature" in r && r.feature && <span className="rk-star" aria-hidden>★</span>}<span className={/^\d/.test(r.big) ? "rk-num" : ""}>{r.big.split("/")[0]}</span>{r.big.includes("/") && <small>/{r.big.split("/")[1]}</small>}</b>
                    <span className="rk-what">{r.what}</span>
                    {"entry" in r && r.entry && <span className="rk-entry">{r.entry}</span>}
                    {"tags" in r && r.tags && r.tags.filter((t) => t.startsWith("★")).map((t) => <span className="rk-tag star" key={t}><i aria-hidden>★</i>{t.slice(1).trim()}</span>)}
                    {"tags" in r && r.tags && r.tags.some((t) => !t.startsWith("★")) && <span className="rk-tags">{r.tags.filter((t) => !t.startsWith("★")).map((t) => <span className="rk-tag" key={t}>{t}</span>)}</span>}
                    <span className="rk-line"><span className="rk-ov">Overall</span><em className="rk-num">{r.line.split(" of ")[0]}</em><small> / {r.line.split(" of ")[1]}</small></span>
                  </div>
                ))}
                </div>
              </div>
              <p className="label source-line">
                Source: <a href={results.sourceUrl}>{results.sourceLabel}</a>, {results.sourceChecked}. {results.entryNote}
              </p>
            </div>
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
          <div className="contact bubble">
            <div className="panel-dark">
              <h2 className="small">Get in touch</h2>
              <p>{contact.text}</p>
              <div className="contact-lines">
                <span><Rich text={contact.phone} /></span>
                <span><Rich text={contact.email} /></span>
                {contact.links.length > 0 ? (
                  contact.links.map((l) => (
                    <a key={l.url} href={l.url}>{l.label}</a>
                  ))
                ) : (
                  <span><Rich text={contact.linksPlaceholder} /></span>
                )}
              </div>
              <div className="cv-line">
                <span>Click here to see my CV:</span>
                {contact.cvUrl ? (
                  <a className="pdf" href={contact.cvUrl} aria-label="Open CV (PDF)">PDF</a>
                ) : (
                  <span className="pdf" aria-label="CV not added yet">PDF</span>
                )}
              </div>
            </div>
            <ContactForm />
          </div>
        </div>
      </section>
    </main>
  );
}
