import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { collections, getCollection } from "@/content/projects";
import { Drawing } from "@/components/Drawing";
import { Photo } from "@/components/Photo";
import { Rich } from "@/components/Rich";

type Params = Promise<{ collection: string; slug: string }>;
const TO_ADD = "[To add with you.]";
const ZONES = [1, 2, 3, 4, 5, 6];

export function generateStaticParams() {
  return collections.flatMap((c) => c.projects.map((p) => ({ collection: c.slug, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { collection, slug } = await params;
  const p = getCollection(collection)?.projects.find((x) => x.slug === slug);
  return { title: p?.title, description: p?.summary };
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { collection: cSlug, slug } = await params;
  const collection = getCollection(cSlug);
  const index = collection?.projects.findIndex((x) => x.slug === slug) ?? -1;
  if (!collection || index < 0) notFound();
  const p = collection.projects[index];
  const next = collection.projects[(index + 1) % collection.projects.length];
  // Case-study sections are numbered in the order they appear, whichever ones a project has.
  let n = 0;
  const num = () => String(++n).padStart(2, "0");
  const details = [
    { src: p.gallery[0] ?? null, hint: "Photo of the real part", label: "Detail A" },
    { src: p.gallery[1] ?? null, hint: "Simulation plot or CAD render", label: "Detail B" },
    { src: p.gallery[2] ?? null, hint: "Testing or assembly photo", label: "Detail C" },
  ];

  return (
    // The "bp" class switches the whole page to the blueprint colours (see globals.css).
    <main className="row page bp">
      <div className="wrap">
        <Link className="back" href={`/projects/${collection.slug}/`}>← Back to {collection.title}</Link>
        <article className="sheet">
          <div className="zones top" aria-hidden="true">{ZONES.map((z) => <span key={z}>{z}</span>)}</div>
          <div className="sheet-body">
            <header className="sheet-head">
              <span className="label"><Rich text={`${collection.title} · ${p.group}`} /></span>
              <h1>{p.title}</h1>
              <p><Rich text={p.summary} /></p>
            </header>

            <div className="view-grid">
              <figure className="drawing">
                {p.image ? (
                  <img src={p.image} alt={p.title} />
                ) : (
                  <>
                    <Drawing />
                    <figcaption className="caption label">
                      Example drawing. The hero photo, render or interactive 3D model goes here.
                    </figcaption>
                  </>
                )}
              </figure>
              <dl className="specs">
                <div><dt>{collection.groupLabel}</dt><dd><Rich text={p.group} /></dd></div>
                <div><dt>Role</dt><dd><Rich text={p.role} /></dd></div>
                <div><dt>When</dt><dd><Rich text={p.when} /></dd></div>
                <div><dt>Tools and skills</dt><dd>{p.tags.join(", ")}</dd></div>
              </dl>
            </div>

            <div className="story">
              <section><h3>Goal</h3><p><Rich text={p.goal ?? TO_ADD} /></p></section>
              <section><h3>What I did</h3><p><Rich text={p.did ?? TO_ADD} /></p></section>
              <section><h3>Result</h3><p><Rich text={p.result ?? TO_ADD} /></p></section>
            </div>

            {p.metrics.length > 0 && (
              <div className="metrics">
                {p.metrics.map((m) => (
                  <div className="metric" key={m.label}>
                    <span className="val">{m.value}</span>
                    <span className="label">{m.label}</span>
                  </div>
                ))}
              </div>
            )}

            {p.chain && p.chain.length > 0 && (
              <section className="cs">
                <h3 className="cs-title"><span>{num()}</span>How it works</h3>
                <ol className="chain">
                  {p.chain.map((s) => (
                    <li key={s.label}>
                      <b><Rich text={s.label} /></b>
                      <span><Rich text={s.note} /></span>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {p.decisions && p.decisions.length > 0 && (
              <section className="cs">
                <h3 className="cs-title"><span>{num()}</span>Key decisions</h3>
                <table className="cs-table">
                  <thead><tr><th>Problem</th><th>What we chose</th><th>Why</th></tr></thead>
                  <tbody>
                    {p.decisions.map((d) => (
                      <tr key={d.problem}>
                        <td data-label="Problem"><Rich text={d.problem} /></td>
                        <td data-label="What we chose"><Rich text={d.choice} /></td>
                        <td data-label="Why"><Rich text={d.why} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}

            {p.evidence && (
              <section className="cs">
                <h3 className="cs-title"><span>{num()}</span>Evidence</h3>
                <table className="cs-table num">
                  <thead><tr>{p.evidence.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
                  <tbody>
                    {p.evidence.rows.map((r) => (
                      <tr key={r[0]}>{r.map((cell, i) => <td key={i} data-label={p.evidence!.columns[i]}><Rich text={cell} /></td>)}</tr>
                    ))}
                  </tbody>
                </table>
                {p.evidence.note && <p className="cs-note"><Rich text={p.evidence.note} /></p>}
              </section>
            )}

            {(p.mine || p.team) && (
              <section className="cs">
                <h3 className="cs-title"><span>{num()}</span>Who did what</h3>
                <div className="who">
                  <div>
                    <span className="label">My part</span>
                    <ul>{(p.mine ?? []).map((t) => <li key={t}><Rich text={t} /></li>)}</ul>
                  </div>
                  <div>
                    <span className="label">With the team</span>
                    <ul>{(p.team ?? []).map((t) => <li key={t}><Rich text={t} /></li>)}</ul>
                  </div>
                </div>
              </section>
            )}

            {p.learned && (
              <section className="cs">
                <h3 className="cs-title"><span>{num()}</span>What I learned</h3>
                <p className="cs-note"><Rich text={p.learned} /></p>
              </section>
            )}

            {(p.chapters?.length ?? 0) > 0 && (
              <section className="cs">
                <h3 className="cs-title"><span>{num()}</span>Build log</h3>
                <div className="log">
                {p.explainer && (
                  <div className="log-row">
                    <span className="log-n">00</span>
                    <div className="log-text">
                      <h4>In my own words</h4>
                      <p>A short walk through the project.</p>
                    </div>
                    <figure className="log-media">
                      <video src={p.explainer} controls playsInline preload="metadata" />
                    </figure>
                  </div>
                )}
                {p.chapters!.map((c, i) => (
                  <div className="log-row" key={c.title}>
                    <span className="log-n">{String(i + 1).padStart(2, "0")}</span>
                    <div className="log-text">
                      <h4><Rich text={c.title} /></h4>
                      <p><Rich text={c.text} /></p>
                    </div>
                    <figure className="log-media">
                      {c.video ? (
                        <video src={c.video} poster={c.poster ?? undefined} autoPlay muted loop playsInline preload="metadata" />
                      ) : (
                        <Photo src={c.image ?? null} hint={c.hint ?? "Photo or video"} alt="" />
                      )}
                      {c.caption && <figcaption className="label">{c.caption}</figcaption>}
                    </figure>
                  </div>
                ))}
                </div>
              </section>
            )}

            <div className="details">
              {details.map((d) => (
                <figure key={d.label}>
                  <Photo src={d.src} hint={d.hint} alt="" />
                  <figcaption className="label">{d.label}</figcaption>
                </figure>
              ))}
            </div>

            <div className="sheet-foot">
              <Link className="btn" href={`/projects/${collection.slug}/${next.slug}/`}>Next project →</Link>
              <div className="titleblock" aria-label="Drawing title block">
                <div className="s4"><small>Title</small><b>{p.title}</b></div>
                <div className="s2"><small>Project</small><b>{collection.title}</b></div>
                <div className="s2"><small>Drawn by</small><b>H. Estevez</b></div>
                <div><small>Date</small><b><Rich text={p.when} /></b></div>
                <div><small>Scale</small><b>1:1</b></div>
                <div><small>Sheet</small><b>1 of 1</b></div>
                <div><small>Rev</small><b>A</b></div>
              </div>
            </div>
          </div>
          <div className="zones bottom" aria-hidden="true">{ZONES.map((z) => <span key={z}>{z}</span>)}</div>
        </article>
      </div>
    </main>
  );
}
