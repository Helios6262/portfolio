import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { collections, getCollection } from "@/content/projects";
import { Photo } from "@/components/Photo";
import { Rich } from "@/components/Rich";
import { Model3D } from "@/components/Model3D";
import { Steps } from "@/components/Steps";
import { LoopVideo } from "@/components/LoopVideo";

type Params = Promise<{ collection: string; slug: string }>;

export function generateStaticParams() {
  return collections.flatMap((c) => c.projects.map((p) => ({ collection: c.slug, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { collection, slug } = await params;
  const p = getCollection(collection)?.projects.find((x) => x.slug === slug);
  return { title: p?.title, description: p?.summary };
}

// A project page explains itself on one page: what it is, one picture, goal / what I did / result,
// the numbers, and (when a project has them) how it works, the story in numbered steps,
// and his own part and what he learned, in his own words.
export default async function ProjectPage({ params }: { params: Params }) {
  const { collection: cSlug, slug } = await params;
  const collection = getCollection(cSlug);
  const index = collection?.projects.findIndex((x) => x.slug === slug) ?? -1;
  if (!collection || index < 0) notFound();
  const p = collection.projects[index];
  const count = collection.projects.length;
  const prev = collection.projects[(index - 1 + count) % count];
  const next = collection.projects[(index + 1) % count];

  // Up to four small boxes at the end. A project can choose them with pageMedia; otherwise its gallery.
  const media = (p.pageMedia ?? p.gallery.map((src) => ({ src, caption: "" }))).slice(0, 4).map((m) =>
    m.src.endsWith(".mp4")
      ? { video: m.src, poster: m.src.replace(/\.mp4$/, ".jpg"), image: null, caption: m.caption ?? "" }
      : { video: null, poster: null, image: m.src, caption: m.caption ?? "" },
  );
  const story = [
    { h: "Goal", t: p.goal },
    { h: "What I did", t: p.brief ?? p.did },
    { h: "Result", t: p.result },
  ].filter((x) => x.t);

  return (
    // The "bp" class gives project pages their faint drawing-paper grid (see globals.css).
    <main className="row page bp">
      <div className="wrap">
        <Link className="back" href={`/projects/${collection.slug}/`}>← Back to {collection.title}</Link>
        <article className="sheet">
          <div className="sheet-body">
            <header className="sheet-head">
              <span className="label"><Rich text={`${collection.title} · ${p.group} · ${p.when}`} /></span>
              <h1>{p.title}</h1>
              <p><Rich text={p.summary} /></p>
              <dl className="meta-line">
                <div><dt>Role</dt><dd><Rich text={p.role} /></dd></div>
                <div><dt>Tools</dt><dd>{p.tags.join(" · ")}</dd></div>
              </dl>
            </header>

            <div className="view-grid">
              {p.model3d ? (
                <figure className="drawing">
                  <Model3D src={p.model3d} board={p.model3dBoard} distance={p.model3dDistance} poster={p.image} alt={`3D model of the ${p.title}`} />
                </figure>
              ) : (
                <Photo className="main-photo" src={p.image} hint="Main photo or render" alt={p.title} />
              )}
              <div className="brief">
                {story.map((x) => (
                  <section key={x.h}>
                    <h3 className="label">{x.h}</h3>
                    <p><Rich text={x.t!} /></p>
                  </section>
                ))}
              </div>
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
              <section className="part">
                <h2 className="part-title">How it works</h2>
                <ol className="chain">
                  {p.chain.map((c) => (
                    <li key={c.label}><b><Rich text={c.label} /></b><span><Rich text={c.note} /></span></li>
                  ))}
                </ol>
              </section>
            )}

            {p.chapters && p.chapters.length > 0 && (
              <section className="part">
                <h2 className="part-title">{p.stepsTitle ?? `How I built it, in ${p.chapters.length} steps`}</h2>
                <Steps steps={p.chapters} />
              </section>
            )}

            {(p.mine?.length || p.learned) && (
              <section className="own">
                {p.mine && p.mine.length > 0 && (
                  <div>
                    <h3 className="label">My part</h3>
                    <ul>{p.mine.map((x) => <li key={x}><Rich text={x} /></li>)}</ul>
                  </div>
                )}
                {p.learned && (
                  <div>
                    <h3 className="label">What I learned</h3>
                    <p><Rich text={p.learned} /></p>
                  </div>
                )}
              </section>
            )}

            {media.length > 0 && (
              <div className="media">
                {media.map((m) => (
                  <figure key={m.video ?? m.image}>
                    {m.video ? (
                      <LoopVideo src={m.video} poster={m.poster ?? undefined} />
                    ) : (
                      <a href={m.image!} target="_blank" rel="noreferrer"><img src={m.image!} alt="" loading="lazy" /></a>
                    )}
                    {m.caption && <figcaption className="label">{m.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            )}

            <div className="sheet-foot">
              <Link className="btn" href={`/projects/${collection.slug}/${prev.slug}/`}>← Previous</Link>
              <Link className="btn" href={`/projects/${collection.slug}/`}>All {collection.title.toLowerCase().startsWith("tecnun") ? collection.title : collection.title.toLowerCase()}</Link>
              <Link className="btn" href={`/projects/${collection.slug}/${next.slug}/`}>Next →</Link>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
