import * as T from '../vendor/three/three.module.js';
// A band that follows a line. h > 0 gives it walls. col(i, face) can colour each piece.
export function band(pts, w, y, h, o) {
  o = o || {}; const P = [], N = [], C = [], n = pts.length, L = [], R = [], off = o.off || 0, c = new T.Color();
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b.x - a.x, dz = b.y - a.y, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
    L.push([pts[i].x + nx * (off + w / 2), pts[i].y + nz * (off + w / 2)]); R.push([pts[i].x + nx * (off - w / 2), pts[i].y + nz * (off - w / 2)]);
  }
  const quad = (a, b, d, e, nx, ny, nz, i, f) => { [a, b, d, a, d, e].forEach(q => { P.push(...q); N.push(nx, ny, nz); }); if (o.col) { c.set(o.col(i, f)); for (let k = 0; k < 6; k++) C.push(c.r, c.g, c.b); } };
  for (let i = 1; i < n; i++) {
    if (o.skip && o.skip(pts[i])) continue;
    const [lx, lz] = L[i - 1], [mx, mz] = L[i], [rx, rz] = R[i - 1], [sx, sz] = R[i], t = y + h;
    quad([lx, t, lz], [mx, t, mz], [sx, t, sz], [rx, t, rz], 0, 1, 0, i, 'top');
    if (h) { const dx = mx - lx, dz = mz - lz, q = Math.hypot(dx, dz) || 1, nx = -dz / q, nz = dx / q;
      quad([lx, y, lz], [mx, y, mz], [mx, t, mz], [lx, t, lz], nx, 0, nz, i, 'left'); quad([sx, y, sz], [rx, y, rz], [rx, t, rz], [sx, t, sz], -nx, 0, -nz, i, 'right'); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); if (o.col) g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g;
}
