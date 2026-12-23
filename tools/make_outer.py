"""Turns raw OpenStreetMap answers into data/outer.json: everything between the inner map (make_map.py) and the city limits.
Run: python3 tools/make_outer.py <folder with the raw files> <folder with admin.json>
Map data (c) OpenStreetMap contributors, ODbL."""
import json, math, sys, os
from collections import defaultdict
from common import P, length, rdp, pack, join
SRC, ADM = sys.argv[1:3]; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load = lambda n, d=SRC: json.load(open(os.path.join(d, n + '.json')))['elements']
CORE = (-470, 380, -265, 285); CITY = (-775, 1075, -745, 775)
WEST = 'Wedding Gesundbrunnen Moabit Hansaviertel Tiergarten Kreuzberg'.split(); WESTB = ('04', '05', '06', '07', '12')
core = lambda p: CORE[0] < p[0] < CORE[1] and CORE[2] < p[1] < CORE[3]

def inpoly(x, z, r):
    c = False; j = len(r) - 1
    for i in range(len(r)):
        a, b = r[i], r[j]
        if (a[1] > z) != (b[1] > z) and x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]: c = not c
        j = i
    return c
def cut(r, x0, x1, z0, z1):  # a polygon cut to a rectangle
    for ax, v, s in ((0, x0, 1), (0, x1, -1), (1, z0, 1), (1, z1, -1)):
        o = []
        for a, b in zip(r, r[1:] + r[:1]):
            ia, ib = (a[ax] - v) * s >= 0, (b[ax] - v) * s >= 0
            if ia: o.append(a)
            if ia != ib: t = (v - a[ax]) / (b[ax] - a[ax]); o.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
        r = o
        if len(r) < 3: return []
    return r
# the four rectangles around the inner map
FRAME = [(CITY[0], CORE[0], CITY[2], CITY[3]), (CORE[1], CITY[1], CITY[2], CITY[3]), (CORE[0], CORE[1], CITY[2], CORE[2]), (CORE[0], CORE[1], CORE[3], CITY[3])]
area = lambda r: abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1]))) / 2
out = {}

# ---- districts, the city limits and the border of West Berlin
adm = [e for e in load('admin', ADM) if e['tags']['admin_level'] == '10']; simp, use, west = {}, defaultdict(int), defaultdict(int)
BZ = {'01': 'Mitte', '02': 'Friedrichshain-Kreuzberg', '03': 'Pankow', '04': 'Charlottenburg-Wilmersdorf', '05': 'Spandau', '06': 'Steglitz-Zehlendorf', '07': 'Tempelhof-Schöneberg', '08': 'Neukölln', '09': 'Treptow-Köpenick', '10': 'Marzahn-Hellersdorf', '11': 'Lichtenberg', '12': 'Reinickendorf'}
kiez, polys = [], {}
for e in adm:
    n, z = e['tags']['name'], e['tags']['ref:DE-BE:OT'][:2]; segs = []; w = n in WEST or z in WESTB or z == '08'
    for m in e['members']:
        if m['type'] != 'way' or m['role'] not in ('outer', ''): continue
        if m['ref'] not in simp: simp[m['ref']] = rdp([P(p) for p in m['geometry']], 0.35)
        segs.append(simp[m['ref']]); use[m['ref']] += 1; west[m['ref']] += w
    r = max(join(segs), key=length); polys[n] = r; kiez.append([n, BZ[z]] + pack(r))
out['kiez'] = kiez
limit = max(join([simp[k] for k, v in use.items() if v == 1]), key=length); out['limit'] = pack(rdp(limit, 0.5))
wb = max(join([simp[k] for k, v in west.items() if v == 1]), key=length); wb = rdp(wb, 0.6)
print('districts', len(kiez), 'city limit km', round(length(limit) / 40), 'west border km', round(length(wb) / 40), 'closed', math.dist(wb[0], wb[-1]) < 1)
out['west'] = pack(wb)
berlin = lambda p: inpoly(p[0], p[1], limit)

# ---- streets
CLS = {'motorway': 0, 'trunk': 1, 'primary': 1, 'secondary': 2, 'tertiary': 3, 'residential': 4, 'unclassified': 4, 'living_street': 4}
g = defaultdict(list); seen = set()
def outside(l):  # the parts of a line beyond the inner map, with one point of overlap
    o, cur = [], []
    for i, p in enumerate(l):
        if core(p):
            if cur: cur.append(p); o.append(cur)
            cur = []
        else:
            if not cur and i: cur.append(l[i - 1])
            cur.append(p)
    if len(cur) > 1: o.append(cur)
    return o
