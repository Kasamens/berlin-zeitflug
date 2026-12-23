// People: a small figure in a coat that can stand, wave and walk. The movement runs on the graphics card.
import * as T from '../vendor/three/three.module.js';
import * as G from './geo.js';
import { Kit, U } from './look.js';

function figure() {
  const k = new Kit(), leg = '#2b2a2e'; [-1, 1].forEach(s => { k.box(s * 0.028, 0.088, 0, 0.04, 0.17, 0.045, leg, 4, s < 0 ? 3 : 4); k.box(s * 0.028, 0.012, 0.014, 0.042, 0.024, 0.075, '#17151a', 0, s < 0 ? 3 : 4); k.add(new T.CylinderGeometry(0.02, 0.017, 0.13, 5), s * 0.075, 0.262, 0, '#eee', 1, s < 0 ? 1 : 2, 0, 0, s * 0.12); k.add(new T.IcosahedronGeometry(0.018, 0), s * 0.084, 0.19, 0, '#fff', 2, s < 0 ? 1 : 2); });
  k.add(new T.CylinderGeometry(0.045, 0.066, 0.2, 7, 1, true).scale(1, 1, 0.78), 0, 0.235, 0, '#fff', 1); k.add(new T.SphereGeometry(0.05, 7, 2, 0, 6.2832, 0, 1.57).scale(1, 0.6, 0.78), 0, 0.334, 0, '#fff', 1); 
  k.add(new T.SphereGeometry(0.041, 7, 5).scale(0.95, 1.12, 1), 0, 0.402, 0, '#fff', 2); k.add(new T.SphereGeometry(0.0445, 7, 3, 0, 6.2832, 0, 1.45).scale(1, 1.08, 1.04), 0, 0.408, -0.006, '#fff', 3); k.cyl(0, 0.432, 0, 0.062, 0.062, 0.007, 7, '#fff', 3, 5); k.cyl(0, 0.452, 0, 0.034, 0.04, 0.036, 6, '#fff', 3, 5);
  k.add(new T.CylinderGeometry(0.036, 0.042, 0.026, 7), 0, 0.352, 0, '#fff', 6); return k.geo(); // scarf
}
const MOVE = `
float ph=aAct.x*6.2832;float side=(limb<1.5||(limb>2.5&&limb<3.5))?-1.:1.;bool walk=aAct.z>.01;
if(limb>4.5)transformed=mix(vec3(0.,.42,0.),transformed,uHat);
if(limb>.5&&limb<2.5){vec3 o=vec3(side*.062,.32,0.);vec3 q=transformed-o;float up=aAct.y>1.5?1.:(aAct.y>.5&&side>0.?1.:0.);if(up>.5){float a=side*(2.45+.38*sin(uT*7.+ph+side));float c=cos(a),n=sin(a);q=vec3(q.x*c-q.y*n,q.x*n+q.y*c,q.z);}else if(walk){float a=-side*.55*sin(uT*aAct.w*11.+ph);float c=cos(a),n=sin(a);q=vec3(q.x,q.y*c-q.z*n,q.y*n+q.z*c);}transformed=o+q;}
if(limb>2.5&&limb<4.5&&walk){float a=side*.5*sin(uT*aAct.w*11.+ph);float c=cos(a),n=sin(a),y=transformed.y-.17;transformed=vec3(transformed.x,.17+y*c-transformed.z*n,y*n+transformed.z*c);}
if(aAct.y>.5)transformed.y+=abs(sin(uT*4.6+ph))*.035;
if(walk){float L=aAct.z,d=mod(uT*aAct.w+ph*3.,2.*L);if(d>L){transformed.xz*=-1.;d=2.*L-d;}transformed.z+=d-L*.5;}
`;
const HEAD = 'attribute float part,limb;attribute vec4 aAct;uniform float uT,uHat;varying float vPart;';
let mat, depth; const mats = () => { if (mat) return; mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  const v = s => { s.uniforms.uT = U.t; s.uniforms.uHat = U.hat; return s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + MOVE); };
  mat.onBeforeCompile = s => { s.vertexShader = v(s).replace('#include <color_vertex>', `#include <color_vertex>
vPart=0.;float z=fract(aAct.x*17.3),y2=fract(aAct.x*5.7);vColor.rgb=part>5.5?(y2<.35?vec3(.75,.1,.08):y2<.6?vec3(.85,.8,.68):instanceColor.rgb*.7):part>3.5?mix(vec3(.05,.06,.1),vec3(.24,.2,.16),y2):part>2.5?(z<.4?vec3(.06,.04,.03):z<.7?vec3(.2,.1,.05):z<.88?vec3(.55,.38,.18):vec3(.5)):part>1.5?mix(vec3(.85,.56,.42),vec3(.42,.23,.14),z*z*z):part>.5?instanceColor.rgb*color.rgb:color.rgb;`); }; mat.customProgramCacheKey = () => 'people';
  depth = new T.MeshDepthMaterial(); depth.onBeforeCompile = s => { s.vertexShader = v(s); }; depth.customProgramCacheKey = () => 'people-depth'; };

