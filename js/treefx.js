'use strict';
// ============================================================ LW.TreeFx — behaviours of the v2 passive-tree mechanic nodes.
// Each is a ks_* flag (stat text in js/text/en.js `stat`, placed in js/data/tree.js). The kernel calls in here:
//   combat.js  hitEnemy -> vuln(e) (damage multiplier), onHit(e, d, crit, elem, o) · kill -> onKill(e)
//              hitPlayer -> onHurt(d, o, wardBroke), cheatDeath(p)
//   skills.js  K.hit -> ctxMult(sk) (live "more" multiplier) · K.cast -> isFree(sk), onCast(sk)
//   game.js    drinkFlask -> onFlask() · pickup gold -> onGold()
// Per-character live state is p.tf (never saved). Tree moths are Lantern Wisps with w.tmp set ('swarm' | 'grave') and w.life.
// Not modelled by LW.DpsLab (they are situational); tools/check_build.js only checks that every flag is placed and has text.
(function () {
  const C = LW.Combat, Bal = LW.Bal, COL = C.COL, rnd = LW.rnd;
  const G = () => LW.G, P = () => LW.G.p, raw = () => P().st.raw;
  const TF = LW.TreeFx = {};
  const S = () => { const p = P(); return p.tf || (p.tf = { stat: 0, souls: 0, soulT: 0, bank: 0, casts: 0, novaT: 0, iceT: 0, phoenixT: 0, mothT: 0, trailT: 0 }); };
  TF.state = S;

  // ---------------------------------------------------------- helpers
  // a "standard" spell hit at the player's level, scaled by their damage stats for that element (n = multiple of a standard hit)
  const std = (elem, n) => Bal.skillHit({ dmg: n, elem, tags: ['area'], primary: false }, P().st, null);
  const nova = (elem, n, r, kb = 2) => { const p = P(), R = r * P().st.areaMult; C.aoe(p.x, p.y, R, std(elem, n), { elem, kb });
    C.addFx(C.ringFx(p.x, p.y, R, COL[elem][1], .45)); C.part(p.x, p.y, .5, Math.round(14 * R), COL[elem], 3 * R, .6, 2); };
  const buff = (id, t, stats, icon) => { const p = P(); p.buffs = p.buffs.filter(b => b.id !== id); p.buffs.push({ id, t, max: t, stats, icon }); LW.Game.recalc(); };
  const arcFx = (a, b, col) => C.addFx({ x: b.x, y: b.y, dur: .18, ground(f, ctx) { LW.Skills.bolt(ctx, [a.x, a.y], [b.x, b.y], col); } });
  const addMoth = (x, y, kind, cap) => { const K = LW.Skills, mine = K.wisps.filter(w => w.tmp === kind); if (mine.length >= cap) K.wisps.splice(K.wisps.indexOf(mine[0]), 1);
    K.wisps.push({ sk: Object.assign({ id: 'wisps' }, LW.SKILLS.wisps), x, y, z: 1, t: rnd(1), a: rnd(6.28), ph: rnd(6.28), tmp: kind, life: 8 });
    C.part(x, y, .8, 10, kind === 'grave' ? COL.shadow : COL.gold, 2, .5); };

  // ---------------------------------------------------------- kernel hooks
  TF.vuln = e => { const r = raw(); let m = 1; if (r.ks_brittle && e.st.freeze > 0) m *= 1.3; if (e.hexT > G().t) m *= 1.15; return m; };
  TF.onHit = (e, d, crit, elem, o) => { const r = raw(), g = G(), st = P().st, A = Bal.AIL;
    // Arc Lash: a critical hit jumps to one more enemy (the jump itself is a plain number, so it cannot crit and jump again)
    if (r.ks_arcLash && crit && !o.arc) { const t = C.nearest(e.x, e.y, 5, e); if (t) { arcFx(e, t, COL.light); C.hitEnemy(t, d * .35, { elem: 'light', arc: true }); } }
    if (e.dead || o.noAil) return;
    // Hoarlight Prism: lightning chills, cold may shock
    if (r.ks_prism) { if (elem === 'light') { e.st.chill = A.chillDur * st.durMult; e.chillAmt = Math.max(e.st.chill > 0 ? e.chillAmt || 0 : 0, Math.min(.7, A.chillSlow * (1 + (r.chillEffect || 0) / 100)) * (e.boss ? .5 : 1)); }
      else if (elem === 'cold' && Math.random() * 100 < A.shockChance + (r.shockChance || 0)) e.st.shock = A.shockDur * st.durMult; }
    // Absolute Zero: cold crits (or the freeze chance roll) briefly freeze bosses, then they are immune for 3 s
    if (r.ks_absoluteZero && e.boss && elem === 'cold' && e.st.freeze <= 0 && !(e.azImm > g.t) && (crit || Math.random() * 100 < (r.freezeChance || 0))) {
      e.st.freeze = .4; e.azImm = g.t + 3.4; C.text(e.x, e.y - .8, LW.t('msg.frozen'), '#8fd8f8'); C.part(e.x, e.y, .8, 16, COL.cold, 2, .5); } };
  TF.onKill = e => { const r = raw(), g = G(), s = S();
    // Wildfire Spread: the burn leaps to the two nearest enemies
    if (r.ks_wildfire && e.st.burn > 0 && e.st.burnDps > 0) { const near = C.enemiesIn(e.x, e.y, 3.5).filter(o => o !== e).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y)).slice(0, 2);
      for (const o of near) { if (o.st.burn <= 0 || o.st.burnDps < e.st.burnDps) o.st.burnDps = e.st.burnDps; o.st.burn = Bal.AIL.burnDur * P().st.durMult; arcFx(e, o, COL.fire); C.part(o.x, o.y, .5, 6, COL.fire, 1.5, .5, -3); } }
    // Thunderhead: shocked enemies discharge (like Funeral Pyre)
    if (r.ks_overload && e.st.shock > 0) { C.addFx(C.ringFx(e.x, e.y, 2.2, COL.light[1], .35)); C.part(e.x, e.y, .6, 18, COL.light, 4, .3); LW.snd('zap'); C.aoe(e.x, e.y, 2.2, e.mhp * (e.rar ? .04 : .1), { elem: 'light', kb: 2, quietSnd: true }); }
    // Contagion: hex everything nearby
    if (r.ks_contagion) { let n = 0; for (const o of C.enemiesIn(e.x, e.y, 3)) if (o !== e) { o.hexT = g.t + 4; n++; } if (n) C.addFx(C.ringFx(e.x, e.y, 3, COL.shadow[1], .4)); }
    if (r.ks_soulHarvest) { s.souls = Math.min(20, s.souls + 1); s.soulT = 10; }
    if (r.ks_gravecall && (e.rar >= 2 || e.boss || Math.random() < .15)) addMoth(e.x, e.y, 'grave', 6); };
  TF.onHurt = (d, o, wardBroke) => { const r = raw(), s = S(), p = P();
    if (!o.dot && r.ks_soulHarvest && s.souls > 0) s.souls = Math.max(0, s.souls - 5);
    if (r.ks_painBank && d > 0) s.bank = Math.min(p.st.maxLife * .5, s.bank + d * .25);
    if (p.hp <= 0) return;
    if (!o.dot && r.ks_frostNova && s.novaT <= 0) { s.novaT = 3; nova('cold', 1, 3); LW.snd('ice'); }
    if (wardBroke && r.ks_iceArmour && s.iceT <= 0) { s.iceT = 8; buff('tf_icearmour', 3, { moreTaken: -40 }, 'icon_buff_ward'); nova('cold', 1, 3); LW.snd('shatter'); } };
  TF.cheatDeath = p => { const s = S(); if (!raw().ks_phoenix || s.phoenixT > 0) return false;
    s.phoenixT = 90; p.hp = Math.max(1, Math.round(p.st.maxLife * .3)); p.inv = 2; nova('fire', 3, 3.5, 3); C.addFx(LW.Skills.fx.explode(p.x, p.y, 2.6, 'fire'));
    C.shake(.5); LW.snd('roar'); C.text(p.x, p.y - .8, LW.t('tree.he_AK.name'), '#ffb040', true); return true; };
  TF.ctxMult = sk => { const r = raw(), s = S(); let m = 1; if (r.ks_soulHarvest) m *= 1 + .02 * s.souls;
    if (r.ks_staticCharge && sk && !sk.primary && sk.dmg) m *= 1 + .03 * Math.floor(s.stat); return m; };
  TF.isFree = sk => !!(raw().ks_kindling && !sk.primary && sk.mana && S().casts % 4 === 3);
  TF.onCast = sk => { if (sk.primary) return; const r = raw(), s = S(), p = P();
    if (sk.mana) s.casts++;
    if (r.ks_staticCharge && sk.dmg && s.stat >= 1) { if (s.stat >= 10) C.part(p.x, p.y, .7, Math.round(s.stat), COL.light, 3, .3); s.stat = 0; }
    if (r.ks_painBank && s.bank >= 1) { const R = 3.5 * p.st.areaMult; C.aoe(p.x, p.y, R, s.bank * 3, { elem: 'shadow', kb: 2 }); C.addFx(C.ringFx(p.x, p.y, R, COL.blood[1], .5)); C.part(p.x, p.y, .6, 24, COL.blood, 4, .6); LW.snd('dark'); s.bank = 0; } };
  TF.onFlask = () => { if (raw().ks_hearthGuard) buff('tf_hearthguard', 4, { moreTaken: -30 }, 'icon_buff_flask'); };
  TF.onGold = () => { if (!raw().ks_goldenTouch) return; const p = P(); C.heal(p.st.maxLife * .02, true); p.mp = Math.min(p.st.maxMana, p.mp + p.st.maxMana * .02); };

  // ---------------------------------------------------------- per frame (play mode only)
  C.hooks.update.push(dt => { const g = G(), p = g.p; if (!p || !p.st || p.hp <= 0) return; const r = p.st.raw, s = S(), K = LW.Skills;
    for (const k of ['novaT', 'iceT', 'phoenixT']) if (s[k] > 0) s[k] -= dt;
    if (s.souls > 0 && (s.soulT -= dt) <= 0) s.souls = 0;
    if (!r.ks_soulHarvest) s.souls = 0; if (!r.ks_painBank) s.bank = 0;
    // Static Step: two seconds of walking fills it
    if (r.ks_staticCharge) { if (p.moving) { const was = s.stat; s.stat = Math.min(20, s.stat + dt * 10); if (s.stat >= 20 && was < 20) C.part(p.x, p.y, .7, 10, COL.light, 2, .3); } if (s.stat >= 20 && Math.random() < dt * 8) C.part(p.x, p.y, .7, 1, COL.light, 2.5, .2); } else s.stat = 0;
    // Cinderwalker: embers behind you while you move (at most 10 patches)
    if (r.ks_cinderTrail && p.moving && (s.trailT -= dt) <= 0) { s.trailT = .3; const prim = LW.SKILLS[p.bar[0]] || { dmg: 1 }, hit = Bal.skillHit(Object.assign({}, prim, { elem: 'fire', tags: ['area', 'dot'] }), p.st, null, .35);
      const mine = g.fx.filter(f => f.cinder); if (mine.length >= 10) g.fx.splice(g.fx.indexOf(mine[0]), 1);
      C.zone({ friendly: true, cinder: 1, x: p.x, y: p.y, r: .9 * p.st.areaMult, dur: 2, tick: .5, hit, elem: 'fire', col: '#ff7030' }); }
    // Moth Swarm: a moth every 3 s, four at most
    if (r.ks_mothSwarm && (s.mothT -= dt) <= 0) { s.mothT = 3; addMoth(p.x, p.y, 'swarm', 4); }
    for (let i = K.wisps.length - 1; i >= 0; i--) { const w = K.wisps[i]; if (w.tmp && (w.life -= dt) <= 0) { C.part(w.x, w.y, 1, 8, w.tmp === 'grave' ? COL.shadow : COL.gold, 1.5, .4); K.wisps.splice(i, 1); } }
    // hexed enemies smoke a little
    for (const e of g.en) if (e.hexT > g.t && !e.dead && Math.random() < dt * 4) C.part(e.x, e.y, .8, 1, COL.shadow, .6, .6, -2); });

  // ---------------------------------------------------------- HUD: live counters next to the buff icons (Souls, Static, stored pain)
  TF.hud = () => { const p = P(); if (!p || !p.st) return []; const r = p.st.raw, s = S(), out = [];
    if (r.ks_soulHarvest && s.souls > 0) out.push({ t: LW.t('ui.hud.souls', { n: s.souls }), c: '#b88ae8' });
    if (r.ks_staticCharge && s.stat >= 1) out.push({ t: LW.t('ui.hud.static', { n: Math.floor(s.stat) }), c: '#f8ec70' });
    if (r.ks_painBank && s.bank >= 1) out.push({ t: LW.t('ui.hud.pain', { n: Math.round(s.bank) }), c: '#ff8a80' });
    if (r.ks_kindling && S().casts % 4 === 3) out.push({ t: LW.t('ui.hud.freeCast'), c: '#ffb060' });
    return out; };
})();
