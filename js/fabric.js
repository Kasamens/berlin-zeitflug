// Houses along the real streets, bridges over the real rivers.
import * as T from '../vendor/three/three.module.js';
import * as G from './geo.js';
import { KIEZE, EDGE, FRESH } from './districts.js';

const X0 = -475, Z0 = -270, WW = 860, HH = 560;
export const infoOf = d => d && KIEZE.find(k => k.id === d.name);

// Small pictures of the city that answer "is there a street / water / track here?" in one lookup
export function masks(rails, places, blockers) {
  const R = 2.5, W = WW * R, H = HH * R, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
  const line = (p, w, close) => { x.lineWidth = w * R; x.beginPath(); p.forEach((v, i) => i ? x.lineTo((v.x - X0) * R, (v.y - Z0) * R) : x.moveTo((v.x - X0) * R, (v.y - Z0) * R)); if (close) { x.closePath(); x.fill(); } x.stroke(); };
  const dot = (v, r) => { x.beginPath(); x.arc((v.x - X0) * R, (v.y - Z0) * R, r * R, 0, 7); x.fill(); };
  const grab = f => { x.clearRect(0, 0, W, H); x.fillStyle = x.strokeStyle = '#000'; x.lineJoin = x.lineCap = 'round'; f(); const d = x.getImageData(0, 0, W, H).data, o = new Uint8Array(W * H); for (let i = 0; i < o.length; i++) o[i] = d[i * 4 + 3] > 90 ? 1 : 0; return { d: o, has(X, Z) { const a = Math.round((X - X0) * R), b = Math.round((Z - Z0) * R); return a < 0 || b < 0 || a >= W || b >= H ? 1 : o[b * W + a]; }, put(X, Z) { const a = Math.round((X - X0) * R), b = Math.round((Z - Z0) * R); if (a >= 0 && b >= 0 && a < W && b < H) o[b * W + a] = 1; } }; };
  const water = pad => { G.RIVERS.forEach(([p, w]) => line(p, w + pad)); G.LAKES.forEach(p => line(p, Math.max(pad, 0.1), true)); };
  const roads = pad => G.ROADS.forEach(r => line(r.p, G.ROADW[r.c] + pad));
  const tracks = pad => rails.forEach(([p, w]) => line(p, w + pad));
  return {
    water: grab(() => water(0.1)), major: grab(() => { G.ROADS.forEach(r => { if (r.c > 0 && r.c < 4) line(r.p, G.ROADW[r.c] + 0.5); }); water(0.2); }),
    tree: grab(() => { roads(0.5); water(1.1); tracks(0.6); places.forEach(([v, r]) => dot(v, r)); }),
    build: grab(() => { roads(0.3); water(1); tracks(0.9); places.forEach(([v, r]) => dot(v, r)); G.GREENS.forEach(g => line(g.p, 0.1, true)); for (const k in G.PARKS) line(G.PARKS[k], 1, true); G.AVENUES.forEach(([p, w]) => line(G.smooth(p, 5), w + 1)); blockers.forEach(v => dot(v, 3)); }),
  };
}

// Many copies of one shape, split into tiles so that tiles out of view cost nothing
export class Tiles {
  constructor(group, geo, mat, items, shadow, size = 110) {
    this.at = []; this.geo = geo; this.mat = mat; const by = new Map(); items.forEach((o, i) => { const k = Math.floor(o.x / size) + ',' + Math.floor(o.z / size); if (!by.has(k)) by.set(k, []); by.get(k).push(i); });
    this.meshes = [...by.values()].map(l => { const m = new T.InstancedMesh(geo, mat, l.length); let a = 1e9, b = -1e9, c = 1e9, d = -1e9; l.forEach((i, n) => { this.at[i] = [m, n]; const o = items[i]; a = Math.min(a, o.x); b = Math.max(b, o.x); c = Math.min(c, o.z); d = Math.max(d, o.z); }); m.bb = [a, b, c, d]; m.boundingSphere = new T.Sphere(new T.Vector3((a + b) / 2, 1, (c + d) / 2), Math.hypot(b - a, d - c) / 2 + 6); m.castShadow = shadow; m.receiveShadow = shadow; group.add(m); return m; });
  }
  far(cam, near, geo, low, hide) { for (const m of this.meshes) { const b = m.bb, d = Math.hypot(Math.max(0, b[0] - cam.x, cam.x - b[1]), cam.y, Math.max(0, b[2] - cam.z, cam.z - b[3])); m.geometry = d > near ? low : geo; m.visible = !(hide && d > hide); } } // simpler shapes in the distance
  set(i, mx, col) { const [m, n] = this.at[i]; m.setMatrixAt(n, mx); if (col) m.setColorAt(n, col); }
  done() { this.meshes.forEach(m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }); }
}

