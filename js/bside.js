'use strict';
// ============================================================ LW.BSide — runtime bits of the B-side route (acts 3b-8b)
// Loaded after js/boss_moves.js. Adds:
//   * boss move 'party': {ids:[enemy ids], hp: fraction of the boss's life each, link: share of their damage taken that the boss
//     takes too, dmg}: allies spawn beside the boss, awake, linked (the intervention: Bram and Odile next to Cinder; the Beast King's
//     hockey team). Same linking as Vael's quartet.
//   * the BAT familiar: once the intervention is over (flag boss_b4boss on route b) a little bat (sprite npc_bat) flutters around
//     the witch, the way Cinder's lantern used to be with her. Drawn through the combat depth hook.
(function () {
  const C = LW.Combat, Bo = LW.Boss, M = Bo && Bo.MOVES; if (!M) return;
  const G = () => LW.G, rnd = LW.rnd;
  M.party = (e, m) => { const ids = m.ids || [], n = ids.length;
    ids.forEach((id, i) => { const a = i / Math.max(1, n) * 6.283 + rnd(.6), x = e.x + Math.cos(a) * 1.8, y = e.y + Math.sin(a) * 1.8, W = LW.World.cur;
      const sx = W && !W.blocked(x, y, .4) ? x : e.x, sy = W && !W.blocked(x, y, .4) ? y : e.y;
      const o = C.spawnEnemy(id, sx, sy, e.lvl, m.rar || 0, { awake: true, minion: true, noLoot: true }); if (!o) return;
      o.master = e; o.link = e; o.linkMul = m.link === undefined ? .5 : m.link; o.mhp = o.hp = Math.round(e.mhp * (m.hp || .12)); o.dmg = e.dmg * (m.dmg || .8); o.asleep = false; o.seen = true;
      C.part(o.x, o.y, .8, 18, C.COL.gold, 2.5, .6); });
    LW.snd('roar'); return .8; };

  // allies with def.surrender give up the moment their master falls (Bram and Odile after Cinder): no loot, no xp, a white puff
  C.hooks.update.push(() => { const g = G(); if (!g.en) return; for (const e of g.en) if (!e.dead && e.def.surrender && e.master && e.master.dead) {
    e.dead = true; e.hp = 0; C.part(e.x, e.y, .8, 20, ['#ffffff', '#e0e0e8', '#a0a0b0'], 2.5, .6); C.text(e.x, e.y - .6, LW.t('fx.surrender'), '#ffffff', true); } });

  // ---------------------------------------------------------------- the bat familiar
  const bat = { x: 0, y: 0, z: 1.4, t: 0, on: false, zid: null };
  const has = () => { const g = G(); return g && g.p && g.prog && LW.Game.route && LW.Game.route() === 'b' && g.prog.flags.boss_b4boss && g.mode !== 'title'; };
  C.hooks.update.push(dt => { const g = G(), p = g.p; if (!p || !has()) { bat.on = false; return; }
    if (!bat.on || bat.zid !== g.zid) { bat.on = true; bat.zid = g.zid; bat.x = p.x - .8; bat.y = p.y - .8; }
    bat.t += dt; const a = bat.t * 1.3, tx = p.x + Math.cos(a) * 1.1 - .4, ty = p.y + Math.sin(a) * .7 - .4, k = Math.min(1, dt * 3.5);
    bat.x += (tx - bat.x) * k; bat.y += (ty - bat.y) * k; bat.z = 1.6 + Math.sin(bat.t * 4.2) * .18; });
  C.hooks.depth.push(dl => { if (!bat.on) return; const S = LW.SPR.npc_bat; if (!S) return;
    dl.push({ k: bat.x + bat.y + .05, fn: ctx => { const [sx, sy] = LW.World.w2s(bat.x, bat.y, bat.z), p = G().p, right = p && (p.x - p.y) < (bat.x - bat.y), fi = Math.floor(bat.t * 8) % S.f.length;
      ctx.drawImage((right ? S.ff : S.f)[fi], Math.round(sx) - (S.w >> 1), Math.round(sy) - S.h); } }); });
  LW.BSide = { bat };
})();
