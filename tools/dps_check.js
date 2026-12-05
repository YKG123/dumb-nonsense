#!/usr/bin/env node
// DPS lab vs the REAL game: runs index.html in a headless browser, wears a build, spams a rotation at immortal dummies that stand
// still (infinite mana) and compares the damage the game actually dealt with what LW.DpsLab predicts ("max", the infinite-resource row).
//   node tools/dps_check.js calibrate [--secs=40] [--only=a,b] [--write]   every damage skill on a bare lvl 100 witch (no gear / tree,
//        ailments off), on one boss-sized dummy and on a pack of 3; prints game/lab per skill; --write saves js/data/dps_geo.js
//        (the per-skill factors the lab multiplies its hits by). Rerun after changing how a skill lands.
//   node tools/dps_check.js calibrate --rifts [--write]   for every projectile skill (tags proj / minion) x every rift: the damage with
//        that rift auto-cast on the bar over the damage without -> LW.DPS_GEO_RIFT in the same file; also every PAIR of rifts
//        ('a+b': lens pierce and prism splits don't simply multiply)
//   node tools/dps_check.js check <run.json | save.json> ... [--targets=1,3] [--secs=30] [--rifts: auto-cast the bar's rifts, in the game and the lab]   the build (a run log's last build,
//        or a save export) with its own bar and rotation (lasting / utility skills auto-cast, the main held, the primary auto-fired)
//        --noail: ailments off (diagnosis: is a gap in the ailment model?)
// Needs playwright-core + its chrome-headless-shell (paths below; override with PW_CORE / PW_CHROME).
'use strict';
const path = require('path'), fs = require('fs'), root = path.resolve(__dirname, '..');
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k)); return a ? (a.includes('=') ? a.split('=').slice(1).join('=') : true) : d; };
const mode = args[0], files = args.slice(1).filter(a => !a.startsWith('--'));
if (mode !== 'calibrate' && mode !== 'check') { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 10).join('\n')); process.exit(2); }
const HOME = process.env.HOME;
const { chromium } = require(process.env.PW_CORE || HOME + '/paulmark/touhou poker/game/node_modules/playwright-core');
const exe = process.env.PW_CHROME || HOME + '/.cache/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell';
const SECS = +opt('secs', mode === 'calibrate' ? 40 : 30);