for f in ('roadsA', 'roadsW1', 'roadsW2', 'roadsE1', 'roadsE2'):
    for w in load(f):
        if w['id'] in seen: continue
        seen.add(w['id']); t = w['tags']
        if t.get('tunnel') in ('yes', 'building_passage') or t.get('area') == 'yes' or t['highway'] not in CLS: continue
        for c in outside([P(p) for p in w['geometry']]): g[CLS[t['highway']], t.get('name', '')].append(c)
names, idx, roads = [''], {'': 0}, []
for (c, n), ls in sorted(g.items()):
    for l in join(ls):
        if length(l) < (2 if c < 4 else 3.2 if n else 6): continue
        if n not in idx: idx[n] = len(names); names.append(n)
        roads.append([c, idx[n]] + pack(rdp(l, 0.3 if c < 4 else 0.45)))
out['names'], out['roads'] = names, roads

# ---- water and green areas
def shapes(els):
    for e in els:
        t = e['tags']
        if e['type'] == 'way':
            r = [P(p) for p in e['geometry'] if p]
            if len(r) > 3: yield t, r, []
        else:
            get = lambda *ro: [[P(p) for p in m['geometry'] if p] for m in e['members'] if m['type'] == 'way' and m['role'] in ro and m.get('geometry')]
            o = [r for r in join(get('outer', '')) if len(r) > 3]; h = [r for r in join(get('inner')) if len(r) > 3 and math.dist(r[0], r[-1]) < 1]
            for r in o: yield t, r, [q for q in h if inpoly(*q[0], r)]
lakes, n = [], 0
for t, r, holes in shapes(load('water')):
    if t.get('water') in ('basin', 'lock', 'wastewater', 'pond') and area(r) < 6 or area(r) < 2.5: continue
    for f in FRAME:
        q = rdp(cut(r, *f) or [(0, 0)] * 2, 0.22)
        if len(q) < 4 or area(q) < 1.5 or not (any(map(berlin, q[::3])) or area(q) > 60): continue
        lakes.append([0] + pack(q)); n += 1
        for h in holes:
            k = rdp(cut(h, *f) or [(0, 0)] * 2, 0.25)
            if len(k) > 3 and area(k) > 1.2: lakes.append([1] + pack(k))
out['lakes'] = lakes
KIND = lambda t: 'c' if t.get('landuse') == 'cemetery' else 'a' if t.get('landuse') == 'allotments' else 'm' if t.get('landuse') in ('meadow', 'farmland') or t.get('natural') == 'heath' else 'p' if t.get('leisure') == 'park' else 'f'
green = []
for t, r, _ in shapes(load('green')):
    k = KIND(t)
    if area(r) < {'c': 6, 'a': 8, 'm': 30, 'p': 9, 'f': 9}[k]: continue
    for f in FRAME:
        q = rdp(cut(r, *f) or [(0, 0)] * 2, 0.7 if k != 'c' else 0.45)
        if len(q) < 4 or area(q) < 5: continue
        if not any(map(berlin, q[::2])):
            if k != 'f' or area(q) < 60: continue
        green.append((area(q), [k] + pack(q)))
out['green'] = [q for _, q in sorted(green, key=lambda v: -v[0])]

# ---- S-Bahn: each stretch of track once, tunnels left out
tun = {w['id'] for w in load('tracks') if w['tags'].get('tunnel') in ('yes', 'building_passage') and w['tags'].get('tunnel') != 'building_passage' or int(w['tags'].get('layer', '0').split(';')[0] or 0) < -1}
rel = load('lines'); m0 = json.load(open(os.path.join(HERE, 'data', 'map.json')))
def un(a, i=0):
    o, x, z = [], 0, 0
    for k in range(i, len(a), 2): x += a[k]; z += a[k + 1]; o.append((x / 10, z / 10))
    return o
def dense(l, step=0.8):
    o = [l[0]]
    for a, b in zip(l, l[1:]):
        n = max(1, int(math.dist(a, b) / step)); o += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(1, n + 1)]
    return o
