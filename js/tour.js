// The first flight: about 60 seconds, four steps, shown once. Fly, land, change the year, answer one question.
// After that, one-line tips the first time something new comes near.
import { S } from './state.js';
import { tr, tf } from './i18n.js';
const YEAR = 4; // November 1989
export function makeTour(a) { // a: what the tour needs from the game, see main.js
  const el = document.querySelector('#tour'), body = document.body, gate = a.gate; let idle = 0, lost = false, quiet = 0, redo = null;
  const card = (n, h, p, btn, act) => { redo = [n, h, p, btn, act]; h = tr(h); p = tr(p); btn = btn && tr(btn);
    el.innerHTML = `<div class="bar"><h2>${h}</h2><span>${tf('{0} of 4', n)}</span></div><div class="in"><p role="status">${p}</p><div class="row">${btn ? `<button class="go">${btn}</button>` : ''}${!tour.done ? `<button class="plain skip" aria-label="${tr('Skip the tour')}">${tr('Skip')}</button>` : ''}</div></div>`;
    el.hidden = false; if (btn) el.querySelector('.go').onclick = act; const s = el.querySelector('.skip'); if (s) s.onclick = () => tour.end();
  };
  const step = n => { tour.step = n; body.dataset.tour = n; };
  const tour = {
    on: false, step: 0, done: false, year: YEAR,
    start() { tour.on = true; tour.done = false; idle = 0; lost = false; gate.el.dataset.goal = 1; body.classList.add('touring'); step(1); tour.fly(); },
    fly() { card(1, 'Follow Akoo', a.touch ? 'Push the <b>round stick</b> up and fly to the Brandenburg Gate, straight ahead.' : 'Hold <b>W</b> or <b>↑</b> and fly to the Brandenburg Gate, straight ahead.', lost && 'Fly me there', () => { a.fly(gate); el.querySelector('.go').hidden = true; }); },
    tick(dt) {
      if (!tour.on || a.here()) return; idle += dt;
      const close = a.target() === gate;
      if (tour.step === 1 && close && !a.auto()) { step(2); card(2, 'Now land', a.touch ? 'Tap the yellow <b>Land</b> button.' : 'Press <b>Enter</b>, or click the yellow button.'); } else if (tour.step === 2 && !close && !a.auto()) { step(1); lost = true; tour.fly(); }
      if (tour.step === 1 && !lost && idle > 8) { lost = true; tour.fly(); }
    },
    landed() { if (!tour.on) return; step(3); card(3, 'Turn back time', a.touch ? 'This is the gate today. Tap <b>1989</b> on the line below and watch.' : 'This is the gate today. Click <b>1989</b> on the line below and watch.'); },
    travelled() { if (tour.on && tour.step === 3) { step(4); card(4, 'The Wall', 'It stood here for 28 years and cut the city in two. Drag to look around.', 'Ask me something', () => { body.dataset.tour = 5; el.hidden = true; a.ask(); }); } },
    stamped() { if (!tour.on) return; tour.done = true; step(6); S.d.tour = true; S.save(); card(4, 'Your first stamp', 'The city is yours now. You are still in 1989, and you can change the year whenever you like.', 'Fly on', () => { tour.end(); a.takeoff(); }); el.querySelector('.go').focus({ preventScroll: true }); },
    end() { const w = tour.on; tour.on = false; el.hidden = true; body.classList.remove('touring'); delete body.dataset.tour; delete gate.el.dataset.goal; S.d.tour = true; S.save(); quiet = 6; if (w) a.ended(); },
    again() { if (tour.on && !el.hidden && redo) card(...redo); }, // after a change of language
    // one tip at a time, each only once
    tips(dt) {
      if (tour.on || S.d.tips.length > 7) return; if ((quiet -= dt) > 0 || a.busy()) return;
      const t = a.near().find(([k, yes]) => yes && !S.d.tips.includes(k)); if (!t) return; S.d.tips.push(t[0]); S.save(); quiet = 14; a.toast(t[2], t[3], 6000);
    },
  };
  return tour;
}
