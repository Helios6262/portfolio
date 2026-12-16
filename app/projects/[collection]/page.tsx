import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { collections, getCollection } from "@/content/projects";
import { ProjectGrid } from "@/components/ProjectGrid";
import { Rich } from "@/components/Rich";
import { NextUp } from "@/components/NextUp";
import { doors } from "@/lib/sections";

export function generateStaticParams() {
  return collections.map((c) => ({ collection: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ collection: string }> }): Promise<Metadata> {
  const c = getCollection((await params).collection);
  return { title: c?.title };
}

export default async function CollectionPage({ params }: { params: Promise<{ collection: string }> }) {
  const collection = getCollection((await params).collection);
  if (!collection) notFound();
  return (
    <main className="row page">
      <div className="wrap">
        <Link className="back" href="/projects/">← All projects</Link>
        <div className="col-head">
          <h1 className="page-title">{collection.title}</h1>
          <p><Rich text={collection.intro} /></p>
        </div>
        <ProjectGrid collection={collection} />
        {collection.note && (
          <p className="label col-note"><Rich text={collection.note} /></p>
        )}
        {(() => {
          const i = collections.indexOf(collection);
          const n = collections[i + 1];
          return <NextUp back={{ href: "/projects/", label: "All projects", kicker: "Projects" }} next={n ? { href: `/projects/${n.slug}/`, label: n.title } : doors("projects").next} />;
        })()}
      </div>
    </main>
  );
}
