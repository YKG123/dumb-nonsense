#!/usr/bin/env node
// Validates the endgame map system data: runes (glyphs + text), map mods, remix themes, bosses, shrine stats.
// usage: node tools/check_maps.js
'use strict';
const path = require('path'), fs = require('fs'), root = path.resolve(__dirname, '..');
global.window = global;
const merge = (dst, src) => { for (const k in src) { if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k])) merge(dst[k] = dst[k] || {}, src[k]); else dst[k] = src[k]; } return dst; };
global.LW = { TEXT: {}, addText(src) { merge(LW.TEXT, src); }, ENEMIES: {}, BOSSES: {}, ZONES: {}, SPR: {}, Sprites: { reg() {} } };
for (const f of ['js/data/balance.js', 'js/text/en.js', 'js/data/act_basin.js', 'js/data/act_kingdom.js', 'js/data/act_ship.js', 'js/data/act_suburbs.js', 'js/data/act_sky.js', 'js/data/act_frostfang.js', 'js/data/act_underdeep.js', 'js/data/act_pandemonium.js', 'js/data/act_wedding.js', 'js/data/act_prison.js', 'js/data/act_pantheon.js', 'js/data/act_beastking.js', 'js/data/act_timeoff.js', 'js/data/act_bloodrun.js', 'js/data/bosses_signature.js', 'js/data/runes_glyphs.js', 'js/data/maps.js', 'js/text/en_maps.js'])
  require(path.join(root, f));
const D = LW.MAPDATA, T = LW.TEXT, stat = T.stat || {};
let errs = 0; const err = s => { errs++; console.log('ERROR ' + s); };

for (const r of D.RUNES) {
  const g = LW.RUNE_GLYPHS[r]; if (!g || !g.strokes || !g.strokes.length) err('rune ' + r + ' has no glyph');
  else for (const s of g.strokes) if (s.length < 4 || s.some(v => v < 0 || v > 1)) err('rune ' + r + ' stroke out of the unit square');
  for (const k of ['name', 'title', 'boon']) if (!(T.rune && T.rune[r] && T.rune[r][k])) err('rune ' + r + ' missing text ' + k);
  if (!D.RUNECOL[r]) err('rune ' + r + ' has no colour');
  if (!D.SHRINE[r]) err('rune ' + r + ' has no shrine buff'); else for (const k in D.SHRINE[r]) if (!stat[k]) err('shrine ' + r + ' unknown stat ' + k);
}
const perRune = {};
for (const id in D.MODS) { const m = D.MODS[id];
  if (!D.RUNES.includes(m.rune)) err('mod ' + id + ' bound to unknown rune ' + m.rune); perRune[m.rune] = (perRune[m.rune] || 0) + 1;
  if (!T.maps.mod[id]) err('mod ' + id + ' has no text');
  if (m.side === 'p' && !stat[m.stat]) err('player mod ' + id + ' unknown stat ' + m.stat);
  if (m.el && !/\{el\}/.test(T.maps.mod[id] || '')) err('mod ' + id + ' rolls an element but its text has no {el}'); }
for (const r of D.RUNES) if (!perRune[r]) err('rune ' + r + ' carries no map mod');
for (const th of D.THEMES) { if (!T.maps.terrain[th]) err('theme ' + th + ' has no terrain name'); if (!T.maps.dress[th]) err('theme ' + th + ' has no dressing name');
  if (!Object.values(LW.ZONES).some(z => z.theme === th)) console.log('note: theme ' + th + ' is used by no campaign zone (its enemies come from a random zone)'); }
for (const b of D.BOSSES) if (!LW.BOSSES[b]) err('map boss ' + b + ' is not in LW.BOSSES');
for (const sg of D.SIGNATURES || []) { const w = 'signature ' + sg.id;
  if (!sg.layout || !sg.layout.size) err(w + ': layout.size missing (the instance side rolls from it)');
  if (!T.maps.signature[sg.theme]) err(w + ': no maps.signature text');
  for (const b of sg.bosses || []) if (!LW.BOSSES[b]) err(w + ': ruler ' + b + ' is not in LW.BOSSES');
  for (const [id] of sg.extra || []) if (!LW.ENEMIES[id]) err(w + ': extra enemy ' + id + ' is not in LW.ENEMIES');
  for (const th of sg.like || []) if (!Object.values(LW.ZONES).some(z => z.theme === th && z.packs)) err(w + ': like ' + th + ' lends no enemies (no campaign zone with packs uses it)'); }
for (const e of D.ELEMS) if (!T.maps.el[e]) err('element ' + e + ' has no text');
// art ids exist somewhere in js/art
const art = fs.readdirSync(path.join(root, 'js/art')).map(f => fs.readFileSync(path.join(root, 'js/art', f), 'utf8')).join('\n');
for (const id of D.FUSE_BASE.concat(D.FUSE_ACC, ['prop_ruinarch', 'prop_altar'])) if (!art.includes("'" + id + "'") && !art.includes('"' + id + '"')) err('fuse sprite ' + id + ' not registered in js/art');
console.log(`maps: ${D.RUNES.length} runes, ${Object.keys(D.MODS).length} mods, ${D.THEMES.length} themes -> ${D.THEMES.length * (D.THEMES.length - 1)} terrain/dressing pairs, ${D.BOSSES.length} bosses`);
for (const t of [1, 5, 10]) console.log(`  T${t}: level ${D.level(t)}, quantity per mod ${D.QUANT(t).toFixed(1)}%`);
console.log(errs ? `\n${errs} ERROR(S)` : '\nOK: maps check passed'); process.exit(errs ? 1 : 0);
