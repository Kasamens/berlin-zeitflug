"""Shared helpers for the map scripts: projection, simplifying, packing and joining lines."""
import math
from collections import defaultdict
P = lambda p: ((p['lon'] - 13.370) * 2710, (52.510 - p['lat']) * 4453)
length = lambda l: sum(math.dist(a, b) for a, b in zip(l, l[1:]))

def rdp(p, tol):
    keep = [False] * len(p); keep[0] = keep[-1] = True; st = [(0, len(p) - 1)]
    while st:
        a, b = st.pop(); ax, az = p[a]; dx, dz = p[b][0] - ax, p[b][1] - az; L = dx * dx + dz * dz; best, at = tol * tol, -1
        for i in range(a + 1, b):
            t = max(0, min(1, ((p[i][0] - ax) * dx + (p[i][1] - az) * dz) / L)) if L else 0
            d = (p[i][0] - ax - dx * t) ** 2 + (p[i][1] - az - dz * t) ** 2
            if d > best: best, at = d, i
        if at > 0: keep[at] = True; st += [(a, at), (at, b)]
    return [q for q, k in zip(p, keep) if k]

def pack(l):  # flat list: first point, then steps
    o, px, pz = [], 0, 0
    for x, z in l:
        x, z = round(x * 10), round(z * 10)
        if o and x == px and z == pz: continue
        o += [x - px, z - pz]; px, pz = x, z
    return o

def clip(l, inside):
    out, cur = [], []
    for p in l:
        if inside(p): cur.append(p)
        else:
            if len(cur) > 1: out.append(cur)
            cur = []
    if len(cur) > 1: out.append(cur)
    return out

def join(lines, tol=0.05):  # chain lines that share an end point
    key = lambda p: (round(p[0] / tol), round(p[1] / tol)); ends = defaultdict(set); L = dict(enumerate(l for l in lines if len(l) > 1))
    for i, l in L.items(): ends[key(l[0])].add(i); ends[key(l[-1])].add(i)
    done = []
    while L:
        i, l = L.popitem(); ends[key(l[0])].discard(i); ends[key(l[-1])].discard(i); l = list(l)
        for _ in (0, 1):
            while True:
                c = ends[key(l[-1])]
                if len(c) != 1: break
                j = next(iter(c)); m = L.pop(j); ends[key(m[0])].discard(j); ends[key(m[-1])].discard(j)
                l += m[1:] if key(m[0]) == key(l[-1]) else m[-2::-1]
            l.reverse()
        done.append(l)
    return done
