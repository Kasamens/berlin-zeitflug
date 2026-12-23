"""Turns raw OpenStreetMap answers (Overpass JSON) into data/map.json for the game.
Run: python3 tools/make_map.py <folder with the raw json files>
Units match js/geo.js: 1 unit = 25 m, x east, z south. Numbers in the file are tenths of a unit.
Map data (c) OpenStreetMap contributors, ODbL."""
import json, math, sys, os, heapq
from collections import defaultdict
SRC = sys.argv[1]; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load = lambda n: json.load(open(os.path.join(SRC, n + '.json')))['elements']
from common import P, length, rdp, pack, join
import common
X0, X1, Z0, Z1 = -470, 380, -265, 285
inside = lambda p: X0 < p[0] < X1 and Z0 < p[1] < Z1
clip = lambda l: common.clip(l, inside)

out = {}
# ---- streets: [class, name index, points...]; class 0 motorway 1 main 2 secondary 3 tertiary 4 residential 5 pedestrian
CLS = {'motorway': 0, 'trunk': 1, 'primary': 1, 'secondary': 2, 'tertiary': 3, 'residential': 4, 'unclassified': 4, 'living_street': 4, 'pedestrian': 5}
g = defaultdict(list)
for w in load('roadsA') + load('roadsB'):
    t = w['tags']
    if t.get('tunnel') in ('yes', 'building_passage') or t.get('area') == 'yes': continue
    l = [P(p) for p in w['geometry']]
    if l[0] == l[-1] and t['highway'] == 'pedestrian': continue
    for c in clip(l): g[CLS[t['highway']], t.get('name', '')].append(c)
names, roads = [''], []
idx = {'': 0}
for (c, n), ls in sorted(g.items()):
    for l in join(ls):
        if length(l) < (1.2 if c < 4 else 1.8): continue
        if n not in idx: idx[n] = len(names); names.append(n)
        roads.append([c, idx[n]] + pack(rdp(l, 0.22)))
out['names'], out['roads'] = names, roads

# ---- localities and boroughs. Borders are simplified per shared piece, so neighbours still fit
adm = load('admin'); boro = {}
simp = {}
def ring(e, tol=0.35):
    segs = []
    for m in e['members']:
        if m['type'] != 'way' or m['role'] not in ('outer', ''): continue
        if m['ref'] not in simp: simp[m['ref']] = rdp([P(p) for p in m['geometry']], tol)
        segs.append(simp[m['ref']])
    return max(join(segs), key=length)
for e in adm:
    if e['tags']['admin_level'] == '9': boro[e['tags'].get('ref:DE-BE:OT') or e['tags']['name']] = e['tags']['name']
BZ = {'01': 'Mitte', '02': 'Friedrichshain-Kreuzberg', '03': 'Pankow', '04': 'Charlottenburg-Wilmersdorf', '05': 'Spandau', '06': 'Steglitz-Zehlendorf', '07': 'Tempelhof-Schöneberg', '08': 'Neukölln', '09': 'Treptow-Köpenick', '10': 'Marzahn-Hellersdorf', '11': 'Lichtenberg', '12': 'Reinickendorf'}
kiez = []
for e in adm:
    if e['tags']['admin_level'] != '10': continue
    r = ring(e)
    if any(-430 < x < 335 and -215 < z < 245 for x, z in r) or e['tags']['name'] in ('Mitte',): kiez.append([e['tags']['name'], BZ[e['tags']['ref:DE-BE:OT'][:2]]] + pack(r))
out['kiez'] = kiez

# ---- water: centre lines of rivers and canals, and lakes as shapes
W = load('water'); riv = defaultdict(list); lakes = []
for w in W:
    t = w['tags']
    if w['type'] == 'way' and t.get('waterway') and t.get('tunnel') is None: riv[t.get('name', '')].append([P(p) for p in w['geometry'] if p])
def route(ls, a, b):  # shortest way along the named water between two points
    nb = defaultdict(list); key = lambda p: (round(p[0], 2), round(p[1], 2))
    for l in ls:
        for p, q in zip(l, l[1:]): d = math.dist(p, q); nb[key(p)].append((key(q), d)); nb[key(q)].append((key(p), d))
    s, e = (min(nb, key=lambda k: math.dist(k, x)) for x in (a, b)); D = {s: 0}; pr = {}; h = [(0, s)]
    while h:
        d, u = heapq.heappop(h)
        if u == e: break
        if d > D[u]: continue
        for v, w in nb[u]:
            if d + w < D.get(v, 1e9): D[v] = d + w; pr[v] = u; heapq.heappush(h, (d + w, v))
    if e not in D: return None
    o = [e]
    while o[-1] != s: o.append(pr[o[-1]])
    return o[::-1]
ll = lambda la, lo: P({'lat': la, 'lon': lo})
print('water names', {n: round(sum(map(length, l))) for n, l in riv.items() if sum(map(length, l)) > 25})
S = [l for n in riv if 'Spree' in n and 'kanal' not in n.lower() and 'Umflut' not in n for l in riv[n]]
rivers = {}
def add(n, l, w, tol=0.3):
    if l: rivers[n] = [w * 10] + pack(rdp([p for p in l if X0 - 60 < p[0] < X1 + 60 and Z0 - 60 < p[1] < Z1 + 60], tol))
    else: print('no route', n)
add('spree', route(S, ll(52.5365, 13.205), ll(52.470, 13.499)), 3)
def longest(name, w):
    ls = [l for n in riv if name in n for l in riv[n]]
    if ls:
        for k, l in enumerate(sorted(join(ls), key=length, reverse=True)):
            if k == 0 or length(l) > 40: add(name + (str(k) if k else ''), l, w)
    else: print('none', name)
