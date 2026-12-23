// The city fabric: ground, water, streets of houses, trees, trains, the Wall. setEra(i) redraws it for a year.
import * as T from '../vendor/three/three.module.js';
import * as G from './geo.js';
import { PLACES, FRONT } from './data.js';
import { FRESH } from './districts.js';
import { band } from './band.js';
import { masks, plots, bridges, Tiles, infoOf } from './fabric.js';
import { Rails, lines } from './rails.js';
import { Outer } from './outer.js';

export const MOOD = [ // one look per era: sky, light and surface colours
  { top: '#7fa3b5', low: '#efd9b0', fog: '#e6cfa6', sun: '#ffd9a0', si: 2.6, hemi: ['#f3e3c4', '#8a7550'], hi: 1.1, ground: '#b9a67f', road: '#cdbb95', grass: '#8d9a55', water: '#6f9099', lit: 0, walls: ['#dcc7a0', '#cdb288', '#e6d6b4', '#b9926c', '#c9a27c'], roofs: ['#8f4a35', '#7b4132', '#5c4a44'], tree: ['#6f8743', '#849a4c', '#5f7a3d'], sunAt: [-0.6, 0.6, 0.45] },
  { top: '#22315c', low: '#d9785a', fog: '#8f6070', sun: '#ff9d6b', si: 1.7, hemi: ['#8f86b8', '#4a3a48'], hi: 1.25, ground: '#6d6070', road: '#85758a', grass: '#4f6050', water: '#3d4f7a', lit: 1.5, walls: ['#c9b196', '#b59a80', '#d8c4a6', '#a5806a', '#8f7668'], roofs: ['#6b3b38', '#54363a', '#46404c'], tree: ['#4d6645', '#5b754d', '#42593f'], sunAt: [-0.85, 0.28, 0.2] },
  { top: '#8a8f92', low: '#cfc6b8', fog: '#bdb4a6', sun: '#fff0d8', si: 1.9, hemi: ['#d5d0c6', '#6b6257'], hi: 1.0, ground: '#9a8f80', road: '#aea292', grass: '#9c9666', water: '#71807f', lit: 0, walls: ['#8f8275', '#7a6d62', '#a39482', '#665b52', '#94806c'], roofs: ['#6b4a3e', '#5a4a44', '#4c4542'], tree: ['#7f8450', '#8b8a58', '#6f7548'], sunAt: [0.4, 0.7, 0.5] },
  { top: '#8da3b0', low: '#dbe0de', fog: '#c9d0cf', sun: '#fff6e6', si: 2.0, hemi: ['#dfe7ea', '#7c7a70'], hi: 1.15, ground: '#a7a497', road: '#8f8e88', grass: '#7f9455', water: '#5f7f88', lit: 0, walls: ['#d9d2c0', '#c4b8a2', '#b5aa98', '#e4dccb', '#c9a98a'], roofs: ['#8a4c3a', '#6d4a40', '#6a6864'], tree: ['#5f8045', '#73934f', '#54733f'], sunAt: [0.5, 0.75, 0.3] },
  { top: '#131c3e', low: '#47507e', fog: '#39416a', sun: '#a9bcff', si: 1.15, hemi: ['#8f9dd6', '#4a3f4c'], hi: 1.65, ground: '#5d5b6b', road: '#4c4b5c', grass: '#4c5548', water: '#26335c', lit: 2.2, walls: ['#b5ad9f', '#a0978c', '#8f877f', '#c2b9a8', '#a68c78'], roofs: ['#5b3a38', '#4a393c', '#46464f'], tree: ['#a8652e', '#8f5a2c', '#7a5530'], sunAt: [0.35, 0.7, -0.5] },
  { top: '#1f78c8', low: '#a9d8ee', fog: '#bfe0ec', sun: '#fff0cf', si: 3.0, hemi: ['#dcefff', '#8c8a68'], hi: 1.15, ground: '#c0b8a5', road: '#a4a19a', grass: '#7fae4e', water: '#3f93b0', lit: 0, walls: ['#f0e0c0', '#e8c9a0', '#f4efe2', '#d99f7c', '#b9cdc8', '#e6b98c'], roofs: ['#c0583c', '#a94e38', '#7d7f84'], tree: ['#5f9e41', '#78b24c', '#4d8a3b'], sunAt: [-0.5, 0.75, 0.5] },
];

const Y = { ground: 0, water: 0.06, strip: 0.09, road: 0.05 };
const v3 = (x, y, z) => new T.Vector3(x, y, z);

