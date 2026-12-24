// Progress, kept only in this browser.
import { KIEZE, RING } from './districts.js';
import { PLACES, CARDS, RIDDLES, ERAS, RANKS } from './data.js';
const KEY = 'berlin:v1', blank = () => ({ seen: {}, stamps: {}, cards: [], riddles: [], kiez: [], ring: [], halts: [], told: ['26'], tour: false, tips: [], flights: [], met: [], lap: false, day: { on: '', hints: 0, done: {}, best: 0 } });
let s = blank(); try { s = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* private mode: play without saving */ }
export const S = {
  get d() { return s; },
  save() { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* fine */ } },
  reset() { s = blank(); this.save(); },
  started: () => Object.keys(s.seen).length > 0 || s.cards.length > 0,
  stamps: () => Object.keys(s.stamps).length,
  open: i => S.stamps() >= ERAS[i].need,
  see(id, k) { const a = s.seen[id] = s.seen[id] || []; if (!a.includes(k)) { a.push(k); this.save(); return true; } return false; },
  points() { return S.stamps() * 2 + Object.values(s.stamps).reduce((a, b) => a + b, 0) + s.cards.length + s.kiez.length + s.ring.length + s.riddles.length * 3 + Object.values(s.day.done).reduce((a, b) => a + b, 0) + Object.values(s.seen).filter(a => a.length === ERAS.length).length * 2; },
  max: PLACES.length * 2 + PLACES.reduce((a, p) => a + (p.quiz ? p.quiz.length : 0), 0) + CARDS.length + KIEZE.length + RING.length + RIDDLES.length * 3 + PLACES.length * 2,
  rank() { const p = S.points(), i = RANKS.findLastIndex(r => p >= r[0]); return { i, name: RANKS[i][1], sub: RANKS[i][2], next: RANKS[i + 1], p, part: RANKS[i + 1] ? (p - RANKS[i][0]) / (RANKS[i + 1][0] - RANKS[i][0]) : 1 }; },
  riddle: () => RIDDLES.findIndex((r, i) => !s.riddles.includes(i) && r.era.some(k => S.open(ERAS.findIndex(e => e.k === k)))),
};
