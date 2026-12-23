// Real coordinates turned into game units. 1 unit is 25 metres. x is east, z is south.
import * as T from '../vendor/three/three.module.js';
export const O = [52.510, 13.370], KX = 2710, KZ = 4453;
export const xz = ([la, lo]) => new T.Vector2((lo - O[1]) * KX, (O[0] - la) * KZ);
const line = a => a.map(xz);

// Streets, water, parks, borders and tracks come from OpenStreetMap (tools/make_map.py for the inner city, tools/make_outer.py for the rest). Numbers are tenths of a unit, each point a step from the last.
const [RAW, OUTER] = await Promise.all(['map', 'outer'].map(async n => (await fetch(new URL(`../data/${n}.json`, import.meta.url))).json()));
const un = (a, i) => { const o = []; let x = 0, z = 0; for (; i < a.length; i += 2) { x += a[i]; z += a[i + 1]; o.push(new T.Vector2(x / 10, z / 10)); } return o; };
const boxed = p => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; p.forEach(v => { a = Math.min(a, v.x); b = Math.max(b, v.x); c = Math.min(c, v.y); d = Math.max(d, v.y); }); return [a, b, c, d]; };
export const NAMES = [...RAW.names, ...OUTER.names], ROADW = [1.7, 1.5, 1.25, 1.0, 0.74, 0.8]; // width by class: motorway, main, secondary, tertiary, residential, pedestrian
export const ROADS = RAW.roads.map(r => ({ c: r[0], n: r[1], p: un(r, 2) }));
export const DISTRICTS = OUTER.kiez.map(k => { const p = un(k, 2); return { name: k[0], boro: k[1], p, box: boxed(p) }; });
// today's 12 districts (Bezirke), each made of several neighbourhoods (Ortsteile): a name point and the borders between them
export const BEZIRKE = [...new Set(DISTRICTS.map(d => d.boro))].map(name => { let x = 0, z = 0, w = 0; DISTRICTS.filter(d => d.boro === name).forEach(d => { const a = (d.box[1] - d.box[0]) * (d.box[3] - d.box[2]); x += (d.box[0] + d.box[1]) / 2 * a; z += (d.box[2] + d.box[3]) / 2 * a; w += a; }); return { name, x: x / w, z: z / w }; });
let seams; export function bezirkLines() { return seams || (seams = DISTRICTS.flatMap(d => d.p.flatMap((a, i) => { const b = d.p[(i + 1) % d.p.length], l = a.distanceTo(b); if (!l) return []; const nx = (b.y - a.y) / l * 1.5, nz = (a.x - b.x) / l * 1.5, mx = (a.x + b.x) / 2, mz = (a.y + b.y) / 2, p = districtAt(mx + nx, mz + nz), q = districtAt(mx - nx, mz - nz); return p && q && p.boro !== q.boro ? [[a, b]] : []; }))); }
export const RIVERS = Object.values(RAW.rivers).map(r => [un(r, 1), r[0] / 10]);
export const LAKES = RAW.lakes.map(l => un(l, 1)), GREENS = RAW.green.map(g => ({ k: g[0], p: un(g, 1) }));
GREENS.unshift({ k: 'm', p: [[52.555, 13.256], [52.5655, 13.259], [52.5655, 13.309], [52.56, 13.319], [52.5545, 13.31], [52.553, 13.29]].map(xz) }); // the airfield at Tegel
export const RINGLINE = un(RAW.ring, 0), STOPS = RAW.stops.map(s => new T.Vector2(...s));
export const RAIL = Object.fromEntries(Object.entries(RAW.rail).map(([k, v]) => [k, v.map(l => un(l, 0))])), TRAM = Object.fromEntries(Object.entries(RAW.tram).map(([k, v]) => [k, v.map(l => un(l, 0))]));
export const STATIONS = RAW.stations.map(([n, k, x, z]) => ({ n, k, x, z }));
// ---- the rest of Berlin, out to the city limits. CORE is the finely drawn inner city: [west, east, north, south]
export const CORE = [-475, 385, -270, 290], inCore = (x, z, m = 0) => x > CORE[0] + m && x < CORE[1] - m && z > CORE[2] + m && z < CORE[3] - m;
export const LIMIT = un(OUTER.limit, 0), OUT = { roads: OUTER.roads.map(r => ({ c: r[0], n: r[1] ? r[1] + RAW.names.length : 0, p: un(r, 2) })), greens: OUTER.green.map(g => ({ k: g[0], p: un(g, 1) })), lakes: [] };
OUTER.lakes.forEach(l => { if (l[0]) OUT.lakes[OUT.lakes.length - 1].holes.push(un(l, 1)); else OUT.lakes.push({ p: un(l, 1), holes: [] }); });
const plain = n => n.replace(/ \(.*\)$/, '').replace(/^S(\+U)? /, '');
export const HALTS = [...RAW.stations, ...OUTER.stations].filter(s => s[1] === 'S').map(([n, , x, z]) => ({ n: plain(n), x, z })), OUTSIGNS = OUTER.stations.filter(s => s[1] !== 'R').map(([n, k, x, z]) => ({ n, k, x, z }));
export const SBAHN = Object.entries(OUTER.rail).flatMap(([ref, v]) => v.map(l => ({ ref, p: un(l, 0) })));
export function districtAt(x, z) { return DISTRICTS.find(d => x > d.box[0] && x < d.box[1] && z > d.box[2] && z < d.box[3] && inPoly(x, z, d.p)); }
// a point well inside a shape, for its name
export function heart(p) { const [a, b, c, d] = boxed(p); let best = -1, at = p[0]; for (let i = 1; i < 14; i++) for (let j = 1; j < 14; j++) { const x = a + (b - a) * i / 14, z = c + (d - c) * j / 14; if (!inPoly(x, z, p)) continue; const q = Math.min(near(x, z, p).d, 40) - Math.hypot(x - (a + b) / 2, z - (c + d) / 2) * 0.05; if (q > best) { best = q; at = new T.Vector2(x, z); } } return at; }
// a line with evenly spaced points and quick lookup by distance
export function track(p, closed) { const q = closed ? [...p, p[0]] : p, at = [0], o = []; for (let i = 1; i < q.length; i++) at.push(at[i - 1] + q[i].distanceTo(q[i - 1])); const len = at[at.length - 1], n = Math.round(len); for (let i = 0, k = 1; i <= n; i++) { const s = i / n * len; while (k < at.length - 1 && at[k] < s) k++; o.push(q[k - 1].clone().lerp(q[k], (s - at[k - 1]) / (at[k] - at[k - 1] || 1))); }
  const soft = o.map((v, i) => { const g = j => closed ? o[(j + n) % n] : o[Math.max(0, Math.min(n, j))]; return new T.Vector2((g(i - 2).x + g(i - 1).x * 2 + v.x * 2 + g(i + 1).x * 2 + g(i + 2).x) / 8, (g(i - 2).y + g(i - 1).y * 2 + v.y * 2 + g(i + 1).y * 2 + g(i + 2).y) / 8); });
  return { p: soft, len, closed, at(s, out) { let u = s / len * n; if (closed) u = ((u % n) + n) % n; else u = Math.max(0, Math.min(n - 0.001, u)); const i = Math.floor(u), a = soft[i], b = soft[Math.min(n, i + 1)], f = u - i; out[0] = a.x + (b.x - a.x) * f; out[1] = a.y + (b.y - a.y) * f; const l = Math.hypot(b.x - a.x, b.y - a.y) || 1; out[2] = (b.x - a.x) / l; out[3] = (b.y - a.y) / l; return out; },
    find(x, z) { let k = 0, m = 1e9; soft.forEach((v, i) => { const d = (v.x - x) ** 2 + (v.y - z) ** 2; if (d < m) { m = d; k = i; } }); return k / n * len; } }; }