function windows() { // white wall with rows of windows; tinted per building. The second canvas is the lights at night
  const r = G.rng(4), W = 256, H = 128, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; }, [a, x] = mk(), [b, e] = mk();
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); e.fillStyle = '#000'; e.fillRect(0, 0, W, H);
  x.fillStyle = '#e2dcd2'; x.fillRect(0, 98, W, 3); x.fillRect(0, 0, W, 6);
  for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) { const X = 6 + i * 21, Yy = 10 + j * 23, hh = j === 4 ? 20 : 15; x.fillStyle = '#efe9de'; x.fillRect(X - 1, Yy - 2, 13, hh + 4); x.fillStyle = j === 4 && r() < 0.5 ? '#5a4a42' : '#56616b'; x.fillRect(X, Yy, 11, hh); x.fillStyle = '#7b8993'; x.fillRect(X, Yy, 5, 5); if (r() < 0.42) { e.fillStyle = ['#ffcf7a', '#ffb45a', '#ffe2a8'][r() * 3 | 0]; e.fillRect(X, Yy, 11, hh); } }
  return [a, b].map(c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; });
}

// true if a house or tree here would block the view from a landing spot
const VIEW = PLACES.flatMap(p => [p, ...(p.alt ? [{ id: p.id, ll: p.alt.ll, r: p.r }] : [])]).map(p => { const v = G.xz(p.ll), a = FRONT[p.id] || 0; return [v.x, v.y, Math.sin(a), Math.cos(a), p.r]; });
const blocks = (x, z, pad) => VIEW.some(([X, Z, s, c, r]) => { const dx = x - X, dz = z - Z, along = dx * s + dz * c, over = Math.abs(dx * c - dz * s); return along > 0 && along < r * 1.7 + 6.5 + pad && over < r * 0.6 + 1.6 + pad; });