const COATS = [['#4a3b30', '#2f3238', '#6b5a48', '#7a2f2c', '#d8cdb8', '#3c4a3c', '#54402f'], ['#39313a', '#6a4a35', '#8a2f3a', '#c8b18a', '#2c3a55', '#4f5a4a', '#b9a4a0'], ['#6a6152', '#565248', '#7d7260', '#4d5248', '#8a7a62', '#5f5550'], ['#c98a3c', '#6f8a5a', '#a5533c', '#3f5f86', '#d8cfb8', '#7b5a78', '#5a5a5e'], ['#c9443a', '#3f6ea8', '#cfd6dc', '#5d7a52', '#dba23c', '#7b4b73', '#6c8fb0', '#2f3a4a', '#d06f8f'], ['#e0533c', '#f4f0e6', '#2f6f9f', '#2f3136', '#f0c23a', '#6fae7a', '#d98aa8', '#7f8fa0']];
const M4 = new T.Matrix4(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), P3 = new T.Vector3(), S3 = new T.Vector3(), C = new T.Color();

export class People {
  constructor(g, M, blocks, lite) {
    mats(); this.g = g; this.lite = lite; this.geo = figure(); this.crowd = null; const r = G.rng(52), by = new Map(), want = lite ? 1100 : 4200, roads = G.ROADS.filter(q => q.c > 0 && q.c < 5), segs = [];
    roads.forEach(q => { for (let i = 1; i < q.p.length; i++) { const a = q.p[i - 1], b = q.p[i], l = a.distanceTo(b); if (l > 2) { const x = (a.x + b.x) / 2, z = (a.y + b.y) / 2, m = Math.hypot((x - 45) / 1.5, z + 15); segs.push({ a, b, l, w: G.ROADW[q.c] / 2 + 0.15, k: l * (m < 45 ? 4 : m < 120 ? 1.6 : 0.5) * (q.c < 4 ? 1.5 : 0.7) }); } } });
    const sum = segs.reduce((n, s) => n + s.k, 0), at = []; let acc = 0; segs.forEach(s => { acc += s.k; at.push(acc); });
    for (let n = 0; n < want; n++) { const u = r() * sum; let lo = 0, hi = at.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (at[m] < u) lo = m + 1; else hi = m; } const s = segs[lo], f = 0.15 + r() * 0.7, e = r() < 0.5 ? 1 : -1, dx = (s.b.x - s.a.x) / s.l, dz = (s.b.y - s.a.y) / s.l, o = e * (s.w + (r() - 0.5) * 0.12), x = s.a.x + dx * s.l * f - dz * o, z = s.a.y + dz * s.l * f + dx * o; if (M.water.has(x, z)) continue;
      const walk = r() < 0.8 ? Math.min(s.l * 0.3, 1.5 + r() * 3) : 0, w = G.near(x, z, G.WALL), key = Math.floor(x / 40) + ',' + Math.floor(z / 40); if (!by.has(key)) by.set(key, []); by.get(key).push({ x, z, yaw: Math.atan2(dx, dz) + (walk ? 0 : r() * 6), walk, wet: M.water.has(x + dx * walk / 2, z + dz * walk / 2), v: 0.28 + r() * 0.2, s: 0.76 + r() * 0.16, c: r(), k: r(), west: w.side > 0, wd: w.d }); }
    this.tiles = [...by.values()].map(l => { const m = this.mesh(l.length); let a = 1e9, b = -1e9, c = 1e9, d = -1e9; l.forEach((p, i) => { a = Math.min(a, p.x); b = Math.max(b, p.x); c = Math.min(c, p.z); d = Math.max(d, p.z); m.act.setXYZW(i, p.k, 0, p.wet ? 0 : p.walk, p.v); }); m.boundingSphere = new T.Sphere(new T.Vector3((a + b) / 2, 0.3, (c + d) / 2), Math.hypot(b - a, d - c) / 2 + 3); m.list = l; this.g.add(m); return m; });
  }
  mesh(n) { const g = new T.BufferGeometry(); for (const k in this.geo.attributes) g.setAttribute(k, this.geo.attributes[k]); const act = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('aAct', act); const m = new T.InstancedMesh(g, mat, n); m.act = act; m.castShadow = !this.lite; m.receiveShadow = !this.lite; m.customDepthMaterial = depth; m.setColorAt(0, C.set('#fff')); return m; }
  put(m, i, p, coats, dim) { m.setMatrixAt(i, M4.compose(P3.set(p.x, p.y || 0, p.z), Q.setFromAxisAngle(UP, p.yaw), S3.setScalar(p.s))); m.setColorAt(i, C.set(coats[Math.floor(p.c * coats.length)]).multiplyScalar(dim)); }
  setEra(i, wall, gate, open) {
    U.hat.value = [1, 1, 0.9, 0, 0, 0][i]; const share = [0.85, 1, 0.4, 0.6, 0.85, 1][i], dim = i === 4 ? 0.85 : 1, coats = COATS[i], border = i === 3 || i === 4;
    this.tiles.forEach(m => { m.list.forEach((p, n) => { if (p.k > share || (border && ((p.wd < 5.5 && !p.west) || p.wd < 0.8 || (!p.west && p.k > share * 0.6)))) m.setMatrixAt(n, M4.makeScale(0, 0, 0)); else this.put(m, n, p, coats, dim); }); m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; });
    if (this.crowd) { this.g.remove(this.crowd); this.crowd.geometry.deleteAttribute('aAct'); this.crowd.dispose(); this.crowd = null; } if (i !== 4) return;
    // November 1989: on the Wall, in front of the Wall, and streaming through the open crossings
    const r = G.rng(19), n = this.lite ? 330 : 760, m = this.crowd = this.mesh(n), near = []; for (let k = 1; k < wall.length; k++) { const a = wall[k - 1], b = wall[k]; if (Math.hypot(a.x - gate.x, a.y - gate.y) < 7.4) { const l = a.distanceTo(b); near.push({ a, b, nx: -(b.y - a.y) / l, nz: (b.x - a.x) / l }); } }
    for (let k = 0; k < n; k++) { const p = { s: 0.84 + r() * 0.16, c: r(), k: r() }; let wave = 0, walk = 0; const g = k % 10;
      if (g < 6) { const q = near[r() * near.length | 0], f = r(), X = q.a.x + (q.b.x - q.a.x) * f, Z = q.a.y + (q.b.y - q.a.y) * f, face = Math.atan2(q.nx, q.nz); if (g < 3) { const o = (r() - 0.5) * 0.72; p.x = X + q.nx * o; p.z = Z + q.nz * o; p.y = 0.8; p.yaw = face + (r() - 0.5) * 1.6; wave = r() < 0.45 ? 1 : r() < 0.5 ? 2 : 0; } else { const o = 0.75 + r() * r() * 6.5; p.x = X + q.nx * o; p.z = Z + q.nz * o; p.yaw = face + Math.PI + (r() - 0.5) * 1.3; wave = r() < 0.3 ? 1 : r() < 0.14 ? 2 : 0; if (r() < 0.12) { walk = 1.5; p.yaw += 1.4; } } }
      else { const o = open[k % open.length], w = wall.reduce((b, v, j) => Math.hypot(v.x - o.x, v.y - o.y) < b[0] ? [Math.hypot(v.x - o.x, v.y - o.y), j] : b, [1e9, 1])[1], a = wall[Math.max(0, w - 1)], b = wall[Math.min(wall.length - 1, w + 1)], l = a.distanceTo(b), nx = -(b.y - a.y) / l, nz = (b.x - a.x) / l, u = (r() - 0.5) * 3, d = (r() - 0.5) * 10; p.x = o.x + (b.x - a.x) / l * u + nx * d; p.z = o.y + (b.y - a.y) / l * u + nz * d; p.yaw = Math.atan2(nx, nz) + (r() - 0.5) * 0.3; if (r() < 0.6) walk = 3 + r() * 2; else wave = r() < 0.4 ? 1 : 0; }
      m.act.setXYZW(k, p.k, wave, walk, 0.3 + r() * 0.2); this.put(m, k, p, coats, 1); }
    m.frustumCulled = false; this.g.add(m);
  }
  tick(cam) { const far = this.lite ? 24 : 42; for (const m of this.tiles) { const s = m.boundingSphere; m.visible = Math.hypot(s.center.x - cam.x, cam.y, s.center.z - cam.z) - s.radius < far; } }
}