// The inner-city border, 1961–1989, north to south. West Berlin is on the west and south side.
export const WALL = line([[52.5640, 13.3960], [52.5520, 13.3985], [52.5440, 13.4020], [52.5405, 13.4015], [52.5372, 13.3945], [52.5342, 13.3880], [52.5325, 13.3855], [52.5368, 13.3800], [52.5382, 13.3760], [52.5345, 13.3710], [52.5290, 13.3700], [52.5243, 13.3725], [52.5215, 13.3762], [52.5190, 13.3783], [52.5165, 13.3763], [52.5140, 13.3768], [52.5098, 13.3773], [52.5075, 13.3815], [52.5073, 13.3890], [52.5076, 13.3990], [52.5055, 13.4050], [52.5038, 13.4090], [52.5058, 13.4125], [52.5072, 13.4200], [52.5088, 13.4262], [52.5112, 13.4283], [52.5062, 13.4392], [52.5030, 13.4458], [52.4965, 13.4555], [52.4935, 13.4500], [52.4865, 13.4430], [52.4800, 13.4530], [52.4700, 13.4650], [52.4500, 13.4800]]);

// The outer border of West Berlin, from the south end of WALL round by Spandau to its north end. ISLAND is all of West Berlin.
export const BORDER = (() => { const r = un(OUTER.west, 0), at = v => r.reduce((m, q, i) => q.distanceTo(v) < r[m].distanceTo(v) ? i : m, 0), n = r.length, N = at(WALL[0]), Z = at(WALL[WALL.length - 1]); const go = d => { const o = []; for (let i = Z; ; i = (i + d + n) % n) { o.push(r[i]); if (i === N) return o; } }, a = go(1), b = go(-1); return Math.min(...a.map(v => v.x)) < Math.min(...b.map(v => v.x)) ? a : b; })();
export const ISLAND = [...WALL, ...BORDER];

