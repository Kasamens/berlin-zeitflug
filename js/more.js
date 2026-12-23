// Themed flights, people to meet, the then-and-now slider and the postcard. Content is in stories.js.
import * as T from '../vendor/three/three.module.js';
import * as G from './geo.js';
import { ERAS } from './data.js';
import { S } from './state.js';
import { FLIGHTS, FOLK } from './stories.js';
const $ = s => document.querySelector(s), pause = ms => new Promise(r => setTimeout(r, ms)), NOW = ERAS.length - 1;

// ---- people: a small figure on a yellow disc, only in their own year ----
export function makeFolk(scene, labels, fly) {
  const m = c => new T.MeshStandardMaterial({ color: c, roughness: 0.8, emissive: c, emissiveIntensity: 0.3 }), skin = m('#d9a07e'), dark = m('#2a2622'), disc = m('#f0d722'), rim = m('#151515'), wood = m('#8a4a1f');
  return FOLK.map(w => {
    const g = new T.Group(), v = G.xz(w.ll), add = (geo, mat, x, y, z) => { const q = new T.Mesh(geo, mat); q.position.set(x, y, z); g.add(q); return q; }, coat = m(w.coat), hair = m(w.hair);
    add(new T.CylinderGeometry(1.7, 1.7, 0.16, 32), disc, 0, 0, 0); add(new T.TorusGeometry(1.7, 0.07, 6, 40).rotateX(Math.PI / 2), rim, 0, 0, 0);
    [-0.2, 0.2].forEach(x => add(new T.CylinderGeometry(0.13, 0.12, 0.8, 8), dark, x, 0.48, 0)); add(new T.CylinderGeometry(0.34, 0.56, 1.45, 14), coat, 0, 1.5, 0); add(new T.SphereGeometry(0.36, 14, 8, 0, 6.3, 0, 1.6), coat, 0, 2.18, 0);
    [-1, 1].forEach(s => { const a = add(new T.CylinderGeometry(0.11, 0.1, 1.05, 8), coat, s * 0.5, 1.72, 0.06); a.rotation.z = s * 0.24; add(new T.SphereGeometry(0.12, 8, 6), skin, s * 0.63, 1.2, 0.08); });
    add(new T.SphereGeometry(0.36, 16, 12), skin, 0, 2.84, 0); add(new T.SphereGeometry(0.4, 16, 10, 0, 6.3, 0, 1.5), hair, 0, 2.9, -0.06).rotation.x = -0.3; [-0.13, 0.13].forEach(x => add(new T.SphereGeometry(0.04, 6, 5), dark, x, 2.86, 0.34));
    if (w.hat) { add(new T.CylinderGeometry(0.42, 0.42, 0.2, 16), coat, 0, 3.14, 0); add(new T.CylinderGeometry(0.4, 0.4, 0.05, 16), dark, 0, 3.04, 0.14); }
    if (w.tie) add(new T.BoxGeometry(0.12, 0.6, 0.05), m(w.tie), 0, 1.95, 0.42);
    if (w.cello) { const c = add(new T.SphereGeometry(0.42, 12, 10), wood, 0.1, 1.05, 0.62); c.scale.set(1, 1.35, 0.4); add(new T.CylinderGeometry(0.05, 0.05, 1.3, 6), dark, 0.1, 2.1, 0.62); }
    g.position.set(v.x, 5, v.y); g.visible = false; scene.add(g);
    const o = { who: w, p: { id: w.id, name: w.name, r: 1.7 }, at: new T.Vector3(v.x, 0, v.y), h: 8, g, el: document.createElement('button') }; o.el.tabIndex = -1; o.el.onclick = () => fly(o); labels.append(o.el); return o;
  });
}