// ---------------------------------------------------------------- in the page: one measurement
// cfg: { build: {lvl, equip, tree, bar}, main, nT, boss, dist, secs, noAil, rifts, noGeo }
function measure(cfg) {
  const G = LW.G, S = LW.SKILLS, K = LW.Skills, C = LW.Combat, p = G.p, b = cfg.build, A = LW.Bal.AIL;
  if (p.lvl !== b.lvl) LW.dbg.level(b.lvl);
  p.equip = JSON.parse(JSON.stringify(b.equip || {})); p.tree = { [LW.TREE.start]: true }; for (const n of b.tree || []) if (LW.TREE.nodes[n]) p.tree[n] = true; p.treeOrder = (b.tree || []).slice(); p.bar = b.bar.slice();
  LW.Game.recalc(); p.god = true;
  const bar = p.bar.filter(id => id && S[id] && S[id].unlock <= p.lvl), main = cfg.main;
  // ailments off (calibration): the lab models burn / shock itself, so only the hits are compared
  const ail0 = { s: A.shockChance, b: A.burnChance }, ails = {}; if (cfg.noAil) { A.shockChance = 0; A.burnChance = 0; for (const id in S) if (S[id].params && S[id].params.ail) { ails[id] = S[id].params.ail; S[id].params.ail = undefined; } }
  try {
    // the lab's prediction (infinite resource)
    const lb = { lvl: b.lvl, equip: b.equip || {}, tree: b.tree || [], bar: b.bar };
    const lab = LW.DpsLab.sim(lb, { main, bar, targets: cfg.nT, boss: !!cfg.boss, infinite: true, T: 60, noGeo: cfg.noGeo, rifts: !!cfg.rifts });
    const labHit = (lab.total.all - lab.total.burn) / 60, labAll = lab.total.all / 60;
    // arena: an open patch near the start, dummies `dist` tiles away
    const Z = LW.World.cur, O = { x: p.x, y: p.y }; let spot = null;
    for (let r = 0; r < 70 && !spot; r += .5) for (let a = 0; a < 36 && !spot; a++) { const x = O.x + Math.cos(a / 36 * 6.283) * r, y = O.y + Math.sin(a / 36 * 6.283) * r; let ok = true;
      for (let dx = -2; dx <= cfg.dist + 2.5 && ok; dx += .5) for (let dy = -2.5; dy <= 2.5 && ok; dy += .5) if (Z.blocked(x + dx, y + dy, .3)) ok = false; if (ok) spot = { x, y }; }
    if (!spot) throw new Error('no open spot in this zone');
    for (const e of G.en) e.dead = true; G.en = []; G.pr = []; G.fx = []; G.drops = []; G.boss = null; K.reset(); if (K.clones) K.clones.length = 0; K.chan = null; K.chanHold = null;
    if (LW.Minions) for (const m of LW.Minions.list) m.dead = true;
    p.buffs = []; p.cd = {}; p.lockT = 0; p.castT = 0; LW.Game.recalc(); p.x = spot.x; p.y = spot.y; p.hp = p.st.maxLife; p.mp = p.st.maxMana; if (p.tf) Object.assign(p.tf, { souls: 0, stat: 0, bank: 0, casts: 0 });
    const dums = []; for (let i = 0; i < cfg.nT; i++) { const e = C.spawnEnemy(Object.keys(LW.ENEMIES)[0], spot.x + cfg.dist + (i % 2) * .35, spot.y + (i - (cfg.nT - 1) / 2) * .6, b.lvl, cfg.boss ? 3 : 0, { awake: true });
      e.hp = e.mhp = 1e13; e.res = {}; e.sp = 0; e.dmg = 0; e.x0 = e.x; e.y0 = e.y; dums.push(e); }
    // rotation (as the lab models it): lasting / utility skills auto-cast (a Snowglobe too, even as the main: it is kept up), the main
    // held (a charged channel let go at full charge), the primary held wherever it sits (it fires in every gap)
    const opts0 = { ac: LW.opts.autoCast, af: LW.opts.autoFire, binds: LW.opts.binds }; LW.opts.autoCast = {}; LW.opts.autoFire = false; LW.opts.binds = Object.assign({}, LW.opts.binds || {});
    const AUTO = { beam: 1, vortex: 1, minion: 1, plague: 1, clone: 1, curse: 1, buff: 1, heal: 1, rift: cfg.rifts ? 1 : 0 }, globe = id => S[id].kind === 'channel' && S[id].params.mode === 'globe';
    for (const id of bar) if (!S[id].primary && (id !== main || globe(id)) && (AUTO[S[id].kind] || globe(id))) LW.opts.autoCast[id] = true;
    const held = main && !globe(main) ? main : null; let slot = held ? p.bar.indexOf(held) : -1; if (slot >= 0) LW.opts.binds[slot] = 'KeyZ';
    // the primary goes in slot 0 (a held primary in slots 1-5 fires TOGETHER with the next spell instead of filling the gaps, which the lab doesn't model)
    const prim = bar.find(id => S[id].primary); let ps = prim ? p.bar.indexOf(prim) : -1;
    if (ps > 0) { const s0 = p.bar[0]; p.bar[0] = prim; p.bar[ps] = s0; if (slot === 0) { delete LW.opts.binds[0]; LW.opts.binds[ps] = 'KeyZ'; slot = ps; } ps = 0; }
    if (ps >= 0) LW.opts.binds[ps] = 'KeyX';
    for (let i = 0; i < 6; i++) if (i !== slot && i !== ps && (!LW.opts.binds[i] || LW.opts.binds[i] === 'KeyZ' || LW.opts.binds[i] === 'KeyX')) LW.opts.binds[i] = 'F' + (13 + i);   // nothing else held
    const mp = main ? S[main].params || {} : {}, charged = main && S[main].kind === 'channel' && mp.mode !== 'gun' && mp.mode !== 'flame';
    const hits = { n: 0, d: 0 }, he0 = C.hitEnemy; let on = false;
    C.hitEnemy = (e, hit, o) => { const r = he0(e, hit, o); if (on && r > 0 && dums.includes(e)) { hits.n++; hits.d += r; } return r; };
    const rf = LW.Render.frame; LW.Render.frame = () => { };
    const warm = 6, frames = Math.round((warm + cfg.secs) * 60), tot = () => dums.reduce((a, e) => a + (e.mhp - e.hp), 0); let t = performance.now(), d0 = 0, rel = 0;
    try { for (let f = 0; f < frames; f++) { p.mp = p.st.maxMana; if (p.st.raw.ks_bloodMagic) p.hp = p.st.maxLife; p.x = spot.x; p.y = spot.y; p.moving = false;
        const cx = dums.reduce((a, e) => a + e.x0, 0) / dums.length, cy = dums.reduce((a, e) => a + e.y0, 0) / dums.length, [sx, sy] = LW.World.w2s(cx, cy, 0); LW.mouse.x = sx; LW.mouse.y = sy;
        for (const e of dums) { e.x = e.x0; e.y = e.y0; e.kx = 0; e.ky = 0; }
        LW.K.KeyX = ps >= 0; if (slot >= 0) { LW.K.KeyZ = !(charged && (rel > 0 || (K.chan && K.chan.t >= mp.maxT))); if (charged && K.chan && K.chan.t >= mp.maxT) rel = 2; rel--; }
        t += 1000 / 60; LW.Game.frame(t); if (f === warm * 60) { d0 = tot(); on = true; } } }
    finally { C.hitEnemy = he0; LW.Render.frame = rf; for (const k in LW.K) LW.K[k] = false; LW.opts.autoCast = opts0.ac; LW.opts.autoFire = opts0.af; LW.opts.binds = opts0.binds; }
    const game = (tot() - d0) / cfg.secs, gameHit = hits.d / cfg.secs;
    return { main, lab: Math.round(labAll), labHit: Math.round(labHit), game: Math.round(game), gameHit: Math.round(gameHit), hitsPerSec: +(hits.n / cfg.secs).toFixed(1) };
  } finally { A.shockChance = ail0.s; A.burnChance = ail0.b; for (const id in ails) S[id].params.ail = ails[id]; }
}

