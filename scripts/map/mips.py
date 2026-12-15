"""Smaller copies of every map picture (<id>@2.webp = half, <id>@4.webp = quarter), so the map loads and draws
small copies when a picture is seen small. Run after render.mjs:  python3 scripts/map/mips.py  (needs pillow)."""
import glob, os
from PIL import Image
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../public/map/deep")
for f in sorted(glob.glob(os.path.join(d, "*.webp"))):
  if "@" in f: continue
  im = Image.open(f); im.load()
  for k in (2, 4):
    out = f[:-5] + f"@{k}.webp"
    im.resize((round(im.width / k), round(im.height / k)), Image.LANCZOS).save(out, "WEBP", quality=80, method=5)
  print(os.path.basename(f))