export class City {
  constructor(scene, lite) {
    this.scene = scene; this.lite = lite; this.g = new T.Group(); scene.add(this.g);
    this.spree = G.RIVERS.map(([p, w]) => [G.smooth(p, 3), w]); this.wall = subdivide(G.WALL, 1.6);
    const L = lines(), places = PLACES.flatMap(p => [[G.xz(p.ll), p.r], ...(p.alt ? [[G.xz(p.alt.ll), 4]] : [])]); this.M = masks(L, places, G.STOPS);
    this.ground(); this.sky(); this.water(); this.fabric(); this.green(); this.outer = new Outer(this, blocks, lite ? { house: [-428, 338, -212, 245], tree: [-428, 338, -212, 245] } : { house: [-455, 366, -246, 268], tree: [-430, 338, -212, 245] }); this.rails = new Rails(this.g, this.M, L, lite); this.era = null;
  }
  spots(i) { // where each landmark stands in this era
    return PLACES.map(p => ({ p, at: G.xz(p.alt && i <= 1 ? p.alt.ll : p.ll) }));
  }
  ground() {
    const c = this.gc = document.createElement('canvas'); c.width = this.lite ? 2048 : 4096; c.height = Math.round(c.width * 560 / 860); this.gt = new T.CanvasTexture(c); this.gt.colorSpace = T.SRGBColorSpace; this.gt.anisotropy = 8;
    const m = this.gm = new T.Mesh(new T.PlaneGeometry(860, 560).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: this.gt, roughness: 1 })); m.position.set(-45, 0, 10); m.receiveShadow = true; this.g.add(m);
    this.far = new T.Mesh(new T.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ roughness: 1 })); this.far.position.y = -0.3; this.g.add(this.far);
  }
  paint(i) {
    const c = this.gc, x = c.getContext('2d'), k = c.width / 860, M = MOOD[i], P = v => [(v.x + 475) * k, (v.y + 270) * k], r = G.rng(9);
    x.globalAlpha = 1; x.fillStyle = M.ground; x.fillRect(0, 0, c.width, c.height);
    for (let n = 0; n < 5000; n++) { x.globalAlpha = 0.05; x.fillStyle = r() < 0.5 ? '#000' : '#fff'; const s = (1 + r() * 7) * k; x.fillRect(r() * c.width, r() * c.height, s, s * r()); } x.globalAlpha = 1;
    x.lineJoin = x.lineCap = 'round';
    const path = (p, close) => { x.beginPath(); p.forEach((v, n) => n ? x.lineTo(...P(v)) : x.moveTo(...P(v))); if (close) x.closePath(); };
    for (const n in G.PARKS) { if (n === 'mauerpark' && i !== 5) continue; path(G.PARKS[n], true); x.fillStyle = M.grass; x.fill(); x.strokeStyle = M.grass; x.lineWidth = 3 * k; x.stroke(); }
    G.DISTRICTS.forEach(d => { const q = infoOf(d); if (!q) return; path(d.p, true); x.globalAlpha = M.lit ? 0.12 : 0.2; x.fillStyle = q.col; x.fill(); }); x.globalAlpha = 1;
    G.GREENS.forEach(g => { if (g.own || (g.k === 'r' && i === 5 && g.p.length < 5)) return; path(g.p, true); x.fillStyle = g.k === 'r' ? new T.Color(M.road).multiplyScalar(0.72).getStyle() : g.k === 'f' ? new T.Color(M.grass).multiplyScalar(0.8).getStyle() : M.grass; x.globalAlpha = g.k === 'a' ? 0.75 : 1; x.fill(); }); x.globalAlpha = 1;
    G.ROADS.forEach(q => { if (q.c === 0 && i < 3) return; path(q.p); x.strokeStyle = q.c === 0 ? new T.Color(M.road).multiplyScalar(0.62).getStyle() : M.road; x.globalAlpha = q.c > 3 ? 0.8 : 1; x.lineWidth = G.ROADW[q.c] * k; x.stroke(); if (q.c < 3) { x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 0.14 * k; x.setLineDash([k, k]); x.stroke(); x.setLineDash([]); } }); x.globalAlpha = 1;
    if (i !== 2) for (const n in G.TRAM) G.TRAM[n].forEach(p => { path(p); x.strokeStyle = 'rgba(50,45,40,.45)'; x.lineWidth = 0.42 * k; x.stroke(); x.strokeStyle = M.road; x.lineWidth = 0.22 * k; x.stroke(); });
    G.DISTRICTS.forEach(d => { path(d.p, true); x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 0.3 * k; x.setLineDash([2.2 * k, 1.8 * k]); x.stroke(); }); x.setLineDash([]);
    x.strokeStyle = M.road; x.globalAlpha = 0.6; x.lineWidth = 0.7 * k; for (const [la, lo, a] of [[52.514, 13.355, 0], [52.512, 13.36, 1], [52.515, 13.342, 2]]) { const [X, Yy] = P(G.xz([la, lo])); for (let q = 0; q < 4; q++) { x.beginPath(); x.moveTo(X - 40 * k, Yy + (q * 9 - 16) * k); x.quadraticCurveTo(X, Yy + Math.sin(a + q) * 22 * k, X + 40 * k, Yy + (12 - q * 7) * k); x.stroke(); } } x.globalAlpha = 1;
    if (i === 2) { path(G.PARKS.tiergarten, true); x.save(); x.clip(); const [X, Yy] = P(G.xz([52.514, 13.353])); for (let n = 0; n < 900; n++) { x.fillStyle = ['#8a7a4e', '#a59a5e', '#7d8a4c', '#8c7655'][r() * 4 | 0]; x.fillRect(X + (r() - 0.5) * 130 * k, Yy + (r() - 0.5) * 60 * k, 3.4 * k, 2 * k); } x.restore(); } // vegetable plots
    if (i > 0) { const [X, Yy] = P(G.xz([52.4738, 13.4040])); x.save(); x.translate(X, Yy); x.rotate(-0.03); x.fillStyle = i === 5 ? '#8f9094' : '#9c9c98'; if (i > 1) { x.fillRect(-42 * k, -10 * k, 84 * k, 2.4 * k); x.fillRect(-42 * k, 7 * k, 84 * k, 2.4 * k); x.strokeStyle = x.fillStyle; x.lineWidth = 1.6 * k; x.beginPath(); x.ellipse(0, 0, 48 * k, 15 * k, 0, 0, 7); x.stroke(); x.fillStyle = '#e8e8e2'; for (let n = -40; n < 40; n += 5) { x.fillRect(n * k, -9 * k, 2.4 * k, 0.4 * k); x.fillRect(n * k, 8 * k, 2.4 * k, 0.4 * k); } } x.restore(); }
    G.AVENUES.forEach(([p, w]) => { path(G.smooth(p, 4)); x.strokeStyle = M.road; x.lineWidth = w * k; x.stroke(); x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 0.18 * k; x.setLineDash([1.4 * k, 1.4 * k]); x.stroke(); x.setLineDash([]); });
    { const [X, Yy] = P(G.xz([52.5145, 13.3501])); x.fillStyle = M.road; x.beginPath(); x.arc(X, Yy, 7 * k, 0, 7); x.fill(); x.fillStyle = M.grass; x.beginPath(); x.arc(X, Yy, 3.6 * k, 0, 7); x.fill(); }
    this.spots(i).forEach(({ p, at }) => { if (['column', 'tempelhof', 'olympia', 'mauerpark', 'charlottenburg'].includes(p.id)) return; const [X, Yy] = P(at); x.fillStyle = M.road; x.globalAlpha = 0.8; x.beginPath(); x.arc(X, Yy, p.r * 0.92 * k, 0, 7); x.fill(); x.globalAlpha = 1; });
    if (i === 3 || i === 4) { x.strokeStyle = '#cdbf98'; x.lineWidth = 5 * k; const q = this.wall.map((v, n) => { const a = this.wall[Math.max(0, n - 1)], b = this.wall[Math.min(this.wall.length - 1, n + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return new T.Vector2(v.x + (b.y - a.y) / l * 2.2, v.y - (b.x - a.x) / l * 2.2); }); path(q); x.stroke(); for (const [la, lo, s] of [[52.5100, 13.3780, 8], [52.5135, 13.3790, 7]]) { const [X, Yy] = P(G.xz([la, lo])); x.fillStyle = '#cdbf98'; x.beginPath(); x.arc(X, Yy, s * k, 0, 7); x.fill(); } }
    if (i === 5) { path(this.wall); x.strokeStyle = '#8f6a5e'; x.lineWidth = 0.32 * k; x.stroke(); }
    this.gt.needsUpdate = true; this.far.material.color.set(M.ground);
  }
  sky() {
    this.skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() }, f: { value: new T.Color() }, s: { value: new T.Color() }, d: { value: v3(0, 1, 0) } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 p;uniform vec3 a,b,f,s,d;void main(){vec3 n=normalize(p);float h=max(n.y,0.);vec3 c=mix(f,b,smoothstep(0.,.07,h));c=mix(c,a,smoothstep(.02,.42,h));float g=max(dot(n,d),0.);c+=s*(pow(g,350.)*.9+pow(g,14.)*.22);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    this.dome = new T.Mesh(new T.SphereGeometry(900, 32, 20), this.skyMat); this.dome.frustumCulled = false; this.dome.renderOrder = -20; this.g.add(this.dome);
    const geo = new T.IcosahedronGeometry(1, 2), n = this.lite ? 110 : 260, r = G.rng(3), m = new T.Matrix4(); this.clouds = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: '#fff', roughness: 1, transparent: true, opacity: 0.9 }), n);
    for (let c = 0, i = 0; i < n; c++) { const x = 140 + (r() - 0.5) * 2000, z = (r() - 0.5) * 1600, y = 240 + r() * 40; for (let k = 0; k < 5 && i < n; k++, i++) { const s = 5 + r() * 9; m.compose(v3(x + (k - 2) * 8 + r() * 4, y + r() * 3, z + r() * 9), new T.Quaternion(), v3(s * 1.3, s * 0.45, s)); this.clouds.setMatrixAt(i, m); } }
    this.clouds.frustumCulled = false; this.g.add(this.clouds);
  }
  water() {
    this.wm = new T.MeshStandardMaterial({ roughness: 0.18, metalness: 0.15 }); this.bank = new T.MeshStandardMaterial({ roughness: 1 });
    this.wt = { value: 0 };
    this.wm.onBeforeCompile = s => { s.uniforms.uT = this.wt; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform float uT;').replace('#include <normal_fragment_maps>', 'float wa=sin(vW.x*1.9+uT*1.3)+sin(vW.z*2.3-uT*1.1)+sin((vW.x+vW.z)*3.7+uT*2.);float wb=cos(vW.x*2.7-uT)+cos(vW.z*1.7+uT*1.6);normal=normalize(normal+vec3(wa,0.,wb)*.035);'); };
    this.spree.forEach(([p, w]) => { const b = new T.Mesh(band(p, w + 0.7, 0.03, 0), this.bank); b.receiveShadow = true; this.g.add(b); const m = new T.Mesh(band(p, w, Y.water, 0), this.wm); m.receiveShadow = true; this.g.add(m); });
    G.LAKES.forEach(p => { const g = new T.ShapeGeometry(new T.Shape(p.map(v => new T.Vector2(v.x, -v.y)))).rotateX(-Math.PI / 2); const m = new T.Mesh(g, this.wm); m.position.y = Y.water - 0.01; m.receiveShadow = true; this.g.add(m); });
    this.decks = bridges(this.M).map(g => { const m = new T.Mesh(g, new T.MeshStandardMaterial({ roughness: 1, side: T.DoubleSide })); m.receiveShadow = true; this.g.add(m); return m; });
    // boats
    const hull = new T.BoxGeometry(2.2, 0.35, 0.7), cab = new T.BoxGeometry(1.4, 0.3, 0.55).translate(-0.1, 0.32, 0); this.boats = [0.35, 0.52, 0.68, 0.85].map((t, i) => { const g = new T.Group(); g.add(new T.Mesh(hull, new T.MeshStandardMaterial({ color: '#f4f1e8' })), new T.Mesh(cab, new T.MeshStandardMaterial({ color: ['#c9402f', '#2c5f8f', '#e7d9b8', '#3f6b4f'][i] }))); g.position.y = 0.3; this.g.add(g); return { g, t, d: i % 2 ? 1 : -1 }; });
  }
  fabric() { // houses stand along the real streets; each era then dresses them
    const P = this.plots = plots(this.M, blocks, this.lite);
    const [wt, lt] = windows(), box = new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), uv = box.attributes.uv; for (let i = 0; i < 8; i++) uv.setX(i, uv.getX(i) * 0.25);
    this.side = new T.MeshStandardMaterial({ map: wt, emissiveMap: lt, emissive: '#fff', emissiveIntensity: 0, roughness: 0.9 }); const cap = new T.MeshStandardMaterial({ roughness: 1 });
    this.houses = new Tiles(this.g, box, [this.side, this.side, cap, cap, this.side, this.side], P, !this.lite);
    const pr = new T.BufferGeometry(), V = [[-.5, 0, .5], [.5, 0, .5], [.5, 1, 0], [-.5, 1, 0], [-.5, 0, -.5], [.5, 0, -.5]], F = [[0, 1, 2], [0, 2, 3], [5, 4, 3], [5, 3, 2], [4, 0, 3], [1, 5, 2]]; pr.setAttribute('position', new T.Float32BufferAttribute(F.flat().flatMap(k => V[k]), 3)); pr.computeVertexNormals();
    this.roofs = new Tiles(this.g, pr, new T.MeshStandardMaterial({ roughness: 0.95 }), P, !this.lite);
  }
  dress(i) {
    const M = MOOD[i], m = new T.Matrix4(), q = new T.Quaternion(), up = v3(0, 1, 0), c = new T.Color(), c2 = new T.Color(), at = v3(0, 0, 0), sc = v3(1, 1, 1), zero = new T.Matrix4().makeScale(0, 0, 0), wall = i === 3 || i === 4;
    const plate = ['#cfcabf', '#bfb9ad', '#d8d1c2', '#b9beb9'], modern = ['#eef0ee', '#dfe3e2', '#c9d3d6', '#f2ead9'], pick = (a, t) => a[t * a.length | 0], hut = ['#7d9a6a', '#a9684c', '#d9c79a', '#6f8fa3'];
    this.plots.forEach((b, n) => {
      const late = b.kind === 'slab' || b.kind === 'tower' || b.kind === 'row', gone = (wall && (b.wd < 2.4 || (b.wd < 6.6 && !b.west))) || (i === 0 && (b.out ? b.cell < 0.62 : late && b.cell < 0.35)) || (i === 1 && b.out && b.cell < (b.kind === 'row' ? 0.3 : 0.2)) || (b.kind === 'hut' && i === 0 && b.s < 0.4);
      if (gone) { this.houses.set(n, zero, c.set('#000')); this.roofs.set(n, zero, c); return; } q.setFromAxisAngle(up, b.rot);
      let h = b.h, dep = b.dep, roof = true; const ruin = i === 2 && b.kind !== 'hut' && b.cell * 0.6 + b.s * 0.4 < Math.max(0.12, 0.9 - b.mid / 170), slab = i >= 3 && b.kind !== 'hut' && b.kind !== 'villa' && !b.west && b.cell > 0.7 && b.mid < 130 && b.kind !== 'yard', tall = i === 5 && b.s < 0.05 && b.kind === 'block', own = i === 5 && b.d && infoOf(b.d), walls = own ? own.build[2] : i === 5 ? FRESH : M.walls;
      if (ruin) { h = b.k < 0.3 ? 0.18 + b.k : 0.4 + b.c * 1.1; roof = false; dep *= b.k < 0.3 ? 1 : 0.6; c.set(pick(M.walls, b.c)).multiplyScalar(0.62 + b.s * 0.3); }
      else if (b.kind === 'hut') { c.set(pick(hut, b.c)); if (M.lit) c.multiplyScalar(0.5); }
      else if (i >= 3 && (b.kind === 'slab' || b.kind === 'tower')) { roof = false; h = b.h * (b.kind === 'tower' && b.k > 0.7 ? 1.7 : 1.05); c.set(own ? pick(walls, b.c) : pick(plate, b.c)); if (i === 4) c.multiplyScalar(0.62); }
      else if (slab) { h = 2.3 + b.cell * 1.1; roof = false; c.set(pick(plate, b.cell * 7 % 1)).multiply(c2.set(M.walls[0])).multiplyScalar(1.15); }
      else if (tall || (i >= 3 && b.k > 0.88 && b.kind !== 'villa')) { roof = false; h *= tall ? 1.55 : 1.06; c.set(pick(modern, b.c)); if (i === 4) c.multiplyScalar(0.6); }
      else { if (i < 3 && late) h = Math.min(h, 1.7); c.set(pick(walls, b.c)); if (b.kind === 'yard') c.multiplyScalar(0.9); }
      this.houses.set(n, m.compose(at.set(b.x, 0, b.z), q, sc.set(b.len, h, dep)), c);
      if (roof) this.roofs.set(n, m.compose(at.set(b.x, h, b.z), q, sc.set(b.len + 0.06, b.kind === 'hut' ? 0.18 : (b.kind === 'villa' ? 0.55 : 0.42) + b.s * 0.22, dep + 0.16)), c.set(pick(M.roofs, b.s))); else this.roofs.set(n, zero, c);
    });
    this.houses.done(); this.roofs.done(); this.side.emissiveIntensity = M.lit; this.decks[1].visible = i !== 2; this.decks.forEach(d => d.material.color.set(M.road).multiplyScalar(0.92));
  }
  green() {
    const r = G.rng(5), t = this.trees = [], keep = this.lite ? 0.5 : 1, pl = PLACES.flatMap(p => [[G.xz(p.ll), p.r], ...(p.alt ? [[G.xz(p.alt.ll), 4]] : [])]), av = G.AVENUES.map(([p, w]) => [G.smooth(p, 5), w]);
    const ok = (x, z, a) => !blocks(x, z, 0.3) && (a ? !this.M.water.has(x, z) && !pl.some(([p, k]) => Math.hypot(x - p.x, z - p.y) < k) : !this.M.tree.has(x, z));
    const D = { tiergarten: 1100, grunewald: 1100, schlosspark: 130, friedrichshain: 130, hasenheide: 90, viktoria: 70, treptow: 220, jungfernheide: 260, humboldthain: 70, olympia: 260, mauerpark: 26, tempelhof: 26 };
    for (const k in D) { const P = G.PARKS[k], x0 = Math.min(...P.map(v => v.x)), x1 = Math.max(...P.map(v => v.x)), z0 = Math.min(...P.map(v => v.y)), z1 = Math.max(...P.map(v => v.y)); let n = D[k] * keep, tries = n * 8; while (n > 0 && tries-- > 0) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (x < -430 || z > 220 || !G.inPoly(x, z, P) || !ok(x, z)) continue; t.push({ x, z, k, s: 0.7 + r() * 0.8, c: r(), w: G.near(x, z, G.WALL) }); n--; } }
    av.forEach(([p, w], n) => { if (n > 3) return; for (let i = 0; i < p.length; i += 1) { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y), nx = -(b.y - a.y) / l, nz = (b.x - a.x) / l; [1, -1].forEach(s => { const x = p[i].x + nx * s * (w / 2 + 0.3), z = p[i].y + nz * s * (w / 2 + 0.3); if (ok(x, z, 1)) t.push({ x, z, k: 'street', s: 0.62, c: r(), w: G.near(x, z, G.WALL) }); }); } });
    // every other park, cemetery and garden, and a few trees along the big streets
    const area = p => Math.abs(p.reduce((s, v, i) => { const w = p[(i + 1) % p.length]; return s + v.x * w.y - w.x * v.y; }, 0)) / 2;
    G.GREENS.forEach(g => { const h = g.p.reduce((s, v) => [s[0] + v.x / g.p.length, s[1] + v.y / g.p.length], [0, 0]); if (Object.values(G.PARKS).some(P => G.inPoly(h[0], h[1], P))) g.own = g.k === 'p'; if (g.own || g.k === 'r' || g.k === 'm') return; const xs = g.p.map(v => v.x), zs = g.p.map(v => v.y), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), A = area(g.p); let n = Math.min(g.k === 'f' ? 1500 : 420, A * { p: 0.12, c: 0.16, a: 0.07, f: 0.13 }[g.k]) * keep, tries = n * 6; while (n > 0 && tries-- > 0) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (x < -430 || x > 338 || z < -212 || z > 245 || !G.inPoly(x, z, g.p) || !ok(x, z)) continue; t.push({ x, z, k: 'green', s: g.k === 'a' ? 0.45 + r() * 0.2 : 0.65 + r() * 0.7, c: r(), w: G.near(x, z, G.WALL) }); n--; } });
    G.ROADS.forEach(q => { if (q.c < 1 || q.c > 4) return; const w = G.ROADW[q.c] / 2 + 0.1; for (let i = 1; i < q.p.length; i++) { const a = q.p[i - 1], b = q.p[i], l = a.distanceTo(b); for (let s = 1; s < l; s += 1.7) { if (r() > (q.c < 3 ? 0.16 : 0.06) * keep) continue; const e = r() < 0.5 ? 1 : -1, x = a.x + (b.x - a.x) * s / l - (b.y - a.y) / l * w * e, z = a.y + (b.y - a.y) * s / l + (b.x - a.x) / l * w * e; if (x < -428 || x > 338 || z < -212 || z > 245 || blocks(x, z, 0.3) || this.M.water.has(x, z)) continue; t.push({ x, z, k: 'street', s: 0.5 + r() * 0.2, c: r(), w: G.near(x, z, G.WALL) }); } } });
    const crown = new T.IcosahedronGeometry(0.75, 1).scale(1, 1.15, 1).translate(0, 1.35, 0), pos = crown.attributes.position; for (let i = 0; i < pos.count; i++) { const h = Math.sin(pos.getX(i) * 9.1) * Math.cos(pos.getZ(i) * 7.7) * 0.1; pos.setXYZ(i, pos.getX(i) * (1 + h), pos.getY(i), pos.getZ(i) * (1 + h)); } crown.computeVertexNormals();
    this.crown = crown; this.crownLow = new T.IcosahedronGeometry(0.8, 0).scale(1, 1.15, 1).translate(0, 1.35, 0); this.trunk = new T.CylinderGeometry(0.09, 0.13, 0.9, 5).translate(0, 0.45, 0);
    this.crowns = new Tiles(this.g, crown, new T.MeshStandardMaterial({ roughness: 1 }), t, !this.lite); this.trunks = new Tiles(this.g, this.trunk, new T.MeshStandardMaterial({ color: '#6b4a35', roughness: 1 }), t, !this.lite);
  }
  plant(i) {
    const M = MOOD[i], m = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(), up = v3(0, 1, 0), zero = new T.Matrix4().makeScale(0, 0, 0);
    this.trees.forEach((t, n) => { const no = (i === 2 && ((t.k === 'tiergarten' && t.c < 0.93) || (t.k === 'street' && t.c < 0.8))) || (t.k === 'mauerpark' && i !== 5) || ((i === 3 || i === 4) && t.w.d < 5 && t.w.side < 0) || ((i === 3 || i === 4) && t.w.d < 1); if (no) { this.crowns.set(n, zero, c.set('#000')); this.trunks.set(n, zero); return; }
      m.compose(v3(t.x, 0, t.z), q.setFromAxisAngle(up, t.c * 6), v3(t.s, t.s * (0.85 + t.c * 0.4), t.s)); this.trunks.set(n, m); this.crowns.set(n, m, c.set(M.tree[t.c * 97 % 3 | 0]).multiplyScalar(0.85 + t.c * 0.3)); });
    this.crowns.done(); this.trunks.done();
  }
  border(i) {
    if (this.wg) { this.g.remove(this.wg); this.wg.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } this.wg = null; if (i !== 3 && i !== 4) return;
    const g = this.wg = new T.Group(), r = G.rng(11), paint = ['#e2412f', '#f0c419', '#2f7fbf', '#e86fa3', '#4fae6a', '#f08a2c', '#7a5bb0'], cols = []; const open = i === 4 ? [[52.5098, 13.3773], [52.5400, 13.4005], [52.5073, 13.3904], [52.5030, 13.4458]].map(G.xz) : [[52.5073, 13.3904]].map(G.xz), skip = v => open.some(o => Math.hypot(v.x - o.x, v.y - o.y) < 2.2);
    const tone = i === 4 ? 0.8 : 1, grey = () => new T.Color('#dcdcd6').multiplyScalar((0.88 + r() * 0.12) * tone), mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: T.DoubleSide }), front = [];
    for (let k = 0; k <= this.wall.length; k++) front.push(r() < 0.62 ? new T.Color(paint[r() * 7 | 0]).lerp(new T.Color('#e4e2da'), r() * 0.45) : grey()); // the western face is painted, the eastern one is blank
    const a = new T.Mesh(band(this.wall, 0.24, 0, 1.0, { col: (k, f) => f === 'left' ? front[k] : grey(), skip }), mat), b = new T.Mesh(band(this.wall, 0.2, 0, 0.8, { off: -4.4, col: grey, skip }), mat); a.castShadow = b.castShadow = true; a.receiveShadow = b.receiveShadow = true; g.add(a, b);
    const at = this.wall.filter((_, k) => k % 14 === 7), dir = k => { const n = k * 14 + 7, p = this.wall[n], q = this.wall[Math.min(this.wall.length - 1, n + 1)], l = Math.hypot(q.x - p.x, q.y - p.y) || 1; return [p.x + (q.y - p.y) / l * 2.4, p.y - (q.x - p.x) / l * 2.4]; }, M = new T.Matrix4();
    const t = [[new T.CylinderGeometry(0.28, 0.32, 2.2, 8).translate(0, 1.1, 0), '#c9c8bf'], [new T.CylinderGeometry(0.55, 0.45, 0.6, 8).translate(0, 2.5, 0), '#5a666b'], [new T.CylinderGeometry(0.62, 0.62, 0.14, 8).translate(0, 2.87, 0), '#d8d6cc']]; t.forEach(([geo, col]) => { const m = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: col, roughness: 0.8 }), at.length); at.forEach((_, k) => { const [x, z] = dir(k); m.setMatrixAt(k, M.makeTranslation(x, 0, z)); }); m.castShadow = true; m.frustumCulled = false; g.add(m); });
    const lamps = this.wall.filter((_, k) => k % 4 === 1), lm = new T.InstancedMesh(new T.SphereGeometry(0.13, 6, 5), new T.MeshBasicMaterial({ color: '#fff3c9' }), lamps.length), ps = new T.InstancedMesh(new T.CylinderGeometry(0.03, 0.03, 1.5, 4).translate(0, 0.75, 0), new T.MeshStandardMaterial({ color: '#77756d' }), lamps.length); lamps.forEach((v, k) => { const q = this.wall[Math.min(this.wall.length - 1, k * 4 + 2)], l = Math.hypot(q.x - v.x, q.y - v.y) || 1, x = v.x + (q.y - v.y) / l * 3.6, z = v.y - (q.x - v.x) / l * 3.6; lm.setMatrixAt(k, M.makeTranslation(x, 1.55, z)); ps.setMatrixAt(k, M.makeTranslation(x, 0, z)); }); lm.frustumCulled = ps.frustumCulled = false; g.add(lm, ps);
    if (i === 4) { // people on and around the open Wall
      const n = 420, pp = new T.InstancedMesh(new T.CapsuleGeometry(0.1, 0.24, 3, 6).translate(0, 0.22, 0), new T.MeshStandardMaterial({ roughness: 0.9 }), n), c = new T.Color(), gate = G.xz([52.5165, 13.3763]), spots = [...open, gate]; for (let k = 0; k < n; k++) { const s = spots[k % spots.length], top = s === gate && k % 2; let x = s.x + (r() - 0.5) * 9, z = s.y + (r() - 0.5) * 9, y = 0.1; if (top) { const near = this.wall.filter(v => Math.hypot(v.x - gate.x, v.y - gate.y) < 6), v = near[r() * near.length | 0]; x = v.x + (r() - 0.5) * 0.3; z = v.y + (r() - 0.5) * 1.6; y = 1.0; } pp.setMatrixAt(k, M.makeTranslation(x, y, z)); pp.setColorAt(k, c.set(['#c9443a', '#3f6ea8', '#e4d8b8', '#5d7a52', '#dba23c', '#7b4b73', '#d8d8d8'][r() * 7 | 0])); } pp.frustumCulled = false; g.add(pp); }
    this.g.add(g);
  }
  setEra(i) {
    this.era = i; const M = MOOD[i]; this.paint(i); this.dress(i); this.plant(i); this.border(i); this.outer.setEra(i, M);
    this.skyMat.uniforms.a.value.set(M.top); this.skyMat.uniforms.b.value.set(M.low); this.skyMat.uniforms.f.value.set(M.fog); this.skyMat.uniforms.s.value.set(M.sun).multiplyScalar(M.lit ? 0.5 : 1); this.skyMat.uniforms.d.value.set(...M.sunAt).normalize();
    this.wm.color.set(M.water); this.bank.color.set(M.road).multiplyScalar(0.82); this.clouds.material.color.set(M.low).lerp(new T.Color('#fff'), M.lit ? 0.05 : 0.6); this.clouds.material.opacity = M.lit ? 0.45 : 0.9;
    this.rails.setEra(i);
  }
  tick(dt, time, cam, still) {
    this.dome.position.set(cam.x, 0, cam.z); this.wt.value = still ? 0 : time; if (!still) this.clouds.position.x = Math.sin(time * 0.01) * 40;
    this.rails.tick(dt, time, still, cam); const reach = Math.min(640, 405 + cam.y * 1.6); this.outer.tick(cam, reach); this.houses.far(cam, 1e9, this.houses.geo, this.houses.geo, reach); this.roofs.far(cam, 1e9, this.roofs.geo, this.roofs.geo, reach); this.crowns.far(cam, 70, this.crown, this.crownLow, reach); this.trunks.far(cam, 1e9, this.trunk, this.trunk, 130);
    const S = this.spree[0][0]; this.boats.forEach(b => { if (!still) b.t += dt * 0.0022 * b.d; if (b.t > 0.95 || b.t < 0.25) b.d *= -1; const k = b.t * (S.length - 1), i = Math.floor(k), p = S[i], n = S[Math.min(S.length - 1, i + 1)]; b.g.position.x = p.x + (n.x - p.x) * (k - i); b.g.position.z = p.y + (n.y - p.y) * (k - i); b.g.rotation.y = -Math.atan2(n.y - p.y, n.x - p.x); b.g.visible = this.era !== 2 && !((this.era === 3 || this.era === 4) && b.t > 0.7); });
  }
}
function subdivide(p, step) { const o = []; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], n = Math.max(1, Math.round(a.distanceTo(b) / step)); for (let k = 0; k < n; k++) o.push(a.clone().lerp(b, k / n)); } o.push(p[p.length - 1].clone()); return o; }