export const AVENUES = [
  [line([[52.5163, 13.3777], [52.5178, 13.3985], [52.5215, 13.4110], [52.5180, 13.4300], [52.5158, 13.4537], [52.5140, 13.4800]]), 3],
  [line([[52.5163, 13.3777], [52.5145, 13.3501], [52.5125, 13.3220], [52.5098, 13.2720], [52.5090, 13.2300]]), 3.2],
  [line([[52.5050, 13.3350], [52.5030, 13.3270], [52.4980, 13.2920], [52.4960, 13.2830]]), 2.4],
  [line([[52.5300, 13.3870], [52.5170, 13.3890], [52.5074, 13.3904], [52.4985, 13.3915], [52.4840, 13.3870]]), 2],
  [line([[52.5190, 13.3768], [52.5092, 13.3772], [52.5040, 13.3830], [52.4985, 13.3915]]), 2],
  [line([[52.5215, 13.4120], [52.5410, 13.4125], [52.5560, 13.4130]]), 2],
  [line([[52.5410, 13.4125], [52.5405, 13.4015], [52.5335, 13.3870]]), 1.8],
  [line([[52.5145, 13.3501], [52.5050, 13.3450], [52.4990, 13.3530], [52.4860, 13.3440]]), 2],
];

export const PARKS = {
  tiergarten: line([[52.5180, 13.3370], [52.5188, 13.3550], [52.5192, 13.3700], [52.5170, 13.3745], [52.5112, 13.3750], [52.5085, 13.3680], [52.5082, 13.3520], [52.5100, 13.3390], [52.5140, 13.3330]]),
  schlosspark: line([[52.5218, 13.2900], [52.5282, 13.2880], [52.5280, 13.2950], [52.5250, 13.3005], [52.5215, 13.3010]]),
  tempelhof: line([[52.4800, 13.3890], [52.4815, 13.4060], [52.4780, 13.4200], [52.4720, 13.4210], [52.4680, 13.4080], [52.4690, 13.3920], [52.4730, 13.3870]]),
  mauerpark: line([[52.5455, 13.4005], [52.5455, 13.4055], [52.5405, 13.4065], [52.5400, 13.4025]]),
  friedrichshain: line([[52.5310, 13.4280], [52.5310, 13.4390], [52.5265, 13.4440], [52.5245, 13.4350], [52.5270, 13.4270]]),
  hasenheide: line([[52.4865, 13.4080], [52.4870, 13.4180], [52.4820, 13.4200], [52.4818, 13.4090]]),
  viktoria: line([[52.4905, 13.3780], [52.4905, 13.3840], [52.4865, 13.3840], [52.4865, 13.3780]]),
  treptow: line([[52.4930, 13.4600], [52.4900, 13.4720], [52.4820, 13.4830], [52.4830, 13.4700], [52.4880, 13.4590]]),
  jungfernheide: line([[52.5480, 13.2700], [52.5480, 13.3000], [52.5400, 13.3020], [52.5405, 13.2700]]),
  humboldthain: line([[52.5480, 13.3820], [52.5480, 13.3900], [52.5440, 13.3900], [52.5435, 13.3830]]),
  grunewald: line([[52.5080, 13.2000], [52.5080, 13.2500], [52.5000, 13.2640], [52.4900, 13.2720], [52.4500, 13.2700], [52.4500, 13.2000]]),
  olympia: line([[52.5210, 13.2200], [52.5210, 13.2520], [52.5110, 13.2520], [52.5110, 13.2200]]),
};

export function inPoly(x, z, p) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a.y > z) !== (b.y > z) && x < (b.x - a.x) * (z - a.y) / (b.y - a.y) + a.x) c = !c; }
  return c;
}
export function near(x, z, p) { // distance to a line, and which side
  let best = 1e9, side = 1;
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1], b = p[i], dx = b.x - a.x, dz = b.y - a.y, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.y) * dz) / (dx * dx + dz * dz)));
    const ex = x - a.x - dx * t, ez = z - a.y - dz * t, d = ex * ex + ez * ez;
    if (d < best) { best = d; side = dx * (z - a.y) - dz * (x - a.x) > 0 ? 1 : -1; }
  }
  return { d: Math.sqrt(best), side };
}
export function smooth(p, step) { // rounded and evenly spaced
  const c = new T.CatmullRomCurve3(p.map(v => new T.Vector3(v.x, 0, v.y)), false, 'centripetal');
  return c.getSpacedPoints(Math.max(2, Math.round(c.getLength() / (step || 3)))).map(v => new T.Vector2(v.x, v.z));
}
// near(x, z, WALL).side: +1 is the west/south side of the border (screen right when walking north to south)
export const isWest = (x, z) => inPoly(x, z, ISLAND);
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
