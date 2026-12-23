// The look of things: shared clock and light values, painted house fronts, the sky's clouds, small tinted models.
import * as T from '../vendor/three/three.module.js';
import { rng } from './geo.js';

export const U = { t: { value: 0 }, lit: { value: 0 }, wet: { value: 0 }, snow: { value: 0 }, hat: { value: 1 }, low: { value: new T.Color() }, top: { value: new T.Color() }, sun: { value: new T.Vector3(0, 1, 0) } };
const NOISE = 'float H2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.31+p.y*3.17);}float N2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H2(i),H2(i+vec2(1.,0.)),f.x),mix(H2(i+vec2(0.,1.)),H2(i+vec2(1.,1.)),f.x),f.y);}\n';
const after = (s, tag, code) => s.replace(`#include <${tag}>`, `#include <${tag}>\n${code}`);

// ---- small models: many simple shapes in one mesh. part says how a piece takes the tint of its copy ----
// part: 0 own colour, 1 tinted, 2 skin, 3 hair, 5 headlight, 6 tail light, 7 window that glows at night. limb is for people
export class Kit {
  constructor() { this.P = []; this.N = []; this.C = []; this.A = []; this.L = []; this.c = new T.Color(); }
  add(g, x, y, z, col, part, limb, ry, rx, rz) {
    const n = g.index ? g.toNonIndexed() : g; n.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0, 'YXZ')).setPosition(x, y, z));
    const p = n.attributes.position.array, q = n.attributes.normal.array; this.c.set(col); for (let i = 0; i < p.length; i += 3) { this.P.push(p[i], p[i + 1], p[i + 2]); this.N.push(q[i], q[i + 1], q[i + 2]); this.C.push(this.c.r, this.c.g, this.c.b); this.A.push(part || 0); this.L.push(limb || 0); } return this;
  }
  box(x, y, z, w, h, d, col, part, limb, ry, rx, rz) { return this.add(new T.BoxGeometry(w, h, d), x, y, z, col, part, limb, ry, rx, rz); }
  cyl(x, y, z, a, b, h, n, col, part, limb, ry, rx, rz) { return this.add(new T.CylinderGeometry(a, b, h, n), x, y, z, col, part, limb, ry, rx, rz); }
  wheel(x, y, z, r, w, col) { return this.add(new T.CylinderGeometry(r, r, w, 9).rotateZ(Math.PI / 2), x, y, z, col || '#1d1f22'); }
  // a side view cut out of a block: points are [z, y], w is the width. Used for car bodies and hulls
  cut(pts, w, col, part, taper) { const s = new T.Shape(pts.map(([a, b]) => new T.Vector2(a, b))), g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(-Math.PI / 2); if (taper) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * taper(p.getZ(i), p.getY(i))); g.computeVertexNormals(); } return this.add(g, 0, 0, 0, col, part); }
  geo() { const g = new T.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new T.Float32BufferAttribute(a, k)); f('position', this.P, 3); f('normal', this.N, 3); f('color', this.C, 3); f('part', this.A, 1); f('limb', this.L, 1); return g; }
}
export function tinted(o) { // material for Kit models
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, ...o });
  m.onBeforeCompile = s => { s.uniforms.uLit = U.lit; s.vertexShader = after(after(s.vertexShader, 'common', 'attribute float part;varying float vPart;'), 'color_vertex', TINT);
    s.fragmentShader = after(after(s.fragmentShader, 'common', 'varying float vPart;uniform float uLit;'), 'emissivemap_fragment', 'if(vPart>4.5)totalEmissiveRadiance+=(vPart<5.5?vec3(1.,.93,.75):vPart<6.5?vec3(1.,.08,.04):vec3(1.,.78,.42))*uLit*(vPart>6.5?.5:1.1);'); };
  m.customProgramCacheKey = () => 'tinted'; return m;
}
export const TINT = 'vPart=part;\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb=(part>.5&&part<1.5)?color.rgb*instanceColor.rgb:color.rgb;\n#endif\n';

