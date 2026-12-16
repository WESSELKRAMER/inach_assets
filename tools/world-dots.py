"""Builds dist/world-dots.json for the network map (20-network-map.js).

Land is sampled on a regular grid in Miller projection (1 degree columns,
rows spaced the same distance), so the dots stay round and evenly spaced.
Each land dot keeps the index of its country so member countries can be
tinted. Input: world-atlas countries-50m TopoJSON + members.json.
Usage: python3 tools/world-dots.py countries-50m.json members.json out.json
"""
import json, math, sys

topo = json.load(open(sys.argv[1]))
members = json.load(open(sys.argv[2]))
sx, sy = topo["transform"]["scale"]
tx, ty = topo["transform"]["translate"]

arcs = []
for arc in topo["arcs"]:
    x = y = 0
    pts = []
    for dx, dy in arc:
        x += dx; y += dy
        pts.append((x * sx + tx, y * sy + ty))
    arcs.append(pts)

def ring(idx):
    out = []
    for i in idx:
        pts = arcs[i] if i >= 0 else arcs[~i][::-1]
        out.extend(pts if not out else pts[1:])
    return out

countries = []  # (name, [polygon = [rings]])
for g in topo["objects"]["countries"]["geometries"]:
    name = g["properties"]["name"]
    if name == "Antarctica":
        continue
    if g["type"] == "Polygon":
        polys = [[ring(r) for r in g["arcs"]]]
    elif g["type"] == "MultiPolygon":
        polys = [[ring(r) for r in p] for p in g["arcs"]]
    else:
        continue
    countries.append((name, polys))

def inside(px, py, r):
    c = False
    j = len(r) - 1
    for i in range(len(r)):
        xi, yi = r[i]; xj, yj = r[j]
        if (yi > py) != (yj > py) and px < (xj - xi) * (py - yi) / (yj - yi) + xi:
            c = not c
        j = i
    return c

index = []  # (bbox, country idx, rings)
for ci, (name, polys) in enumerate(countries):
    for rings in polys:
        xs = [p[0] for p in rings[0]]; ys = [p[1] for p in rings[0]]
        index.append(((min(xs), min(ys), max(xs), max(ys)), ci, rings))

def miller(lat):
    return 1.25 * math.log(math.tan(math.pi / 4 + 0.4 * math.radians(lat)))

def inv_miller(y):
    return math.degrees(2.5 * math.atan(math.exp(0.8 * y)) - 0.625 * math.pi)

STEP = math.radians(1.0)
LAT_TOP, LAT_BOT = 80.0, -56.0
y_top, y_bot = miller(LAT_TOP), miller(LAT_BOT)
rows = int((y_top - y_bot) / STEP) + 1
cols = 360

runs = []
for r in range(rows):
    lat = inv_miller(y_top - (r + 0.5) * STEP)
    cand = [e for e in index if e[0][1] <= lat <= e[0][3]]
    prev = None
    for c in range(cols):
        lon = -180 + c + 0.5
        hit = -1
        for (b, ci, rings) in cand:
            if b[0] <= lon <= b[2] and inside(lon, lat, rings[0]) and not any(inside(lon, lat, h) for h in rings[1:]):
                hit = ci
                break
        if hit >= 0 and prev and prev[3] == hit and prev[1] + prev[2] == c:
            prev[2] += 1
        elif hit >= 0:
            prev = [r, c, 1, hit]
            runs.append(prev)
        else:
            prev = None

# Pin positions: centroid of each member country's largest polygon, with a
# few hand-placed exceptions where that lands somewhere odd.
OVERRIDE = {"Russia": (37.6, 55.75), "Croatia": (15.97, 45.8), "Argentina": (-63.6, -34.0),
            "Norway": (10.0, 61.0), "Israel": (34.9, 31.6), "Greece": (22.4, 39.4)}
ALIAS = {"Czech Republic": "Czechia", "DR Congo": "Dem. Rep. Congo"}
names = [c[0] for c in countries]

def centroid(rng):
    a = cx = cy = 0.0
    for i in range(len(rng) - 1):
        x0, y0 = rng[i]; x1, y1 = rng[i + 1]
        f = x0 * y1 - x1 * y0
        a += f; cx += (x0 + x1) * f; cy += (y0 + y1) * f
    a *= 0.5
    return (cx / (6 * a), cy / (6 * a)) if a else rng[0]

def area(rng):
    return abs(sum(rng[i][0] * rng[i + 1][1] - rng[i + 1][0] * rng[i][1] for i in range(len(rng) - 1)))

by_country = {}
for m in members:
    cname = ALIAS.get(m["country"], m["country"])
    by_country.setdefault(cname, []).append([m["name"], m["website"]])

pins = []
for cname, orgs in sorted(by_country.items()):
    if cname not in names:
        sys.exit("unknown country " + cname)
    ci = names.index(cname)
    if cname in OVERRIDE:
        lon, lat = OVERRIDE[cname]
    else:
        big = max(countries[ci][1], key=lambda p: area(p[0]))
        lon, lat = centroid(big[0])
    label = {"Czechia": "Czech Republic", "Macedonia": "North Macedonia", "Dem. Rep. Congo": "DR Congo"}.get(cname, cname)
    pins.append({"c": ci, "n": label, "x": round(lon + 180, 2),
                 "y": round((y_top - miller(lat)) / STEP, 2), "o": orgs})
    # Tiny countries (Luxembourg) may fall between grid points: give them one dot.
    if not any(run[3] == ci for run in runs):
        runs.append([int(round((y_top - miller(lat)) / STEP - 0.5)), int(lon + 180), 1, ci])

# Pin position for every country, so the site can place pins for members
# straight from the CMS (a new member country needs no data rebuild).
LABEL = {"Czechia": "Czech Republic", "Macedonia": "North Macedonia", "Dem. Rep. Congo": "DR Congo"}
pos = {}
for ci, (cname, polys) in enumerate(countries):
    if not polys:
        continue
    if cname in OVERRIDE:
        lon, lat = OVERRIDE[cname]
    else:
        big = max(polys, key=lambda p: area(p[0]))
        lon, lat = centroid(big[0])
    pos[LABEL.get(cname, cname)] = [round(lon + 180, 2), round((y_top - miller(lat)) / STEP, 2), ci]

out = {"cols": cols, "rows": rows, "runs": runs, "pins": pins, "pos": pos}
json.dump(out, open(sys.argv[3], "w"), separators=(",", ":"))
print(rows, "rows", len(runs), "runs", sum(r[2] for r in runs), "dots", len(pins), "pins")