const KIND = { // length, depth, height, gap between houses, share of plots left open
  block: [2.5, 0.9, 1.5, 1.35, 0.65, 0.02, 0.02], low: [2.1, 0.8, 1.35, 1.0, 0.4, 0.15, 0.1], villa: [1.15, 0.4, 1.05, 0.95, 0.35, 1.5, 0.12],
  row: [3.8, 1.2, 1.0, 1.05, 0.25, 0.9, 0.1], slab: [4.4, 1.6, 1.15, 1.7, 0.7, 1.6, 0.08], tower: [2.0, 1.2, 1.4, 1.5, 1.0, 1.5, 0.12] };

export function plots(M, blocks, lite) {
  const out = [], r = G.rng(21), ring = [...G.RINGLINE], hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const fits = (x, z, c, s, l, d) => { for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) { const a = i / 2 * (l / 2 - 0.15), b = j * (d / 2 - 0.12); if (M.build.has(x + a * c - b * s, z + a * s + b * c)) return false; } return !blocks(x, z, 1.2); };
  const stamp = (x, z, c, s, l, d) => { for (let a = -l / 2; a <= l / 2; a += 0.34) for (let b = -d / 2; b <= d / 2; b += 0.34) M.build.put(x + a * c - b * s, z + a * s + b * c); };
  const add = (x, z, c, s, len, dep, h, dist, kind, road, face) => { const w = G.near(x, z, G.WALL), cx = Math.floor(x / 8), cz = Math.floor(z / 8); out.push({ x, z, len, dep, rot: -Math.atan2(s, c), h, s: r(), c: r(), k: r(), cell: hash(cx, cz), face: face || 0, kind, road, d: dist, west: w.side > 0, wd: w.d, mid: Math.hypot((x - 40) / 1.35, z), out: !G.inPoly(x, z, ring) }); };
  const [A0, A1, B0, B1] = lite ? [-428, 338, -212, 245] : [-455, 366, -246, 268]; let dist = null; const where = (x, z) => { if (!(dist && G.inPoly(x, z, dist.p))) dist = G.districtAt(x, z); return dist; };
  const roads = G.ROADS.filter(q => q.c > 0).sort((a, b) => a.c - b.c);
  for (const q of roads) {
    const p = q.p, at = [0]; for (let i = 1; i < p.length; i++) at.push(at[i - 1] + p[i].distanceTo(p[i - 1])); const L = at[at.length - 1];
    const pt = s => { let k = 1; while (k < at.length - 1 && at[k] < s) k++; const f = (s - at[k - 1]) / (at[k] - at[k - 1] || 1); return [p[k - 1].x + (p[k].x - p[k - 1].x) * f, p[k - 1].y + (p[k].y - p[k - 1].y) * f]; };
    for (const side of [1, -1]) {
      let s = 0.4; while (s < L - 1.1) {
        const [ax, az] = pt(s); if (ax < A0 || ax > A1 || az < B0 || az > B1) { s += 3; continue; }
        const D = where(ax, az), info = infoOf(D), B = info ? info.build : EDGE[D && D.name] || ['low', 0.85], type = B[0] === 'slab' && q.c > 3 && hash(Math.floor(ax / 20), Math.floor(az / 20)) < 0.4 ? 'low' : B[0], K = KIND[type];
        let len = (K[0] + r() * K[1]) * (lite ? 1.35 : 1); if (s + len > L) len = L - s; if (len < 1) break; const [bx, bz] = pt(s + len), dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1; if (l < len * 0.9) { s += 0.7; continue; }
        const c = dx / l, n = dz / l; if (r() < K[6]) { s += 1.2; continue; }
        let dep = K[2], o, x, z, ok = false; for (const [a, b] of [[1, 1], [0.7, 1], [1, 0.7], [0.62, 0.7], [0.45, 0.72]]) { const e = len * a; if (e < 0.95) break; dep = K[2] * b; o = side * (G.ROADW[q.c] / 2 + 0.3 + dep / 2); x = ax + c * e / 2 - n * o; z = az + n * e / 2 + c * o; if (fits(x, z, c, n, e, dep)) { len = e; ok = true; break; } }
        if (!ok) { s += 0.5; continue; }
        stamp(x, z, c, n, len, dep); add(x, z, c, n, len - 0.03, dep, (K[3] + r() * K[4]) * B[1] * (q.c < 3 ? 1.1 : 1), D, type, q.c, side > 0 ? 2 : 1);
        if (type === 'block' && r() < (lite ? 0.12 : 0.4)) { const w = 0.95, e = 1.5, oo = side * (Math.abs(o) + dep / 2 + e / 2), X = ax + c * len / 2 - n * oo, Z = az + n * len / 2 + c * oo; if (fits(X, Z, -n, c, e, w)) { stamp(X, Z, -n, c, e, w); add(X, Z, -n, c, e, w, (K[3] + r() * 0.3) * B[1] * 0.88, D, 'yard', 9); } } // the wings around Berlin's back courtyards
        s += len + K[5] * (0.7 + r() * 0.6);
      }
    }
  }
  for (const g of G.GREENS) if (g.k === 'a') { // allotment gardens: one little hut each
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9; g.p.forEach(v => { a = Math.min(a, v.x); b = Math.max(b, v.x); c = Math.min(c, v.y); d = Math.max(d, v.y); }); const st = lite ? 2.6 : 1.8;
    for (let x = a; x < b; x += st) for (let z = c; z < d; z += st) { const X = x + r() * 0.5, Z = z + r() * 0.5; if (X < -428 || X > 338 || Z < -212 || Z > 245 || !G.inPoly(X, Z, g.p) || M.tree.has(X, Z)) continue; const t = r() < 0.5 ? 0.1 : 1.67; add(X, Z, Math.cos(t), Math.sin(t), 0.62, 0.5, 0.32, null, 'hut', 9); }
  }
  return out;
}

