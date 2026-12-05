#!/usr/bin/env node
// Validates the endgame map system data: areas (names, sigils 2 per sigil, own setups), map mods, bosses.
// usage: node tools/check_maps.js
'use strict';
const path = require('path'), fs = require('fs'), root = path.resolve(__dirname, '..');
global.window = global;
const merge = (dst, src) => { for (const k in src) { if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k])) merge(dst[k] = dst[k] || {}, src[k]); else dst[k] = src[k]; } return dst; };
global.LW = { TEXT: {}, addText(src) { merge(LW.TEXT, src); }, ENEMIES: {}, BOSSES: {}, ZONES: {}, SPR: {}, Sprites: { reg() {} } };
for (const f of ['js/data/balance.js', 'js/text/en.js', 'js/data/act_basin.js', 'js/data/act_kingdom.js', 'js/data/act_ship.js', 'js/data/act_suburbs.js', 'js/data/act_sky.js', 'js/data/act_frostfang.js', 'js/data/act_underdeep.js', 'js/data/act_pandemonium.js', 'js/data/act_wedding.js', 'js/data/act_prison.js', 'js/data/act_pantheon.js', 'js/data/act_beastking.js', 'js/data/act_timeoff.js', 'js/data/act_bloodrun.js', 'js/data/bosses_signature.js', 'js/data/foes_maps1.js', 'js/data/foes_maps2.js', 'js/data/foes_maps3.js', 'js/data/foes_maps4.js', 'js/data/foes_maps5.js', 'js/data/foes_maps6.js', 'js/data/foes_maps7.js', 'js/data/foes_maps8.js', 'js/data/foes_maps9.js', 'js/data/foes_maps10.js', 'js/text/en_mapfoes.js', 'js/data/sigils.js', 'js/data/map_sigils.js', 'js/data/maps.js', 'js/data/atlas.js', 'js/text/en_maps.js', 'js/atlas.js'])
  require(path.join(root, f));
const D = LW.MAPDATA, T = LW.TEXT, stat = T.stat || {}, SD = LW.SIGIL_DATA, MS = LW.MAP_SIGILS;
let errs = 0; const err = s => { errs++; console.log('ERROR ' + s); };
// areas: unique, named, each bearing exactly one sigil; every sigil bears exactly two
const seen = {};
for (const id of D.AREA_IDS) { if (seen[id]) err('area ' + id + ' listed twice'); seen[id] = 1; if (!(T.maps.area && T.maps.area[id])) err('area ' + id + ' has no name (maps.area)'); }
const bearer = {};
for (const sg in MS) { if (!SD.ids.includes(sg)) err('map_sigils: unknown sigil ' + sg); if (MS[sg].length !== 2) err('sigil ' + sg + ' bears ' + MS[sg].length + ' maps (want 2)');
  for (const a of MS[sg]) { if (!seen[a]) err('sigil ' + sg + ': unknown area ' + a); if (bearer[a]) err('area ' + a + ' bears two sigils (' + bearer[a] + ', ' + sg + ')'); bearer[a] = sg; } }
for (const sg of SD.ids) if (!MS[sg]) err('sigil ' + sg + ' bears no map');
for (const id of D.AREA_IDS) if (!bearer[id]) err('area ' + id + ' bears no sigil');
// own setups
for (const id in D.AREA_DEFS) { const d = D.AREA_DEFS[id], w = 'area ' + id;
  if (!seen[id]) err(w + ': AREA_DEFS entry for an area not in AREA_IDS');
  if (d.layout && !d.layout.size) err(w + ': layout.size missing (the instance side rolls from it)');
  for (const b of d.bosses || []) if (!LW.BOSSES[b]) err(w + ': ruler ' + b + ' is not in LW.BOSSES');
  for (const [e] of d.extra || []) if (!LW.ENEMIES[e]) err(w + ': extra enemy ' + e + ' is not in LW.ENEMIES');
  for (const th of d.like || []) if (!Object.values(LW.ZONES).some(z => z.theme === th && z.packs)) err(w + ': like ' + th + ' lends no enemies (no campaign zone with packs uses it)'); }
// campaign maps: each has a native ruler (M.CAMP_RULERS), and every ruler named there exists
for (const id in D.CAMP_RULERS || {}) { if (!seen[id]) err('CAMP_RULERS: ' + id + ' is not an area'); if (D.AREA_DEFS[id] && D.AREA_DEFS[id].bosses) err('CAMP_RULERS: ' + id + ' has AREA_DEFS bosses already'); if (!LW.BOSSES[D.CAMP_RULERS[id]]) err('CAMP_RULERS.' + id + ': ruler ' + D.CAMP_RULERS[id] + ' is not in LW.BOSSES'); }
const rulerMiss = D.AREA_IDS.filter(id => !(D.AREA_DEFS[id] && D.AREA_DEFS[id].bosses) && !(D.CAMP_RULERS || {})[id]); if (rulerMiss.length) console.log('campaign maps without a native ruler yet: ' + rulerMiss.length + ' (' + rulerMiss.join(' ') + ')');
let own = 0, act = 0;
for (const id of D.AREA_IDS) { if (D.AREA_DEFS[id]) continue; const zs = Object.values(LW.ZONES).filter(z => z.theme === id);
  if (!zs.length) err('area ' + id + ' has no setup and no campaign zone'); else if (zs.some(z => z.packs)) own++; else act++; }
