// The map of places: built once at build time from Natural Earth land shapes (world-atlas),
// drawn as a field of dots, so the page ships one small SVG and no map library.
import { geoNaturalEarth1, geoContains } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import land110 from "world-atlas/land-110m.json";
import { MapView, type MapPin } from "./MapView";

const W = 944, H = 400, STEP = 7;

export function PlacesMap({ title, items }: { title: string; items: { id: string; name: string; country: string; lat: number; lon: number; line: string }[] }) {
  const topo = land110 as unknown as Topology<{ land: GeometryCollection }>;
  const land = feature(topo, topo.objects.land);
  // Frame from western Canada to central Europe.
  const frame = { type: "MultiPoint" as const, coordinates: [[-135, 58], [-95, 12], [25, 58], [20, 34]] };
  const proj = geoNaturalEarth1().fitExtent([[10, 10], [W - 10, H - 10]], frame);

  let dots = "";
  for (let y = STEP / 2; y < H; y += STEP) {
    for (let x = STEP / 2; x < W; x += STEP) {
      const ll = proj.invert!([x, y]);
      if (ll && geoContains(land, ll)) dots += `M${x.toFixed(1)} ${y.toFixed(1)}h0`;
    }
  }

  const pins: MapPin[] = items.map((p) => {
    const [x, y] = proj([p.lon, p.lat])!;
    return { ...p, x, y };
  });
  // Arcs between consecutive places: curves drawn on the map itself, lifted so they read as flights.
  const arcs = pins.slice(1).map((b, i) => {
    const a = pins[i];
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2 - Math.max(12, d * 0.28);
    return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  });

  // The dot field never changes, so it ships as a picture: drawn once, never re-drawn while the route animates.
  const dotsSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><path d="${dots}" fill="none" stroke="#3b5162" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  const dotsUrl = `data:image/svg+xml;base64,${Buffer.from(dotsSvg).toString("base64")}`;
  return <MapView title={title} w={W} h={H} dotsUrl={dotsUrl} pins={pins} arcs={arcs} />;
}