// ---- house fronts ----
const SHOPS = [
  ['BÄCKEREI', 'TABAK', 'KOLONIALWAREN', 'WEINE', 'HÜTE', 'BUCHHANDLUNG', 'SEIFE', 'KAFFEE'], ['KINO', 'CAFÉ', 'TANZ', 'RADIO', 'HÜTE', 'BAR', 'ZIGARREN', 'VARIETÉ'], ['BROT', 'TAUSCH', 'KOHLEN', 'SUPPE', 'SCHUHE', 'ARZT', 'HOLZ', 'MILCH'],
  ['KONSUM', 'KNEIPE', 'BÄCKER', 'FRISEUR', 'HO', 'BLUMEN', 'FISCH', 'BÜCHER'], ['VIDEO', 'IMBISS', 'KNEIPE', 'FRISEUR', 'DISKO', 'BLUMEN', 'PIZZA', 'BÜCHER'], ['CAFÉ', 'SPÄTI', 'DÖNER', 'BIO', 'FALAFEL', 'BLUMEN', 'EIS', 'BÜCHER']];
const SIGN = [['#2f4a3c', '#5a2b26', '#23364f', '#6b5426'], ['#b3202c', '#1f3f7a', '#d2a12a', '#5a2470'], ['#5c5348', '#6a5b48', '#4a4a48', '#70604a'], ['#a8322c', '#2f5f8f', '#5f7f3a', '#b0762a'], ['#c42c3c', '#2456a8', '#d08a1e', '#2f8a5a'], ['#1d1d1d', '#e0482f', '#1f7a5a', '#2f5fb0']];
const S = 128, ROWS = 8; // one cell is one window (or shop) wide and one storey high
export class Fronts {
  constructor() {
    const mk = srgb => { const c = document.createElement('canvas'); c.width = c.height = S * ROWS; const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return [c.getContext('2d'), t]; }; [this.a, this.ta] = mk(true); [this.k, this.tk] = mk(false);
    this.mat = this.make(false); this.ruin = this.make(true);
  }
  paint(era) { // colour on one picture; on the other: red = takes the house colour, green = glass that can light up
    const { a, k } = this, r = rng(40 + era); a.setTransform(1, 0, 0, 1, 0, 0); k.setTransform(1, 0, 0, 1, 0, 0); a.fillStyle = '#fff'; a.fillRect(0, 0, 1024, 1024); k.fillStyle = '#f00'; k.fillRect(0, 0, 1024, 1024); let ox = 0, oy = 0;
    const put = (x, y, w, h, c, tint, glass) => { a.fillStyle = c; a.fillRect(ox + x, oy + y, w, h); k.fillStyle = `rgb(${tint ? 255 : 0},${glass ? 255 : 0},0)`; k.fillRect(ox + x, oy + y, w, h); }, cell = (row, col, f) => { ox = col * S; oy = row * S; for (const c of [a, k]) { c.save(); c.beginPath(); c.rect(ox, oy, S, S); c.clip(); } f(); a.restore(); k.restore(); };
    const grime = n => { for (let i = 0; i < n; i++) { a.globalAlpha = 0.05 + r() * 0.05; a.fillStyle = r() < 0.6 ? '#6b5a48' : '#fff'; a.fillRect(ox + r() * S, oy + r() * S, 4 + r() * 30, 6 + r() * 40); } a.globalAlpha = 1; };
    const pane = (x, y, w, h, nx, ny, bar) => { put(x, y, w, h, '#3f4b56', 0, 1); a.fillStyle = '#7f93a3'; a.globalAlpha = 0.55; a.fillRect(ox + x, oy + y, w, h * 0.42); a.globalAlpha = 0.25; a.fillStyle = '#e8eef2'; a.fillRect(ox + x + w * 0.12, oy + y, w * 0.3, h); a.globalAlpha = 1; for (let i = 1; i < nx; i++) put(x + w * i / nx - 1.5, y, 3, h, bar || '#f1ece0', 0); for (let i = 1; i < ny; i++) put(x, y + h * i / ny - 1.5, w, 3, bar || '#f1ece0', 0); };
    const shade = (x, y, w, h) => { a.globalAlpha = 0.22; a.fillStyle = '#2a2018'; a.fillRect(ox + x, oy + y, w, h); a.globalAlpha = 1; };
    const shop = n => { const name = SHOPS[era][n], col = SIGN[era][n % 4], neon = era === 1 || era === 4 || era === 5; put(0, 0, S, S, era === 5 ? '#efece6' : '#ded6c8', 1); put(4, 40, 120, 82, '#2c2a28', 0); pane(9, 46, 78, 62, 2, 1, '#2c2a28'); pane(94, 46, 26, 74, 1, 1, '#2c2a28'); put(9, 110, 78, 12, '#4a4038', 0); put(2, 14, 124, 25, col, 0, false); if (neon) { k.fillStyle = 'rgb(0,150,0)'; k.fillRect(ox + 2, oy + 14, 124, 25); } a.fillStyle = era === 2 ? '#d8cfbd' : '#fff4d8'; a.font = `${name.length > 9 ? 17 : 23}px Bebas, sans-serif`; a.textAlign = 'center'; a.textBaseline = 'middle'; a.fillText(name, ox + 64, oy + 28); if (n % 2 && era !== 2) for (let i = 0; i < 12; i++) put(4 + i * 10, 40, 10, 15, i % 2 ? '#f6f1e4' : col, 0); shade(4, n % 2 ? 55 : 40, 120, 5); };
    const door = (c, arch) => { put(38, 34, 52, 94, '#efe8da', 1); put(44, 40, 40, 88, c, 0); put(63, 44, 2, 84, '#1c1510', 0); put(48, 46, 12, 20, '#5b6872', 0, 1); put(68, 46, 12, 20, '#5b6872', 0, 1); if (arch) { a.fillStyle = '#f3eddf'; a.beginPath(); a.arc(ox + 64, oy + 36, 27, Math.PI, 0); a.fill(); } };
    const rust = () => { for (let y = 0; y < S; y += 18) { put(0, y, S, 2, '#cfc6b5', 1); for (let x = (y / 18 % 2) * 21; x < S; x += 42) put(x, y, 2, 18, '#d6cebd', 1); } };
    // 0: rich fronts from before 1914
    for (let c = 0; c < 4; c++) cell(0, c, () => { grime(5); put(0, 118, S, 7, '#ece5d6', 1); put(0, 125, S, 3, '#b9ae9b', 1); put(33, 20, 62, 92, '#f7f2e6', 1); put(33, 112, 62, 6, '#fbf8f0', 1); shade(33, 118, 62, 4);
      if (c === 1) { a.fillStyle = '#fbf7ec'; a.beginPath(); a.moveTo(ox + 26, oy + 22); a.lineTo(ox + 64, oy + 3); a.lineTo(ox + 102, oy + 22); a.fill(); shade(30, 22, 68, 3); } else put(28, 14, 72, 8, '#fbf7ec', 1); pane(41, 28, 46, 80, 2, 1); put(41, 52, 46, 3, '#f1ece0', 0); if (c === 2) { put(26, 104, 76, 9, '#efe8d9', 1); shade(26, 113, 76, 8); } if (c === 3) { put(8, 28, 14, 80, '#e9e1d1', 1); put(106, 28, 14, 80, '#e9e1d1', 1); } });
    cell(0, 4, () => { rust(); put(36, 26, 56, 80, '#f2ecdf', 1); pane(42, 32, 44, 70, 2, 1); }); cell(0, 5, () => { rust(); door('#4d3525', true); }); [6, 7].forEach(c => cell(0, c, () => shop(c - 6)));
    // 1: plain plaster
    for (let c = 0; c < 4; c++) cell(1, c, () => { grime(era === 3 || era === 4 ? 16 : 6); put(38, 26, 52, 78, '#f4eee2', 1); pane(42, 30, 44, 70, c === 1 ? 3 : 2, c === 2 ? 2 : 1); put(38, 100, 52, 5, '#e3dccd', 1); if ((era === 3 || era === 4) && c === 3) { a.globalAlpha = 0.5; a.fillStyle = '#9a6a50'; a.beginPath(); a.ellipse(ox + 14, oy + 70, 16, 30, 0.3, 0, 7); a.fill(); a.globalAlpha = 1; } });
    cell(1, 4, () => { put(0, 100, S, 28, '#cbc2b2', 1); put(38, 30, 52, 66, '#f1ebde', 1); pane(42, 34, 44, 58, 2, 1); }); cell(1, 5, () => { put(0, 100, S, 28, '#cbc2b2', 1); door(era > 2 ? '#5f6d4a' : '#5a3f2c'); }); [6, 7].forEach(c => cell(1, c, () => shop(c - 4)));
    // 2: concrete panels
    for (let c = 0; c < 6; c++) cell(2, c, () => { grime(6); put(0, 0, S, 3, '#8f8c84', 1); put(0, 0, 3, S, '#98958c', 1); if (c === 5) { door('#7d8790'); return; } if (c === 2) { put(8, 14, 112, 108, '#6d6a64', 1); pane(16, 22, 60, 60, 2, 1); put(4, 76, 120, 44, era === 5 ? '#e07b39' : era === 4 ? '#6f8ea0' : '#7fa3b5', 0); shade(4, 116, 120, 4); } else { pane(18, 30, 92, 58, 3, 1); put(14, 88, 100, 6, '#f3efe6', 1); } }); [6, 7].forEach(c => cell(2, c, () => shop(c - 2)));
    // 3: steel and glass
    for (let c = 0; c < 6; c++) cell(3, c, () => { put(0, 0, S, S, '#dfe3e4', 1); pane(5, 10, 118, 112, c % 2 ? 4 : 2, 1, '#c9d0d3'); if (c === 1 || c === 5) put(66, 10, 56, 112, '#eceeec', 1); if (c === 3) put(5, 84, 118, 38, '#f4f4f0', 1); }); [6, 7].forEach(c => cell(3, c, () => shop(c)));
    // 4: burnt-out shells. The windows are holes
    for (let c = 0; c < 8; c++) cell(4, c, () => { grime(22); put(40, 28, 48, 76, '#120d0a', 0, 1); const g = a.createLinearGradient(0, oy, 0, oy + 40); g.addColorStop(0, 'rgba(20,14,10,.2)'); g.addColorStop(1, 'rgba(20,14,10,.85)'); a.fillStyle = g; a.fillRect(ox + 30, oy, 68, 28); for (let i = 0; i < 9; i++) if (r() < 0.6) put(r() * 110, r() * 120, 16 + r() * 14, 6, ['#8a4f3a', '#7a4433', '#96604a'][r() * 3 | 0], 0); });
    // 5: small houses
    for (let c = 0; c < 8; c++) cell(5, c, () => { grime(4); if (c === 5) { door(['#5b4630', '#3f5d4a'][era % 2]); return; } const g = ['#4f7358', '#6a4a35', '#47637d'][era % 3]; pane(42, 36, 44, 56, 2, 2); put(38, 92, 52, 6, '#f7f2e6', 1); if (c !== 3) { put(24, 34, 16, 60, g, 0); put(88, 34, 16, 60, g, 0); } if (c === 4) { put(36, 98, 56, 8, '#6b4a35', 0); for (let i = 0; i < 9; i++) put(38 + i * 6, 93 + r() * 5, 5, 6, ['#d8433c', '#f0c23a', '#e88ab0'][i % 3], 0); } });
    // 6: Berlin's blank side walls
    for (let c = 0; c < 8; c++) cell(6, c, () => { put(0, 0, S, S, '#ece4d6', 1); grime(12); if (c === 1 || c === 5) { a.globalAlpha = 0.6; for (let y = 10; y < 118; y += 9) for (let x = (y % 2) * 8; x < 110; x += 17) if (r() < 0.62) { a.fillStyle = ['#a5644a', '#94563f', '#b07458'][r() * 3 | 0]; a.fillRect(ox + x + 6, oy + y, 15, 7); } a.globalAlpha = 1; } if (c === 3) pane(52, 44, 24, 38, 1, 2); });
    // 7: brick courtyards
    for (let c = 0; c < 8; c++) cell(7, c, () => { put(0, 0, S, S, '#f0e6d8', 1); for (let y = 0; y < S; y += 8) { put(0, y, S, 1.4, '#cbbca8', 1); for (let x = (y / 8 % 2) * 9; x < S; x += 18) put(x, y, 1.4, 8, '#d2c4b1', 1); } if (c === 5) door('#54402f'); else { pane(44, 34, 40, 62, 2, 2); put(40, 28, 48, 6, '#fff', 1); } });
    this.ta.needsUpdate = this.tk.needsUpdate = true;
  }
  make(ruin) {
    const m = new T.MeshStandardMaterial({ roughness: 0.92, side: ruin ? T.DoubleSide : T.FrontSide });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { uA: { value: this.ta }, uK: { value: this.tk }, uLit: U.lit, uSnow: U.snow });
      const V = 'varying vec3 vLp,vLn,vDim,vWp;varying vec3 vSt;';
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + V)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nif(abs(position.z)>.503&&instanceColor.r>3.99)transformed.z=sign(position.z)*.499;')
        .replace('#include <color_vertex>', '#include <color_vertex>\nvec2 ec=floor(instanceColor.rg*.5);vColor.rgb=instanceColor.rgb-vec3(ec*2.,0.);vLp=position;vLn=normal;vDim=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vSt=vec3(ec,fract(sin(dot(floor(instanceMatrix[3].xz*8.),vec2(12.9898,78.233)))*43758.5453));vWp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + V + 'uniform sampler2D uA,uK;uniform float uLit,uSnow;\n' + NOISE)
        .replace('#include <color_fragment>', `#include <color_fragment>
float st=floor(vSt.x+.5),fc=floor(vSt.y+.5),sd=vSt.z,glow=0.,glass=0.;vec3 warm=vec3(1.,.74,.38);bool gab=abs(vLn.x)>.5;
vec2 gn=max(vec2(1.),floor(vec2((gab?vDim.z:vDim.x)/.42,vDim.y/.36)+.5)),gg=vec2((gab?vLp.z:vLp.x)+.5,vLp.y)*gn,gx=dFdx(gg)/8.,gy=dFdy(gg)/8.;
if(abs(vLn.y)<.5&&abs(vLp.z)<.503){
 vec2 id=clamp(floor(gg),vec2(0.),gn-1.),ff=clamp(gg-id,.012,.988);float hc=H2(vec2(id.x+3.,sd*91.)),hw=H2(vec2(id.x*7.+id.y*31.+(gab?5.:0.),sd*57.)),hl=H2(vec2(id.x*3.+id.y*17.+vLn.z*4.,sd*77.+2.));
 bool front=fc>.5&&!gab&&(fc>2.5||(fc<1.5?vLn.z>0.:vLn.z<0.));float row=st,col;
 if(gab&&(st<1.5||st>6.5))row=6.;else if(!front&&!gab&&st<.5)row=sd<.5?1.:7.;
 if(id.y<.5)col=front?((st<3.5&&sd>.3)?(hw<.36?6.:hw<.72?7.:hw<.86?4.:5.):(hw<.25?5.:4.)):(hw<.1&&!gab?5.:4.);
 else col=front?(hc<.45?0.:hc<.65?1.:hc<.85?2.:3.):(hw<.7?0.:3.);
 if(row>5.5&&row<6.5)col=hw<.55?0.:hw<.75?1.:hw<.9?2.:3.;
 vec2 uv=(vec2(col,7.-row)+ff)/8.;vec3 tx=textureGrad(uA,uv,gx,gy).rgb;vec2 mk=textureGrad(uK,uv,gx,gy).rg;
#ifdef RUIN
 if(st>3.5&&st<4.5){float j=N2(vec2((gab?vLp.z*vDim.z+9.:vLp.x*vDim.x)*2.6+sd*50.,sd*9.+(vLn.x+vLn.z*2.)));if(vLp.y>.3+j*.95||mk.g>.5)discard;if(!gl_FrontFacing)tx*=.6;}
#endif
 diffuseColor.rgb=tx*mix(vec3(1.),diffuseColor.rgb,mk.r);glass=mk.g;warm=mix(vec3(1.,.62,.26),vec3(1.,.86,.58),hl);glow=mk.g*step(hl,id.y<.5?.8:.36)*(.55+.45*ff.y);
 diffuseColor.rgb*=1.-.22*smoothstep(.35,0.,vWp.y);
}else if(vLn.y>.5){
#ifdef RUIN
 if(st>3.5&&st<4.5)discard;
#endif
 diffuseColor.rgb=mix(diffuseColor.rgb*.82,vec3(.93,.95,.97),uSnow*.9);}`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.25,glass);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=warm*glow*uLit*.62+diffuseColor.rgb*vec3(1.,.6,.28)*uLit*.3*exp(-vWp.y*1.7);');
    };
    if (ruin) m.defines = { ...m.defines, RUIN: 1 }; m.customProgramCacheKey = () => ruin ? 'front-ruin' : 'front'; return m;
  }
}
// a house colour that also carries its style (0–7) and which side faces the street (0 none, 1 +z, 2 −z, 3 both)
export const coded = (c, style, face) => { c.r = Math.min(1.9, c.r) + style * 2; c.g = Math.min(1.9, c.g) + face * 2; return c; };