grid = defaultdict(list)
def mark(l):
    for p in dense(l): grid[int(p[0] // 4), int(p[1] // 4)].append(p)
def taken(p, d=2.4):
    a, b = int(p[0] // 4), int(p[1] // 4); return any(math.dist(p, q) < d for i in (-1, 0, 1) for j in (-1, 0, 1) for q in grid.get((a + i, b + j), ()))
st = []; have = {(s[0], s[1]) for s in m0['stations']}
for e in load('stations') + load('halts'):
    p = P(e); n = e['tags'].get('name', '').replace('Berlin-', '').replace('Berlin ', ''); k = {'light_rail': 'S', 'subway': 'U'}.get(e['tags'].get('station'), 'S' if e['tags'].get('light_rail') == 'yes' else 'R')
    if n and berlin(p) and (n, k) not in have and (not core(p) or k == 'S' and all(math.dist(p, q[2:]) > 6 for q in m0['stations'] if q[1] == 'S')): have.add((n, k)); st.append([n, k, round(p[0], 1), round(p[1], 1)])
out['stations'] = st
ringl = un(m0['ring']); mark(ringl + ringl[:1])
halts = [(x, z) for n, k, x, z in m0['stations'] + st if k == 'S']
def mend(segs):  # close small gaps left by the raw data
    more = True
    while more:
        more = False
        for a, b in ((a, b) for a in range(len(segs)) for b in range(len(segs)) if a != b):
            c = [(math.dist(A[-1], B[0]), A, B) for A in (segs[a], segs[a][::-1]) for B in (segs[b], segs[b][::-1])]; d, A, B = min(c, key=lambda v: v[0])
            if d < 13: segs = [q for k, q in enumerate(segs) if k not in (a, b)] + [A + B]; more = True; break
    return segs
def extend(s, full):  # carry a branch on to the next station of the line it joins, on tracks of its own beside it
    e, b = s[-1], s[-6]
    if any(math.dist(e, h) < 5 for h in halts): return s
    f = min(full, key=lambda l: min(math.dist(e, q) for q in l)); i = min(range(len(f)), key=lambda k: math.dist(e, f[k])); a, c = f[max(0, i - 5)], f[min(len(f) - 1, i + 5)]
    step = 1 if (c[0] - a[0]) * (e[0] - b[0]) + (c[1] - a[1]) * (e[1] - b[1]) > 0 else -1; o, n, left = [], 0, None
    for k in range(i + step, len(f) if step > 0 else -1, step):
        p, q = f[k], f[k - step]; l = math.dist(p, q) or 1; n += l; w = min(1, n / 9) * 1.7
        if n > 125 or not berlin(p): break
        o.append((p[0] - (p[1] - q[1]) / l * w, p[1] + (p[0] - q[0]) / l * w))
        if left is None and n > 3 and any(math.dist(p, h) < 4.5 for h in halts): left = n + 7
        if left is not None and n > left: break
    return s + o if left is not None else s
rail = {}
for ref in ('S7', 'S1', 'S2', 'S25', 'S3', 'S5', 'S9', 'S46', 'S47', 'S75'):
    best = max((e for e in rel if e['tags'].get('ref') == ref), key=lambda e: len(e['members'])); segs = []
    for l in join([[P(p) for p in m['geometry'] if p] for m in best['members'] if m['type'] == 'way' and m['role'] == '' and m['ref'] not in tun and m.get('geometry')], 0.05):
        cur = []
        for p in dense(l):
            if berlin(p) and (ref == 'S7' or not taken(p)): cur.append(p)
            else:
                if length(cur) > 4: segs.append(cur)
                cur = []
        if length(cur) > 4: segs.append(cur)
    segs = mend(segs)
    segs = [s for s in segs if length(s) > 70]
    full = join([[P(p) for p in m['geometry'] if p] for m in best['members'] if m['type'] == 'way' and m['role'] == '' and m['ref'] not in tun and m.get('geometry')], 0.05); full = mend([dense(l) for l in full])
    if ref != 'S7': segs = [extend(extend(s, full)[::-1], full)[::-1] for s in segs]
    for s in segs: mark(s)
    rail[ref] = [pack(rdp(s, 0.12)) for s in segs]; print(ref, [(round(length(s) / 40, 1), [round(v) for v in s[0]], [round(v) for v in s[-1]]) for s in segs])
out['rail'] = rail
with open(os.path.join(HERE, 'data', 'outer.json'), 'w') as f:
    f.write('{\n' + ',\n'.join(json.dumps(k) + ':' + ('[\n' + ',\n'.join(json.dumps(q, ensure_ascii=False, separators=(',', ':')) for q in v) + '\n]' if v and isinstance(v[0], list) else json.dumps(v, ensure_ascii=False, separators=(',', ':'))) if isinstance(v, list) else json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in out.items()) + '\n}\n')
print({k: len(v) for k, v in out.items()}, {k: len(json.dumps(v, separators=(',', ':'))) // 1000 for k, v in out.items()})
print('S stations', sorted(s[0] for s in st if s[1] == 'S'))