// ---------------------------------------------------------------- builds from files
function buildOf(file) { const j = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (j.builds && j.items) { const b = j.builds[j.builds.length - 1], equip = {}; for (const s in b.equip) if (b.equip[s] != null && j.items[b.equip[s]]) equip[s] = j.items[b.equip[s]];
    return { name: (j.hero || path.basename(file)) + ' lvl ' + b.lvl, lvl: b.lvl, equip, tree: Array.isArray(b.tree) ? b.tree : Object.keys(b.tree).filter(k => b.tree[k]), bar: b.bar }; }
  const p = j.p || (j.save && j.save.p); if (!p) throw new Error(file + ': not a run log or a save');
  return { name: path.basename(file) + ' lvl ' + p.lvl, lvl: p.lvl, equip: p.equip, tree: p.treeOrder || Object.keys(p.tree).filter(k => p.tree[k]), bar: p.bar }; }

(async () => {
  const br = await chromium.launch({ executablePath: exe, args: ['--allow-file-access-from-files'] });
  const pg = await br.newPage({ viewport: { width: 960, height: 540 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + encodeURI(path.join(root, 'index.html')) + '?zone=' + opt('zone', 'basin') + '&lvl=100&god=1&nodlg=1');
  await pg.waitForFunction(() => LW.G && LW.G.mode === 'play', null, { timeout: 60000 });
  await pg.evaluate('window.__measure = ' + measure.toString());
  const run = cfg => pg.evaluate(c => window.__measure(c), cfg);
  const fmt = v => String(v).padStart(9), rat = (a, b) => b ? +(a / b).toFixed(2) : null;
  if (mode === 'calibrate' && opt('rifts')) {
    const only = opt('only') ? String(opt('only')).split(',') : null;
    const info = await pg.evaluate(() => { const S = LW.SKILLS, o = { rifts: Object.keys(S).filter(id => S[id].kind === 'rift'), skills: {} };
      for (const id in S) if (LW.DpsLab.isDamage(id) && ((S[id].tags || []).includes('proj') || S[id].kind === 'minion') && S[id].kind !== 'arrowrain') o.skills[id] = { primary: !!S[id].primary, globe: S[id].kind === 'channel' && S[id].params.mode === 'globe' }; return o; });
    const out = {}; console.log('skill               rift          one   pack');
    for (const id in info.skills) { if (only && !only.includes(id)) continue; const I = info.skills[id];
      const bar = r => { const b = [null, null, null, null, null, null], R = r ? r.split('+') : []; if (I.primary) { b[0] = id; R.forEach((x, i) => b[1 + i] = x); } else { b[1] = id; R.forEach((x, i) => b[2 + i] = x); } return b; };
      const base = (nT, r) => run({ build: { lvl: 100, equip: {}, tree: [], bar: bar(r) }, main: I.primary || I.globe ? null : id, nT, boss: nT === 1, dist: 3, secs: SECS, noAil: true, noGeo: true, rifts: !!r });
      const b1 = await base(1, null), b3 = await base(3, null);
      const pairs = []; for (let i = 0; i < info.rifts.length; i++) for (let j = i + 1; j < info.rifts.length; j++) pairs.push([info.rifts[i], info.rifts[j]].sort().join('+'));
      for (const rf of info.rifts.concat(opt('pairs') === false ? [] : pairs)) { const w1 = await base(1, rf), w3 = await base(3, rf), f1 = rat(w1.gameHit, b1.gameHit), f3 = rat(w3.gameHit, b3.gameHit);
        if (f1 == null || f3 == null) continue; if (Math.abs(f1 - 1) < .03 && Math.abs(f3 - 1) < .03) continue;   // this rift does nothing to it
        (out[rf] = out[rf] || {})[id] = [f1, f3]; console.log(`${id.padEnd(18)}  ${rf.padEnd(12)} ${String(f1).padStart(5)}  ${String(f3).padStart(5)}`); } }
    if (opt('write')) { const file = path.join(root, 'js/data/dps_geo.js'), old = fs.readFileSync(file, 'utf8'), cut = old.indexOf('\nLW.DPS_GEO_RIFT'), keep = cut >= 0 ? old.slice(0, cut + 1) : old;
      const prev = (() => { try { const L = {}; new Function('LW', old)(L); return L.DPS_GEO_RIFT || {}; } catch (_) { return {}; } })(), all = only ? prev : {};
      for (const rf in out) all[rf] = Object.assign(all[rf] || {}, out[rf]);
      const body = Object.keys(all).sort().map(rf => `  ${/^\w+$/.test(rf) ? rf : JSON.stringify(rf)}: {\n` + Object.keys(all[rf]).sort().map(id => `    ${id}: [${all[rf][id][0]}, ${all[rf][id][1]}],`).join('\n') + '\n  },').join('\n');
      fs.writeFileSync(file, keep + `LW.DPS_GEO_RIFT = {   // measured ${new Date().toISOString().slice(0, 10)}: x damage with that rift auto-cast beside the skill, same setup (bare lvl 100, ${SECS} s)\n${body}\n};\n`); console.log('wrote', file); } }
  else if (mode === 'calibrate') {
    const only = opt('only') ? String(opt('only')).split(',') : null;
    const ids = (await pg.evaluate(() => Object.keys(LW.SKILLS).filter(id => LW.DpsLab.isDamage(id)))).filter(id => !only || only.includes(id));
    const info = await pg.evaluate(ids => Object.fromEntries(ids.map(id => [id, { primary: !!LW.SKILLS[id].primary, globe: LW.SKILLS[id].kind === 'channel' && LW.SKILLS[id].params.mode === 'globe', kind: LW.SKILLS[id].kind, r: LW.SKILLS[id].params && LW.SKILLS[id].params.r }])), ids);
    const geo = {};
    console.log('skill                     one: lab      game  game/lab   pack3: lab      game  game/lab');
    for (const id of ids) { const I = info[id], bar = I.primary ? [id, null, null, null, null, null] : [null, id, null, null, null, null], build = { lvl: 100, equip: {}, tree: [], bar };
      const dist = I.kind === 'vortex' ? Math.min(3, (I.r || 2) * .75) : 3, base = { build, main: I.primary || I.globe ? null : id, secs: SECS, noAil: true, noGeo: true, dist };
      const one = await run(Object.assign({ nT: 1, boss: true }, base)), pack = await run(Object.assign({ nT: 3, boss: false }, base));
      const f1 = rat(one.gameHit, one.labHit), f3 = rat(pack.gameHit, pack.labHit);
      if (f1 != null && f3 != null) geo[id] = [f1, f3];
      console.log(`${id.padEnd(22)} ${fmt(one.labHit)} ${fmt(one.gameHit)}  ${String(f1).padStart(6)}   ${fmt(pack.labHit)} ${fmt(pack.gameHit)}  ${String(f3).padStart(6)}`); }
    if (opt('write')) { const file = path.join(root, 'js/data/dps_geo.js'), old = fs.readFileSync(file, 'utf8'), head = old.slice(0, old.indexOf('\nLW.DPS_GEO =') + 1);
      const prev = (() => { try { const L = {}; new Function('LW', old)(L); return L.DPS_GEO || {}; } catch (_) { return {}; } })();
      const all = Object.assign({}, only ? prev : {}, geo), body = Object.keys(all).sort().map(id => `  ${id}: [${all[id][0]}, ${all[id][1]}],`).join('\n');
      const tail = (() => { const i = old.indexOf('\nLW.DPS_GEO_RIFT'); return i >= 0 ? old.slice(i + 1) : ''; })(); fs.writeFileSync(file, head + `LW.DPS_GEO = {   // measured ${new Date().toISOString().slice(0, 10)}: bare lvl 100 witch, dummies 3 tiles away, ${SECS} s each, ailments off\n${body}\n};\n` + tail); console.log('wrote', file); } }
  else {
    const TG = String(opt('targets', '1,3')).split(',').map(Number);
    for (const f of files) { const b = buildOf(f);
      const mains = await pg.evaluate(b => { const S = LW.SKILLS, bar = b.bar.filter(id => id && S[id] && S[id].unlock <= b.lvl);
        return [null].concat(bar.filter(id => !S[id].primary && LW.DpsLab.isDamage(id) && (S[id].kind !== 'minion' || S[id].params.noLimit) && S[id].kind !== 'beam' && S[id].kind !== 'plague')); }, b);
      for (const nT of TG) { console.log(`\n== ${b.name}   bar ${b.bar.map(x => x || '-').join(' ')}   targets ${nT}${opt('rifts') ? '  (rifts auto-cast)' : ''}`);
        for (const main of mains) { const r = await run({ build: b, main, nT, boss: nT === 1, dist: 3, secs: SECS, rifts: !!opt('rifts'), noAil: !!opt('noail') });
          console.log(`  ${String(main || '(primary only)').padEnd(18)} lab ${fmt(r.lab)}   game ${fmt(r.game)}   game/lab ${rat(r.game, r.lab)}`); } } } }
  if (errs.length) console.log('page errors:', errs.slice(0, 5));
  await br.close(); })().catch(e => { console.error(e); process.exit(1); });