const join = (list) => { const P = [], N = [], C = []; list.forEach(([g, c]) => { const n = g.index ? g.toNonIndexed() : g; P.push(...n.attributes.position.array); N.push(...n.attributes.normal.array); for (let i = 0; i < n.attributes.position.count; i++) C.push(...(typeof c === 'function' ? c(n.attributes.position, i) : c || [1, 1, 1])); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; };
const ledge = (y, h, d, s) => { const g = new T.BoxGeometry(1, h, d).toNonIndexed().translate(0, y, s * (0.5 + d / 2)), n = g.attributes.normal.array, keep = [...Array(n.length / 9).keys()].filter(t => n[t * 9 + 2] * s > -0.5), o = new T.BufferGeometry(); for (const k of ['position', 'normal']) o.setAttribute(k, new T.Float32BufferAttribute(keep.flatMap(t => [...g.attributes[k].array.slice(t * 9, t * 9 + 9)]), 3)); return o; }; // no back face, so nothing shows from inside a house
const box = (x, y, z, w, h, d) => new T.BoxGeometry(w, h, d).translate(x, y, z);
export const SHAPES = {
  wall: () => join([[box(0, 0.5, 0, 1, 1, 1)]]), wallNear: () => join([[box(0, 0.5, 0, 1, 1, 1)], ...[1, -1].flatMap(s => [[ledge(0.965, 0.05, 0.065, s)], [ledge(0.93, 0.02, 0.03, s)]])]),
  roof: () => join([[prism()]]), roofNear: () => join([[prism()], ...[-0.31, 0.27].flatMap(x => [[box(x, 1, 0.03, 0.05, 0.62, 0.14), [0.72, 0.5, 0.42]], [box(x, 1.33, 0.03, 0.06, 0.05, 0.17), [0.5, 0.45, 0.42]]]), ...[-0.36, 0, 0.36].flatMap(x => [1, -1].flatMap(s => [[box(x, 0.42, s * 0.3, 0.085, 0.42, 0.24)], [box(x, 0.4, s * 0.421, 0.055, 0.28, 0.01), [0.16, 0.2, 0.26]], [box(x, 0.65, s * 0.31, 0.1, 0.05, 0.27), [0.8, 0.8, 0.85]]]))]),
  crown: near => { const r = rng(6), tint = (p, i) => { const k = 0.72 + Math.max(0, Math.min(1, (p.getY(i) - 0.6) / 1.5)) * 0.42; return [k, k, k * 0.96]; }; if (!near) return join([[new T.IcosahedronGeometry(0.8, 0).scale(1, 1.15, 1).translate(0, 1.35, 0), tint]]); return join((near === 'mid' ? [[0, 1.36, 0, 0.8]] : [[0, 1.42, 0, 0.66], [0.34, 1.24, 0.18, 0.5], [-0.34, 1.28, 0.16, 0.5], [0.02, 1.3, -0.36, 0.5]]).map(([x, y, z, s]) => { const g = new T.IcosahedronGeometry(s, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const h = 1 + 0.16 * Math.sin(p.getX(i) * 17 + x * 9) * Math.cos(p.getZ(i) * 15 + p.getY(i) * 13); p.setXYZ(i, p.getX(i) * h, p.getY(i) * h, p.getZ(i) * h); } return [g.translate(x, y, z), tint]; })); },
  balcony: () => join([1, 2, 3].flatMap(y => [[box(0, y + 0.02, 0.1, 0.44, 0.09, 0.22), [0.92, 0.89, 0.83]], [box(0, y + 0.42, 0.2, 0.44, 0.05, 0.02), [0.16, 0.16, 0.17]], ...[-1, 0, 1].map(k => [box(k * 0.12, y + 0.22, 0.2, 0.012, 0.36, 0.012), [0.16, 0.16, 0.17]]), [box(-0.215, y + 0.26, 0.11, 0.012, 0.36, 0.2), [0.2, 0.2, 0.2]], [box(0.215, y + 0.26, 0.11, 0.012, 0.36, 0.2), [0.2, 0.2, 0.2]], [box(0.05, y + 0.2, 0.225, 0.26, 0.13, 0.03), y === 2 ? [0.75, 0.22, 0.2] : [0.3, 0.5, 0.24]]])),
  rubble: () => { const r = rng(3); return join([...Array(13)].map(() => { const k = 0.5 + r() * 0.4; return [new T.BoxGeometry(0.1 + r() * 0.2, 0.08 + r() * 0.16, 0.1 + r() * 0.24).rotateY(r() * 3).rotateX(r() * 0.7).translate((r() - 0.5) * 0.9, 0.03 + r() * 0.1, (r() - 0.5) * 0.9), r() < 0.4 ? [k * 0.95, k * 0.6, k * 0.48] : [k, k * 0.94, k * 0.86]]; })); },
};
function prism() { const g = new T.BufferGeometry(), V = [[-.5, 0, .5], [.5, 0, .5], [.5, 1, 0], [-.5, 1, 0], [-.5, 0, -.5], [.5, 0, -.5]], F = [[0, 1, 2], [0, 2, 3], [5, 4, 3], [5, 3, 2], [4, 0, 3], [1, 5, 2], [0, 4, 5], [0, 5, 1]]; g.setAttribute('position', new T.Float32BufferAttribute(F.flat().flatMap(k => V[k]), 3)); g.computeVertexNormals(); return g; }

// ---- light on landmarks at night, wet and grainy ground, moving water ----
export function flood(m) { m.onBeforeCompile = s => { s.uniforms.uLit = U.lit; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFp,vFn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFp=position;vFn=normal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFp,vFn;uniform float uLit;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.66,.33)*uLit*(.035+.24*exp(-vFp.y*.42))*(.35+.65*abs(vFn.x*.8+vFn.z*.35))*(1.-.9*max(vFn.y,0.))*(diffuseColor.g>diffuseColor.r*1.04?.2:1.);'); }; m.customProgramCacheKey = () => 'flood'; return m; }
export function grain(m) { m.onBeforeCompile = s => { s.uniforms.uWet = U.wet; s.uniforms.uLit = U.lit; s.uniforms.uLow = U.low; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;uniform float uWet,uLit;uniform vec3 uLow;\n' + NOISE).replace('#include <color_fragment>', '#include <color_fragment>\nfloat gd=distance(vWp,cameraPosition),gf=1.-smoothstep(10.,46.,gd),puddle=0.;if(gf>0.){float g=N2(vWp.xz*7.)*.45+N2(vWp.xz*23.)*.55;diffuseColor.rgb*=1.+(g-.5)*.26*gf;}puddle=uWet*smoothstep(.42,.62,N2(vWp.xz*.55)*.6+N2(vWp.xz*1.7)*.4);diffuseColor.rgb*=1.-.28*uWet;')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.3,puddle);').replace('#include <opaque_fragment>', '{vec3 v=normalize(cameraPosition-vWp);outgoingLight=mix(outgoingLight,uLow,puddle*(.12+.6*pow(1.-max(v.y,0.),3.)));}\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'grain'; return m; }
export function waves(m) { m.onBeforeCompile = s => { Object.assign(s.uniforms, { uT: U.t, uLit: U.lit, uLow: U.low, uTop: U.top, uSun: U.sun }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform float uT,uLit;uniform vec3 uLow,uTop,uSun;\n' + NOISE)
    .replace('#include <normal_fragment_maps>', 'float wd=1.-smoothstep(30.,190.,distance(vW,cameraPosition));vec2 wq=vW.xz;float wa=(N2(wq*3.4+vec2(uT*.5,uT*.22))-.5)*.8+(N2(wq*9.3-vec2(uT*.7,uT*.45))-.5)*.7,wb=(N2(wq.yx*3.7+vec2(uT*.31,-uT*.42)+9.)-.5)*.8+(N2(wq.yx*8.7+vec2(-uT*.5,uT*.66)+5.)-.5)*.7;vec3 wn=normalize(vec3(wa*.13*wd,1.,wb*.13*wd));normal=normalize(normal+vec3(wa,0.,wb)*.12*wd);')
    .replace('#include <opaque_fragment>', '{vec3 v=normalize(cameraPosition-vW),rf=reflect(-v,wn);float fr=.12+.75*pow(1.-max(dot(v,wn),0.),4.);outgoingLight=mix(outgoingLight,mix(uLow,uTop,smoothstep(0.,.7,rf.y)),fr);outgoingLight+=vec3(1.,.95,.8)*pow(max(dot(rf,uSun),0.),220.)*1.6*wd;}\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'waves'; return m; }

export function cloudMap() { // soft noise that repeats without a seam
  const n = 256, f = new Float32Array(n * n), r = rng(77); let amp = 1; for (let g = 4; g <= 64; g *= 2, amp *= 0.55) { const v = new Float32Array(g * g).map(() => r()), s = t => t * t * (3 - 2 * t); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x / n * g, Y = y / n * g, a = X | 0, b = Y | 0, u = s(X - a), w = s(Y - b), c = (a + 1) % g, d = (b + 1) % g; f[y * n + x] += amp * ((v[b * g + a] * (1 - u) + v[b * g + c] * u) * (1 - w) + (v[d * g + a] * (1 - u) + v[d * g + c] * u) * w); } }
  let lo = 9, hi = 0; f.forEach(v => { lo = Math.min(lo, v); hi = Math.max(hi, v); }); const t = new T.DataTexture(new Uint8Array(f.map(v => (v - lo) / (hi - lo) * 255)), n, n, T.RedFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