export function bridges(M) { // every street that crosses water, as thin decks. Returns [still standing in 1945, blown up]
  const P = [[], []], r = G.rng(8); let last = [0, 0];
  for (const q of G.ROADS) {
    if (q.c === 0) continue; const w = G.ROADW[q.c] + 0.25; let run = null; last = [q.p[0].x, q.p[0].y];
    const end = () => { if (run && run.length > 1 && run.length < 34) { const o = P[r() < 0.55 ? 1 : 0]; for (let i = 1; i < run.length; i++) { const [a, b] = [run[i - 1], run[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; const e = (h, y, u, v) => o.push(a[0] + nx * h, y, a[1] + nz * h, b[0] + nx * h, y, b[1] + nz * h, b[0] + nx * u, v, b[1] + nz * u, a[0] + nx * h, y, a[1] + nz * h, b[0] + nx * u, v, b[1] + nz * u, a[0] + nx * u, v, a[1] + nz * u); e(w / 2, 0.24, -w / 2, 0.24); [1, -1].forEach(s => { e(s * w / 2, 0.02, s * w / 2, 0.42); e(s * (w / 2 - 0.1), 0.42, s * (w / 2 - 0.1), 0.2); e(s * w / 2, 0.42, s * (w / 2 - 0.1), 0.42); }); } } run = null; };
    for (let i = 1; i < q.p.length; i++) { const a = q.p[i - 1], b = q.p[i], l = a.distanceTo(b), n = Math.max(1, Math.ceil(l / 0.45)); for (let k = 0; k < n; k++) { const x = a.x + (b.x - a.x) * k / n, z = a.y + (b.y - a.y) * k / n; if (M.water.has(x, z)) { run = run || [last]; run.push([x, z]); } else if (run) { run.push([x, z]); end(); } last = [x, z]; } } run = null;
  }
  return P.map(a => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); return g; });
}
