import { site } from "@/content/site";

// The sections of the menu, in menu order (content/site.ts). Numbers, doors and the footer all read
// from that one list, so moving or joining sections is a change in one place.
export const section = (id: string) => site.sections.find((s) => s.id === id)!;

type Door = { href: string; label: string; kicker?: string };
export const contactDoor: Door = { href: "/#contact", label: "Get in touch", kicker: "Say hello" };

// The two doors at the foot of a section page: the section before it and the one after it.
// The first section goes back to Home (NextUp's default), the last one goes on to "Get in touch".
export function doors(id: string): { back?: Door; next: Door } {
  const i = site.sections.findIndex((s) => s.id === id);
  const prev = site.sections[i - 1], next = site.sections[i + 1];
  return {
    back: prev ? { href: prev.href, label: prev.title, kicker: `Back · ${prev.n}` } : undefined,
    next: next ? { href: next.href, label: next.title, kicker: `Next · ${next.n}` } : contactDoor,
  };
}
