// Real recordings for each year: music first, then the street for a while, then the music again. Under it one or two loops, and between the music now and then a single sound. Where they come from: CLIPS, shown on the Sources page.
const FS = 'https://freesound.org/people/', WC = 'https://commons.wikimedia.org/wiki/File:', BY = 'https://creativecommons.org/licenses/by/4.0/', ZERO = 'https://creativecommons.org/publicdomain/zero/1.0/', PD = '';
export const CLIPS = [ // year, what it is, who recorded it, page, licence
  ['1910', 'Music: “Glow-Worm” by Paul Lincke of Berlin, an American record from 1908', 'Victor Orchestra, Library of Congress National Jukebox', 'https://archive.org/details/loc-jukebox-421828-glow-worm-gusano-de-luz', PD],
  ['1928', 'Music: “Charleston”, an American record from 1925', 'Golden Gate Orchestra, Edison Records', WC + 'Charleston_(1925)_-_Edison_51542-R.ogg', PD],
  ['1945', 'Music: Funeral March by Frédéric Chopin, a modern recording', 'Paul Pitman, Musopen', WC + 'Chopin_Pitman_sonata_no_2_in_b_flat_minor_funeral_march_III_marche_funebre_lento.ogg', PD],
  ['1978', 'Music: “Winter Came”, made in 2018 in the style of 1970s West Berlin synthesizer music. The bass was lowered', 'Marcus Denight', 'https://archive.org/details/marcus-denight-legends-of-imminent', BY],
  ['1989', 'Music: Prelude from Cello Suite No. 1 by Johann Sebastian Bach, a modern recording. Mstislav Rostropovich played Bach at the Wall on 11 November 1989', 'Fopseh', WC + 'Bach_Cello_Suite_1_Prelude_(BWV_1007)_Played_by_Chris.ogg', ZERO],
  ['Today', 'Music: “Memories”, 2018, by a techno producer who used to live in Berlin. The bass was lowered', 'Valya Kan, Yarn Audio', 'https://archive.org/details/yarn020', BY],
  ['1910', 'Horses on cobblestones, a modern recording', 'guynoland', FS + 'guynoland/sounds/549882/', ZERO],
  ['1910', 'Prussian P 8 steam locomotive, built in Berlin in 1918, a modern recording', 'Konrad Gutkowski, Work With Sounds', WC + 'WWS_PrussianpassengersteamlocomotiveP-8.ogg', BY],
  ['1910', 'Bells of Mater Dolorosa in Berlin-Lankwitz, recorded in 2010', 'Membeth', WC + 'Glocken.Mater.Dolorosa.ogg', ZERO],
  ['1928', 'Ride in a tram from 1925, recorded in Kraków', 'Museum of Municipal Engineering in Kraków, Work With Sounds', WC + 'WWS_LHStandardtram8211carinterior.ogg', BY],
  ['1928', 'City traffic of the 1930s, from a sound library, not Berlin', 'craigsmith', FS + 'craigsmith/sounds/438140/', ZERO],
  ['1928', 'Rain in a city, a modern recording', 'RyanKingArt', FS + 'RyanKingArt/sounds/607228/', ZERO],
  ['1945', 'Lonely wind, from a sound library', 'craigsmith', FS + 'craigsmith/sounds/438860/', ZERO],
  ['1945', 'Steps on debris, a modern recording', 'jerry.berumen (rattatatiana)', FS + 'rattatatiana/sounds/511786/', ZERO],
  ['1945', 'Shovel and bucket, recorded in a forge', 'La Fonderie, Work With Sounds', WC + 'WWS_Shovelandbucketforge.ogg', BY],
  ['1978', 'Two-stroke engine of a Trabant', 'blukotek', FS + 'blukotek/sounds/412818/', ZERO],
  ['1978 and 1989', 'Winter wind near the Polish border, a modern recording', 'matucha', FS + 'matucha/sounds/463709/', BY],
  ['1989', 'Cheering crowd, a modern recording, not the night the Wall opened', 'SoundsExciting', FS + 'SoundsExciting/sounds/365132/', ZERO],
  ['1989', 'Cheering crowd, a modern recording, not the night the Wall opened', 'Gregor Quendel', FS + 'GregorQuendel/sounds/481780/', BY],
  ['1989', 'Hammer and chisel on rock, not the Wall itself', 'dheming', FS + 'dheming/sounds/240981/', BY],
  ['Today', 'Berlin S-Bahn', 'hearmyear', FS + 'hearmyear/sounds/786129/', ZERO],
  ['Today', 'Birds in the Tiergarten, early on a May morning in 2013', 'Owl', FS + 'Owl/sounds/191743/', BY],
  ['Postcard', 'John F. Kennedy, end of his speech at Schöneberg Town Hall, 26 June 1963', 'US government recording', WC + 'Jfk_berlin_address_high.ogg', PD],
];
const LEN = { horses: 26, rain: 25, wind45: 27, wind78: 25, crowd2: 13, birds: 27, sbahn: 37 }, PAD = 0.25; // loops repeat a little at both ends, so the join is never heard
const YEAR = [ // music, loops and single sounds, each with its volume
  { music: ['glow', 0.5], bed: { horses: 0.18 }, now: { p8: 0.4, bells: 0.3 } },
  { music: ['charleston', 0.5], bed: { rain: 0.32 }, now: { tram: 0.35, traffic: 0.4 } },
  { music: ['chopin', 0.62], bed: { wind45: 0.36 }, now: { debris: 0.22, shovel: 0.14 }, rare: 2.2 },
  { music: ['winter', 0.45], bed: { wind78: 0.35 }, now: { trabant: 0.4 } },
  { music: ['bach', 0.62], bed: { wind78: 0.2, crowd2: 0.6 }, now: { crowd1: 0.5, chisel: 0.3 } },
  { music: ['memories', 0.42], bed: { birds: 0.45 }, now: {} },
];
const clamp = v => Math.max(0, Math.min(1, v));

