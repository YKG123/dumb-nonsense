#!/usr/bin/env node
// Cross-checks all act content (enemies / bosses / zones / dialogue / sprites / themes) with a stubbed LW.
// usage: node tools/check_content.js            exit code 1 on errors (warnings do not fail)
'use strict';
const path = require('path'), fs = require('fs'), root = path.resolve(__dirname, '..');
global.window = global;
const merge = (dst, src) => { for (const k in src) { if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k])) merge(dst[k] = dst[k] || {}, src[k]); else dst[k] = src[k]; } return dst; };
const errs = [], warns = [], err = s => errs.push(s), warn = s => warns.push(s);
// a do-nothing 2d context / canvas good enough for art files that paint procedurally at load time
const ctxProxy = () => new Proxy(function () { }, { get: (t, k) => k === 'data' ? new Uint8ClampedArray(4096 * 4) : k === 'canvas' ? fakeCanvas(1, 1) : ctxProxy(), set: () => true, apply: () => ctxProxy() });
const fakeCanvas = (w, h) => ({ width: w, height: h, getContext: () => ctxProxy() });
const SPR = {}, THEMES = {};
global.LW = { TEXT: {}, addText(src, dst) { merge(dst || LW.TEXT, src); }, SPR,
  W: 480, VH: 270, mk: fakeCanvas, hash: (x, y) => Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1, vn: () => .5, fr: v => v - Math.floor(v),
  clamp: (v, a, b) => v < a ? a : v > b ? b : v, lerp: (a, b, t) => a + (b - a) * t, rnd: (a = 1, b = 0) => b + Math.random() * (a - b), irnd: (a, b) => a, pick: a => a[0], hex: () => [0, 0, 0],
  spr: rows => fakeCanvas(Math.max(...rows.map(r => r.length)), rows.length), flip: c => c, tint: c => c, white: c => c, scale: c => c, pline() { }, disc() { }, ell() { }, rect() { }, frame() { },
  RNG: () => Math.random, wpick: l => l[0],
  Sprites: {
    reg(id, d) { const fr = d.frames || [d.rows]; let w0 = null, h0 = null;
      for (const rows of fr) { if (!Array.isArray(rows) || !rows.length) { err(`sprite ${id}: empty frame`); continue; } const w = rows[0].length; if (w0 === null) { w0 = w; h0 = rows.length; } else if (w !== w0 || rows.length !== h0) err(`sprite ${id}: frames differ in size`);
        rows.forEach((r, y) => { if (r.length !== w) warn(`sprite ${id}: row ${y} width ${r.length} != ${w}`); for (const ch of r) if (ch !== '.' && ch !== ' ' && !(d.pal || {})[ch]) { err(`sprite ${id}: char '${ch}' not in palette`); break; } }); }
      if (SPR[id]) warn('sprite registered twice: ' + id); SPR[id] = Object.assign({}, d, { w: w0, h: h0, n: fr.length }); return SPR[id]; },
    regCanvas(id, c) { SPR[id] = { canvas: true, n: Array.isArray(c) ? c.length : 1 }; return SPR[id]; } },
  Themes: { reg(id, th) { if (THEMES[id]) warn('theme registered twice: ' + id); THEMES[id] = th; return th; }, all: THEMES, get: id => THEMES[id] },
  World: { addProp() { } },
};
LW.Pat = new Proxy({}, { get: () => () => .5 });
const load = f => { const p = path.join(root, f); if (!fs.existsSync(p)) return false; try { require(p); return true; } catch (e) {
  err('LOAD ' + f + ': ' + e.message.split('\n')[0]);
  // fall back to regex scan so ids still resolve
  const src = fs.readFileSync(p, 'utf8'); for (const m of src.matchAll(/reg(?:Canvas)?\(\s*['"]([a-z0-9_]+)['"]/g)) if (!SPR[m[1]] && !THEMES[m[1]]) (/^(icon_|prop_|npc_|witch|boss_)|^[a-z0-9]+$/.test(m[1]) ? SPR : THEMES)[m[1]] = { scanned: true }; return false; } };

const ls = d => fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.js')).sort();
for (const f of ls('js/text')) load('js/text/' + f);
load('js/cast.js');   // LW.cast: {character} tokens -> names (js/text/en_cast.js)
load('js/data/balance.js');
for (const f of ls('js/data')) if (f !== 'balance.js') load('js/data/' + f);
load('js/art/paint.js');
for (const f of ls('js/art')) if (f.startsWith('sprites_')) load('js/art/' + f);
for (const f of ls('js/art')) if (f.startsWith('themes_')) load('js/art/' + f);

const TX = LW.TEXT, E = LW.ENEMIES || {}, B = LW.BOSSES || {}, Z = LW.ZONES || {}, DLG = TX.dlg || {};
const has = k => { let o = TX; for (const p of k.split('.')) o = o && o[p]; return o !== undefined && o !== null; };
const FONTOK = /^[A-Za-z0-9 .!:\-+/%',()?<>=*"[\]_#;&\n{}]*$/;
// cast tokens: {key} / {key.field} must resolve (LW.cast leaves unknown ones as-is, so a typo would show up in game)
const CASTOK = /\{([A-Za-z_]\w*)(?:\.([A-Za-z_]\w*))?\}/g;
const castCheck = (s, where) => { if (typeof s !== 'string' || !LW.cast) return s; for (const m of s.matchAll(CASTOK)) { if (LW.cast(m[0]) === m[0]) err(`${where}: unknown cast token ${m[0]} (add it to js/text/en_cast.js)`); } return LW.cast(s); };
const glyphs = (s, where) => { if (typeof s === 'string') s = LW.cast ? LW.cast(s) : s; if (typeof s === 'string' && !FONTOK.test(s)) warn(`${where}: characters outside the pixel font: ${JSON.stringify(s.replace(/[A-Za-z0-9 .!:\-+/%',()?<>=*"[\]_#;&\n{}]/g, ''))}`); };
const usedDlg = new Set(), dlgRef = (id, where) => { if (!id) return; usedDlg.add(id); if (!Array.isArray(DLG[id])) err(`${where}: dialogue '${id}' missing`); };
const spawnRef = (id, where) => { if (!E[id] && !B[id]) err(`${where}: unknown enemy id '${id}'`); };
const sprRef = (id, where) => { if (!SPR[id]) err(`${where}: sprite '${id}' not registered`); };

// ---------------------------------------------------------------- enemies
const AIS = ['melee', 'swarm', 'ranged', 'charger', 'caster', 'exploder', 'summoner', 'turret', 'leaper', 'lobber', 'healer', 'phaser'];
const ELS = ['phys', 'fire', 'cold', 'light', 'shadow'];
for (const id in E) { const e = E[id], w = 'enemy ' + id;
  if (B[id]) err(w + ': id also used by a boss');
  sprRef(e.spr, w); if (!AIS.includes(e.ai) && !e.phases) err(w + ': unknown ai ' + e.ai); if (!ELS.includes(e.elem)) err(w + ': bad elem ' + e.elem);
  if (!has(`enemy.${id}.name`)) err(w + ': no text enemy.' + id + '.name');
  if (!e.atk && !e.brain && !e.phases) err(w + ': no atk');   // brain / phases: scripted boss minions (js/boss_moves.js)
  if (e.ai === 'summoner') spawnRef(e.atk && e.atk.summon, w + ' summon');
  if (e.onDeath && e.onDeath.spawn) spawnRef(e.onDeath.spawn.id, w + ' onDeath');
  const b = (e.hp || 1) * (e.dmg || 1); if (b > 1.75 && !e.heavy) warn(`${w}: hp*dmg ${b.toFixed(2)} above budget`);
}
// ---------------------------------------------------------------- bosses
const MOVES = ['party', 'volley', 'ring', 'spiral', 'charge', 'slam', 'rain', 'beam', 'summon', 'teleport', 'pools', 'orbs', 'wall', 'nova', 'shield', 'enrage',
  // js/boss_moves.js signature moves
  'laugh', 'batform', 'drain', 'leap', 'pounce', 'drop', 'burrow', 'spew', 'toss', 'web', 'hose', 'fissure', 'chase', 'meteor', 'checker', 'typewriter', 'toll',
  'brand', 'lockon', 'pull', 'gust', 'dreamswap', 'lightsout', 'pages', 'whirl', 'bloat', 'ninelives', 'flee', 'display', 'quartet', 'flurry', 'congregation', 'sermon', 'detach', 'clap', 'brood', 'wail',
  // js/boss_moves_maps.js (map rulers)
  'anchor', 'bubbles', 'lasergrid', 'splitter', 'railway', 'boomerang', 'rewind', 'bounce', 'conveyor', 'dice', 'waltz', 'tongue', 'fireworks', 'wake', 'drift', 'ricochet', 'yarn', 'orbit', 'skate', 'cage', 'bearhug', 'harvest', 'sprinkler', 'sundial', 'susan', 'snake', 'censer', 'dottodot'];
const chkMove = (m, w) => { if (!MOVES.includes(m.use)) err(`${w}: unknown move '${m.use}'`); if (m.use === 'summon') spawnRef(m.id, w); if (m.use === 'shield' && m.summon) spawnRef(m.summon.id, w); if (m.then) chkMove(m.then, w + '>then'); if (['quartet', 'display', 'toll', 'ninelives', 'brood'].includes(m.use) && m.id) spawnRef(m.id, w); if (m.use === 'party') for (const id of m.ids || []) spawnRef(id, w); if (m.use === 'congregation') for (const [id] of m.ids || []) spawnRef(id, w);
  if (m.mult > 3.5) warn(`${w}: move mult ${m.mult} > 3.5`); if (m.elem && !ELS.includes(m.elem)) err(`${w}: bad elem ${m.elem}`); if ((m.use === 'slam' || m.use === 'rain') && m.delay < .7) warn(`${w}: telegraph ${m.delay}s < .7`); };
for (const id in B) { const b = B[id], w = 'boss ' + id;
  sprRef(b.spr, w); if (!has(`boss.${id}.name`)) err(w + ': no text boss.' + id + '.name'); if (!has(`boss.${id}.title`)) warn(w + ': no title text');
  dlgRef(b.intro, w + ' intro'); dlgRef(b.outro, w + ' outro');
  if (!Array.isArray(b.phases) || !b.phases.length) { err(w + ': no phases'); continue; }
  b.phases.forEach((p, i) => { if (p.say && !has(p.say)) err(`${w} phase ${i}: say text '${p.say}' missing`); if (i && !p.say && !b.quiet) warn(`${w} phase ${i}: no bark`);
    if (!(p.at <= 1)) err(`${w} phase ${i}: bad at`); if (i && p.at >= b.phases[i - 1].at) err(`${w}: phases not descending`);
    (p.moves || []).forEach((m, j) => chkMove(m, `${w} p${i} m${j}`)); if (!(p.moves || []).some(m => m.w > 0)) err(`${w} phase ${i}: no weighted moves`); });
  if (SPR[b.spr] && SPR[b.spr].n < 3 && !b.mini) warn(`${w}: sprite has ${SPR[b.spr].n} frames (bosses want an attack frame)`);
}
// ---------------------------------------------------------------- zones
const LAYOUTS = ['path', 'cave', 'rooms', 'open', 'arena', 'camp', 'tower', 'lanes', 'suburb'];
const npcIds = new Set();
for (const id in Z) { const z = Z[id], w = 'zone ' + id;
  if (!has(`zone.${id}.name`)) err(w + ': no text zone.' + id + '.name');
  if (!THEMES[z.theme]) warn(`${w}: theme '${z.theme}' not registered (engine falls back to stone)`);
  else for (const pr of THEMES[z.theme].props || []) for (const s of [].concat(pr.spr)) if (!SPR[s]) err(`theme ${z.theme}: prop sprite '${s}' not registered`);
  if (!z.layout || !LAYOUTS.includes(z.layout.type)) err(w + ': bad layout type');
  if (z.nextB && !Z[z.nextB]) err(`${w}: nextB '${z.nextB}' does not exist`); if (z.nextB && Z[z.nextB] && Z[z.nextB].prev !== id) err(`${w}: nextB ${z.nextB} has prev ${Z[z.nextB].prev}`);
  if (z.next && !Z[z.next]) err(`${w}: next '${z.next}' does not exist`); if (z.prev && !Z[z.prev]) err(`${w}: prev '${z.prev}' does not exist`);
  if (z.next && Z[z.next] && Z[z.next].prev !== id) err(`${w}: next ${z.next} has prev ${Z[z.next].prev}`);
  if (!z.next && !z.final && !z.hub) err(`${w}: no next zone and not final`);
  if (z.packs) { for (const [eid] of z.packs.table) spawnRef(eid, w + ' packs'); if (!(z.packs.n > 0)) err(w + ': packs.n'); }
  if (z.mini && !B[z.mini]) err(`${w}: mini '${z.mini}' unknown`); if (z.boss && !B[z.boss]) err(`${w}: boss '${z.boss}' unknown`);
  if (z.story) { dlgRef(z.story.enter, w + ' story.enter'); dlgRef(z.story.clear, w + ' story.clear'); }
  for (const n of z.npcs || []) { npcIds.add(n.id); dlgRef(n.dlg, `${w} npc ${n.id}`); sprRef('npc_' + n.id, `${w} npc`); if (!has(`npc.${n.id}.name`)) err(`npc ${n.id}: no name text`); }
  if (z.layout && z.layout.type === 'camp' && !(z.npcs || []).length) warn(w + ': camp without npcs');
  if (z.lvl === undefined) err(w + ': no lvl');
}
const acts = {}; for (const id in Z) (acts[Z[id].act] = acts[Z[id].act] || []).push(id);
for (const a in acts) { const camp = acts[a].find(i => Z[i].layout.type === 'camp'); if (!camp) err('act ' + a + ': no camp'); }
// reachability: walk next from the start zone (the Basin)
{ const seen = new Set(), walk = c => { while (c && Z[c] && !seen.has(c)) { seen.add(c); if (Z[c].nextB) walk(Z[c].nextB); c = Z[c].next; } }; walk('basin'); for (const id in Z) if (!seen.has(id)) { if (!Z[id].hub) err(`zone ${id}: not reachable by following next from basin`); } }
// ---------------------------------------------------------------- dialogue
const WHO = new Set(['wren', 'cinder', ...npcIds, ...Object.keys(B), 'morcant', 'flutia', ...Object.keys(LW.TEXT.speaker || {}), ...Object.keys(LW.TEXT.npc || {})]);
for (const id in DLG) { const d = DLG[id]; if (!Array.isArray(d)) { err(`dlg ${id}: not an array`); continue; }
  d.forEach((l, i) => { if (!l || !l.text) err(`dlg ${id}[${i}]: no text`); else { const tx = castCheck(l.text, `dlg ${id}[${i}]`); glyphs(tx, `dlg ${id}[${i}]`); if (tx.length > 170) warn(`dlg ${id}[${i}]: ${l.text.length} chars`); } if (!WHO.has(l.who)) err(`dlg ${id}[${i}]: unknown speaker '${l.who}'`); });
  if (!usedDlg.has(id) && ![...usedDlg].some(u => id.startsWith(u + '_'))) warn(`dlg ${id}: never referenced by data`); }
for (const k of ['enemy', 'boss', 'zone']) for (const id in TX[k] || {}) if (!(k === 'enemy' ? E : k === 'boss' ? B : Z)[id]) warn(`text ${k}.${id}: no such data id`);
for (const k of ['enemy', 'boss', 'zone', 'npc']) for (const id in TX[k] || {}) for (const f in TX[k][id]) { castCheck(TX[k][id][f], `${k}.${id}.${f}`); glyphs(TX[k][id][f], `${k}.${id}.${f}`); }
for (const id in TX.speaker || {}) castCheck(TX.speaker[id], `speaker.${id}`);
if (!TX.ending || !Array.isArray(TX.ending.lines)) err('text ending.lines missing');
// player / world sprites the engine needs
for (const s of ['witch_front', 'witch_back', 'witch_staff', 'witch_portrait', 'prop_portal', 'prop_campfire', 'prop_chest', 'prop_chest_open', 'prop_urn', 'prop_crate', 'prop_tent']) sprRef(s, 'engine');
for (const n of npcIds) sprRef('npc_' + n, 'engine');

// ---------------------------------------------------------------- report
const byAct = a => Object.keys(Z).filter(i => Z[i].act == a).length;
console.log(`enemies ${Object.keys(E).length}  bosses ${Object.keys(B).length}  zones ${Object.keys(Z).length} (${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(byAct).join('/')})  dialogues ${Object.keys(DLG).length}  sprites ${Object.keys(SPR).length}  themes ${Object.keys(THEMES).length}`);
if (warns.length) console.log(`\nWARNINGS (${warns.length}):\n  ` + warns.join('\n  '));
if (errs.length) { console.log(`\nERRORS (${errs.length}):\n  ` + errs.join('\n  ')); process.exit(1); } else console.log('\ncontent OK');
