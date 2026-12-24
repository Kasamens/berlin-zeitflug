// English is the text in the code. German is a second layer: tr('English') gives the German text, if German is on.
// The German texts are in the de_*.js files and load only when somebody asks for them.
const to = new Map(), from = new Map(); let lang = 'en', ready = null;
export const isDe = () => lang === 'de';
export const tr = s => (lang === 'de' && to.get(s)) || s;
export const tf = (s, ...a) => tr(s).replace(/\{(\d)\}/g, (_, i) => a[i]);
export const missing = s => !to.has(s);
// the English behind a German text on the screen, for the word helper
export const english = t => { t = t.trim(); if (from.has(t)) return from.get(t); const hit = []; from.forEach((en, de) => { const i = de.length > 24 ? t.indexOf(de) : -1; if (i >= 0) hit.push([i, en]); }); return hit.sort((a, b) => a[0] - b[0]).map(q => q[1]).join(' '); };
export async function setLang(l) {
  if (l === 'de') { ready = ready || import('./de.js').then(m => m.pairs().forEach(([en, de]) => { if (de && en) { to.set(en, de); if (!from.has(de)) from.set(de, en); } })); try { await ready; } catch (e) { ready = null; return false; } }
  lang = l; document.documentElement.lang = l; try { localStorage.setItem('berlin:lang', l); } catch (e) { /* fine */ }
  document.querySelectorAll('[data-tr]').forEach(e => { e.innerHTML = tr(e.dataset.tr); }); document.querySelectorAll('[data-al]').forEach(e => e.setAttribute('aria-label', tr(e.dataset.al))); return true;
}
export const saved = () => { try { return localStorage.getItem('berlin:lang') === 'de' ? 'de' : 'en'; } catch (e) { return 'en'; } };
