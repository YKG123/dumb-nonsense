#!/usr/bin/env node
// Replay a recorded run (Pause -> Run log -> Dump run) against the current game data, optionally with patches, and report what changed.
//   node tools/run_replay.js run.json                         current code vs what was recorded
//   node tools/run_replay.js run.json --patch nerf.js         apply a patch first (plain JS with LW in scope), e.g.
//                                                             LW.SKILLS.hexfire.dmg *= 0.8; LW.TREE.nodes['sh_K1'].stats.leech = 0.2; LW.Bal.BASE.manaRegenPct = 3;
//   --tol=0.15   flag changes above 15%      --layouts   rebuild every recorded area layout from its seed and compare (catches generator changes)
//   --builds     print every build           --targets=3 --res=25 --floor=0.35   DPS lab options     --json=out.json   write the full result
//   --strict     exit 1 when anything is flagged (for automated checks)
'use strict';
const path = require('path'), fs = require('fs'), root = path.resolve(__dirname, '..');
const args = process.argv.slice(2), opt = k => { const a = args.find(x => x.startsWith('--' + k)); return a ? (a.includes('=') ? a.split('=').slice(1).join('=') : true) : null; };
const file = args.find(a => !a.startsWith('--')); if (!file) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 9).join('\n')); process.exit(2); }
// ---- load the game data (same stubs as tools/layout_lab.js)
global.window = global;
const fakeCtx = new Proxy({}, { get: () => () => ({ addColorStop() { } }) });
global.document = { getElementById: () => ({ getContext: () => fakeCtx, addEventListener() { }, style: {} }), createElement: () => ({ getContext: () => fakeCtx }), addEventListener() { } };
global.addEventListener = () => { }; global.innerWidth = 960; global.innerHeight = 540; global.performance = global.performance || { now: Date.now }; global.requestAnimationFrame = () => { }; global.localStorage = { getItem: () => null, setItem() { } }; global.navigator = {}; global.location = { search: '' };
const merge = (d, s) => { for (const k in s) { if (s[k] && typeof s[k] === 'object' && !Array.isArray(s[k])) merge(d[k] = d[k] || {}, s[k]); else d[k] = s[k]; } return d; };
require(path.join(root, 'js/core.js'));
LW.addText = s => merge(LW.TEXT = LW.TEXT || {}, s);
for (const f of ['js/text/en_items.js', 'js/text/en_skills.js', 'js/text/en_basin.js', 'js/text/en_kingdom.js', 'js/text/en_ship.js', 'js/text/en_suburbs.js', 'js/text/en_sky.js', 'js/text/en_wedding.js', 'js/text/en_prison.js', 'js/text/en_pantheon.js', 'js/text/en_beastking.js', 'js/text/en_timeoff.js', 'js/text/en_bloodrun.js', 'js/text/en_frostfang.js', 'js/text/en_underdeep.js', 'js/text/en_pandemonium.js',
  'js/data/balance.js', 'js/data/items.js', 'js/data/skills.js', 'js/data/tree.js', 'js/data/act_basin.js', 'js/data/act_kingdom.js', 'js/data/act_ship.js', 'js/data/act_suburbs.js', 'js/data/act_sky.js', 'js/data/act_frostfang.js', 'js/data/act_underdeep.js', 'js/data/act_pandemonium.js', 'js/data/act_wedding.js', 'js/data/act_prison.js', 'js/data/act_pantheon.js', 'js/data/act_beastking.js', 'js/data/act_timeoff.js', 'js/data/act_bloodrun.js',
  'js/world.js', 'js/elev.js', 'js/items.js', 'js/data/dps_geo.js', 'js/dpslab.js']) require(path.join(root, f));
const run = JSON.parse(fs.readFileSync(file, 'utf8'));
// fingerprint BEFORE patches = "is the code itself different from when you recorded?"
const fp = (() => { const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  return { skills: hash(JSON.stringify(LW.SKILLS)), tree: hash(JSON.stringify(Object.keys(LW.TREE.nodes).map(k => [k, LW.TREE.nodes[k].stats]))),
    bal: hash(Object.keys(LW.Bal).map(k => k + String(typeof LW.Bal[k] === 'function' ? LW.Bal[k] : JSON.stringify(LW.Bal[k]))).join()), items: hash(JSON.stringify(LW.ITEMDATA.uniques || {})) }; })();
