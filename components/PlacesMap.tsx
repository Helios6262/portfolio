// The map of places. The dot field is drawn at build time into public/map/dots.svg (scripts/make-map-dots.mjs);
// here only the pins are projected into the same frame (lib/map-frame.json), so the page loads no map library.
import { geoNaturalEarth1 } from "d3-geo";
import f from "@/lib/map-frame.json";
import type { PlaceHub } from "@/content/site";
import { MapView, type MapHub } from "./MapView";

export function PlacesMap({ title, items }: { title: string; items: PlaceHub[] }) {
  const proj = geoNaturalEarth1().fitExtent([[f.pad, f.pad], [f.W - f.pad, f.H - f.pad]], { type: "MultiPoint", coordinates: f.frame });
  const at = (lon: number, lat: number) => { const [x, y] = proj([lon, lat])!; return { x: +x.toFixed(2), y: +y.toFixed(2) }; };
  const hubs: MapHub[] = items.map((h) => ({
    id: h.id, name: h.name, country: h.country, line: h.line, route: h.route !== false, heart: !!h.heart, side: h.side ?? "", ...at(h.lon, h.lat),
    nodes: h.nodes.map((n) => ({ name: n.name, line: n.line, photo: n.photo, ...(n.lat != null && n.lon != null ? at(n.lon, n.lat) : {}) })),
  }));
  return <MapView title={title} w={f.W} h={f.H} dotsUrl="/map/dots.svg" hubs={hubs} />;
}