export class Ambience {
  constructor(ac) { this.ac = ac; this.out = ac.createGain(); this.out.gain.value = 0.9; this.out.connect(ac.destination); this.buf = new Map(); this.beds = {}; this.era = -1; this.wait = 6; this.last = ''; this.shots = new Set(); this.talk = null; this.tune = null; this.rest = 1; }
  load(k) { if (!this.buf.has(k)) this.buf.set(k, fetch(new URL(`../sounds/${k}.mp4`, import.meta.url)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => this.ac.decodeAudioData(b)).catch(() => { this.buf.delete(k); return null; })); return this.buf.get(k); }
  async play(k, vol, loop) { // resolves to a voice, or null when the file cannot be loaded or sound was turned off meanwhile
    const b = await this.load(k); if (!b || this.ac.state === 'closed') return null; const s = this.ac.createBufferSource(), g = this.ac.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(this.out);
    if (loop) { s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + LEN[k]; s.start(0, PAD + Math.random() * LEN[k] * 0.9); } else s.start(); return { s, g };
  }
  fade(v, sec) { const t = this.ac.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, sec / 4); v.s.stop(t + sec * 1.5); }
  // q: { era, y height, quiet at a memorial, crowd 0..1 near the open Wall, ride, talk while a voice is reading }
  tick(dt, q) {
    if (q.era !== this.era) { this.era = q.era; this.wait = 2.5 + Math.random() * 2; this.last = ''; this.shots.forEach(v => this.fade(v, 1.2)); this.shots.clear(); this.stopTune(1.2); this.rest = 1; }
    const Y = YEAR[q.era], near = 0.1 + 0.9 * clamp(1 - (q.y - 4) / 50), duck = (this.talk ? 0.12 : q.talk ? 0.35 : 1), want = {};
    this.playTune(dt, Y, q, duck); const under = this.tune ? 0.5 : 1;
    for (const k in Y.bed) want[k] = Y.bed[k] * (/^wind/.test(k) ? 0.7 + 0.3 * near : near) * (k === 'crowd2' ? q.crowd * (q.quiet ? 0 : 1) : q.quiet ? 0.45 : 1) * (q.ride ? 0.4 : 1);
    if (q.ride && q.era === 5) want.sbahn = 0.45;
    for (const k in want) if (!this.beds[k] && want[k] > 0.01) { const b = this.beds[k] = { v: null }; this.play(k, 0, true).then(v => { if (!v) { setTimeout(() => { if (this.beds[k] === b) delete this.beds[k]; }, 15000); return; } if (this.beds[k] !== b) return this.fade(v, 0.1); b.v = v; }); }
    for (const k in this.beds) { const b = this.beds[k]; if (!b.v) continue; if (!(k in want)) { this.fade(b.v, 1.5); delete this.beds[k]; } else b.v.g.gain.setTargetAtTime(want[k] * duck * under, this.ac.currentTime, 0.5); }
    if (q.quiet || this.talk) { this.shots.forEach(v => this.fade(v, 1.5)); this.shots.clear(); this.wait = Math.max(this.wait, 4); return; }
    this.shots.forEach(v => v.g.gain.setTargetAtTime(v.vol * near * duck, this.ac.currentTime, 0.4));
    if (this.tune || this.shots.size || this.busy || (this.wait -= dt) > 0) return; const l = Object.keys(Y.now).filter(k => (k !== this.last || Object.keys(Y.now).length === 1) && (!/crowd|chisel/.test(k) || q.crowd > 0.15)); if (!l.length) return;
    const k = this.last ? l[Math.floor(Math.random() * l.length)] : l[0], era = this.era; this.last = k; this.busy = true; this.wait = (9 + Math.random() * 12) * (Y.rare || 1);
    this.play(k, Y.now[k] * near, false).then(v => { this.busy = false; if (!v) return; if (this.era !== era || this.tune) return this.fade(v, 0.1); v.vol = Y.now[k]; this.shots.add(v); v.s.onended = () => this.shots.delete(v); });
  }
  // the music of the year: silent at memorials and while Kennedy speaks, the same at any height
  playTune(dt, Y, q, duck) {
    if (q.quiet || this.talk) { this.stopTune(1.5); this.rest = Math.max(this.rest, 5); return; }
    if (this.tune) { if (this.tune.v) this.tune.v.g.gain.setTargetAtTime(Y.music[1] * duck * (q.ride ? 0.6 : 1), this.ac.currentTime, 0.4); return; }
    if ((this.rest -= dt) > 0) return; const m = this.tune = { v: null }; this.shots.forEach(v => this.fade(v, 1.5)); this.shots.clear();
    this.play(Y.music[0], Y.music[1] * duck, false).then(v => { if (this.tune !== m) { if (v) this.fade(v, 0.1); return; } if (!v) { this.tune = null; this.rest = 20; return; } m.v = v; v.s.onended = () => { if (this.tune === m) { this.tune = null; this.rest = 40 + Math.random() * 15; this.wait = 3; } }; });
  }
  stopTune(sec) { const m = this.tune; this.tune = null; if (m && m.v) this.fade(m.v, sec); }
  async speech(k, done) { if (this.talk) return this.hush(); const mark = this.talk = {}; const v = await this.play(k, 0.95, false); if (this.talk !== mark) { if (v) v.s.stop(); return; } if (!v) { this.talk = null; if (done) done(false); return; } this.talk = v; v.s.onended = () => { if (this.talk === v) this.talk = null; if (done) done(true); }; }
  hush() { const v = this.talk; this.talk = null; if (v && v.s) v.s.stop(); }
}
