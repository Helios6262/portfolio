import Link from "next/link";
import { X, Y, frame } from "@/lib/merc";
import type { PlaceHub } from "@/content/site";

// The places map as a still on the front page: the world at night with a light on each place and the route
// between them. It opens the real map on the About page. Same frame and same picture as the map itself.
export function MapDoor({ title, items }: { title: string; items: PlaceHub[] }) {
  const pts = items.map((h) => ({ id: h.id, x: X(h.lon), y: Y(h.lat), route: h.route !== false }));
  const w = frame.homeW;
  const cx = (Math.min(...pts.map((p) => p.x)) + Math.max(...pts.map((p) => p.x))) / 2;
  const x0 = Math.max(0, Math.min(frame.W - w, cx - w / 2));
  const points = items.reduce((n, h) => n + h.nodes.length, 0);
  const countries = new Set(items.map((h) => h.country)).size;
  // The route: one soft arc from each place to the next.
  const route = pts.filter((p) => p.route);
  const arcs = route.slice(1).map((b, i) => {
    const a = route[i], lift = Math.hypot(b.x - a.x, b.y - a.y) * 0.16;
    return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2 - lift).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  }).join(" ");
  return (
    <Link className="mapdoor dcard" href="/about/#map">
      <div className="mapdoor-pic" style={{ aspectRatio: `${w} / ${frame.H}`, backgroundSize: `${((frame.W / w) * 100).toFixed(2)}% 100%`, backgroundPosition: `${((x0 / (frame.W - w)) * 100).toFixed(2)}% 0` }}>
        <svg viewBox={`${x0.toFixed(1)} 0 ${w} ${frame.H}`} preserveAspectRatio="none" aria-hidden="true">
          <path d={arcs} />
        </svg>
        {pts.map((p, i) => (
          <i key={p.id} style={{ left: `${(((p.x - x0) / w) * 100).toFixed(2)}%`, top: `${((p.y / frame.H) * 100).toFixed(2)}%`, animationDelay: `${(i * 0.7).toFixed(1)}s` }} />
        ))}
      </div>
      <div className="mapdoor-cap">
        <span className="mapdoor-t">{title}</span>
        <span className="label">{items.length} places · {points} points · {countries} countries</span>
        <span className="dgo" aria-hidden="true">Open the map <i>→</i></span>
      </div>
    </Link>
  );
}
