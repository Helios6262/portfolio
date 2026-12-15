import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { collections, getCollection } from "@/content/projects";
import { Drawing } from "@/components/Drawing";
import { Photo } from "@/components/Photo";
import { Rich } from "@/components/Rich";
import { Model3D } from "@/components/Model3D";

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
                {p.model3d ? (
                  <Model3D src={p.model3d} board={p.model3dBoard} poster={p.image} alt={`3D model of the ${p.title}`} />
                ) : p.image ? (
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

            {(p.chapters?.length ?? 0) > 0 && (
              <section className="log" aria-label="Build log">
                <h3 className="log-title">Build log</h3>
                <div className="log-row explainer">
                  <span className="log-n">00</span>
                  <div className="log-text">
                    <h4>In my own words</h4>
                    <p>{p.explainer ? "A short walk through the project." : <Rich text="[A 60 to 90 second video of you explaining the project to camera.]" />}</p>
                  </div>
                  <figure className="log-media">
                    {p.explainer ? (
                      <video src={p.explainer} controls playsInline preload="metadata" />
                    ) : (
                      <Photo src={null} hint="Video: you, explaining it to camera" />
                    )}
                  </figure>
                </div>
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
