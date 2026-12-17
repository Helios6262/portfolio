import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { collections, getCollection } from "@/content/projects";
import { PageHead } from "@/components/PageHead";
import { ProjectGrid } from "@/components/ProjectGrid";
import { Rich } from "@/components/Rich";
import { NextUp } from "@/components/NextUp";
import { winOf } from "@/lib/windows";
import { doors } from "@/lib/sections";

export function generateStaticParams() {
  return collections.map((c) => ({ collection: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ collection: string }> }): Promise<Metadata> {
  const c = getCollection((await params).collection);
  return { title: c?.title };
}

const two = (i: number) => String(i + 1).padStart(2, "0");

// A group of projects, in the same look as the Projects page: its number and name, what it is, and every project
// as the same window as on the Projects page's ring.
export default async function CollectionPage({ params }: { params: Promise<{ collection: string }> }) {
  const collection = getCollection((await params).collection);
  if (!collection) notFound();
  const i = collections.indexOf(collection);
  const next = collections[i + 1];
  // only what the windows show goes to the browser, not the projects' whole stories
  const items = collection.projects.map((p, k) => ({ win: winOf(collection, p, k), group: p.group, when: p.when }));
  return (
    <main className="row page sec gpage">
      <div className="wrap">
        <Link className="back" href="/projects/">← All projects</Link>
        <PageHead id="projects" n={`${two(i)} / ${two(collections.length - 1)}`} title={collection.title} say={collection.intro} small />
        <ProjectGrid items={items} filter={collection.filterByGroup ? collection.groupLabel : null} />
        {collection.note && (
          <p className="label col-note"><Rich text={collection.note} /></p>
        )}
        <NextUp back={{ href: "/projects/", label: "All projects", kicker: "Projects" }} next={next ? { href: `/projects/${next.slug}/`, label: next.title } : doors("projects").next} />
      </div>
    </main>
  );
}
