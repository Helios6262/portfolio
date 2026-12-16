// The map of places. Every picture of it (the world at night down to the glowing street web around each place)
// is drawn once by scripts/map/render.mjs into public/map/deep/; here the points are only projected into the
// same Mercator frame (lib/merc.ts), so the page loads no map library and no map service.
import { X, Y, frame } from "@/lib/merc";
import layers from "@/lib/map-layers.json";
import type { PlaceHub, Sponsor } from "@/content/site";
import { DeepMap, type DHub, type DLayer, type DSponsors } from "./DeepMap";

export function PlacesMap({ title, items, sponsors }: { title: string; items: PlaceHub[]; sponsors?: { title: string; kicker: string; total?: string; items: Sponsor[] } }) {
  const at = (lon: number, lat: number) => ({ x: +X(lon).toFixed(5), y: +Y(lat).toFixed(5), lat, lon });
  const hubs: DHub[] = items.map((h) => ({
    id: h.id, name: h.name, country: h.country, line: h.line, tz: h.tz, route: h.route !== false, heart: !!h.heart, side: h.side ?? "",
    ...at(h.lon, h.lat),
    nodes: h.nodes.map((n) => ({ name: n.name, line: n.line, photo: n.photo, ...at(n.lon, n.lat) })),
  }));
  const sp: DSponsors | undefined = sponsors && { title: sponsors.title, kicker: sponsors.kicker, total: sponsors.total, items: sponsors.items.map((q) => ({ ...q, ...at(q.lon, q.lat) })) };
  return <DeepMap title={title} w={frame.homeW} wAll={frame.W} h={frame.H} layers={layers as DLayer[]} hubs={hubs} sponsors={sp} />;
}