// mods
for (const id in D.MODS) { const m = D.MODS[id];
  if (m.rune) err('mod ' + id + ' still bound to a rune');
  if (!T.maps.mod[id]) err('mod ' + id + ' has no text');
  if (m.side === 'p' && !stat[m.stat]) err('player mod ' + id + ' unknown stat ' + m.stat);
  if (m.el && !/\{el\}/.test(T.maps.mod[id] || '')) err('mod ' + id + ' rolls an element but its text has no {el}'); }
// atlas (js/data/atlas.js): every sigil in one tier, every area in one biome, pins / links valid; the graph connected per world
const AT = LW.ATLAS, Atl = LW.Atlas, tierSeen = {};
AT.TIERS.forEach((t, i) => { for (const sg of t) { if (!SD.ids.includes(sg)) err('atlas: unknown sigil ' + sg + ' in T' + (i + 1)); if (tierSeen[sg]) err('atlas: sigil ' + sg + ' in two tiers'); tierSeen[sg] = 1; } });
for (const sg of SD.ids) if (!tierSeen[sg]) err('atlas: sigil ' + sg + ' has no tier');
const bio = {}; for (const b of AT.BIOMES) for (const a of (AT.BIOME[b] || '').split(/\s+/).filter(Boolean)) { if (!seen[a]) err('atlas: biome ' + b + ': unknown area ' + a); if (bio[a]) err('atlas: area ' + a + ' in two biomes'); bio[a] = b; }
for (const id of D.AREA_IDS) if (!bio[id]) err('atlas: area ' + id + ' has no biome (placed at random)');
for (const [a, b] of AT.LINK.concat(AT.CUT)) { if (!seen[a] || !seen[b]) err('atlas: LINK/CUT unknown area ' + a + '/' + b); else if (Atl.side(a) !== Atl.side(b)) err('atlas: LINK/CUT ' + a + '-' + b + ' are in different worlds'); }
const GR = Atl.graph();
for (const w of ['L', 'D']) { const g = GR[w], ids = Object.keys(g.pos), q = [ids[0]], vis = new Set(q), nbr = a => g.adj[a].concat(g.hubs.includes(a) ? g.hubs : []); while (q.length) for (const n of nbr(q.pop())) if (!vis.has(n)) { vis.add(n); q.push(n); }
  if (vis.size !== ids.length) err('atlas ' + w + ': not connected, even through the sun / core (' + vis.size + '/' + ids.length + ')');
  for (const a of ids) { const t = Atl.tier(a), ts = g.adj[a].map(Atl.tier);
    if (ts.some(x => Math.abs(x - t) !== 1)) err('atlas ' + w + ': ' + a + ' (T' + t + ') links a map not one tier away (' + ts + ')');
    if ((w === 'L' && t === 1) || (w === 'D' && t === 9)) { if (!g.pos[a].hub) err('atlas ' + w + ': ' + a + ' (T' + t + ') does not touch the ' + (w === 'L' ? 'sun' : 'core')); }
    if (t > 1 && !ts.includes(t - 1)) err('atlas ' + w + ': ' + a + ' (T' + t + ') has no link down'); if (t < 9 && !ts.includes(t + 1)) err('atlas ' + w + ': ' + a + ' (T' + t + ') has no link up'); }
  { let n = 0; const C = g.edges.map(([a, b, bd]) => [a, b, Atl.curve(g.pos[a], g.pos[b], bd)]);
    for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) { const [a, b] = C[i], [c, d] = C[j]; if (a === c || a === d || b === c || b === d) continue; if (Atl.cross(C[i][2], C[j][2])) { n++; if (n <= 5) err('atlas ' + w + ': links ' + a + '-' + b + ' and ' + c + '-' + d + ' cross'); } } }
  const deg = ids.map(a => g.adj[a].length); console.log(`atlas ${w}: ${ids.length} maps, ${g.edges.length} links, degree ${Math.min(...deg)}-${Math.max(...deg)} (avg ${(deg.reduce((x, y) => x + y) / deg.length).toFixed(1)})`); }
for (const b of D.BOSSES) if (!LW.BOSSES[b]) err('map boss ' + b + ' is not in LW.BOSSES');
for (const e of D.ELEMS) if (!T.maps.el[e]) err('element ' + e + ' has no text');
console.log(`maps: ${D.AREA_IDS.length} areas (${Object.keys(D.AREA_DEFS).length} own setups, ${own} campaign tables, ${act} borrow their act), ${SD.ids.length} sigils, ${Object.keys(D.MODS).length} mods, ${D.BOSSES.length} bosses`);
for (const t of [1, 5, 10]) console.log(`  T${t}: level ${D.level(t)}, quantity per mod ${D.QUANT(t).toFixed(1)}%`);
console.log(errs ? `\n${errs} ERROR(S)` : '\nOK: maps check passed'); process.exit(errs ? 1 : 0);
