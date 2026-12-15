"""Fetch street lines for each spot in spots.json from Overture Maps (data from OpenStreetMap, ODbL).
Run once with network:  python3 scripts/map/fetch.py OUT_DIR   (needs: pip install pyarrow shapely)
Writes OUT_DIR/<id>.json = {"bbox":[x0,y0,x1,y1],"lines":[[class,[lon,lat,...]],...]}. Nothing here runs at build time."""
import json, math, os, sys
import pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.compute as pc
from shapely import wkb

RELEASE = "2026-11-18.0"
LEVEL = {
  "region": {"motorway", "trunk", "primary", "secondary"},
  "metro": {"motorway", "trunk", "primary", "secondary", "tertiary", "residential", "living_street", "unclassified", "service", "pedestrian", "unknown"},
  "detail": None,  # everything with subtype road
}
here = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[1]
only = set(sys.argv[2:])
os.makedirs(out, exist_ok=True)
spots = json.load(open(os.path.join(here, "spots.json")))["spots"]
s3 = fs.S3FileSystem(anonymous=True, region="us-west-2")
d = ds.dataset(f"overturemaps-us-west-2/release/{RELEASE}/theme=transportation/type=segment/", filesystem=s3, format="parquet")
for s in spots:
  if only and s["id"] not in only: continue
  fn = os.path.join(out, s["id"] + ".json")
  if os.path.exists(fn) and not only: continue
  dlat = s["r"] / 111.32; dlon = s["r"] / (111.32 * math.cos(math.radians(s["lat"])))
  x0, x1, y0, y1 = s["lon"] - dlon, s["lon"] + dlon, s["lat"] - dlat, s["lat"] + dlat
  f = (pc.field("bbox", "xmin") < x1) & (pc.field("bbox", "xmax") > x0) & (pc.field("bbox", "ymin") < y1) & (pc.field("bbox", "ymax") > y0) & (pc.field("subtype") == "road")
  keep = LEVEL[s["level"]]
  if keep: f = f & pc.field("class").isin(sorted(keep))
  t = d.to_table(columns=["class", "geometry"], filter=f)
  lines = []
  for c, g in zip(t.column("class").to_pylist(), t.column("geometry").to_pylist()):
    geom = wkb.loads(g)
    parts = geom.geoms if hasattr(geom, "geoms") else [geom]
    for p in parts:
      flat = []
      for x, y in p.coords: flat += [round(x, 6), round(y, 6)]
      lines.append([c or "unknown", flat])
  json.dump({"bbox": [x0, y0, x1, y1], "lines": lines}, open(fn, "w"), separators=(",", ":"))
  print(s["id"], len(lines), "lines", flush=True)
