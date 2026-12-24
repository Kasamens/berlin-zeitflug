// Puts the German texts next to the English ones. The English files stay the original; this only walks through both in the same order.
import { ERAS, PLACES, CARDS, RIDDLES, RANKS } from './data.js';
import { KIEZE, RING } from './districts.js';
import { FLIGHTS, FOLK, RINGTOUR } from './stories.js';
import { MYSTERIES } from './daily.js';
import { UI } from './de_ui.js';
import { DE_PLACES } from './de_places.js';
import { DE_AREAS, DE_RING } from './de_areas.js';
import { DE_ERAS, DE_FLIGHTS, DE_FOLK, DE_CARDS, DE_RIDDLES, DE_RANKS, DE_TOUR, DE_MYSTERIES } from './de_more.js';
export function pairs() {
  const o = Object.entries(UI), two = (en, de) => en.forEach((e, i) => o.push([e, (de || [])[i]]));
  ERAS.forEach((e, i) => two([e.name, e.pop, e.text], DE_ERAS[i]));
  PLACES.forEach(p => { const d = DE_PLACES[p.id] || { e: [], f: [], q: [] }; two(ERAS.map(e => p.era[e.k]).filter(Boolean), d.e); two(p.facts, d.f); (p.quiz || []).forEach((q, i) => { const g = d.q[i] || ['', [], '']; o.push([q.q, g[0]], [q.why, g[2]]); two(q.o, g[1]); }); });
  KIEZE.forEach(k => two([k.c10, k.t], DE_AREAS[k.id])); RING.forEach((q, i) => two([q.f, q.x], DE_RING[i])); two(RINGTOUR.map(q => q.t), DE_TOUR);
  FLIGHTS.forEach(f => { const d = DE_FLIGHTS[f.id] || []; two([f.name, f.what, f.end], d); two(f.stops.map(s => s[2]), d[3]); }); FOLK.forEach(w => two([w.what, w.t], DE_FOLK[w.id]));
  CARDS.forEach(c => two([c.t, c.d], DE_CARDS[c.id])); RIDDLES.forEach((r, i) => two([r.q, r.hint], DE_RIDDLES[i])); RANKS.forEach((r, i) => two([r[1], r[2]], DE_RANKS[i])); MYSTERIES.forEach((m, i) => two([m.q, ...m.h], DE_MYSTERIES[i]));
  return o;
}
