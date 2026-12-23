// Akoo, a grey parrot with a red tail: a light flying version, built here so it can spread its wings.
import * as T from '../vendor/three/three.module.js';
export function bird() {
  const g = new T.Group(), mat = (c, r) => new T.MeshStandardMaterial({ color: c, roughness: r || 0.8, side: T.DoubleSide }), grey = mat('#9aa3aa'), pale = mat('#dfe3e3'), dark = mat('#555d66'), red = mat('#d3222a', 0.6), horn = mat('#22252b', 0.3), foot = mat('#6a6f74');
  const add = (p, geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; p.add(o); return o; };
  const body = new T.Group(); g.add(body);
  add(body, new T.LatheGeometry(new T.SplineCurve([[0, -0.78], [0.14, -0.66], [0.27, -0.3], [0.31, 0.05], [0.25, 0.36], [0.1, 0.56], [0, 0.6]].map(p => new T.Vector2(...p))).getPoints(18), 18).rotateX(Math.PI / 2), grey);
  add(body, new T.SphereGeometry(0.26, 16, 12).scale(0.95, 0.8, 1.7), pale, 0, -0.07, 0.02);
  const head = new T.Group(); head.position.set(0, 0.15, 0.66); body.add(head); add(head, new T.SphereGeometry(0.25, 20, 16).scale(0.95, 0.98, 1.08), grey); [-1, 1].forEach(s => { add(head, new T.SphereGeometry(0.135, 14, 12).scale(0.6, 1, 1), pale, s * 0.165, 0.03, 0.09); add(head, new T.SphereGeometry(0.066, 12, 10), mat('#f1d25a', 0.3), s * 0.215, 0.05, 0.12); add(head, new T.SphereGeometry(0.037, 10, 8), horn, s * 0.263, 0.055, 0.14); });
  const beak = add(head, new T.ConeGeometry(0.115, 0.3, 12).rotateX(Math.PI * 0.72), horn, 0, -0.03, 0.29); beak.scale.x = 0.8; add(head, new T.ConeGeometry(0.075, 0.13, 10).rotateX(Math.PI * 0.6), horn, 0, -0.13, 0.22);
  const plume = (l, w) => { const s = new T.Shape(); s.moveTo(-w * 0.3, 0); s.quadraticCurveTo(-w * 0.62, l * 0.6, 0, l); s.quadraticCurveTo(w * 0.62, l * 0.6, w * 0.3, 0); return new T.ShapeGeometry(s, 5).rotateX(-Math.PI / 2); };
  const tail = new T.Group(); tail.position.set(0, 0.02, -0.6); body.add(tail); for (let i = -3; i <= 3; i++) { const f = add(tail, plume(0.62 - Math.abs(i) * 0.035, 0.17), red, 0, 0.004 * (3 - Math.abs(i)), 0); f.rotation.y = i * 0.13; }
  const wings = [-1, 1].map(s => { const w = new T.Group(); w.position.set(s * 0.2, 0.14, 0.2); body.add(w); const arm = new T.Group(); w.add(arm); add(arm, new T.CapsuleGeometry(0.075, 0.5, 4, 8).rotateZ(Math.PI / 2).scale(1, 0.7, 1.35), grey, s * 0.3, 0, 0.02);
    for (let i = 0; i < 6; i++) add(arm, plume(0.56, 0.2), i % 2 ? dark : grey, s * (0.06 + i * 0.105), -0.012 - i * 0.003, 0.04); for (let i = 0; i < 6; i++) add(arm, plume(0.3, 0.17), pale, s * (0.05 + i * 0.11), 0.03, 0.09).rotation.y = -s * 0.05;
    const tip = new T.Group(); tip.position.set(s * 0.62, 0, 0.03); arm.add(tip); add(tip, new T.CapsuleGeometry(0.055, 0.24, 4, 8).rotateZ(Math.PI / 2), grey, s * 0.12, 0, 0.02); for (let i = 0; i < 8; i++) { const f = add(tip, plume(0.6 + i * 0.035 - (i > 5 ? (i - 5) * 0.09 : 0), 0.17), i > 4 ? dark : grey, s * i * 0.045, -0.01 - i * 0.004, 0.03); f.rotation.y = -s * (0.08 + i * 0.17); } for (let i = 0; i < 4; i++) add(tip, plume(0.26, 0.15), pale, s * (0.02 + i * 0.07), 0.025, 0.06).rotation.y = -s * (0.1 + i * 0.16); return { s, w, arm, tip }; });
  const feet = [-1, 1].map(s => { const f = new T.Group(); f.position.set(s * 0.12, -0.24, -0.12); body.add(f); add(f, new T.CylinderGeometry(0.03, 0.035, 0.2, 6), foot, 0, -0.08, 0); [-0.4, 0, 0.4].forEach(a => { const t = add(f, new T.CapsuleGeometry(0.02, 0.1, 3, 5).rotateX(Math.PI / 2), foot, Math.sin(a) * 0.06, -0.18, Math.cos(a) * 0.06); t.rotation.y = a; }); return f; });
  let ph = 0, fold = 0;
  return { g, body, act(dt, o) { // o: flap 0..1, perch, look
    ph += dt * (5 + o.flap * 9); fold += ((o.perch ? 1 : 0) - fold) * Math.min(1, dt * 7); const f = Math.sin(ph) * (0.12 + o.flap * 0.5) * (1 - fold);
    wings.forEach(({ s, arm, tip }) => { arm.rotation.z = s * (f + 0.1 * (1 - fold)) - s * fold * 0.95; arm.rotation.y = s * fold * 1.15; tip.rotation.z = s * (Math.sin(ph - 0.9) * (0.1 + o.flap * 0.5)) * (1 - fold); tip.rotation.y = s * fold * 0.55; arm.scale.setScalar(1 - fold * 0.22); });
    body.rotation.x = -fold * 0.95; head.rotation.x = fold * 0.9 + (o.nod || 0); head.rotation.y = o.look || 0; tail.rotation.x = -fold * 0.1 + Math.sin(ph * 0.5) * 0.04; feet.forEach(q => { q.rotation.x = 1.1 * (1 - fold) + fold * 0.95; }); body.position.y = -f * 0.18;
  } };
}
