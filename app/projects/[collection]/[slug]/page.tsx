import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { collections, getCollection } from "@/content/projects";
import { Photo } from "@/components/Photo";
import { Rich } from "@/components/Rich";
import { Model3D } from "@/components/Model3D";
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

// A project page is one short screen: what it is, one picture, the numbers.
// The full technical detail lives in a PDF made by scripts/make-pdfs.mjs (run `npm run pdfs`).
export default async function ProjectPage({ params }: { params: Params }) {
  const { collection: cSlug, slug } = await params;
  const collection = getCollection(cSlug);
  const index = collection?.projects.findIndex((x) => x.slug === slug) ?? -1;
  if (!collection || index < 0) notFound();
  const p = collection.projects[index];
  const count = collection.projects.length;
  const prev = collection.projects[(index - 1 + count) % count];
  const next = collection.projects[(index + 1) % count];

  // The download button only shows when the PDF file exists.
  const pdf = `/pdf/${collection.slug}-${p.slug}.pdf`;
  const hasPdf = fs.existsSync(path.join(process.cwd(), "public", pdf));

  // Up to four small boxes under the numbers. A project can choose them with pageMedia;
  // otherwise: lab clips first, then extra pictures. The rest is in the PDF.
  const chosen = p.pageMedia?.map((m) =>
    m.src.endsWith(".mp4")
      ? { video: m.src, poster: m.src.replace(/\.mp4$/, ".jpg"), image: null, caption: m.caption ?? "" }
      : { video: null, poster: null, image: m.src, caption: m.caption ?? "" },
  );
  const media = (chosen ?? [
    ...(p.chapters ?? []).filter((c) => c.video).map((c) => ({ video: c.video!, poster: c.poster ?? null, image: null as string | null, caption: c.caption ?? c.title })),
    ...p.gallery.map((src) => ({ video: null as string | null, poster: null as string | null, image: src, caption: "" })),
  ]).slice(0, 4);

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
                {(p.brief ?? p.did) && <p><Rich text={(p.brief ?? p.did)!} /></p>}
                <dl className="mini">
                  <div><dt>Role</dt><dd><Rich text={p.role} /></dd></div>
                  <div><dt>Tools</dt><dd>{p.tags.join(" · ")}</dd></div>
                </dl>
                {hasPdf && (
                  <a className="btn solid" href={pdf} download>Technical PDF ↓</a>
                )}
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
