import { Rich } from "@/components/Rich";

// One project as a window: the same window on the Projects page's turning ring and on its group's page.
export type Win = {
  href: string;
  n: string;              // its number in the group: 01, 02 ...
  title: string;
  summary: string;
  tag: string | null;     // car or kind (TeR27, System ...)
  cut: string | null;     // the thing alone on a transparent background: it floats in front of the glass
  photo: string | null;   // a photograph: it fills the window
  fig: string | null;     // the project's first key number, and what it measures
  figLabel: string | null;
  model: boolean;         // has a 3D model on its page
};

// Every window has one shape: a small line on top, a screen, and the title. The screen shows, in this order of
// preference, the project's render floating out of it, its photograph, its key number, or the window's number.
export type Kind = "obj" | "pic" | "fig" | "plain";
export const kindOf = (w: Win): Kind => (w.cut ? "obj" : w.photo ? "pic" : w.fig ? "fig" : "plain");

// The inside of a window: its face, the render that floats out of it, and the four corners that close in on its
// screen when the window locks on (data-lock on the window). veil: the shade a window takes further round the ring.
export function WindowInner({ w, kind, veil = false }: { w: Win; kind: Kind; veil?: boolean }) {
  return (
    <span className="ow-in">
      <span className="ow-face">
        <span className="ow-top"><span>{w.n}{w.tag ? ` · ${w.tag}` : ""}</span>{w.model && <span>3D</span>}</span>
        <span className="ow-screen">
          {kind === "pic" && <img className="ow-pic" src={w.photo!} alt="" loading="lazy" draggable={false} />}
          {kind === "obj" && <span className="ow-light" aria-hidden="true" />}
          {kind === "fig" && <span className="ow-fig"><b>{w.fig}</b>{w.figLabel && <small>{w.figLabel}</small>}</span>}
          {kind === "plain" && <b className="ow-no" aria-hidden="true">{w.n}</b>}
        </span>
        <span className="ow-title"><Rich text={w.title} /></span>
      </span>
      {veil && <span className="ow-veil" aria-hidden="true" />}
      {kind === "obj" && <span className="ow-obj" aria-hidden="true"><img src={w.cut!} alt="" loading="lazy" draggable={false} /></span>}
      <span className="ow-lock" aria-hidden="true"><i /><i /><i /><i /></span>
    </span>
  );
}