const patch = opt('patch'); if (patch && patch !== true) { new Function('LW', fs.readFileSync(patch, 'utf8'))(LW); }
const lab = {}; for (const k of ['targets', 'res', 'floor']) if (opt(k)) lab[k] = +opt(k);
const tol = opt('tol') ? +opt('tol') : .15;
const R = LW.DpsLab.replay(run, { tol, lab });
// ---- print
const pad = (s, n) => String(s).padEnd(n), lpad = (s, n) => String(s).padStart(n), pct = v => (v > 0 ? '+' : '') + Math.round(v * 100) + '%';
const name = id => (LW.TEXT.zone && LW.TEXT.zone[id] && LW.TEXT.zone[id].name) || id, fmtT = s => s >= 60 ? Math.floor(s / 60) + 'm' + lpad(Math.round(s % 60), 2) + 's' : Math.round(s) + 's';
console.log(`run: ${run.hero}${run.hc ? ' (HC)' : ''}  started ${run.started}  from lvl ${run.startLvl}${run.fresh ? ' (fresh character)' : ' (started mid-run)'}  play ${fmtT(run.t)}  ${run.areas.length} areas  ${run.builds.length} builds  ${run.bosses.length} boss fights`);
const rf = run.fingerprint || {}; console.log('code since recording: ' + ['skills', 'tree', 'bal', 'items'].map(k => k + (rf[k] === fp[k] ? ' same' : ' CHANGED')).join(', ') + (patch ? '   + patch ' + patch : ''));
if (opt('builds')) { console.log('\nBUILDS  (sustained dps / max, recorded -> now)');
  for (const b of R.builds) { const r = b.rec, n = b.now; console.log(`#${lpad(b.i, 3)} ${lpad(fmtT(b.t), 7)} lvl ${lpad(b.lvl, 3)} ${pad(b.zid, 10)} ${pad(r.main || 'primary', 15)} ${lpad(r.sustained, 8)} -> ${lpad(n.sustained, 8)} ${pct(n.sustained / Math.max(1, r.sustained) - 1).padStart(6)}  max ${r.max}->${n.max}  ${n.sustainable ? 'never dry' : 'dry after ' + n.burstT + 's'}  ehp phys ${r.ehp && r.ehp.phys}->${n.ehp && n.ehp.phys}`); } }
console.log('\nAREAS   zone                       lvl  zlvl   recorded ->   replay  change   dps x  mlife x  ehp x  worst10s rec/now  deaths');
for (const a of R.areas) console.log(`${lpad(a.i, 4)}  ${pad(name(a.zid).slice(0, 26), 26)} ${lpad(a.lvl, 3)} ${lpad(a.zlvl, 4)}  ${lpad(fmtT(a.dur), 9)} -> ${lpad(fmtT(a.now), 8)} ${lpad(pct(a.change), 7)}  ${lpad(a.dpsRatio.toFixed(2), 5)}  ${lpad(a.lifeRatio.toFixed(2), 6)}  ${lpad(a.ehpRatio.toFixed(2), 5)}   ${a.peakRec == null ? '-' : Math.round(a.peakRec * 100) + '%/' + Math.round(a.peakNow * 100) + '%'}  ${a.deaths || ''}`);
console.log('\nBOSSES  boss                 zone          lvl  recorded ->   replay  change   theory ttk rec/now  deaths');
for (const b of R.bosses) console.log(`${b.mini ? 'mini ' : 'boss '} ${pad(b.id, 20)} ${pad(b.zid, 12)} ${lpad(b.lvl, 4)}  ${lpad(fmtT(b.dur), 9)} -> ${lpad(fmtT(b.now), 8)} ${lpad(pct(b.change), 7)}   ${fmtT(b.theoRec)}/${fmtT(b.theoNow)}  ${b.deaths || ''}`);
// ---- layouts: rebuild each recorded area from its seed with the current generator
if (opt('layouts')) { console.log('\nLAYOUTS  recorded shape/walkable -> rebuilt now');
  for (const a of run.areas) { const z = LW.ZONES[a.zid], L = a.layout || {}; if (!z || a.camp || a.map || !L.seed) continue;
    try { const lay = LW.Bal.zoneLayout(z, L.seed, a.zlvl), G = LW.Layouts.build({ layout: Object.assign({}, z.layout, lay) }), same = G.walkN === L.walkN && (G.shape || null) === (L.shape || null);
      console.log(`${lpad(a.i, 4)}  ${pad(a.zid, 10)} seed ${lpad(L.seed, 10)}  ${pad(L.shape || '-', 9)} ${lpad(L.walkN, 5)} -> ${pad(G.shape || '-', 9)} ${lpad(G.walkN, 5)}  ${same ? 'same' : 'DIFFERENT (' + pct(G.walkN / Math.max(1, L.walkN) - 1) + ' walkable)'}`);
      if (!same && L.walkN && Math.abs(G.walkN / L.walkN - 1) > tol) R.flags.push({ kind: 'layout', i: a.i, zid: a.zid, msg: 'layout generator changed: walkable ' + L.walkN + ' -> ' + G.walkN }); } catch (e) { console.log(`${lpad(a.i, 4)}  ${a.zid}  rebuild failed: ${e.message}`); } } }
console.log(`\nFLAGS (> ${Math.round(tol * 100)}%): ${R.flags.length || 'none'}`); for (const f of R.flags) console.log('  [' + f.kind + '] ' + (f.zid ? name(f.zid) + ': ' : '') + f.msg);
const tb = R.bosses.reduce((a, b) => a + b.dur, 0), tn = R.bosses.reduce((a, b) => a + b.now, 0), ta = R.areas.reduce((a, b) => a + b.dur, 0), tan = R.areas.reduce((a, b) => a + b.now, 0);
console.log(`\nTOTAL  boss time ${fmtT(tb)} -> ${fmtT(tn)} (${pct(tn / Math.max(1, tb) - 1)})   area time ${fmtT(ta)} -> ${fmtT(tan)} (${pct(tan / Math.max(1, ta) - 1)})`);
const js = opt('json'); if (js && js !== true) fs.writeFileSync(js, JSON.stringify(R, null, 1));
process.exit(opt('strict') && R.flags.length ? 1 : 0);
