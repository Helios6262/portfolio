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

export default function Home() {
  const { hero, about, experience, education, results, shelf, away, contact } = site;
  return (
    <main>
      <section className="row hero">
        <div className="wrap">
          <div className="hero-grid">
            <div className="hero-photo">
              <Photo src={hero.image} hint={hero.imageHint} alt={site.name} />
            </div>
            <div className="hero-text">
              <h1><span className="hl">Hi, I'm</span> <span className="hl">{site.shortName}</span></h1>
              <p>
                <Rich text={hero.intro} />
              </p>
              <div className="actions">
                <Link className="btn" href="/#projects">View projects</Link>
                <Link className="btn" href="/#contact">Get in touch</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="row" id="projects">
        <div className="wrap">
          <h2 className="center mid">My projects</h2>
          <div className="tiles">
            {collections.map((c) => (
              <Link className="tile" key={c.slug} href={`/projects/${c.slug}/`}>
                <Photo src={c.tile.image} hint={c.tile.hint} alt="">
                  <span className="tile-title">{c.title}</span>
                </Photo>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="row" id="about">
        <div className="wrap">
          <div className="about-card">
            <div className="about-text">
              <h2>About me</h2>
              <p className="sub">{about.subtitle}</p>
              {about.paragraphs.map((t, i) => (
                <p key={i}>
                  <Rich text={t} />
                </p>
              ))}
              <p className="label">{about.languages}</p>
            </div>
            <div className="about-photo">
              <Photo src={about.image} hint={about.imageHint} alt="" />
            </div>
          </div>
        </div>
      </section>

      <section className="row" id="map">
        <div className="wrap">
          <PlacesMap title={site.places.title} items={site.places.items} />
        </div>
      </section>

      <section className="row" id="experience">
        <div className="wrap">
          <div className="side">
            <div>
              <h2 className="mid">Work experience</h2>
              <div className="rows">
                {experience.entries.map((e) => {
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
                })}
              </div>
            </div>
            <div className="photos">
              {experience.images.slice(0, 1).map((im, i) => (
                <Photo key={i} className="tall" src={im.image} hint={im.hint} alt="" />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="row">
        <div className="wrap">
          <div className="side edu">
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
            <div className="photos">
              <Photo className="wide-photo" src={education.image} hint={education.imageHint} alt="" />
            </div>
          </div>
        </div>
      </section>

      {results.show && (
        <section className="row">
          <div className="wrap">
            <h2 className="mid">Competition results</h2>
            <div className="xp-list">
              {results.rows.map((r) => (
                <div className="xp" key={r.event}>
                  <span className="label">{r.event}</span>
                  <div><h3>{r.place}</h3></div>
                  <p>{r.note}</p>
                </div>
              ))}
            </div>
            <p className="label source-line">
              Source: <a href={results.sourceUrl}>{results.sourceLabel}</a>, {results.sourceChecked}.
            </p>
          </div>
        </section>
      )}

      <section className="row" id="shelf">
        <div className="wrap">
          <h2 className="mid">On my shelf</h2>
          <Bookshelf books={shelf} />
        </div>
      </section>

      <section className="row" id="away">
        <div className="wrap">
          <AwayStrip tags={away.tags} groups={away.groups} />
        </div>
      </section>

      <section className="row contact-row" id="contact">
        <div className="wrap">
          <div className="contact">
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
