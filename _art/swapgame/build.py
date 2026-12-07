"""Build assets for the vedm.dev swap game (assets/research/swapgame.js).

1. Playfield: lower-48 states, Albers projection, rasterised into CELL-unit blocks coloured by zone,
   written into swapgame.js between /*PIXMAP*/ ... /*END PIXMAP*/ markers.
2. Hub positions in the same projected units -> printed, and written into swapgame.js between
   /*HUBS*/ ... /*END HUBS*/ markers.
3. Sprites: the Aseprite exports (*.png here) -> palette + rows, written into swapgame.js between
   /*SPRITES*/ ... /*END SPRITES*/ markers. Edit the .aseprite files (or make_sprites.lua),
   export PNG, then re-run:  python3 _art/swapgame/build.py

State outlines: the public us-states GeoJSON (pass its path as argv[1]).
"""
import json
import math
import re
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
SITE = HERE.parent.parent
GEO = Path(sys.argv[1])

W = 600.0                      # viewBox width
PAD = 6.0

ZONE_OF = {}
for s in "Washington Oregon California Nevada Idaho Montana Wyoming Utah Arizona Colorado".split() + ["New Mexico"]:
    ZONE_OF[s] = 1
for s in ["North Dakota", "South Dakota", "Nebraska", "Kansas", "Oklahoma", "Texas", "Minnesota", "Iowa",
          "Missouri", "Arkansas", "Louisiana", "Wisconsin"]:
    ZONE_OF[s] = 2
SKIP = {"Alaska", "Hawaii", "Puerto Rico"}

HUBS = {   # id: (name, code, lon, lat)
    "a": ("Seattle", "SEA", -122.33, 47.61),
    "c": ("Los Angeles", "LA", -118.24, 34.05),
    "d": ("Minneapolis", "MSP", -92.0, 45.6),      # nudged NE: room around the Kansas City corridor
    "e": ("Kansas City", "KC", -96.6, 39.0),       # nudged W
    "f": ("Dallas", "DAL", -99.6, 31.2),          # nudged SW: longer KC routes, away from ATL
    "g": ("New York", "NYC", -74.01, 40.71),
    "i": ("Atlanta", "ATL", -83.3, 33.4),         # nudged E
}

# Albers equal-area conic, USGS lower-48 parameters
P1, P2, P0, L0 = map(math.radians, (29.5, 45.5, 37.5, -96.0))
N_ = (math.sin(P1) + math.sin(P2)) / 2
C_ = math.cos(P1) ** 2 + 2 * N_ * math.sin(P1)
R0 = math.sqrt(C_ - 2 * N_ * math.sin(P0)) / N_


def albers(lon, lat):
    rho = math.sqrt(C_ - 2 * N_ * math.sin(math.radians(lat))) / N_
    th = N_ * (math.radians(lon) - L0)
    return rho * math.sin(th), -(R0 - rho * math.cos(th))      # y down


def rdp(pts, eps):
    if len(pts) < 3:
        return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dx, dy = x2 - x1, y2 - y1
    L = math.hypot(dx, dy)
    i, dmax = 0, -1.0
    for k in range(1, len(pts) - 1):
        if L < 1e-6:                   # closed ring: first == last, use distance to that point
            d = math.hypot(pts[k][0] - x1, pts[k][1] - y1)
        else:
            d = abs(dy * pts[k][0] - dx * pts[k][1] + x2 * y1 - y2 * x1) / L
        if d > dmax:
            i, dmax = k, d
    if dmax > eps:
        return rdp(pts[: i + 1], eps)[:-1] + rdp(pts[i:], eps)
    return [pts[0], pts[-1]]


geo = json.load(open(GEO))
states = []
for f in geo["features"]:
    name = f["properties"]["name"]
    if name in SKIP:
        continue
    g = f["geometry"]
    polys = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
    rings = [[albers(lon, lat) for lon, lat in poly[0]] for poly in polys]
    states.append((name, ZONE_OF.get(name, 3), rings))

xs = [x for _, _, rs in states for r in rs for x, _ in r]
ys = [y for _, _, rs in states for r in rs for _, y in r]
x0, y0 = min(xs), min(ys)
S = (W - 2 * PAD) / (max(xs) - x0)
H = math.ceil((max(ys) - y0) * S + 2 * PAD)


def tr(p):
    return ((p[0] - x0) * S + PAD, (p[1] - y0) * S + PAD)


def path_d(rings):
    out = []
    for r in rings:
        pts = rdp([tr(p) for p in r], 0.35)
        if len(pts) < 4:
            continue
        out.append("M" + " ".join(f"{x:.1f},{y:.1f}" for x, y in pts) + "Z")
    return "".join(out)


# chunky playfield: one block per CELL map units, coloured by zone (0 = sea)
from matplotlib.path import Path as MPath
CELL = 6
zone_paths = [(zz, MPath([tr(p) for p in r])) for _, zz, rs in states for r in rs]
cols, rows = int(W // CELL), int(H // CELL)
pix = []
for ry in range(rows):
    runs, cur, start = [], 0, 0
    for cx in range(cols + 1):
        z = 0
        if cx < cols:
            pt = ((cx + 0.5) * CELL, (ry + 0.5) * CELL)
            for zz, mp in zone_paths:
                if mp.contains_point(pt):
                    z = zz
                    break
        if z != cur or cx == cols:
            if cur:
                runs.append([start, cx - start, cur])
            cur, start = z, cx
    pix.append(runs)
pix_js = "var CELL = %d;\n    var PIX = %s;" % (CELL, json.dumps(pix, separators=(",", ":")))
print("playfield: %d x %d cells, %d runs" % (cols, rows, sum(len(r) for r in pix)))

hubs = {k: [round(v, 1) for v in tr(albers(lon, lat))] + [name, code] for k, (name, code, lon, lat) in HUBS.items()}
hub_js = "var MAPW = %d, MAPH = %d;\n    var HUBXY = %s;" % (W, H, json.dumps(hubs))
print(hub_js)

# sprites: palette + rows of palette indices ("." = transparent)
pal, sprites = [], {}
for png in sorted(HERE.glob("*.png")):
    im = Image.open(png).convert("RGBA")
    rows = []
    for y in range(im.height):
        row = ""
        for x in range(im.width):
            r, g, b, a = im.getpixel((x, y))
            if a < 128:
                row += "."
                continue
            hexc = f"#{r:02x}{g:02x}{b:02x}"
            if hexc not in pal:
                pal.append(hexc)
            row += "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"[pal.index(hexc)]
        rows.append(row)
    sprites[png.stem] = rows
sprite_js = "var PAL = %s;\n    var SPR = %s;" % (json.dumps(pal), json.dumps(sprites))

js = SITE / "assets/research/swapgame.js"
if js.exists():
    src = js.read_text()
    src = re.sub(r"/\*HUBS\*/.*?/\*END HUBS\*/", lambda m: "/*HUBS*/\n    " + hub_js + "\n    /*END HUBS*/", src, flags=re.S)
    src = re.sub(r"/\*PIXMAP\*/.*?/\*END PIXMAP\*/", lambda m: "/*PIXMAP*/\n    " + pix_js + "\n    /*END PIXMAP*/", src, flags=re.S)
    src = re.sub(r"/\*SPRITES\*/.*?/\*END SPRITES\*/", lambda m: "/*SPRITES*/\n    " + sprite_js + "\n    /*END SPRITES*/", src, flags=re.S)
    js.write_text(src)
    print("updated", js)
