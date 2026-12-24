// The word helper for German: tap a word in a text and see what it means. The word list is in de_words.js.
let list = null, wait = null; // loaded the first time German is used
export const load = () => wait = wait || import('./de_words.js').then(m => { list = new Map(); m.WORDS.split('\n').forEach(l => { const i = l.indexOf('='); if (i > 0) l.slice(0, i).split(',').forEach(w => { if (!list.has(w)) list.set(w, l.slice(i + 1)); }); }); }).catch(() => { wait = null; });
const ENDS = ['', 'e', 'n', 's', 'en', 'er', 'es', 'em', 'ern', 'ens', 'st', 't', 'te', 'ten', 'et'];
export function look(w) {
  if (!list) return ''; const l = w.toLowerCase(); if (list.has(l)) return list.get(l);
  for (const e of ENDS.slice(1)) if (l.length - e.length > 2 && l.endsWith(e)) { const b = l.slice(0, -e.length); for (const q of [b, b + 'e', b + 'en']) if (list.has(q)) return list.get(q); }
  if (l.includes('-')) { const p = l.split('-').map(q => q && look(q)).filter(Boolean); if (p.length) return p.join(' + '); } return '';
}
const TEXT = '#panel .in, #ride .in, #trip p, #riddle p, #toast p, #toast h3, #tour p, #intro p, #cmp .foot p, #dlg .body', NOT = 'a, button, select, label, input, .src, .week';
export function makeWords(a) {
  const el = document.createElement('div'); el.id = 'word'; el.hidden = true; el.setAttribute('role', 'status'); const close = () => { el.hidden = true; if (window.CSS && CSS.highlights) CSS.highlights.delete('word'); };
  const wordAt = (x, y) => { let n, i; if (document.caretPositionFromPoint) { const c = document.caretPositionFromPoint(x, y); if (!c) return; n = c.offsetNode; i = c.offset; } else if (document.caretRangeFromPoint) { const c = document.caretRangeFromPoint(x, y); if (!c) return; n = c.startContainer; i = c.startOffset; } if (!n || n.nodeType !== 3) return; const t = n.data, is = c => c && /[\p{L}\d’'-]/u.test(c); if (!is(t[i]) && is(t[i - 1])) i--; if (!is(t[i])) return; let s = i, e = i; while (s > 0 && is(t[s - 1])) s--; while (e < t.length && is(t[e])) e++; const r = document.createRange(); r.setStart(n, s); r.setEnd(n, e); const b = r.getBoundingClientRect(); if (x < b.left - 8 || x > b.right + 8 || y < b.top - 8 || y > b.bottom + 8) return; const w = t.slice(s, e).replace(/^[’'-]+|[’'-]+$/g, ''); return /\p{L}/u.test(w) ? { w, r, b } : null; };
  document.addEventListener('click', async e => {
    if (e.composedPath().includes(el)) return; const was = !el.hidden; close(); if (!a.isDe() || !e.target.closest) return; const box = e.target.closest(TEXT); if (!box || e.target.closest(NOT)) return; const h = wordAt(e.clientX, e.clientY); if (!h) return; if (was) e.preventDefault(); if (!list) await load();
    const p = e.target.closest('p,li,h2,h3,span,dd,dt,small') || box, full = a.english(p.textContent), m = look(h.w); if (window.CSS && CSS.highlights && window.Highlight) CSS.highlights.set('word', new Highlight(h.r));
    el.innerHTML = `<p><b lang="de">${a.esc(h.w)}</b> <span lang="en">${m ? a.esc(m) : (list ? 'Not in the word list. It may be a name.' : 'The word list did not load.')}</span></p><div class="row">${a.voice() ? '<button lang="en" id="wHear">Hear it</button>' : ''}${full ? '<button lang="en" id="wAll">All in English</button>' : ''}<button lang="en" id="wX">Close</button></div>`;
    (e.target.closest('dialog') || document.body).append(el); el.hidden = false; const q = el.getBoundingClientRect(); el.style.left = Math.max(8, Math.min(innerWidth - q.width - 8, h.b.left + h.b.width / 2 - q.width / 2)) + 'px'; el.style.top = (h.b.top > q.height + 14 ? h.b.top - q.height - 6 : Math.min(innerHeight - q.height - 8, h.b.bottom + 6)) + 'px';
    const g = s => el.querySelector(s); if (g('#wHear')) g('#wHear').onclick = () => a.speak(h.w); g('#wX').onclick = close; if (g('#wAll')) g('#wAll').onclick = () => { g('#wAll').remove(); const t = document.createElement('p'); t.className = 'all'; t.lang = 'en'; t.textContent = full; el.querySelector('p').after(t); const q = el.getBoundingClientRect(); if (q.bottom > innerHeight - 8) el.style.top = Math.max(8, innerHeight - q.height - 8) + 'px'; };
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !el.hidden) { close(); e.stopPropagation(); } }, true); document.addEventListener('scroll', close, true);
  return { close, look };
}