for n, w in (('Landwehrkanal', 1.5), ('Neuköllner Schi', 1.4), ('Berlin-Spandauer', 1.9), ('Westhafenkanal', 1.9), ('Charlottenburger Verb', 1.5), ('Spreekanal', 1.5), ('Britzer', 1.6), ('Treptower Spree', 2.2), ('Flutgraben', 1), ('Teltowkanal', 1.6), ('Havel', 9)): longest(n, w)
out['rivers'] = rivers
area = lambda l: abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(l, l[1:] + l[:1]))) / 2
def shapes(els, mn, tol):
    for e in els:
        if e['type'] == 'way': ls = [[P(p) for p in e['geometry'] if p]] if e['geometry'][0] == e['geometry'][-1] else []
        elif e['type'] == 'relation': ls = [l for l in join([[P(p) for p in m['geometry'] if p] for m in e['members'] if m['type'] == 'way' and m['role'] == 'outer' and m.get('geometry')]) if math.dist(l[0], l[-1]) < 0.1]
        else: ls = []
        for l in ls:
            if area(l) >= mn and any(inside(p) for p in l): yield e, rdp(l[:-1], tol)
lakes = [[e['tags'].get('name', '')] + pack(l) for e, l in shapes([w for w in W if w['tags'].get('natural') == 'water' and w['tags'].get('water') not in ('river', 'canal', 'basin', 'lock', 'wastewater')], 2.2, 0.2)]
out['lakes'] = lakes
# ---- green: p park, c cemetery, a allotment gardens, f forest, r railway land
out['green'] = [[{'cemetery': 'c', 'allotments': 'a', 'forest': 'f', 'railway': 'r'}.get(e['tags'].get('landuse'), 'p')] + pack(l) for e, l in shapes(load('parks'), 5, 0.3)]

# ---- railways above ground
tunnel = {w['id'] for w in load('tracks') if w['tags'].get('tunnel') in ('yes',) or w['tags'].get('covered') == 'yes' or int(float(w['tags'].get('layer', '0').split(';')[0])) < 0}
high = {w['id'] for w in load('tracks') if w['tags'].get('bridge') or w['tags'].get('embankment') == 'yes'}
def line(els, ref, k=0):
    e = [x for x in els if x['tags']['ref'] == ref][k]; o = []
    for m in e['members']:
        if m['type'] == 'way' and m['role'] == '' and m.get('geometry'): o.append((m['ref'], [P(p) for p in m['geometry'] if p]))
    return o
def rail(ways, skip=True):
    return [l for l in join([l for i, l in ways if len(l) > 1 and not (skip and i in tunnel)]) if length(l) > 6]
r41 = [l for i, l in line(load('ring'), 'S41')]
R = max(join(r41), key=length); print('ring', round(length(R)), 'gap', round(math.dist(R[0], R[-1]), 2), 'pieces', len(join(r41)))
if sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(R, R[1:] + R[:1])) < 0: R.reverse()  # clockwise on the map (z points south)
out['ring'] = pack(rdp(R, 0.12))
stops = [P(m) for m in [x for x in load('ring') if x['tags']['ref'] == 'S41'][0]['members'] if m['type'] == 'node' and m['role'].startswith('stop')]
uniq = []
for s in stops:
    if all(math.dist(s, u) > 8 for u in uniq): uniq.append(s)
g0 = min(range(len(uniq)), key=lambda i: math.dist(uniq[i], (54.4, -174.4))); uniq = uniq[g0:] + uniq[:g0]
out['stops'] = [[round(x, 1), round(z, 1)] for x, z in uniq]; print('stops', len(uniq), out['stops'])
L = load('lines'); out['rail'] = {}
for ref in ('S7', 'S1', 'S2', 'U1', 'U2', 'S25'): out['rail'][ref] = [pack(rdp(c, 0.15)) for l in rail(line(L, ref)) for c in clip(l) if length(c) > 6]
out['tram'] = {ref: [pack(rdp(c, 0.2)) for l in rail(line(load('tram'), ref), False) for c in clip(l) if length(c) > 6] for ref in ('M10', 'M4', 'M1')}
print({k: [round(length([(sum(l[:i + 1:2]) / 10, sum(l[1:i + 2:2]) / 10) for i in range(0, len(l), 2)])) for l in v] for d in (out['rail'], out['tram']) for k, v in d.items()})
st = {}
for s in load('stations'):
    n = s['tags'].get('name', '').replace('Berlin-', '').replace('Berlin ', ''); st.setdefault((n, s['tags'].get('station', 'rail')), P(s))
out['stations'] = [[n, {'light_rail': 'S', 'subway': 'U'}.get(k, 'R'), round(p[0], 1), round(p[1], 1)] for (n, k), p in sorted(st.items()) if inside(p)]

with open(os.path.join(HERE, 'data', 'map.json'), 'w') as f:
    f.write('{\n'); ks = list(out)
    for k in ks:
        v = out[k]; f.write(json.dumps(k) + ':'); d = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
        f.write('[\n' + ',\n'.join(map(d, v)) + '\n]' if isinstance(v, list) and v and isinstance(v[0], list) else d(v)); f.write(',\n' if k != ks[-1] else '\n')
    f.write('}\n')
print({k: len(v) for k, v in out.items()}, os.path.getsize(f.name) // 1024, 'KB'); print([k[0] for k in kiez])
