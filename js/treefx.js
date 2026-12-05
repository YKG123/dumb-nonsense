'use strict';
// ============================================================ LW.TreeFx — behaviours of the v2 passive-tree mechanic nodes.
// Each is a ks_* flag (stat text in js/text/en.js `stat`, placed in js/data/tree.js). The kernel calls in here:
//   combat.js  hitEnemy -> vuln(e) (damage multiplier), onHit(e, d, crit, elem, o) · kill -> onKill(e)
//              hitPlayer -> onHurt(d, o, wardBroke), cheatDeath(p)
//   skills.js  K.hit -> ctxMult(sk) (live "more" multiplier) · K.cast -> isFree(sk), onCast(sk)
//   game.js    drinkFlask -> onFlask() · pickup gold -> onGold()
// Per-character live state is p.tf (never saved).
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
  // online: the looks below are sent to the other players (js/net.js 'F') and re-run there on my stand-in, where they hurt nothing
  const emit = (k, ...a) => { if (TF.emit && !C.phantom) TF.emit(k, a); };
  const arcFx = (a, b, col) => C.addFx({ x: b.x, y: b.y, dur: .18, ground(f, ctx) { LW.Skills.bolt(ctx, [a.x, a.y], [b.x, b.y], col); } });
  // a lightning bolt that leaps from a to b ({x,y}; pass an enemy to follow it) in a tall arc (an upside-down U): the head races
  // along the arc for `travel` s, onLand() fires when it touches down, then the whole arc crackles and flickers out
  const arcBolt = (a, b, onLand, travel = .2) => { const x0 = a.x, y0 = a.y, N = 14, H = 1.3 + Math.hypot(b.x - x0, b.y - y0) * .35;
    const pos = u => [x0 + (b.x - x0) * u, y0 + (b.y - y0) * u, .7 + H * Math.sin(Math.PI * u)];
    const fadeOf = f => f.landed ? 1 - (f.t - travel) / (f.dur - travel) : 1;
    C.addFx({ x: b.x, y: b.y, dur: travel + .25, landed: false,
      upd(f) { f.x = b.x; f.y = b.y; if (!f.landed && f.t >= travel) { f.landed = true; if (onLand) onLand(); C.part(b.x, b.y, .7, 8, COL.light, 2.5, .3); } return f.t < f.dur; },
      over(f, ctx) { const head = Math.min(1, f.t / travel), fade = fadeOf(f);
        if (fade < .5 && Math.random() > fade * 2) return;   // stutters out
        const n = Math.max(1, Math.ceil(N * head)); let [px, py] = LW.World.w2s(...pos(0));
        for (let i = 1; i <= n; i++) { const [bx, by] = LW.World.w2s(...pos(head * i / n)), end = i === n, x = bx + (end ? 0 : rnd(5, -5)), y = by + (end ? 0 : rnd(5, -5));
          LW.pline(ctx, px + 1, py, x + 1, y, COL.light[2]); LW.pline(ctx, px, py, x, y, i & 1 ? COL.light[0] : COL.light[1]); px = x; py = y; } },
      light(f) { LW.Light.add(...pos(Math.min(1, f.t / travel)), 34, COL.light[1], .8 * fadeOf(f)); } }); };
  // Thunderhead: a shocked enemy's corpse throws arcing bolts at up to 3 enemies nearby (10% of its Life each, 4% for rares).
  // With nobody in reach the bolts still leap out and ground themselves, so the keystone always reads.
  const discharge = e => { const dmg = e.mhp * (e.rar ? .04 : .1), R = 4.5;
    const near = C.enemiesIn(e.x, e.y, R).filter(o => o !== e && !(o.spawnT > 0)).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y)).slice(0, 3);
    C.part(e.x, e.y, .7, 10, COL.light, 2, .3); LW.snd('zap');
    emit('dis', e.x, e.y, near.map(o => [o.x, o.y]));
    for (const o of near) arcBolt(e, o, () => { if (o.dead) return; const l = Math.hypot(o.x - e.x, o.y - e.y) || 1; C.hitEnemy(o, dmg, { elem: 'light', kx: (o.x - e.x) / l, ky: (o.y - e.y) / l, quietSnd: true }); });
    for (let i = near.length; i < 2; i++) { const a = rnd(6.283), l = rnd(3, 1.5); arcBolt(e, { x: e.x + Math.cos(a) * l, y: e.y + Math.sin(a) * l }, null); } };

  // ---------------------------------------------------------- kernel hooks
  TF.vuln = e => { const r = raw(); let m = 1; if (r.ks_brittle && e.st.freeze > 0) m *= 1.3; if (e.hexT > G().t) m *= 1.15; return m; };
  TF.onHit = (e, d, crit, elem, o) => { const r = raw(), g = G(), st = P().st, A = Bal.AIL;
    // Arc Lash: a critical hit jumps to one more enemy (the jump itself is a plain number, so it cannot crit and jump again)
    if (r.ks_arcLash && crit && !o.arc) { const t = C.nearest(e.x, e.y, 5, e); if (t) { arcFx(e, t, COL.light); emit('arc', e.x, e.y, t.x, t.y, 'light'); C.hitEnemy(t, d * .35, { elem: 'light', arc: true }); } }
    if (e.dead || o.noAil) return;
    // Hoarlight Prism: lightning chills, cold may shock
    if (r.ks_prism) { if (elem === 'light') { e.st.chill = A.chillDur * (st.ailDurMult || st.durMult); e.chillAmt = Math.max(e.st.chill > 0 ? e.chillAmt || 0 : 0, Math.min(.7, A.chillSlow * (1 + (r.chillEffect || 0) / 100)) * (e.boss ? .5 : 1)); }
      else if (elem === 'cold' && Math.random() * 100 < A.shockChance + (r.shockChance || 0)) e.st.shock = A.shockDur * (st.ailDurMult || st.durMult); }
    // Absolute Zero: cold crits (or the freeze chance roll) briefly freeze bosses, then they are immune for 3 s
    if (r.ks_absoluteZero && e.boss && elem === 'cold' && e.st.freeze <= 0 && !(e.azImm > g.t) && (crit || Math.random() * 100 < (r.freezeChance || 0))) {
      e.st.freeze = .4; e.azImm = g.t + 3.4; C.text(e.x, e.y - .8, LW.t('msg.frozen'), '#8fd8f8'); C.part(e.x, e.y, .8, 16, COL.cold, 2, .5); } };
  TF.onKill = e => { const r = raw(), g = G(), s = S();
    // Wildfire Spread: the burn leaps to the two nearest enemies
    if (r.ks_wildfire && e.st.burn > 0 && e.st.burnDps > 0) { const near = C.enemiesIn(e.x, e.y, 3.5).filter(o => o !== e).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y)).slice(0, 2);
      for (const o of near) { if (o.st.burn <= 0 || o.st.burnDps < e.st.burnDps) o.st.burnDps = e.st.burnDps; o.st.burn = Bal.AIL.burnDur * (P().st.ailDurMult || P().st.durMult); arcFx(e, o, COL.fire); C.part(o.x, o.y, .5, 6, COL.fire, 1.5, .5, -3); emit('arc', e.x, e.y, o.x, o.y, 'fire'); } }
    // Thunderhead: shocked enemies discharge arcing bolts at their neighbours
    if (r.ks_overload && e.st.shock > 0) discharge(e);
    // Contagion: hex everything nearby
    if (r.ks_contagion) { let n = 0; for (const o of C.enemiesIn(e.x, e.y, 3)) if (o !== e) { o.hexT = g.t + 4; n++; } if (n) { C.addFx(C.ringFx(e.x, e.y, 3, COL.shadow[1], .4)); emit('ring', e.x, e.y, 3); } }
    if (r.ks_soulHarvest) { s.souls = Math.min(20, s.souls + 1); s.soulT = 10; TF.soulWisp(); } };   // (the others see the wisp through my Souls count)
  TF.onHurt = (d, o, wardBroke) => { const r = raw(), s = S(), p = P();
    if (!o.dot && r.ks_soulHarvest && s.souls > 0) s.souls = Math.max(0, s.souls - 5);
    if (r.ks_painBank && d > 0) s.bank = Math.min(p.st.maxLife * .5, s.bank + d * .25);
    if (p.hp <= 0) return;
    if (!o.dot && r.ks_frostNova && s.novaT <= 0) { s.novaT = 3; nova('cold', 1, 3); LW.snd('ice'); emit('nova', 'cold', 3, 'ice'); }
    if (wardBroke && r.ks_iceArmour && s.iceT <= 0) { s.iceT = 8; buff('tf_icearmour', 3, { moreTaken: -40 }, 'icon_buff_ward'); nova('cold', 1, 3); LW.snd('shatter'); emit('nova', 'cold', 3, 'shatter'); } };
  TF.cheatDeath = p => { const s = S(); if (!raw().ks_phoenix || s.phoenixT > 0) return false;
    s.phoenixT = 90; p.hp = Math.max(1, Math.round(p.st.maxLife * .3)); p.inv = 2; phoenix(); C.shake(.5); emit('phoenix'); return true; };
  const phoenix = () => { const p = P(); nova('fire', 3, 3.5, 3); C.addFx(LW.Skills.fx.explode(p.x, p.y, 2.6, 'fire')); LW.snd('roar'); C.text(p.x, p.y - .8, LW.t('tree.he_AK.name'), '#ffb040', true); };
  TF.ctxMult = sk => { const r = raw(), s = S(); let m = 1; if (r.ks_soulHarvest) m *= 1 + .02 * s.souls;
    if (r.ks_staticCharge && sk && !sk.primary && sk.dmg) m *= 1 + .03 * Math.floor(s.stat); return m; };
  TF.isFree = sk => !!(raw().ks_kindling && !sk.primary && sk.mana && S().casts % 4 === 3);
  TF.onCast = sk => { if (sk.primary) return; const r = raw(), s = S(), p = P();
    if (sk.mana) s.casts++;
    if (r.ks_staticCharge && sk.dmg && s.stat >= 1) { if (s.stat >= 10) C.part(p.x, p.y, .7, Math.round(s.stat), COL.light, 3, .3); s.stat = 0; }
    if (r.ks_painBank && s.bank >= 1) { const R = 3.5 * p.st.areaMult; C.aoe(p.x, p.y, R, s.bank * 3, { elem: 'shadow', kb: 2 }); bankLook(R); emit('bank', R); s.bank = 0; } };
  const bankLook = R => { const p = P(); C.addFx(C.ringFx(p.x, p.y, R, COL.blood[1], .5)); C.part(p.x, p.y, .6, 24, COL.blood, 4, .6); LW.snd('dark'); };
  TF.onFlask = () => { if (raw().ks_hearthGuard) buff('tf_hearthguard', 4, { moreTaken: -30 }, 'icon_buff_flask'); };
  TF.onGold = () => { if (!raw().ks_goldenTouch) return; const p = P(); C.heal(p.st.maxLife * .02, true); p.mp = Math.min(p.st.maxMana, p.mp + p.st.maxMana * .02); };

  // the same looks, re-run for another player (js/net.js: inside C.asPhantom, so P() is their stand-in and nothing they do counts)
  TF.look = {
    nova: (elem, r, snd) => { nova(elem, 0, r); if (snd) LW.snd(snd); },
    phoenix, bank: R => bankLook(R),
    arc: (ax, ay, bx, by, el) => arcFx({ x: ax, y: ay }, { x: bx, y: by }, COL[el] || COL.light),
    ring: (x, y, r) => C.addFx(C.ringFx(x, y, r, COL.shadow[1], .4)),
    dis: (x, y, L) => { C.part(x, y, .7, 10, COL.light, 2, .3); LW.snd('zap'); for (const [bx, by] of L) arcBolt({ x, y }, { x: bx, y: by }, null); },
    cinder: (x, y, r) => C.zone({ friendly: true, cinder: 1, x, y, r, dur: 2, tick: 99, hit: 0, elem: 'fire', col: '#ff7030' }) };

  // ---------------------------------------------------------- per frame (play mode only)
  C.hooks.update.push(dt => { const g = G(), p = g.p; if (!p || !p.st || p.hp <= 0) return; const r = p.st.raw, s = S();
    for (const k of ['novaT', 'iceT', 'phoenixT']) if (s[k] > 0) s[k] -= dt;
    if (s.souls > 0 && (s.soulT -= dt) <= 0) s.souls = 0;
    if (!r.ks_soulHarvest) s.souls = 0; if (!r.ks_painBank) s.bank = 0;
    // Static Step: two seconds of walking fills it
    if (r.ks_staticCharge) { if (p.moving) { const was = s.stat; s.stat = Math.min(20, s.stat + dt * 10); if (s.stat >= 20 && was < 20) C.part(p.x, p.y, .7, 10, COL.light, 2, .3); } if (s.stat >= 20 && Math.random() < dt * 8) C.part(p.x, p.y, .7, 1, COL.light, 2.5, .2); } else s.stat = 0;
    // Cinderwalker: embers behind you while you move (at most 10 patches)
    if (r.ks_cinderTrail && p.moving && (s.trailT -= dt) <= 0) { s.trailT = .3; const prim = LW.SKILLS[p.bar[0]] || { dmg: 1 }, hit = Bal.skillHit(Object.assign({}, prim, { elem: 'fire', tags: ['area', 'dot'] }), p.st, null, .35);
      const mine = g.fx.filter(f => f.cinder); if (mine.length >= 10) g.fx.splice(g.fx.indexOf(mine[0]), 1);
      C.zone({ friendly: true, cinder: 1, x: p.x, y: p.y, r: .9 * p.st.areaMult, dur: 2, tick: .5, hit, elem: 'fire', col: '#ff7030' }); emit('cinder', p.x, p.y, .9 * p.st.areaMult); }
    // hexed enemies smoke a little
    for (const e of g.en) if (e.hexT > g.t && !e.dead && Math.random() < dt * 4) C.part(e.x, e.y, .8, 1, COL.shadow, .6, .6, -2); });

  // ---------------------------------------------------------- Static Step: you turn electric — tiny arcs crackle on your body,
  // more often the more Static you hold (about 1/s at 1, 14/s at 20). Each spark lives ~0.1s and is drawn just in front of her.
  // Online the other witches show theirs too: their Souls / Static counts ride on their state (js/net.js 'st' tf -> av.tfs / av.tfc)
  // bodies that show Souls / Static here: me + the other players in this area -> { w (the body), x, y (where it is drawn), souls, stat }
  const bodies = () => { const p = P(), out = []; if (p && p.st && p.hp > 0 && G().mode !== 'dead') { const r = p.st.raw, s = S(); out.push({ w: p, x: p.x, y: p.y, souls: r.ks_soulHarvest ? s.souls : 0, stat: r.ks_staticCharge ? s.stat : 0 }); }
    if (LW.Net && LW.Net.on) for (const av of LW.Net.avatarsHere()) if (!av.dead) out.push({ w: av, x: av.rx, y: av.ry, souls: av.tfs || 0, stat: av.tfc || 0 });
    return out; };
  const at = w => w.remote ? [w.rx, w.ry] : [w.x, w.y];
  TF.bodies = bodies;
  const sparks = [];
  C.hooks.update.push(dt => { for (let i = sparks.length - 1; i >= 0; i--) if ((sparks[i].l -= dt) <= 0) sparks.splice(i, 1);
    for (const b of bodies()) { const st = b.stat; if (st < 1) continue;
      if (Math.random() < dt * (.5 + st * .68)) { const a = rnd(6.283), r = rnd(.22);
        sparks.push({ w: b.w, dx: Math.cos(a) * r, dy: Math.sin(a) * r, z: rnd(1.25, .15), ang: rnd(6.283), len: rnd(7, 3), l: rnd(.13, .06) }); } } });
  C.hooks.depth.push(dl => { const g = G(); if (!g || g.mode === 'dead' || !sparks.length) return;
    for (const w of new Set(sparks.map(k => k.w))) { const [wx, wy] = at(w);
    dl.push({ k: wx + wy + .01, wx, wy, fn: ctx => { for (const k of sparks) { if (k.w !== w) continue;
      let [x, y] = LW.World.w2s(wx + k.dx, wy + k.dy, k.z); const cx = Math.cos(k.ang), cy = Math.sin(k.ang);
      for (let j = 1; j <= 3; j++) { const d = k.len * j / 3, nx = x + cx * k.len / 3 + (j < 3 ? rnd(2, -2) : 0) * -cy, ny = y + cy * k.len / 3 + (j < 3 ? rnd(2, -2) : 0) * cx;
        LW.pline(ctx, x, y, nx, ny, j & 1 ? COL.light[0] : COL.light[1]); x = nx; y = ny; } } } }); } });

  // ---------------------------------------------------------- Soul Harvest: hitodama -- little purple soul-flames (a teardrop head
  // with a wavy tail) drift up off you and fade. One rises for every Soul gained, and a few idle ones while you hold Souls
  // (about 1 every 3 s at 1 Soul, 2-3 a second at 20). Kept small and see-through so it never hides the fight.
  const wisps = [];
  TF.soulWisp = (b = P()) => { if (!b || wisps.length > 40) return; const [x, y] = at(b); wisps.push({ x: x + rnd(.35, -.35), y: y + rnd(.35, -.35), z: rnd(1, .4), t: 0, l: rnd(1.6, 1.1), ph: rnd(6.283), dx: rnd(6, -6) }); };
  C.hooks.update.push(dt => { for (let i = wisps.length - 1; i >= 0; i--) if ((wisps[i].t += dt) >= wisps[i].l) wisps.splice(i, 1);
    for (const b of bodies()) { const n = b.souls;
      if (b.w.remote) { if (n > (b.w.tfs0 || 0)) TF.soulWisp(b.w); b.w.tfs0 = n; }   // another witch reaped a soul: the same rising wisp
      if (n > 0 && Math.random() < dt * (.25 + n * .12)) TF.soulWisp(b.w); } });
  C.hooks.depth.push(dl => { const g = G(); if (!g || g.mode === 'dead' || !wisps.length) return;
    for (const w of wisps) dl.push({ k: w.x + w.y + .6, wx: w.x, wy: w.y, fn: ctx => { const u = w.t / w.l, a = Math.min(1, w.t * 5) * (1 - u * u);
      let [x, y] = LW.World.w2s(w.x, w.y, w.z); y -= u * 34; x += Math.sin(w.ph + w.t * 3) * 2 + w.dx * u; x = Math.round(x); y = Math.round(y);
      // the tail: hangs below the head, thinning, and swishes the other way
      for (let k = 1; k <= 6; k++) { const tx = x + Math.round(Math.sin(w.ph + w.t * 6 - k * .8) * (k * .5)), ty = y + 1 + k, wd = k < 3 ? 2 : 1;
        ctx.globalAlpha = a * (1 - k / 7); ctx.fillStyle = k < 3 ? '#c8a8ff' : '#9a70f0'; ctx.fillRect(tx - (wd >> 1), ty, wd, 1); }
      ctx.globalAlpha = a * .35; LW.disc(ctx, x, y, 3, '#a878ff'); ctx.globalAlpha = a; LW.disc(ctx, x, y, 2, '#d8c0ff');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, y - 1, 1, 1); ctx.globalAlpha = 1; } }); });

  // ---------------------------------------------------------- HUD: live counters next to the buff icons (Souls, Static, stored pain)
  TF.hud = () => { const p = P(); if (!p || !p.st) return []; const r = p.st.raw, s = S(), out = [];
    if (r.ks_soulHarvest && s.souls > 0) out.push({ t: LW.t('ui.hud.souls', { n: s.souls }), c: '#b88ae8' });
    if (r.ks_staticCharge && s.stat >= 1) out.push({ t: LW.t('ui.hud.static', { n: Math.floor(s.stat) }), c: '#f8ec70' });
    if (r.ks_painBank && s.bank >= 1) out.push({ t: LW.t('ui.hud.pain', { n: Math.round(s.bank) }), c: '#ff8a80' });
    if (r.ks_kindling && S().casts % 4 === 3) out.push({ t: LW.t('ui.hud.freeCast'), c: '#ffb060' });
    return out; };
})();
