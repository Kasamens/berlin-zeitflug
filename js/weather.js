// Weather around the camera: summer dust in 1945, rain in 1928, snow in 1978, falling leaves in November 1989.
import * as T from '../vendor/three/three.module.js';
import { rng } from './geo.js';
import { U } from './look.js';
const KINDS = { rain: { n: 2600, v: [1.6, -30, 0.8], size: 60, sway: 0, k: 1 }, snow: { n: 2200, v: [0.9, -1.7, 0.5], size: 7, sway: 0.7, k: 2 }, leaf: { n: 300, v: [1.1, -1.0, 0.4], size: 17, sway: 1.1, k: 3 }, dust: { n: 260, v: [0.5, 0.1, 0.2], size: 4, sway: 0.5, k: 0 } };
const BY = [null, 'rain', 'dust', 'snow', 'leaf', null];
export class Weather {
  constructor(scene, lite) {
    this.lite = lite; const n = 2600, r = rng(15), g = new T.BufferGeometry(), P = new Float32Array(n * 3), R = new Float32Array(n); for (let i = 0; i < n; i++) { P[i * 3] = r(); P[i * 3 + 1] = r(); P[i * 3 + 2] = r(); R[i] = r(); } g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('rnd', new T.BufferAttribute(R, 1));
    this.u = { uT: U.t, uV: { value: new T.Vector3() }, uCam: { value: new T.Vector3() }, uK: { value: 0 }, uSize: { value: 1 }, uSway: { value: 0 }, uPx: { value: 1 }, uC: { value: new T.Color() } };
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u, vertexShader: `attribute float rnd;uniform float uT,uSize,uSway,uPx;uniform vec3 uV,uCam;varying float vA,vR;
void main(){vec3 B=vec3(38.,24.,38.);vec3 p=position*B+uV*(.75+.5*rnd)*uT;p.x+=sin(uT*1.3+rnd*40.)*uSway;p.z+=cos(uT*1.1+rnd*60.)*uSway;p=mod(p-uCam,B)-B*.5+uCam;vec4 v=viewMatrix*vec4(p,1.);vR=rnd;float d=-v.z;vA=smoothstep(1.2,3.,d)*(1.-smoothstep(13.,19.,d))*step(.05,p.y);gl_Position=projectionMatrix*v;gl_PointSize=min(90.,uSize*uPx*(.7+.6*rnd)*6./max(d,.5));}`,
      fragmentShader: `uniform float uK,uT;uniform vec3 uC;varying float vA,vR;void main(){vec2 q=gl_PointCoord-.5;float a;vec3 c=uC;
if(uK<.5)a=(1.-smoothstep(.1,.5,length(q)))*.4;else if(uK<1.5)a=(1.-smoothstep(.0,.022,abs(q.x+q.y*.06)))*(1.-abs(q.y)*2.)*.42;else if(uK<2.5)a=(1.-smoothstep(.18,.5,length(q)))*.92;
else{float t=uT*(1.5+vR*2.)+vR*30.;float s=sin(t),k=cos(t);q=mat2(k,-s,s,k)*q;q.y/=.25+.7*abs(sin(t*.7+vR*9.));float w=.2*(1.-4.*q.x*q.x);a=step(abs(q.y),w)*step(abs(q.x),.5);c=mix(mix(vec3(.75,.33,.08),vec3(.85,.58,.12),fract(vR*7.)),vec3(.42,.2,.08),step(.7,vR))*(.75+.4*k*k);c*=1.-.35*step(abs(q.y),.03);}
if(a*vA<.01)discard;gl_FragColor=vec4(c,a*vA);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
    this.p = new T.Points(g, m); this.p.frustumCulled = false; this.p.renderOrder = 6; this.p.visible = false; scene.add(this.p); this.on = false;
  }
  setEra(i, M) { const k = KINDS[BY[i]]; this.on = !!k; U.wet.value = i === 1 ? 1 : 0; U.snow.value = i === 3 ? 1 : 0; if (!k) return; this.u.uV.value.set(...k.v); this.u.uK.value = k.k; this.u.uSize.value = k.size; this.u.uSway.value = k.sway; this.u.uC.value.set(i === 1 ? '#c9c4dc' : i === 2 ? '#e8dcc0' : '#ffffff'); this.p.geometry.setDrawRange(0, Math.round(k.n * (this.lite ? 0.45 : 1))); }
  tick(cam, still) { this.p.visible = this.on && !still && cam.y < 90; this.u.uCam.value.copy(cam); this.u.uPx.value = innerHeight / 800 * Math.min(devicePixelRatio || 1, 1.5); }
}
