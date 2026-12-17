import type { Collection, Project } from "@/content/projects";
import type { Win } from "@/components/ProjectWindow";

// A project as its window (components/ProjectWindow.tsx). The Projects page's ring and the group's own page show
// the same one, numbered by its place in the group.
export function winOf(c: Collection, p: Project, k: number): Win {
  return {
    href: `/projects/${c.slug}/${p.slug}/`,
    n: String(k + 1).padStart(2, "0"),
    title: p.title,
    summary: p.summary,
    tag: c.filterByGroup ? p.group : null,
    cut: p.cutout ?? null,
    photo: p.cardPhoto ?? p.image,
    fig: p.metrics[0]?.value ?? null,
    figLabel: p.metrics[0]?.label ?? null,
    model: !!p.model3d,
  };
}
