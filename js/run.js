'use strict';
// ============================================================ LW.Run — run recorder (high-level, not inputs)
// Records one log per character slot (localStorage 'lanternwitch.run.slot<i>'), dumped as JSON from Pause -> Run log -> Dump.
// What is logged (times are PLAY seconds = unpaused game time, plus wall-clock ms):
//   items   every item ever worn, keyed '<uid>_<hash>' (a crafted item gets a new key)        builds  every distinct build: lvl, equip keys,
//   tree order, spell bar, resist penalty, map stats + a DpsLab.summary (max / sustained dps, burst, pools, ehp per element) at that moment
//   events  [t, type, ...]: lvl, tree+, tree-, respec, equip, unequip, bar, death, area, boss_meet, boss_kill, boss_reset, rec_start,
//           cur_buy [id, gold, zid, lvl], cur_use [id, n, what ('craft'|'map'|'graft'), target base/slot, zid, lvl]
//   ail     ailments suffered: { burn, chill, freeze, freezeAvoid, shock } (run total; areas keep the same tally)
//   cur     currency totals by id: { found, bought, gold (spent buying), used }; areas also keep a cur tally of the same shape
//   areas   every area visit: zone id/act/level, layout (seed, size, shape, walkable tiles, pack density, theme), monsters spawned by id and
//           rarity, entry/exit time + level, xp, kills, deaths, damage dealt (hits; burn excluded), damage taken by element (raw / after
//           mitigation / life lost), the build at entry
//   bosses  every boss / miniboss engagement: meet -> kill (or reset), damage dealt to it, deaths, build, player + zone level
//   samples every 10 s of play: real damage dealt / taken in that window, life %, area, build -> the actual dps curve next to the predicted one
// tools/run_report.html draws all of it and replays it under patches; tools/run_replay.js does the same check in node.
(function () {
  const R = LW.Run = { data: null, on: false };
  const KEY = i => 'lanternwitch.run.slot' + i, G = () => LW.G, C = LW.Combat;
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  // what game data the run was recorded against (changes when skills / tree / curves change)
  R.fingerprint = () => ({ skills: hash(JSON.stringify(LW.SKILLS)), tree: hash(JSON.stringify(Object.keys(LW.TREE.nodes).map(k => [k, LW.TREE.nodes[k].stats]))),
    bal: hash(Object.keys(LW.Bal).map(k => k + String(typeof LW.Bal[k] === 'function' ? LW.Bal[k] : JSON.stringify(LW.Bal[k]))).join()), items: hash(JSON.stringify(LW.ITEMDATA.uniques || {})) });
  const now = () => Date.now();
  let st = null;   // transient tracking (not saved): last build key, current area, boss map, window accumulators

  // ---------------------------------------------------------- lifecycle
  R.load = slot => { let d = null; try { d = JSON.parse(localStorage.getItem(KEY(slot)) || 'null'); } catch (e) { } R.data = d; R.on = !!(d && !d.stopped); st = null; return d; };
  R.save = () => { if (!R.data || LW.Game.noSave) return; R.data.saved = now(); try { localStorage.setItem(KEY(LW.Game.slot), JSON.stringify(R.data)); R.full = false; } catch (e) { if (!R.full) { R.full = true; LW.Game.toast(LW.t('ui.run.full'), LW.UIC.red, 5); } } };
  R.clear = slot => { try { localStorage.removeItem(KEY(slot)); } catch (e) { } };
  R.start = () => { const g = G(), p = g.p;
    R.data = { v: 1, game: 'lanternwitch', started: new Date().toISOString(), hero: LW.Game.heroName(), hc: !!g.prog.hc, slot: LW.Game.slot, fresh: p.lvl === 1 && !Object.keys(g.prog.flags).some(k => k.startsWith('boss_')),
      startLvl: p.lvl, fingerprint: R.fingerprint(), t: 0, wall: 0, items: {}, builds: [], events: [], areas: [], bosses: [], samples: [] };
    R.on = true; st = null; R.ev('rec_start', p.lvl); R.save(); };
  R.stop = () => { if (!R.data) return; closeArea('stop'); R.data.stopped = new Date().toISOString(); R.on = false; R.save(); };
  R.resume = () => { if (!R.data) return R.start(); delete R.data.stopped; R.on = true; st = null; R.save(); };
  R.ev = (type, ...a) => { if (R.data) R.data.events.push([+R.data.t.toFixed(1), type, ...a]); };
  R.dump = () => { if (!R.data) return false; closeArea(null); const d = R.data, s = JSON.stringify(d), name = 'lanternwitch_run_' + (d.hero || 'wren').replace(/[^a-z0-9]+/gi, '_') + '_' + d.started.slice(0, 16).replace(/[:T]/g, '-') + '.json';
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); } catch (e) { console.log(s); }
    return name; };

  // ---------------------------------------------------------- builds
  const itemKey = it => { const s = JSON.stringify(it), k = (it.uid || 0) + '_' + hash(s); if (!R.data.items[k]) R.data.items[k] = JSON.parse(s); return k; };
  R.buildOf = p => { const g = G(), eq = {}; for (const s in p.equip) if (p.equip[s]) eq[s] = itemKey(p.equip[s]);
    const pen = LW.Game.resPenalty ? LW.Game.resPenalty() : 0, extra = g.zone && g.zone.map && g.zone.pstats ? [g.zone.pstats] : [];
    return { lvl: p.lvl, equip: eq, tree: p.treeOrder.slice(), bar: p.bar.slice(), resPen: pen || 0, extra }; };
  // a build with item keys -> a DpsLab build with item objects
  R.resolve = (b, items = R.data.items) => { const eq = {}; for (const s in b.equip) eq[s] = items[b.equip[s]]; return Object.assign({}, b, { equip: eq }); };
  const bkey = b => [b.lvl, JSON.stringify(b.equip), b.tree.join(','), b.bar.join(','), b.resPen, JSON.stringify(b.extra)].join('|');
  function checkBuild(force) { const g = G(), p = g.p, D = R.data, b = R.buildOf(p), k = bkey(b); if (!force && st.bk === k) return; const prev = st.build;
    st.bk = k; b.t = +D.t.toFixed(1); b.zid = g.zid;
    try { b.sum = LW.DpsLab.summary(R.resolve(b), { areaLvl: g.zone ? LW.Game.zoneLvl(g.zone) : p.lvl }); } catch (e) { b.sum = { err: String(e) }; }
    D.builds.push(b); st.bi = D.builds.length - 1; st.build = b;
    if (prev) {   // events = the diff
      if (b.lvl !== prev.lvl) R.ev('lvl', b.lvl, g.zid);
      for (const s of new Set([...Object.keys(b.equip), ...Object.keys(prev.equip)])) if (b.equip[s] !== prev.equip[s]) { if (b.equip[s]) R.ev('equip', s, b.equip[s], g.zid, b.lvl); else R.ev('unequip', s, prev.equip[s], g.zid, b.lvl); }
      const pt = prev.tree, bt = b.tree; if (bt.length === 0 && pt.length > 1) R.ev('respec', pt.length, g.zid, b.lvl);
      else { const ps = new Set(pt), bs = new Set(bt); for (const id of bt) if (!ps.has(id)) R.ev('tree+', id, g.zid, b.lvl); for (const id of pt) if (!bs.has(id)) R.ev('tree-', id, g.zid, b.lvl); }
      if (b.bar.join() !== prev.bar.join()) R.ev('bar', b.bar.slice(), g.zid);
    } else { for (const s in b.equip) R.ev('equip', s, b.equip[s], g.zid, b.lvl); for (const id of b.tree) R.ev('tree+', id, g.zid, b.lvl); R.ev('bar', b.bar.slice(), g.zid); } }

  // ---------------------------------------------------------- areas
  function openArea() { const g = G(), Z = LW.World.cur, def = g.zone || {}, D = R.data, p = g.p, lay = Z.layout || def.layout || {};
    const mons = {}; for (const e of g.en) { if (e.boss) continue; const m = mons[e.id] = mons[e.id] || [0, 0, 0]; m[Math.min(2, e.rar)]++; }
    const a = { i: D.areas.length, zid: g.zid, act: def.act || 0, zlvl: LW.Game.zoneLvl(def), map: !!def.map, camp: lay.type === 'camp', theme: def.theme || (Z.theme && Z.theme.id) || null,
      layout: { type: lay.type, seed: lay.seed || (g.inst && g.inst.seed) || null, size: lay.size || null, N: Z.N, shape: Z.shape || lay.shape || null, walkN: Z.walkN || null, packDensity: lay.packDensity ? +lay.packDensity.toFixed(3) : null, plan: lay.plan ? lay.plan.length : null, tier: def.tier || null },
      mons, nMons: g.en.filter(e => !e.boss).length, mini: def.mini || null, boss: def.boss || null,
      curves: { mLife: LW.Bal.mLife(LW.Game.zoneLvl(def)), mDmg: +LW.Bal.mDmg(LW.Game.zoneLvl(def)).toFixed(2), bossLife: LW.Bal.bossLife(LW.Game.zoneLvl(def)) },
      t0: +D.t.toFixed(1), wall0: D.wall, lvl0: p.lvl, xp0: p.xp, b0: st.bi, kills: 0, deaths: 0, dealt: 0, taken: {}, xp: 0, cur: {} };
    if (def.map) a.mapInfo = { tier: def.tier || null, mods: Array.isArray(def.mods) ? def.mods.map(m => m.id || m) : null };
    D.areas.push(a); st.area = a; st.key = g.zid + '#' + ((g.inst && g.inst.seed) || ''); R.ev('area', g.zid, a.i, p.lvl); }
  // closeArea(how): stamp the end of the open visit; how = null only refreshes the numbers (dump while still in the area)
  function closeArea(how) { const a = st && st.area; if (!a) return; const D = R.data, p = G().p;
    a.t1 = +D.t.toFixed(1); a.wall1 = D.wall; a.lvl1 = p.lvl; a.dur = +(a.t1 - a.t0).toFixed(1); if (how) { a.how = how; st.area = null; } }

  // ---------------------------------------------------------- currency: R.cur(kind 'found'|'bought'|'used', id, n=1, info{gold, what, target})
  // called from the pickup, vendor, inventory/map crafting and loom code (UI code, not C.* kernels, so it is not a wrapped hook)
  R.cur = (kind, id, n = 1, info = {}) => { if (!R.on || !R.data) return; const D = R.data, g = G(), p = g.p, z = g.zid, lvl = p ? p.lvl : 0;
    const add = o => { const c = o[id] = o[id] || { found: 0, bought: 0, gold: 0, used: 0 }; c[kind] += n; if (info.gold) c.gold += info.gold; };
    add(D.cur = D.cur || {}); if (st && st.area) add(st.area.cur = st.area.cur || {});
    if (kind === 'bought') R.ev('cur_buy', id, info.gold || 0, z, lvl); else if (kind === 'used') R.ev('cur_use', id, n, info.what || 'craft', info.target || null, z, lvl); };

  // ailments the player suffered (C.ailPlayer): counts per area + run total { burn, chill, freeze, freezeAvoid, shock }
  R.ail = k => { if (!R.on || !R.data) return; const D = R.data; (D.ail = D.ail || {})[k] = (D.ail[k] || 0) + 1; if (st && st.area) (st.area.ail = st.area.ail || {})[k] = (st.area.ail[k] || 0) + 1; };

  // ---------------------------------------------------------- per-frame (play time only)
  R.update = dt => { if (!R.on || !R.data) return; const g = G(), p = g.p, D = R.data; if (!p) return;
    if (!st) st = { bk: null, build: null, bi: -1, area: null, key: null, Z: null, bosses: {}, win: { dealt: 0, taken: 0 }, sampT: 0, chk: 0, wall: now() };
    if (!p.st) return;
    D.t += dt; const w = now(); D.wall += Math.min(5000, w - st.wall); st.wall = w;
    // area change (same zone + seed after a death = same visit)
    const key = g.zid + '#' + ((g.inst && g.inst.seed) || '');
    if (!st.area || key !== st.key) { closeArea('left'); checkBuild(); openArea(); }
    if ((st.chk -= dt) <= 0) { st.chk = 1; checkBuild(); }
    // bosses: meet = first awake frame, kill = dead
    for (const e of g.en) { if (!e.boss) continue; let b = st.bosses[e.uid];
      if (!b && !e.asleep && !e.dead) { b = st.bosses[e.uid] = { id: e.id, zid: g.zid, area: st.area.i, mini: !!e.def.mini, zlvl: e.lvl, res: e.res, hpMult: e.def.hp || 1, lvl: p.lvl, meet: +D.t.toFixed(1), hp: e.mhp, b: st.bi, deaths: 0, taken: 0 };
        R.ev('boss_meet', e.id, g.zid, p.lvl); D.bosses.push(b); }
      if (b && e.dead) bossKill(e); }
    for (const uid in st.bosses) { const b = st.bosses[uid]; if (b.kill != null || b.reset) continue; const e = g.en.find(x => x.uid === +uid);
      if (!e) { b.reset = +D.t.toFixed(1); R.ev('boss_reset', b.id, g.zid); } else b.dealt = Math.round(e.mhp - e.hp); }
    // 10 s samples
    if ((st.sampT += dt) >= 10) { D.samples.push({ t: +D.t.toFixed(1), area: st.area.i, b: st.bi, dealt: Math.round(st.win.dealt), taken: Math.round(st.win.taken), hp: +(p.hp / p.st.maxLife).toFixed(2), lvl: p.lvl, dur: +st.sampT.toFixed(1) });
      st.win.dealt = st.win.taken = 0; st.sampT = 0; }
  };
  // a boss kill opens its outro dialogue (game paused) at once, so kills are caught in the onKill hook, not only per frame
  function bossKill(e) { const b = st && st.bosses[e.uid], D = R.data; if (!b || b.kill != null) return; b.kill = +D.t.toFixed(1); b.dur = +(b.kill - b.meet).toFixed(1); b.lvlKill = G().p.lvl; b.dealt = b.hp; R.ev('boss_kill', e.id, b.zid, b.dur); }
  const fighting = () => { const out = []; if (st) for (const uid in st.bosses) { const b = st.bosses[uid]; if (b.kill == null && !b.reset) out.push(b); } return out; };

  // ---------------------------------------------------------- hooks (wrap kernel functions; skills.js calls them through C.*)
  R.hook = () => {
    const hitE = C.hitEnemy; C.hitEnemy = function (e, hit, o) { const d = hitE.apply(this, arguments); if (R.on && st && st.area && d > 0) { st.area.dealt += d; st.win.dealt += d; } return d; };
    const hitP = C.hitPlayer; C.hitPlayer = function (amount, elem = 'phys', o = {}) { const g = G(), p = g.p;
      const live = R.on && st && st.area && g.mode === 'play' && p.hp > 0 && (o.dot || p.inv <= 0) && !p.god, hp0 = p.hp, mit = live ? (o.pre ? amount : LW.Bal.mitigate(amount, elem, p.st)) : 0;
      const d = hitP.apply(this, arguments);
      if (live) { const t = st.area.taken[elem] = st.area.taken[elem] || [0, 0, 0, 0]; t[0] += amount; t[1] += mit; t[2] += Math.max(0, hp0 - p.hp); t[3]++; st.win.taken += mit; for (const b of fighting()) b.taken += mit; }
      return d; };
    const Gm = LW.Game;
    const onDeath = Gm.onDeath; Gm.onDeath = function () { if (R.on && st && st.area) { st.area.deaths++; for (const b of fighting()) b.deaths++; R.ev('death', G().zid, G().p.lvl); } return onDeath.apply(this, arguments); };
    const onKill = Gm.onKill; Gm.onKill = function (e) { if (R.on && st && st.area && !e.minion) st.area.kills++; if (R.on && e.boss) bossKill(e); return onKill.apply(this, arguments); };
    const gain = Gm.gainXp; Gm.gainXp = function (n) { const p = G().p; const r = gain.apply(this, arguments); if (R.on && st && st.area) st.area.xp += n * (1 + (p.st.xpGain || 0) / 100); return r; };
    const save = Gm.save; Gm.save = function () { const r = save.apply(this, arguments); if (R.on && !Gm.noSave) R.save(); return r; };
    // new characters start a fresh log (if the option is on); continuing loads the slot's log (and starts one mid-run if missing)
    const ng = Gm.newGame; Gm.newGame = function () { const r = ng.apply(this, arguments); const dbg = !!(LW.Q && LW.Q.get('rec')); if (!Gm.noSave || dbg) { if (!Gm.noSave) R.clear(Gm.slot); R.data = null; R.on = false; st = null; if (LW.opts.recordRuns !== false || dbg) R.start(); } return r; };
    const cg = Gm.continueGame; Gm.continueGame = function () { const r = cg.apply(this, arguments); R.load(Gm.slot); if (!R.data && LW.opts.recordRuns !== false && !Gm.noSave) R.start(); return r; };
  };
  // ?rec=1 records a debug (?zone=) session in memory (never written to storage) - for headless tests
  R.hook();
})();