export function makeMore(a) { // a: what this needs from the game, see main.js
  const esc = a.esc, bar = $('#trip'), cmp = $('#cmp');

  // ---- a person's story ----
  function meet(o) {
    const w = o.who; if (!S.d.met.includes(w.id)) { S.d.met.push(w.id); S.save(); a.sound(w.quiet ? [[262, 0]] : [[523, 0], [784, 0.12]]); }
    a.openDlg(esc(w.name), `<div class="body who"><p class="tag"><b>${ERAS[w.era].label}</b>${esc(w.what)}</p><p>${esc(w.t)}</p><p class="small">A real person. The figure is only a simple drawing. Read more: <a href="${w.src[1]}" target="_blank" rel="noopener">${esc(w.src[0])}</a></p><button class="go" id="bye">Fly on</button></div>`, true); $('#bye').onclick = () => $('#dlg').close();
  }
  const people = () => `<p>${S.d.met.length} of ${FOLK.length} met. Each one waits on a yellow disc, in their own year.</p><ul class="places">${FOLK.map((w, i) => { const y = S.d.met.includes(w.id); return `<li><b class="${y ? 'got' : ''}">${y ? '✓' : ''}</b><div><strong>${esc(w.name)}</strong><span>${ERAS[w.era].label}, ${esc(w.what.toLowerCase().replace('german', 'German'))}</span></div><button data-who="${i}">Fly there</button></li>`; }).join('')}</ul>`;

  // ---- themed flights ----
  const trip = { f: null, n: 0, there: false }, stop = () => trip.f && trip.f.stops[trip.n], label = s => `${esc(a.short(s[0], s[1]))}, ${ERAS[s[1]].label}`;
  function strip() {
    const f = trip.f; document.body.classList.toggle('trip', !!f); bar.hidden = !f; if (!f) return; const s = f.stops[trip.n], end = trip.there && trip.n === f.stops.length - 1, nx = trip.there && !end ? f.stops[trip.n + 1] : s;
    bar.innerHTML = `<h2>${esc(f.name)}</h2><p>Stop ${trip.n + 1} of ${f.stops.length}. ${end ? 'You have seen every stop.' : `Next: <b>${label(nx)}</b>`}</p><div class="row"><button class="go">${end ? 'Finish' : 'Fly there'}</button><button class="plain">Stop flight</button></div>`;
    const [x, y] = bar.querySelectorAll('button'); x.onclick = () => trip.there ? next() : go(); y.onclick = quit;
  }
  const quit = () => { trip.f = null; strip(); if (a.here()) a.refresh(); };
  function start(i) { trip.f = FLIGHTS[i]; trip.n = 0; trip.there = false; if (a.here()) a.takeoff(); go(); }
  function go() { const s = stop(), f = trip.f; strip(); a.year(s[1], () => { if (trip.f !== f || stop() !== s) return; const o = a.spot(s[0]); if (a.here() === o) { arrive(); a.refresh(true); } else a.fly(o); }); }
  function next() { if (trip.n < trip.f.stops.length - 1) { trip.n++; trip.there = false; return go(); } const f = trip.f; if (!S.d.flights.includes(f.id)) { S.d.flights.push(f.id); S.save(); } a.sound(f.quiet ? [[262, 0]] : [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.3]]); quit(); if (a.here()) a.takeoff(); a.toast(`${f.name}: flight complete`, f.end, 8000); }
  function arrive() { const s = stop(), h = a.here(); if (s && h && h.p.id === s[0] && a.era() === s[1]) { trip.there = true; strip(); } }
  // the block at the top of a place's panel
  function block(o) {
    const s = stop(); if (!s || s[0] !== o.p.id) return ''; const f = trip.f, right = a.era() === s[1], end = trip.n === f.stops.length - 1;
    return `<div class="stopbox"><h3>${esc(f.name)}, stop ${trip.n + 1} of ${f.stops.length}</h3><p>${right ? esc(s[2]) : `This stop is about ${ERAS[s[1]].label}.`}</p><button class="go" id="nextStop">${right ? end ? 'Finish the flight' : `Next: ${label(f.stops[trip.n + 1])}` : `Go to ${ERAS[s[1]].label}`}</button></div>`;
  }
  const flights = () => `<p>Five stops each, about three minutes. Akoo flies on his own and changes the year for you.</p><ul class="places flights">${FLIGHTS.map((f, i) => { const y = S.d.flights.includes(f.id); return `<li><b class="${y ? 'got' : ''}">${y ? '✓' : ''}</b><div><strong>${esc(f.name)}</strong><span>${esc(f.what)}</span></div><button data-fl="${i}">${y ? 'Fly again' : 'Start'}</button></li>`; }).join('')}</ul>`;

  // ---- the postcard ----
  const W = 1428, H = 812;
  function card(pic, title, sub, year, quiet) {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W + 72; c.height = H + 190; x.fillStyle = '#fffdf6'; x.fillRect(0, 0, c.width, c.height); x.drawImage(pic, 36, 36, W, H); x.lineWidth = 4; x.strokeStyle = '#151515'; x.strokeRect(36, 36, W, H);
    x.fillStyle = '#151515'; x.textBaseline = 'alphabetic'; x.font = '84px Bebas, Impact, sans-serif'; x.fillText(quiet ? 'Berlin' : 'Grüße aus Berlin', 38, H + 128); x.font = '500 29px Inter, sans-serif'; let s = sub; while (x.measureText(s).width > 900) s = s.slice(0, -2).trimEnd() + '…'; x.fillText(s, 40, H + 168);
    x.textAlign = 'right'; x.font = '44px Bebas, Impact, sans-serif'; x.fillText('Berlin Zeitflug', W + 34, H + 100); x.font = '400 20px Inter, sans-serif'; x.fillStyle = '#55534c'; x.fillText('kasamens.github.io/berlin-zeitflug', W + 34, H + 134); x.fillText('Map data © OpenStreetMap contributors', W + 34, H + 164);
    if (year) { x.font = '66px Bebas, Impact, sans-serif'; const w = x.measureText(year).width + 44; x.fillStyle = quiet ? '#fffdf6' : '#f0d722'; x.fillRect(W + 12 - w, 60, w, 82); x.strokeRect(W + 12 - w, 60, w, 82); x.fillStyle = '#151515'; x.fillText(year, W - 10, 126); }
    return c;
  }
  function offer(c, name) {
    const url = c.toDataURL('image/jpeg', 0.9), file = `berlin-${name}.jpg`; a.openDlg('Your postcard', `<div class="body post"><img alt="Your picture of Berlin as a postcard" src="${url}"><div class="row"><a class="btn go" download="${file}" href="${url}">Save picture</a><button id="send" hidden>Share</button></div><p class="small">${a.touch ? 'You can also press and hold the picture to save it.' : 'You can also right-click the picture to save it.'}</p></div>`, true);
    c.toBlob(b => { try { const f = new File([b], file, { type: 'image/jpeg' }), e = $('#send'); if (e && navigator.canShare && navigator.canShare({ files: [f] })) { e.hidden = false; e.onclick = () => navigator.share({ files: [f], title: 'Berlin Zeitflug' }).catch(() => {}); } } catch (e) { /* saving still works */ } }, 'image/jpeg', 0.9);
  }
  const plain = s => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  function photo() { const h = a.here(), i = a.era(), where = h ? a.name(h.p, i) : a.where(); offer(card(a.picture(W, H, h), '', where, ERAS[i].label, i === 2 || (h && h.p.quiet)), `${plain(where) || 'view'}-${plain(ERAS[i].label)}`); }

  // ---- then and now: two pictures from the same spot, one over the other ----
  let cur = null;
  async function compare(o) {
    const i = a.era(), v = cur = { o, back: i, y: [i === NOW ? 1 : i, NOW], pics: {}, x: 50 }; a.freeze(true);
    const opts = k => ERAS.map((e, n) => `<option value="${n}" ${n === v.y[k] ? 'selected' : ''}>${e.label}</option>`).join('');
    cmp.innerHTML = `<div class="stage"><div class="b"></div><div class="a"></div><input type="range" min="0" max="100" value="50" aria-label="Move between the two years"><i class="line"></i><p class="wait" role="status">Travelling through time…</p></div><div class="top"><label>Left<select data-k="0">${opts(0)}</select></label><h2>${esc(a.short(o.p.id, i))}</h2><label>Right<select data-k="1">${opts(1)}</select></label></div><div class="foot"><p></p><div class="row"><button class="go" id="cSave">Postcard</button><button id="cClose">Close</button></div></div>`;
    if (!cmp.open) cmp.showModal(); const r = cmp.querySelector('input'), side = () => { v.x = +r.value; cmp.style.setProperty('--x', v.x + '%'); const n = v.y[v.x >= 50 ? 0 : 1]; const t = `<b>${ERAS[n].label}</b> ${esc(a.text(o.p, n))}`, p = cmp.querySelector('.foot p'); if (p.dataset.n !== String(n)) { p.dataset.n = n; p.innerHTML = t; } };
    const fill = async () => { cmp.classList.add('busy'); cmp.querySelectorAll('select,button').forEach(b => { b.disabled = b.id !== 'cClose'; }); for (const n of v.y) { if (v.pics[n]) continue; await pause(40); if (cur !== v) return; v.pics[n] = a.capture(o, n, W, H); } if (cur !== v) return; [['.a', 0], ['.b', 1]].forEach(([q, k]) => cmp.querySelector(q).replaceChildren(k && v.y[0] === v.y[1] ? '' : v.pics[v.y[k]].view)); cmp.classList.remove('busy'); cmp.querySelectorAll('select,button').forEach(b => { b.disabled = false; }); side(); };
    r.oninput = side; side(); cmp.querySelectorAll('select').forEach(s => { s.onchange = () => { v.y[+s.dataset.k] = +s.value; fill(); }; }); $('#cClose').onclick = () => cmp.close();
    $('#cSave').onclick = () => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; const A = v.pics[v.y[0]].wide, B = v.pics[v.y[1]].wide; x.drawImage(A, 0, 0, W / 2, H, 0, 0, W / 2, H); x.drawImage(B, W / 2, 0, W / 2, H, W / 2, 0, W / 2, H); x.fillStyle = '#f0d722'; x.fillRect(W / 2 - 4, 0, 8, H); x.font = '66px Bebas, Impact, sans-serif'; [0, 1].forEach(k => { const t = ERAS[v.y[k]].label, w = x.measureText(t).width + 40, p = k ? W - 24 - w : 24; x.fillStyle = '#fffdf6'; x.fillRect(p, 24, w, 80); x.fillStyle = '#151515'; x.fillText(t, p + 20, 88); }); const nm = a.name(o.p, NOW); offer(card(c, '', `${nm}, ${ERAS[v.y[0]].label} and ${ERAS[v.y[1]].label === 'Today' ? 'today' : ERAS[v.y[1]].label}`, '', o.p.quiet || v.y.includes(2)), `${plain(nm)}-then-and-now`); };
    await fill(); if (cur === v) r.focus({ preventScroll: true });
  }
  cmp.addEventListener('close', () => { const v = cur; cur = null; cmp.innerHTML = ''; if (!v) return; if (a.era() !== v.back) a.setCity(v.back); a.freeze(false); if (a.here()) { a.refresh(); const b = $('#cmpb'); if (b) b.focus({ preventScroll: true }); } });

  return { meet, people, flights, start, block, arrive, next: () => trip.there ? next() : go(), strip, photo, compare, get trip() { return trip; } };
}
