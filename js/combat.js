'use strict';
// ============================================================ LW.Combat — combat kernel
// Owns: enemies (G.en), projectiles (G.pr), particles (G.pt), effects (G.fx), ground drops (G.drops), floating text (G.txt).
// Does NOT own: enemy brains (LW.AI, js/ai.js), boss scripts (LW.Boss, js/bosses.js), player skills (LW.Skills, js/skills.js).
// Those modules build on the primitives here: spawnEnemy, shoot, aoe, enemyAoe, telegraph, addFx, part, hitEnemy, hitPlayer.
(function () {
  const { clamp, rnd, hash } = LW, Bal = LW.Bal;
  const C = LW.Combat = {};
  // colour triplets for particles
  const COL = C.COL = { gold: ['#fff8d0', '#f8e060', '#f0a030'], fire: ['#ffd0a0', '#ff7030', '#c82820'], cold: ['#f0fcff', '#8fd8f8', '#4a90c8'], light: ['#ffffe0', '#f8ec70', '#b8a0f0'], shadow: ['#e0c8ff', '#9a6ad8', '#4a2a7a'], phys: ['#f0e8d8', '#b8b0a0', '#6a6258'], blood: ['#ff8a80', '#c82838', '#6a1020'], green: ['#d0ffc0', '#58d040', '#2a8a30'], teal: ['#d0fff4', '#7fe0d0', '#3fa89c'] };
  C.hooks = { update: [], ground: [], depth: [], lights: [], over: [] };   // other modules may push (dt)=>{} / (ctx)=>{} / (dl)=>{} callbacks
  const G = () => LW.G, Wd = () => LW.World.cur, w2s = (x, y) => LW.World.w2s(x, y);
  let uid = 1;

  C.reset = () => { const g = G(); g.en = []; g.pr = []; g.pt = []; g.fx = []; g.drops = []; g.txt = []; g.boss = null; };

  // ---------------------------------------------------------- online co-op: who an enemy is fighting (js/net.js)
  // On the HOST an enemy may be fighting another player (an avatar: a stand-in body kept where that player is, av.remote = true).
  // C.withTarget(av, fn) runs fn with G().p = av and C.hitPlayer sending the damage to that player, so brains / boss moves written
  // against "the player" fight whoever they picked. Effects added meanwhile (C.addFx) remember the target and run their updates
  // against it too (a boss's laser keeps tracking the player it was aimed at). C.realP() / C.realHit() = the local witch, always.
  // On a GUEST the enemies are mirrors of the host's (e.mirror): no brains, the host's snapshots move them, hits are reported.
  C.tgt = null; let real = null;
  C.withTarget = (av, fn) => { if (!av || !av.remote) return fn(); const g = G(), outer = !real, p0 = g.p, h0 = C.hitPlayer, t0 = C.tgt;
    if (outer) real = { p: p0, hit: h0 }; g.p = av; C.hitPlayer = av.hurt; C.tgt = av;
    try { return fn(); } finally { g.p = p0; C.hitPlayer = h0; C.tgt = t0; if (outer) real = null; } };
  C.realP = () => real ? real.p : (LW.Minions && LW.Minions.realP) || G().p;
  C.realHit = () => real ? real.hit : (LW.Minions && LW.Minions.hitPlayer0) || C.hitPlayer;
  const NET = () => LW.Net && LW.Net.on ? LW.Net : null;
  // C.asPhantom(ph, fn): online, another player's spell is re-run HERE for its look only (js/net.js): G().p = ph.p (a stand-in with their
  // position and stats), and nothing it does counts - no damage, healing, ailments, curses, broken props; shots are ghosts. Effects,
  // shots and skill timers made meanwhile remember the phantom and keep running as one (their later bursts are looks only too).
  C.phantom = null;
  C.asPhantom = (ph, fn) => { if (!ph) return fn(); const g = G(), p0 = g.p, h0 = C.phantom, K = LW.Skills, act = K.active; g.p = ph.p; C.phantom = ph; K.active = [];
    try { return fn(); } finally { for (const a of K.active) { if (!a.ph) a.ph = ph; act.push(a); } K.active = act; g.p = p0; C.phantom = h0; } };
  // C.enemyCtx > 0 while monster code runs (brains, boss moves, their effects, death blasts): effects added then are tagged f._en,
  // so the host can record what they draw for the guests (js/net.js)
  C.enemyCtx = 0;
  const asEnemy = fn => { C.enemyCtx++; try { return fn(); } finally { C.enemyCtx--; } };

  // ---------------------------------------------------------- helpers
  C.blocked = (x, y, r) => Wd().blocked(x, y, r);
  // already overlapping a wall (spawned against it, shoved by a move): use the biggest body that fits HERE so it can walk out instead of freezing
  C.moveEnt = (e, dx, dy, r) => { let mv = 0; const w = Wd(); if (r > .05 && w.blocked(e.x, e.y, r)) { let f = 0; for (const k of [.75, .5, .3, .1]) if (!w.blocked(e.x, e.y, r * k)) { f = r * k; break; } r = f; } if (!w.blocked(e.x + dx, e.y, r)) { e.x += dx; mv += Math.abs(dx); } if (!w.blocked(e.x, e.y + dy, r)) { e.y += dy; mv += Math.abs(dy); } return mv; };
  // terraces (js/elev.js): a wall is .9 above its OWN ground; a cliff blocks when it rises more than ~a level above the shot's base
  // (shots climb one-level ledges, sail off higher ground and sink to the ground below)
  const CLIMB = 1.1, wallAt = (w, x, y, zb) => { const g = w.gz(x, y); return w.hgt(x, y) - g > .9 || g > zb + CLIMB; };
  C.los = (x0, y0, x1, y1) => { const w = Wd(), d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d * 3); let zb = w.gz ? w.gz(x0, y0) : 0;
    for (let i = 1; i < n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; if (w.gz) { if (wallAt(w, x, y, zb)) return false; zb = w.gz(x, y); } else if (w.hgt(x, y) > 0.9) return false; } return true; };
  C.projBase = q => { const w = Wd(); return w.gz && q.zb !== undefined ? q.zb - w.gz(q.x, q.y) : 0; };   // draw offset of a shot gliding off a ledge
  C.part = (x, y, z, n, c, sp = 2, life = .5, grav = 0) => { const pt = G().pt; if (pt.length > 700) n = Math.ceil(n / 4); for (let i = 0; i < n; i++) { const a = rnd(6.283), v = rnd(sp); pt.push({ x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rnd(2.5, -.5) * sp * .4, l: life * rnd(1, .5), c: c[(Math.random() * c.length) | 0], g: grav }); } };
  C.text = (x, y, s, c, big) => { const t = G().txt; if (t.length > 60) t.shift(); t.push({ x: x + rnd(.3, -.3), y, t: .8, s: String(s), c, big }); };
  C.nearest = (x, y, maxd = 12, skip) => { let b = null, bd = maxd; for (const e of G().en) { if (e.dead || e.hide || e.asleep && !e.seen || e === skip || (skip && skip.has && skip.has(e))) continue; const d = Math.hypot(e.x - x, e.y - y) - e.r; if (d < bd) { bd = d; b = e; } } return b; };
  C.enemiesIn = (x, y, r) => G().en.filter(e => !e.dead && !e.hide && Math.hypot(e.x - x, e.y - y) < r + e.r);
  C.shake = (v) => { if (LW.opts.shake) G().shake = Math.max(G().shake, v); };

  // ---------------------------------------------------------- enemies
  // spawnEnemy(id, x, y, lvl, rar=0, opts) -> e      rar: 0 normal, 1 magic, 2 rare, 3 boss
  C.spawnEnemy = (id, x, y, lvl, rar = 0, o = {}) => {
    const def = LW.ENEMIES[id] || LW.BOSSES[id]; if (!def) { console.error('unknown enemy ' + id); return null; }
    const boss = !!def.boss || rar === 3; if (boss) rar = 3;
    // failsafe: never spawn on ground the body can't stand on (a pit, a wall, a fountain basin) -- phasers walk through walls, leave them
    // bosses: their WHOLE body must fit (a .85 ram half in a rock never moves again) on ground reachable from the entry (not an island / cut-off ledge)
    { const Z = Wd(), R0 = (def.r || .32) * Bal.RAR.size[rar], rr = boss ? Math.min(1.2, R0) : Math.min(.45, R0);
      if (Z && Z.nearestOpen && def.ai !== 'phaser' && (Z.blocked(x, y, rr) || (boss && Z.reachAt && !Z.reachAt(x, y)))) {
        let q = null; if (boss) for (const t of [rr, rr * .75, .45]) if ((q = Z.nearestOpen(x, y, t, true))) break;
        if (!q && !(boss && !Z.blocked(x, y, .45))) q = Z.nearestOpen(x, y, Math.min(.45, rr)); if (q) { x = q.x; y = q.y; } } }   // a boss with no better spot nearby stays put (moveEnt walks it out), never a random spot
    const cyc = 1;
    const mhp = Math.round((boss ? Bal.bossLife(lvl) : Bal.mLife(lvl) * Bal.RAR.life[rar]) * (def.hp || 1) * (o.hpMult || 1) * cyc);
    const e = { uid: uid++, id, def, x, y, lvl, rar, boss, hp: mhp, mhp, dmg: Bal.mDmg(lvl) * (def.dmg || 1) * Bal.RAR.dmg[rar] * (1 + 0.1 * (cyc - 1) / 0.25), sp: def.sp || 1.6, r: (def.r || .32) * Bal.RAR.size[rar],
      res: Object.assign({}, def.res), fl: 0, kx: 0, ky: 0, st: { burn: 0, burnDps: 0, chill: 0, freeze: 0, shock: 0 }, asleep: !o.awake, seen: !!o.awake, spawnT: o.spawnT || 0, ph: rnd(6.283), face: 1, ai: {}, mods: [], minion: !!o.minion, noLoot: !!o.noLoot, dead: false };
    if (LW.Maps) LW.Maps.onSpawn(e);                                                 // maps: veiled sprite + map modifiers
    if (rar === 1 || rar === 2) LW.AI && LW.AI.applyMods && LW.AI.applyMods(e);   // monster affixes for magic/rare
    if (NET()) NET().scaleEnemy(e);                                                 // online: more life / damage per extra player
    G().en.push(e); if (boss && !def.mini) G().boss = e; else if (boss && !G().boss) G().boss = e;
    LW.AI && LW.AI.init && LW.AI.init(e);
    return e;
  };
  // hitEnemy(e, hit, opts) -> damage dealt.  hit = Bal.skillHit(...) result (rolled here) OR a plain number (fixed damage, give opts.elem)
  // opts: {elem, mult, kx, ky (knockback impulse), noAil, noLeech, quiet (no number), src}
  // ks_ghostsight (shadow wing, sh_EN): your hits reach enemies that have phased out (ai 'phaser' fades), and you see them better
  C.ghostsight = () => { const p = G().p; return !!(p && p.st && p.st.raw && p.st.raw.ks_ghostsight); };
  C.hitEnemy = (e, hit, o = {}) => {
    if (!e || e.dead || C.phantom) return 0; const g = G(), p = g.p, st = p.st, raw = st.raw, A = Bal.AIL;
    let d, crit = false; const elem = o.elem || (hit && hit.elem) || 'fire';
    if (typeof hit === 'number') d = hit; else { const r = Bal.roll(hit); d = r.dmg; crit = r.crit; }
    d *= (o.mult || 1) * (1 - clamp(e.res[elem] || 0, -100, 90) / 100); if (e.st.shock > 0) d *= 1 + A.shockAmp * (1 + (raw.shockEffect || 0) / 100); if (e.vuln) d *= e.vuln;
    if (LW.TreeFx) d *= LW.TreeFx.vuln(e);   // tree mechanics: Brittle Bones (frozen), Contagion (hexed)
    if (e.curses && LW.Skills.curseVuln) d *= LW.Skills.curseVuln(e, o);   // Doom Mark, Hound's Mark (o.minion: a minion's hit)
    if (e.invuln && !(e.faded && C.ghostsight())) { C.text(e.x, e.y, LW.t('msg.immune'), '#a0a0b0'); return 0; }   // ks_ghostsight (tree sh_EN): phased ghosts can be hit
    d = Math.max(1, Math.round(d)); e.hp -= d; e.fl = .12; e.lastHit = g.t; e.by = null;   // e.by: who hit it last online (a peer id; null = this machine's witch) -> who gets the on-kill effects
    // linked health (Grasp hands, Vael's doubles, Yselde's congregation): part of the damage also lands on the boss, even through its shield
    if (e.link && !e.link.dead) { const L = e.link, ld = Math.max(1, Math.round(d * (e.linkMul === undefined ? 1 : e.linkMul))); L.hp -= ld; L.fl = .12; L.lastHit = g.t; L.by = null; if (L.hp <= 0) C.kill(L, elem); }
    if (e.asleep) C.wake(e);
    const kb = e.boss ? 0.08 : (e.def.heavy ? 0.4 : 1); if (o.kx || o.ky) { e.kx += (o.kx || 0) * kb; e.ky += (o.ky || 0) * kb; }
    if (!o.noAil && !e.dead) {
      if (elem === 'fire' && Math.random() * 100 < A.burnChance + (raw.igniteChance || 0)) { const dps = d * A.burnPct * (1 + ((raw.incDot || 0) + (raw.incFire || 0) * .5) / 100) * (st.burnMult || 1); if (dps > e.st.burnDps || e.st.burn <= 0) e.st.burnDps = dps; e.st.burn = A.burnDur * (st.ailDurMult || st.durMult); }
      else if (elem === 'cold') { e.st.chill = A.chillDur * (st.ailDurMult || st.durMult); e.chillAmt = Math.min(.7, A.chillSlow * (1 + (raw.chillEffect || 0) / 100)) * (e.boss ? .5 : 1); if (crit && !e.boss || Math.random() * 100 < (raw.freezeChance || 0) * (e.boss ? .25 : 1)) e.st.freeze = A.freezeDur * (e.boss ? .5 : 1); }
      else if (elem === 'light' && Math.random() * 100 < A.shockChance + (raw.shockChance || 0)) e.st.shock = A.shockDur * (st.ailDurMult || st.durMult);
    }
    if (!o.noLeech) { const le = d * ((st.leech || 0) + (elem === 'shadow' ? A.shadowLeech : 0)) / 100; if (le > 0) C.heal(Math.min(le, st.maxLife * .05), true); }
    if (!o.quiet) { C.text(e.x, e.y, d, crit ? '#ffb040' : LW.UIC.elem[elem] || '#fff0a0', crit); if (NET()) NET().num(e, d, crit, elem); }
    if (LW.TreeFx) LW.TreeFx.onHit(e, d, crit, elem, o);   // Arc Lash, Hoarlight Prism, Absolute Zero
    LW.snd('hit');
    if (e.mirror) { NET() && NET().reportHit(e, d, elem, o); if (e.hp <= 0) e.hp = 1; return d; }   // a guest's hit: the host applies it and says when it dies
    if (e.hp <= 0) C.kill(e, elem);
    return d;
  };
  C.wake = e => { if (!e.asleep) return; e.asleep = false; e.seen = true; for (const o of G().en) if (o.asleep && Math.hypot(o.x - e.x, o.y - e.y) < 4.5) { o.asleep = false; o.seen = true; } };
  C.kill = (e, elem) => {
    if (e.dead) return; C.noShare++; try { kill0(e, elem); } finally { C.noShare--; } };   // kills run on every machine: their bursts / sounds aren't shared
  const kill0 = (e, elem) => { const N = NET();
    if (e.mirror && !(N && N.applying)) { if (N) N.reportHit(e, e.mhp * 10, elem, {}); return; }   // a guest can't kill a mirror itself: ask the host
    e.dead = true; e.hp = 0; const g = G(), p = g.p, raw = p.st.raw;
    if (N && N.host) N.killed(e, elem);
    // online every machine runs every kill; only the witch who landed the killing blow gets the on-kill effects (life / mana on kill,
    // Pyre, Shatter, Soul Harvest, Wildfire...). XP, flask charges and loot rolls stay for everyone.
    const mine = !N || (N.applying ? N.killMine !== false : !e.by);
    C.part(e.x, e.y, .6, e.boss ? 60 : 14, e.def.blood || COL.shadow, e.boss ? 6 : 3, e.boss ? 1.2 : .6); LW.snd('kill');
    if (!e.minion || e.def.xp) { LW.Game.gainXp(Bal.mXp(e.lvl) * Bal.RAR.xp[e.rar] * (e.def.xp === undefined ? 1 : e.def.xp) * (e.def.mini ? .35 : 1) * Bal.xpScale(p.lvl, e.lvl) * (e.minion ? .25 : 1)); }
    if (mine) kept(e, raw);
    if (LW.Skills && LW.Skills.onKill) LW.Skills.onKill(e);   // Black Contagion spreads from the corpse
    if (!e.noLoot) C.dropLoot(e);
    if (!e.mirror) LW.AI && LW.AI.onDeath && asEnemy(() => LW.AI.onDeath(e));   // death effects (splits, explosions) happen on the host
    LW.Game.onKill(e);
  };
  // the killer's own on-kill effects
  const kept = (e, raw) => { const p = G().p;
    if (p.st.lifeOnKill) C.heal(p.st.lifeOnKill, true); if (p.st.manaOnKill) p.mp = Math.min(p.st.maxMana, p.mp + p.st.manaOnKill);
    // keystones: burning enemies explode / chilled enemies shatter
    if (raw.ks_pyre && e.st.burn > 0) { C.addFx(pyreFx(e, 2.2)); C.aoe(e.x, e.y, 2.2, e.mhp * (e.rar ? .04 : .1), { elem: 'fire', noAil: false, kb: 2, quietSnd: true }); }
    if (raw.ks_shatter && (e.st.chill > 0 || e.st.freeze > 0)) { C.addFx(shatterFx(e, 2.2)); LW.snd('shatter'); C.aoe(e.x, e.y, 2.2, e.mhp * (e.rar ? .04 : .1), { elem: 'cold', kb: 2 }); }
    if (LW.TreeFx) LW.TreeFx.onKill(e); };   // Wildfire, Overload, Contagion, Soul Harvest
  C.heal = (n, quiet) => { const p = G().p; if (C.phantom || p.hp <= 0) return; n *= p.st.healMult; const b = p.hp; p.hp = Math.min(p.st.maxLife, p.hp + n); if (!quiet && p.hp - b >= 1) { C.text(p.x, p.y, '+' + Math.round(p.hp - b), '#80f060'); C.part(p.x, p.y, .5, 10, COL.green, 1.5, .8, -3); } };

  // ---------------------------------------------------------- player damage
  // ---------------------------------------------------------- ailments on the player (numbers: Bal.PAIL)
  // p.ail = { burn, burnDps, chill, chillAmt, freeze, freezeImm, shock, shockAmt } (seconds left / strength). d = the hit after mitigation.
  C.ailOf = p => p.ail || (p.ail = { burn: 0, burnDps: 0, chill: 0, chillAmt: 0, freeze: 0, freezeImm: 0, shock: 0, shockAmt: 0 });
  C.ailPlayer = (p, elem, d, src) => { const A = Bal.PAIL, df = p.st.ailDef, a = C.ailOf(p), r = d / Math.max(1, p.st.maxLife), dm = df.dur, rec = k => LW.Run && LW.Run.ail && LW.Run.ail(k);
    if (elem === 'fire') { if (Math.random() * 100 < A.burnChance && Math.random() * 100 >= df.burn) { const dps = d * A.burnPct; if (dps >= a.burnDps * (a.burn > 0 ? 1 : 0)) a.burnDps = dps; a.burn = Math.max(a.burn, A.burnDur * dm); rec('burn'); } }
    else if (elem === 'cold') {
      const amt = Math.min(A.chillMax, A.chillMin + A.chillPerR * r) * df.chill; if (amt > .01) { a.chillAmt = a.chill > 0 ? Math.max(a.chillAmt, amt) : amt; a.chill = Math.max(a.chill, A.chillDur * dm); rec('chill'); }
      if (r >= A.freezeAt && a.freezeImm <= 0 && a.freeze <= 0) { if (Math.random() * 100 >= df.freeze) { a.freeze = LW.clamp(r * A.freezePerR, A.freezeMin, A.freezeMax) * dm; a.freezeImm = a.freeze + A.freezeImmune; C.text(p.x, p.y - .6, LW.t('msg.frozen'), '#8fd8f8'); LW.snd('shatter'); C.part(p.x, p.y, .6, 18, COL.cold, 2, .6); rec('freeze'); }
        else { a.freezeImm = 1; C.text(p.x, p.y - .6, LW.t('msg.freezeAvoid'), '#8fd8f8'); rec('freezeAvoid'); } } }
    else if (elem === 'light') { if (Math.random() * 100 < A.shockChance && Math.random() * 100 >= df.shock) { const amt = Math.min(A.shockMax, A.shockMin + A.shockPerR * r); a.shockAmt = a.shock > 0 ? Math.max(a.shockAmt, amt) : amt; a.shock = Math.max(a.shock, A.shockDur * dm); rec('shock'); } } };
  C.cureAil = p => { const a = C.ailOf(p); a.burn = a.chill = a.freeze = a.shock = 0; a.burnDps = a.chillAmt = a.shockAmt = 0; };
  C.chillMult = p => { const a = p.ail; return a && a.chill > 0 ? 1 - a.chillAmt : 1; };   // speed multiplier for moving and casting
  C.frozen = p => !!(p.ail && p.ail.freeze > 0);
  // per-frame: burn ticks + timers (called from Game.updatePlayer)
  C.updateAil = (p, dt) => { const a = C.ailOf(p); if (a.burn > 0) { a.burn -= dt; a.burnAcc = (a.burnAcc || 0) + dt; if (a.burnAcc >= .25 || a.burn <= 0) { C.hitPlayer(a.burnDps * a.burnAcc, 'fire', { dot: true, pre: true }); a.burnAcc = 0; }   // 4 ticks/s (per-frame ticks would round to 0)
      if (Math.random() < dt * 8) C.part(p.x, p.y, .5, 1, COL.fire, 1, .5, -2); if (a.burn <= 0) a.burnDps = 0; }
    if (a.chill > 0 && Math.random() < dt * 5) C.part(p.x, p.y, .4, 1, COL.cold, .6, .6, 1);
    if (a.shock > 0 && Math.random() < dt * 6) C.part(p.x, p.y, .6, 2, COL.light, 2.5, .2);
    for (const k of ['chill', 'freeze', 'freezeImm', 'shock']) if (a[k] > 0) a[k] = Math.max(0, a[k] - dt); };

  // hitPlayer(amount, elem='phys', opts{src:enemy, dot:bool (no i-frames, no flinch, no ailments), pre:bool (amount is already mitigated), pierceInv})
  C.hitPlayer = (amount, elem = 'phys', o = {}) => {
    const g = G(), p = g.p; if (g.mode !== 'play' || p.hp <= 0) return 0; if (!o.dot && p.inv > 0) return 0;
    if (p.god || p.graceT > 0) return 0;   // online: grace after the party moved on from a dialogue (js/net.js)
    if (o.src && o.src.curses && LW.Skills.curseWeak) amount *= LW.Skills.curseWeak(o.src);   // Wither Hex
    let d = o.pre ? amount : Bal.mitigate(amount, elem, p.st); p.wardT = 0;
    const xe = !o.dot && LW.Maps && LW.Maps.extraAs && LW.Maps.extraAs();   // map mod: monster hits deal extra damage as an element
    if (xe) { const x = amount * xe.f; d += o.pre ? x : Bal.mitigate(x, xe.el, p.st); }
    const ail = C.ailOf(p); if (ail.shock > 0) d *= 1 + ail.shockAmt;
    if (!o.dot && (elem === 'fire' || elem === 'cold' || elem === 'light')) C.ailPlayer(p, elem, d, o.src);
    if (xe && xe.el !== elem && xe.el !== 'shadow') C.ailPlayer(p, xe.el, d * xe.f / (1 + xe.f), o.src);
    if (p.barrier > 0) { const a = Math.min(p.barrier, d); p.barrier -= a; d -= a; }
    if (!o.dot && o.src && !o.src.dead && p.buffs && p.buffs.some(b => b.onHitChill)) { o.src.st.chill = 2; o.src.chillAmt = .4; }
    const hadWard = p.ward > 0; if (p.ward > 0) { const a = Math.min(p.ward, d); p.ward -= a; d -= a; }
    if (d > 0 && p.st.raw.ks_manaShield) { const a = Math.min(p.mp, d * .3); p.mp -= a; d -= a; }
    d = Math.round(d); if (d > 0) { p.hp -= d; if (o.src && o.src.mods && o.src.mods.includes('leeching') && !o.src.dead) o.src.hp = Math.min(o.src.mhp, o.src.hp + o.src.mhp * LW.MODS.leeching.pct / 100); }
    if (!o.dot) { p.inv = .3; C.shake(.2); g.hurt = .3; LW.snd('hurt'); C.text(p.x, p.y, d || LW.t('msg.absorbed'), '#ff6050'); if (p.st.thorns && o.src && !o.src.dead) C.hitEnemy(o.src, p.st.thorns, { elem: 'phys', noLeech: true }); }
    else { p.dotAcc = (p.dotAcc || 0) + d; if (p.dotAcc >= 5 && (p.dotT || 0) <= 0) { C.text(p.x, p.y, Math.round(p.dotAcc), '#ff9080'); p.dotAcc = 0; p.dotT = .4; g.hurt = Math.max(g.hurt, .12); } }
    if (LW.TreeFx) LW.TreeFx.onHurt(d, o, hadWard && p.ward <= 0);   // Frost Nova, Ice Armour, Blood Oath, Soul Harvest
    if (p.hp <= 0 && LW.TreeFx && LW.TreeFx.cheatDeath(p)) return d;  // Phoenix Ember
    if (p.hp <= 0) { p.hp = 0; C.part(p.x, p.y, .7, 40, COL.gold, 4, 1); LW.snd('die'); LW.Game.onDeath(); }
    return d;
  };

  // ---------------------------------------------------------- projectiles
  // shoot({x,y,vx,vy, life=1.2, r=.3, friendly:true, hit (Bal.skillHit result, friendly) | dmg (number, enemy), elem,
  //        pierce=0, chain=0, bounce=0 (wall ricochets), fork=0, z=.7, kb=.25, gfx:{c:[3 colours], size:3, kind:'orb'|'shard'|'bolt', light:'#rgb'|null, trail:true},
  //        onHit(q,target), onEnd(q), onStop(q, why, e), upd(q,dt) (custom steering), src, wallPass:false }) -> q
  //   onStop: the shot's REAL end, why = 'enemy' (e = the enemy it ended in) | 'wall' | 'prop' | 'expire'. Fires once, only after projGoOn
  //   (below) has no trick left to keep it flying (Explosive Shot sticks in there). onEnd fires on every removal, onStop's after it ran.
  C.shoot = o => { const q = Object.assign({ life: 1.2, r: .3, friendly: true, pierce: 0, chain: 0, z: .7, kb: .25, elem: o.hit ? o.hit.elem : 'phys' }, o); if (C.phantom) { q.ghost = true; q._ph = C.phantom; } q.l = q.life; q.gfx = Object.assign({ c: COL[q.elem] || COL.gold, size: 3, kind: 'orb', trail: true }, o.gfx); q.hitSet = new Set(); G().pr.push(q); return q; };
  // A shot that would stop (why: 'enemy' it hit e | 'wall' | 'prop') first spends one of its keep-going effects, in this order.
  // -> 'turn' (redirected: stop testing enemies this step), true (flies on), false (it stops: onStop / onEnd).
  // ADD NEW PROJECTILE BEHAVIOURS (fork, split, return, ...) HERE, never as a separate death test: everything that waits for a shot's
  // real end (onStop) then sees it only once every trick is used up. Copies a behaviour makes should carry the original's onStop.
  const projGoOn = C.projGoOn = (q, why, e, dt) => { const sp = Math.hypot(q.vx, q.vy) || 1;
    if (why === 'enemy') {
      if (q.chain > 0) { const n = C.nearest(e.x, e.y, 6, q.hitSet); if (n) { q.chain--; const a = Math.atan2(n.y - q.y, n.x - q.x); q.vx = Math.cos(a) * sp; q.vy = Math.sin(a) * sp; q.l = Math.max(q.l, .5); C.part(q.x, q.y, q.z, 4, q.gfx.c, 2, .3); return 'turn'; } }
      if (q.pierce > 0) { q.pierce--; return true; }
      return false; }
    if (why === 'prop') return q.pierce-- > 0;
    if (why === 'wall' && q.l > 0 && q.bounce > 0) {   // ricochet: reflect off whichever axis crossed into the wall
      const w = Wd(), isW = w.gz ? (x, y) => wallAt(w, x, y, q.zb) : (x, y) => w.hgt(x, y) > 0.9, ox = q.x - q.vx * dt, oy = q.y - q.vy * dt, bx = isW(q.x, oy), by = isW(ox, q.y);
      if (bx || !by) q.vx = -q.vx; if (by || !bx) q.vy = -q.vy; q.x = ox; q.y = oy; q.bounce--; q.l = Math.max(q.l, .4); C.part(q.x, q.y, q.z, 4, q.gfx.c, 2, .3); return true; }
    return false; };
  // is (x, y) a wall for something travelling at base height zb (elevated zones: a cliff face too high to climb)? zb from C.groundZ.
  C.isWall = (x, y, zb) => { const w = Wd(); return w.gz ? wallAt(w, x, y, zb === undefined ? w.gz(x, y) : zb) : w.hgt(x, y) > 0.9; };
  C.groundZ = (x, y) => { const w = Wd(); return w.gz ? w.gz(x, y) : 0; };
  function updProj(dt) { C.noShare++; try { updProj0(dt); } finally { C.noShare--; } }   // shots' trails / bursts: every machine draws its own copies
  C.noShare = 0;
  function updProj0(dt) {
    const g = G(), p = g.p, pr = g.pr, w = Wd();
    for (let i = pr.length - 1; i >= 0; i--) {
      const q = pr[i]; if (q._ph) { C.asPhantom(q._ph, () => projStep(q, i, dt)); continue; } projStep(q, i, dt); } }
  function projStep(q, i, dt) { const g = G(), p = g.p, pr = g.pr, w = Wd();
    {
      if (q.upd) q.upd(q, dt); if (w.gz && q.zb === undefined) q.zb = w.gz(q.x, q.y); q.x += q.vx * dt; q.y += q.vy * dt; q.l -= dt;
      const isW = w.gz ? (x, y) => wallAt(w, x, y, q.zb) : (x, y) => w.hgt(x, y) > 0.9;
      let dead = q.l <= 0 || (!q.wallPass && isW(q.x, q.y)), why = dead ? (q.l <= 0 ? 'expire' : 'wall') : null, stopE = null;
      if (w.gz && !dead) { const gq = w.gz(q.x, q.y); q.zb = gq > q.zb ? gq : Math.max(gq, q.zb - dt * 2.4); }
      if (why === 'wall' && projGoOn(q, 'wall', null, dt)) { dead = false; why = null; }
      if (q.gfx.trail && Math.random() < .6 && g.pt.length < 600) g.pt.push({ x: q.x, y: q.y, z: q.z + C.projBase(q), vx: rnd(.6, -.6), vy: rnd(.6, -.6), vz: rnd(.5), l: .25, c: q.gfx.c[(Math.random() * 3) | 0], g: 0 });
      if (!dead) {
        if (q.ghost && !q._ph) { }   // another player's shot without its caster (online): looks only
        else if (q.net) { if (C.allyShot && C.allyShot(q)) { dead = true; NET() && NET().shotHit(q); } else if (Math.hypot(p.x - q.x, p.y - q.y) < q.r + .22 && (C.hitPlayer(q.dmg, q.elem, { src: q.src }) || p.inv <= 0)) { dead = true; NET() && NET().shotHit(q); } }   // guest: the host's enemy shot (moved by snapshots); I judge my own dodge
        else if (q.friendly) {   // (a phantom's ghost runs this too: its hits do nothing, but it stops / chains / bursts where the real one did)
          for (const e of g.en) { if (e.dead || e.hide || e.spawnT > 0 || q.hitSet.has(e) || Math.hypot(e.x - q.x, e.y - q.y) > e.r + q.r) continue;
            q.hitSet.add(e); const sp = Math.hypot(q.vx, q.vy) || 1; C.hitEnemy(e, q.hit, { kx: q.vx / sp * q.kb * 12, ky: q.vy / sp * q.kb * 12, mult: (q.mult === undefined ? 1 : q.mult) * (q.amp || 1), minion: q.minion }); if (q.onHit) q.onHit(q, e);
            const go = projGoOn(q, 'enemy', e, dt); if (go === 'turn') break; if (go) continue; dead = true; why = 'enemy'; stopE = e; break; }
          if (!dead && LW.Game.hitProp) { if (LW.Game.hitProp(q.x, q.y, q.r, q.hit, (q.mult === undefined ? 1 : q.mult) * (q.amp || 1)) && !projGoOn(q, 'prop', null, dt)) { dead = true; why = 'prop'; } }
        } else if (C.allyShot && C.allyShot(q)) dead = true;   // the witch's minions have bodies (js/minions.js)
        else if (Math.hypot(p.x - q.x, p.y - q.y) < q.r + .22) { if (C.hitPlayer(q.dmg, q.elem, { src: q.src }) || p.inv <= 0) { dead = true; if (q.onHit) q.onHit(q, p); } }
      }
      if (dead) { C.part(q.x, q.y, q.z, 6, q.gfx.c, 2.5, .3); if (q.onStop && q.friendly && !q.stopped) { q.stopped = true; q.onStop(q, why, stopE, dt); } if (q.onEnd) q.onEnd(q); pr.splice(i, 1); }
    }
  }

  // ---------------------------------------------------------- areas & effects
  // aoe(x,y,r,hit,opts{elem,mult,kb,noAil,...}) : friendly area damage -> number of enemies hit
  C.aoe = (x, y, r, hit, o = {}) => { let n = 0; for (const e of G().en.slice()) { if (e.dead || e.hide || e.spawnT > 0) continue; const dd = Math.hypot(e.x - x, e.y - y); if (dd < r + e.r) { const l = dd || 1, kb = o.kb || 0; C.hitEnemy(e, hit, Object.assign({}, o, { kx: (e.x - x) / l * kb, ky: (e.y - y) / l * kb })); n++; } } if (LW.Game.hitProp) LW.Game.hitProp(x, y, r, hit, o.mult); return n; };
  // enemyAoe(x,y,r,dmg,elem,src) : hurts the player if inside -> bool
  // also hurts the witch's minions inside r. While an enemy brain is aimed at a minion (js/minions.js swaps G().p / C.hitPlayer for that
  // minion), LW.Minions.realP / hitPlayer0 still point at the witch.
  C.enemyAoe = (x, y, r, dmg, elem, src) => { const p = C.realP(), hp = C.realHit(); if (C.allyAoe) C.allyAoe(x, y, r, dmg, elem, src);
    const net = NET() && NET().host ? NET().aoeOthers(x, y, r, dmg, elem, { src }) : false;   // online: the other players inside it too
    if (Math.hypot(p.x - x, p.y - y) < r + .2) { hp(dmg, elem, { src }); return true; } return net; };
  // Effects are plain objects in G.fx: {t (age), upd(f,dt)->false to remove, ground(f,ctx), over(f,ctx), light(f)} ; any may be omitted.
  C.addFx = f => { f.t = f.t || 0; if (C.tgt && f._tg === undefined) f._tg = C.tgt; if (C.enemyCtx > 0 || C.tgt) f._en = true; if (LW.Net && LW.Net.applying) f._net = true; if (C.phantom) f._ph = C.phantom; G().fx.push(f); return f; };   // _net: made by another player's message (not re-sent)   // _tg: see C.withTarget
  const iso = (ctx, x, y, r, c, gap) => { const [sx, sy] = w2s(x, y); LW.ering(ctx, sx, sy, r * 22.6, r * 11.3, c, gap); };   // world-space circle -> iso ellipse (1 tile = 22.6px wide diag)
  C.isoRing = iso;
  // ---- keystone death blasts (the player's own explosions: big and satisfying, never a hazard-style ring)
  // Pyre: the corpse goes up as a billowing fireball + scorch (the Comet explosion, sized to the blast radius)
  function pyreFx(e, R) { const F = LW.Skills && LW.Skills.fx; if (F) { C.addFx(F.scorch(e.x, e.y, R * .8)); C.shake(.08); return F.explode(e.x, e.y, R * .85, 'fire'); } return C.ringFx(e.x, e.y, R, '#ff7030'); }
  // Shatter: the enemy's own sprite freezes over and bursts into tumbling ice chunks; shards fly out, a crown of ice spikes
  // erupts around the body out to R, a cold flash at the core and a frost patch that melts away.
  const ICEC = ['#ffffff', '#d8f4ff', '#a8e4fc', '#6ab8e8', '#3a78b8', '#1e4878'];
  function iceChunks(e) { const S = LW.SPR[e.def.spr]; if (!S || e.def.draw || !S.f || !S.f[0]) return null;
    const src = (e.face > 0 ? S.ff : S.f)[0], w = src.width, h = src.height;
    const ice = LW.mk(w, h), g = ice.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .55; g.fillStyle = '#8fd8f8'; g.fillRect(0, 0, w, h);
    g.globalAlpha = .35; g.fillStyle = '#ffffff'; for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1);   // frosty sheen
    const cs = Math.max(3, Math.round(Math.min(w, h) / 5)), data = g.getImageData(0, 0, w, h).data, out = [];
    for (let y = 0; y < h; y += cs) for (let x = 0; x < w; x += cs) { let n = 0; for (let yy = y; yy < Math.min(h, y + cs); yy++) for (let xx = x; xx < Math.min(w, x + cs); xx++) if (data[(yy * w + xx) * 4 + 3] > 0) n++;
      if (n < cs) continue; const ox = x + cs / 2 - w / 2, oy = h - (y + cs / 2), a = Math.atan2(-oy * .3, ox) + rnd(.8, -.8), sp = rnd(4.5, 1.8);
      out.push({ sx: x, sy: y, w: Math.min(cs, w - x), h: Math.min(cs, h - y), x: ox / 32, y: -ox / 32, z: oy / 16, vx: Math.cos(a) * sp + rnd(.6, -.6), vy: Math.sin(a) * sp * .5 + rnd(1.5, -1.5), vz: rnd(4.5, 1.5) * (.5 + oy / h), bounce: 0 }); }
    return { img: ice, S, ch: out }; }
  function shatterFx(e, R) { const W3 = LW.World.w2s; const x = e.x, y = e.y, D = 1.3, bits = iceChunks(e), shards = [], spikes = [], S = bits && bits.S, cz = S ? S.h / 2 / 16 : .5;
    for (let i = 0; i < 16; i++) { const a = rnd(6.283), sp = rnd(7, 3); shards.push({ x: 0, y: 0, z: cz, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: rnd(5, 1), rot: rnd(6.283), vr: rnd(20, -20), l: rnd(5, 3) }); }
    const n = Math.round(14 + 6 * R); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(.2), d = R * rnd(1, .35); spikes.push({ dx: Math.cos(a) * d, dy: Math.sin(a) * d, del: d / R * .12, h: rnd(14, 7) * (1.15 - d / R * .5), w: rnd(1.8, 1.1), lean: Math.cos(a) - Math.sin(a) }); }
    spikes.sort((A, B) => A.dx + A.dy - B.dx - B.dy);
    C.part(x, y, cz, 18, COL.cold, 4, .6, 3);
    return { x, y,
      upd(f, dt) { for (const c of (bits ? bits.ch : []).concat(shards)) { if (c.z <= 0 && Math.abs(c.vz) < .5) { c.vx *= .8; c.vy *= .8; } c.x += c.vx * dt; c.y += c.vy * dt; c.vz -= 16 * dt; c.z += c.vz * dt;
          if (c.z < 0) { c.z = 0; c.vz = c.bounce++ < 1 ? -c.vz * .35 : 0; c.vx *= .6; c.vy *= .6; } if (c.vr) c.rot += c.vr * dt * (c.z > 0 ? 1 : .1); } return f.t < D; },
      light(f) { const u = f.t / D; LW.Light.add(x, y, .8, 50 + R * 14, '#8fd8f8', 1.2 * Math.max(0, 1 - u * 1.6)); },
      ground(f, ctx) { const u = f.t / D, [sx, sy] = W3(x, y); ctx.globalAlpha = .18 * (1 - u); LW.ell(ctx, sx, sy, Math.round(R * 22.6 * .5 * Math.min(1, f.t * 8)), Math.round(R * 11.3 * .5 * Math.min(1, f.t * 8)), '#bfeeff');
        ctx.globalAlpha = .3 * (1 - u); LW.ell(ctx, sx, sy, Math.round(R * 22.6 * .4), Math.round(R * 11.3 * .4), '#ffffff'); ctx.globalAlpha = 1; },
      over(f, ctx) { const t = f.t, [sx, sy] = W3(x, y);
        // spikes (ring around the body, nearest first)
        for (const s of spikes) { const u = (t - s.del) / .75; if (u <= 0 || u >= 1) continue; const h = Math.max(1, Math.round(s.h * Math.min(1, u * 8) * (u > .55 ? 1 - (u - .55) / .45 * .6 : 1))), [px, py] = W3(x + s.dx, y + s.dy), X = Math.round(px), Y = Math.round(py), ln = s.lean * .3;
          ctx.globalAlpha = u > .7 ? 1 - (u - .7) / .3 : 1;
          for (let k = 0; k < h; k++) { const v = k / h, w = Math.max(1, Math.round(s.w * 2 * (1 - v))), cx = Math.round(X + ln * k - w / 2); LW.R(cx, Y - k, w, 1, ICEC[v > .8 ? 1 : 3]); if (w > 1) LW.R(cx + w - 1, Y - k, 1, 1, ICEC[4]); if (v < .7) LW.R(cx, Y - k, 1, 1, ICEC[2]); }
          LW.R(Math.round(X + ln * h), Y - h, 1, 1, ICEC[0]); }
        ctx.globalAlpha = 1;
        // the body breaking apart (chunks of its own sprite, iced)
        if (bits) { const fade = t > D - .35 ? (D - t) / .35 : 1; ctx.globalAlpha = Math.max(0, fade);
          for (const c of bits.ch) { const [px, py] = W3(x + c.x, y + c.y, c.z); ctx.drawImage(bits.img, c.sx, c.sy, c.w, c.h, Math.round(px - c.w / 2), Math.round(py - c.h / 2), c.w, c.h); }
          ctx.globalAlpha = 1; }
        // tumbling shards
        for (const c of shards) { const a = t < D - .3 ? 1 : (D - t) / .3, [px, py] = W3(x + c.x, y + c.y, c.z), dx = Math.cos(c.rot) * c.l * .5, dy = Math.sin(c.rot) * c.l * .5; ctx.globalAlpha = Math.max(0, a);
          LW.pline(ctx, px - dx, py - dy, px + dx, py + dy, ICEC[2]); LW.R(Math.round(px + dx), Math.round(py + dy), 1, 1, ICEC[0]); }
        ctx.globalAlpha = 1;
        // core flash
        if (t < .16) { const u = t / .16, [fx, fy] = W3(x, y, cz); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - u;
          LW.disc(ctx, Math.round(fx), Math.round(fy), Math.round(6 + 14 * u), ICEC[3]); LW.disc(ctx, Math.round(fx), Math.round(fy), Math.round(3 + 8 * u), ICEC[0]);
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; } } }; }
  C.fx = { shatter: shatterFx, pyre: pyreFx };
  C.ringFx = (x, y, r, col = '#ffd080', dur = .35) => ({ x, y, upd(f, dt) { return f.t < dur; }, ground(f, ctx) { const u = f.t / dur; iso(ctx, x, y, r * (.2 + .8 * u), col); iso(ctx, x, y, r * (.2 + .8 * u) * .8, col); }, light(f) { LW.Light.add(x, y, .4, r * 30, col, .7 * (1 - f.t / dur)); } });
  // telegraph({x,y,r,t (delay s),col='#ff5040', follow:entity|null, fire(f) callback when it lands}) : warning circle on the ground
  C.telegraph = o => C.addFx({ x: o.x, y: o.y, r: o.r, d: o.t, col: o.col || '#ff5040', follow: o.follow, fire: o.fire,
    upd(f, dt) { if (f.follow) { if (f.follow.dead) return false; f.x = f.follow.x; f.y = f.follow.y; } if (f.t >= f.d) { f.fire && f.fire(f); return false; } return true; },
    ground(f, ctx) { const u = f.t / f.d; iso(ctx, f.x, f.y, f.r, f.col, (Math.floor(f.t * 8) & 1) ? 0 : 3); iso(ctx, f.x, f.y, f.r * u, f.col); const [sx, sy] = w2s(f.x, f.y); ctx.globalAlpha = .12 + .2 * u; LW.ell(ctx, sx, sy, Math.round(f.r * 22.6 * u), Math.round(f.r * 11.3 * u), f.col); ctx.globalAlpha = 1; } });
  // zone({x,y,r,dur,tick=.5,col, friendly, hit|dmg, elem, onTick}) : lingering ground area that pulses damage
  C.zone = o => C.addFx(Object.assign({ tick: .5, acc: 0, col: '#ff7030' }, o, {
    upd(f, dt) { f.acc += dt; if (f.acc >= f.tick) { f.acc -= f.tick; if (f.friendly) C.aoe(f.x, f.y, f.r, f.hit, { elem: f.elem, mult: f.tick, quietSnd: true }); else { const P0 = C.realP(); if (Math.hypot(P0.x - f.x, P0.y - f.y) < f.r) C.realHit()(f.dmg * f.tick, f.elem, { dot: true }); if (NET() && NET().host) NET().aoeOthers(f.x, f.y, f.r - .2, f.dmg * f.tick, f.elem, { dot: true }); } f.onTick && f.onTick(f); } return f.t < f.dur; },
    ground(f, ctx) { const fade = Math.min(1, (f.dur - f.t) * 2, f.t * 4), [sx, sy] = w2s(f.x, f.y); ctx.globalAlpha = .22 * fade; LW.ell(ctx, sx, sy, Math.round(f.r * 22.6), Math.round(f.r * 11.3), f.col); ctx.globalAlpha = fade; iso(ctx, f.x, f.y, f.r, f.col, 2); ctx.globalAlpha = 1; if (Math.random() < .5) C.part(f.x + rnd(f.r, -f.r) * .7, f.y + rnd(f.r, -f.r) * .7, 0, 1, f.pc || COL[f.elem] || COL.fire, .5, .5, -2); },
    light(f) { LW.Light.add(f.x, f.y, .3, f.r * 28, f.col, .35); } }));

  // ---------------------------------------------------------- loot
  C.drop = (k, x, y, v) => { const a = rnd(6.283), d = rnd(.7, .15); let nx = x + Math.cos(a) * d, ny = y + Math.sin(a) * d; if (Wd().blocked(nx, ny, .2)) { nx = x; ny = y; } G().drops.push({ k, x: nx, y: ny, v, t: 0, z: 1.2, vz: 3 }); };
  C.dropLoot = e => { const D = Bal.DROP, r = e.rar, p = G().p, L = e.lvl, z = G().zone || {}, mf = (p.st.itemFind || 0) + (z.rarity || 0), sc = (e.def.loot === undefined ? 1 : e.def.loot) * (1 + (z.quant || 0) / 100);
    if (Math.random() < D.gold[r]) C.drop('gold', e.x, e.y, Math.max(1, Math.round(Bal.goldAmt(L) * D.goldMult[r] * (1 + (p.st.goldFind || 0) / 100) * (e.def.mini ? .4 : 1))));
    let n = (Math.random() < D.item[r] * sc ? 1 : 0) + Math.floor(D.extra[r] * (e.def.mini ? .5 : 1) + Math.random());
    for (let i = 0; i < n; i++) { const it = LW.Items.gen({ ilvl: Math.min(Bal.MAXLVL, L + (r ? r > 1 ? 2 : 1 : 0)), mf: mf + (r === 3 ? 150 : r === 2 ? 60 : 0), minRar: r === 3 && i === 0 ? 2 : 0 }); if (it) C.drop('item', e.x, e.y, it); }
    n = (Math.random() < D.cur[r] * sc ? 1 : 0) + Math.floor(D.curExtra[r] * (e.def.mini ? .5 : 1) + Math.random() * (r === 3 ? 1 : 0));
    for (let i = 0; i < n; i++) C.drop('cur', e.x, e.y, LW.Items.rollCurrency(L));
    if (Math.random() < D.orb * (r + 1)) C.drop('orb', e.x, e.y, 0);
    if (LW.Maps) LW.Maps.onLoot(e); };
  function updDrops(dt) { const g = G(), p = g.p; if (LW.Loot) LW.Loot.tick(); for (let i = g.drops.length - 1; i >= 0; i--) { const o = g.drops[i]; o.t += dt; if (o.z > 0 || o.vz > 0) { o.z += o.vz * dt; o.vz -= 14 * dt; if (o.z < 0) { o.z = 0; o.vz = o.vz < -2 ? -o.vz * .35 : 0; } }
      const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy), auto = o.k !== 'item' || (LW.opts.autoLoot && !o.left && !o.mine && (LW.Loot ? LW.Loot.wanted(o.v) === true : o.v.map || o.v.rar >= (LW.opts.lootMin || 0)));   // filtered-out (or not yet judged, js/lootfilter.js) items stay where they fell
      if (o.k === 'item' && o.left && d > 1.6) o.left = false;      // bag was full: re-arm auto-pickup once they walk away (player-dropped items set o.mine and never auto-pickup)
      if (auto && d < 3.4 && d > .01 && o.t > .35) { const s = (3.8 - d) * 4.5 * dt; o.x += dx / d * s; o.y += dy / d * s; }
      if (d < .5 && o.t > .35 && (auto || LW.pressed.KeyF)) { if (LW.Game.pickup(o, !!LW.pressed.KeyF)) g.drops.splice(i, 1); else o.left = true; } } }

  // ---------------------------------------------------------- update
  C.update = dt => {
    const g = G(), p = g.p;
    for (let i = g.pt.length - 1; i >= 0; i--) { const q = g.pt[i]; q.l -= dt; if (q.l <= 0) { g.pt[i] = g.pt[g.pt.length - 1]; g.pt.pop(); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz -= q.g * dt; if (q.z < 0) { q.z = 0; q.vz *= -.4; } }
    for (let i = g.txt.length - 1; i >= 0; i--) if ((g.txt[i].t -= dt) <= 0) g.txt.splice(i, 1);
    for (let i = g.fx.length - 1; i >= 0; i--) { const f = g.fx[i]; f.t += dt; if (f.upd && (f._ph ? C.asPhantom(f._ph, () => f.upd(f, dt)) : f._en ? asEnemy(() => f._tg ? C.withTarget(f._tg, () => f.upd(f, dt)) : f.upd(f, dt)) : f.upd(f, dt)) === false || !f.upd && f.t > (f.dur || .5)) g.fx.splice(g.fx.indexOf(f), 1); }
    if (g.mode !== 'play') return;
    p.dotT = (p.dotT || 0) - dt;
    updProj(dt);
    C.enemyCtx++;
    try { for (let i = g.en.length - 1; i >= 0; i--) {
      const e = g.en[i]; if (e.dead) { g.en.splice(i, 1); if (g.boss === e) g.boss = null; continue; }
      if (e.mirror) { NET() && NET().mirrorUpdate(e, dt); continue; }   // online guest: the host runs it
      if (e.spawnT > 0) { e.spawnT -= dt; if (e.spawnT <= 0) C.part(e.x, e.y, .5, 12, e.def.blood || COL.shadow, 2, .5); continue; }
      const dist = NET() && NET().host ? NET().nearDist(e) : Math.hypot(p.x - e.x, p.y - e.y);
      if (e.asleep) { if (dist < (e.def.aggro || 8.5) && (e.boss || dist < 5 || C.los(e.x, e.y, p.x, p.y))) C.wake(e); else continue; }
      e.fl -= dt; const s = e.st;
      if (s.burn > 0) { s.burn -= dt; e.hp -= s.burnDps * dt; e.burnAcc = (e.burnAcc || 0) + s.burnDps * dt; if ((e.burnT = (e.burnT || 0) - dt) <= 0) { e.burnT = .5; if (e.burnAcc >= .5) C.text(e.x, e.y, Math.round(e.burnAcc), '#ff8a40'); e.burnAcc = 0; C.part(e.x, e.y, .5, 2, COL.fire, 1, .4, -3); } if (e.hp <= 0) { C.kill(e, 'fire'); continue; } }
      if (s.chill > 0) s.chill -= dt; if (s.shock > 0) s.shock -= dt;
      e.kx *= Math.pow(.002, dt); e.ky *= Math.pow(.002, dt);
      if (s.freeze > 0) { s.freeze -= dt; if (Math.abs(e.kx) + Math.abs(e.ky) > .05) C.moveEnt(e, e.kx * dt, e.ky * dt, e.r); continue; }
      e.slow = s.chill > 0 ? 1 - (e.chillAmt || .3) : 1;       // AI must multiply its movement AND attack timers by e.slow
      // failsafe: an enemy left standing inside a pit / wall (knocked, leapt, carved under) for a while is lifted to the nearest open ground
      if (!e.phase && !(e.ai && e.ai.air > 0) && !(e.held > 0)) { const W = Wd(), rr = e.boss ? Math.min(1.2, e.r) : Math.min(.45, e.r); if (W.blocked(e.x, e.y, rr)) { if ((e.stuckT = (e.stuckT || 0) + dt) > 1.2 && W.nearestOpen) { const q = W.nearestOpen(e.x, e.y, rr, e.boss); if (q) { e.x = q.x; e.y = q.y; } e.stuckT = 0; } } else e.stuckT = 0; }   // bosses: full body, and a short hop only (strict: never a random spot across the map)
      if ((e.boss || e.def.phases) && LW.Boss && e.def.phases) LW.Boss.update(e, dt, dist); else LW.AI.update(e, dt, dist);
      if (Math.abs(e.kx) + Math.abs(e.ky) > .05) C.moveEnt(e, e.kx * dt, e.ky * dt, e.r);
    } } finally { C.enemyCtx--; }
    updDrops(dt);
    for (const h of C.hooks.update) h(dt);
  };

  // ---------------------------------------------------------- drawing (called by render.js in this order)
  const SH = 'rgba(4,6,14,.4)';
  C.drawGround = ctx => { const g = G();
    for (const f of g.fx) if (f.ground) { if (f._ph) C.asPhantom(f._ph, () => f.ground(f, ctx)); else if (f._tg) C.withTarget(f._tg, () => f.ground(f, ctx)); else f.ground(f, ctx); }   // aimed at another player: drawn around them
    for (const e of g.en) { if (e.spawnT > 0) { const [sx, sy] = w2s(e.x, e.y); ctx.globalAlpha = clamp(1 - e.spawnT * 2, 0, 1) * .6; LW.ell(ctx, sx, sy, 8, 4, '#6a4aa0'); ctx.globalAlpha = 1; continue; } if (e.hide) continue; const [sx, sy] = w2s(e.x, e.y), rr = Math.round(e.r * 19 * (e.z > .5 ? Math.max(.4, 1 - e.z * .08) : 1)); if (sx < -40 || sx > LW.W + 40 || sy < -40 || sy > LW.VH + 60) continue; LW.ell(ctx, sx, sy, rr, rr >> 1, SH);
      if (e.rar === 1 || e.rar === 2) LW.ering(ctx, sx, sy, rr + 2, (rr >> 1) + 1, e.rar === 1 ? '#5a88f0' : '#f8d040'); }
    for (const o of g.drops) { const [sx, sy] = w2s(o.x, o.y); LW.ell(ctx, sx, sy, 3, 1, SH); }
    for (const h of C.hooks.ground) h(ctx); };
  function drawEnemy(e, ctx) { if (e.hide) { e.topY = undefined; e._gl = null; return; } const g = G(), [sx, sy] = w2s(e.x, e.y), S = LW.SPR[e.sprAlt || e.def.spr] || LW.SPR.missing, sc = e.rar === 2 && !e.boss ? 1 : 1; if (!S) return;
    const hz = e.size && e.size !== 1 ? e.size : 0; if (hz) { ctx.save(); ctx.translate(Math.round(sx), Math.round(sy)); ctx.scale(hz, hz); ctx.translate(-Math.round(sx), -Math.round(sy)); }   // Hulking etc: scaled about the feet
    if (e.def.draw) { if (e.mirror) { try { e.def.draw(e, ctx, sx, sy); } catch (_) { } } else e.def.draw(e, ctx, sx, sy); if (hz) ctx.restore(); return; }   // a mirror lacks the brain state some custom draws read
    const fly = S.fly || e.def.fly || 0, moving = e.moving, fi = S.f.length > 1 ? (e.atkAnim > 0 && S.f.length > 2 ? 2 : (moving ? Math.floor(g.t * (e.def.animRate || 5) + e.ph) % Math.min(2, S.f.length) : 0)) : 0;
    const bob = fly ? Math.round(Math.sin(g.t * 4 + e.ph) * 2) : (S.f.length > 1 ? 0 : (moving ? Math.floor(g.t * 6 + e.ph) & 1 : 0));
    const right = e.face > 0, img = e.fl > 0 ? (right ? S.whf : S.wh)[fi] : (right ? S.ff : S.f)[fi];   // sprites are authored facing LEFT (screen)
    const X = Math.round(sx) - (S.w >> 1), Y = Math.round(sy) - S.h - fly - bob + (S.oy || 0) - Math.round((e.z || 0) * 16);
    const ps = e.pose; if (ps) C.posed(ctx, ps, X + (S.w >> 1), Y + S.h);   // boss body animation (js/boss_moves.js): squash, stretch, tilt, fade
    if (e.faded) ctx.globalAlpha = C.ghostsight() ? .55 : .25; else if (e.invuln && !e.feign) ctx.globalAlpha = .8; if (ps && ps.a < 1) ctx.globalAlpha *= ps.a;
    ctx.drawImage(img, X, Y);
    // def.tint: [[x, y, w, h], ..] sprite-local rects (authored facing left) painted in this monster's own colour (C.trailCol, e.g. Gallery paintbrush tips)
    if (e.def.tint && e.fl <= 0 && C.trailCol) { ctx.fillStyle = C.trailCol(e); const wob = S.f.length > 1 && fi === 1 ? (e.def.tintBob || 0) : 0;
      for (const [tx, ty, tw, th] of e.def.tint) ctx.fillRect(X + (right ? S.w - 1 - tx - tw : tx + 1), Y + ty + 1 + wob, tw, th); }   // +1: LW.Paint's 1px border
    ctx.globalAlpha = 1; e._gl = S.gf ? [(right ? S.gff : S.gf)[fi], X, Y, ps, X + (S.w >> 1), Y + S.h, hz, Math.round(sx), Math.round(sy)] : null;
    if (e.invuln && !e.faded && !e.feign) LW.ering(ctx, sx, Y + S.h * .55, S.w * .6 + 2, S.h * .6 + 2, '#f0d060', 3);
    if (e.st.freeze > 0) { ctx.globalAlpha = .55; ctx.drawImage((right ? S.whf : S.wh)[fi], X, Y); ctx.globalAlpha = 1; LW.R(X + 2, Y + S.h - 3, S.w - 4, 3, 'rgba(143,216,248,.6)'); }
    else if (e.st.chill > 0 && e.fl <= 0) { ctx.globalAlpha = .25; ctx.drawImage((right ? S.whf : S.wh)[fi], X, Y); ctx.globalAlpha = 1; }
    if (e.st.shock > 0 && Math.random() < .3) LW.R(X + rnd(S.w), Y + rnd(S.h), 2, 1, '#f8ec70');
    if (ps) ctx.restore();
    if (hz) ctx.restore();
    e.topY = hz ? Math.round(sy - (sy - Y) * hz) : Y; }
  // pose transform about the sprite's feet (ax, ay): sx/sy scale, rot (radians), ox/oy shift (px). Caller restores.
  C.posed = (ctx, ps, ax, ay) => { ctx.save(); ctx.translate(Math.round(ax + (ps.ox || 0)), Math.round(ay + (ps.oy || 0))); if (ps.rot) ctx.rotate(ps.rot); if (ps.sx !== 1 || ps.sy !== 1) ctx.scale(ps.sx, ps.sy); ctx.translate(-ax, -ay); };
  C.depth = dl => { const g = G();
    for (const e of g.en) { if (e.spawnT > 0) continue; dl.push({ k: e.x + e.y, fn: ctx => drawEnemy(e, ctx), wx: e.x, wy: e.y, ent: e }); }
    for (const o of g.drops) dl.push({ k: o.x + o.y - .3, fn: ctx => drawDrop(o, ctx), wx: o.x, wy: o.y });
    for (const h of C.hooks.depth) h(dl); };
  const RARC = LW.UIC.rar;
  function drawDrop(o, ctx) { const [sx, sy] = w2s(o.x, o.y), X = Math.round(sx), Y = Math.round(sy - o.z * 16), b = o.z > 0 ? 0 : Math.round(Math.sin(o.t * 4) * 1.5);
    if (o.k === 'gold') { LW.R(X - 2, Y - 3, 4, 3, '#f0a030'); LW.R(X - 1, Y - 4, 3, 3, '#f8e060'); LW.R(X - 1, Y - 4, 1, 1, '#fff8d0'); }
    else if (o.k === 'orb') { LW.R(X - 1, Y - 7 + b, 3, 5, '#ff5050'); LW.R(X - 2, Y - 6 + b, 5, 3, '#ff5050'); LW.R(X, Y - 6 + b, 1, 3, '#ffd0c0'); }
    else if (o.k === 'cur') { const ic = LW.Items.curIcon && LW.Items.curIcon(o.v); if (ic) ctx.drawImage(ic, X - (ic.width >> 1), Y - ic.height + b); else { LW.disc(ctx, X, Y - 4 + b, 3, '#7fe0d0'); LW.R(X - 1, Y - 5 + b, 1, 1, '#fff'); } }
    else { const ic = LW.Items.icon(o.v), c = RARC[o.v.rar]; if (o.v.rar >= 2) { ctx.globalAlpha = .35 + .15 * Math.sin(o.t * 5); LW.R(X - 1, Y - 60, 2, 56, c); ctx.globalAlpha = 1; } ctx.drawImage(ic, X - 8, Y - 14 + b); LW.R(X - 5, Y, 10, 1, c); } }
  C.lights = () => { const g = G(), A = LW.Light.add;
    for (const q of g.pr) if (q.gfx.light !== null) A(q.x, q.y, q.z + C.projBase(q), 22 + q.gfx.size * 2, q.gfx.light || q.gfx.c[1], .6);
    for (const e of g.en) if (e.def.light && e.spawnT <= 0 && !e.hide) A(e.x, e.y, .8, e.def.light[1], e.def.light[0], e.def.light[2] || .45);
    for (const o of g.drops) if (o.k !== 'gold') A(o.x, o.y, .3, o.k === 'item' ? 14 + o.v.rar * 4 : 10, o.k === 'item' ? RARC[o.v.rar] : o.k === 'orb' ? '#ff5a3c' : '#7fe0d0', .35);
    for (const f of g.fx) if (f.light) { if (f._ph) C.asPhantom(f._ph, () => f.light(f)); else if (f._tg) C.withTarget(f._tg, () => f.light(f)); else f.light(f); }
    for (const h of C.hooks.lights) h(); };
  // one projectile (also used for its reflection in a mirror, js/world.js World.mirrors)
  C.drawProj = (q, ctx) => { const [sx, sy] = w2s(q.x, q.y), X = Math.round(sx), Y = Math.round(sy - (q.z + C.projBase(q)) * 16), c = q.gfx.c, s = q.gfx.size;
      if (q.draw) q.draw(q, ctx, X, Y);
      else if (q.gfx.kind === 'shard' || q.gfx.kind === 'bolt' || q.gfx.kind === 'arrow') { const sp = Math.hypot(q.vx, q.vy) || 1, ux = (q.vx - q.vy) / sp * .7, uy = (q.vx + q.vy) / sp * .35, len = s * 2; LW.pline(ctx, X - ux * len, Y - uy * len, X + ux * len, Y + uy * len, c[1]); LW.pline(ctx, X - ux * len * .5, Y - uy * len * .5, X + ux * len, Y + uy * len, c[0]); if (q.gfx.kind === 'bolt') LW.pline(ctx, X - ux * len, Y - uy * len + 1, X + ux * len, Y + uy * len + 1, c[2]); }
      else { LW.disc(ctx, X, Y, s, c[2]); LW.disc(ctx, X, Y, Math.max(1, s - 1), c[1]); LW.disc(ctx, X, Y, Math.max(0, s - 2), c[0]); } };
  // what a mirror should also reflect besides the depth-sorted sprites: projectiles and spell effects that sit at one spot (f.x, f.y)
  C.mirrorItems = () => { const g = G(), out = [];
    for (const q of g.pr) out.push({ wx: q.x, wy: q.y, fn: ctx => C.drawProj(q, ctx) });
    for (const f of g.fx) if (f.over && !f._ph && !f._tg && !f.vision && typeof f.x === 'number' && typeof f.y === 'number') out.push({ wx: f.x, wy: f.y, fn: ctx => f.over(f, ctx) });
    return out; };
  C.drawOver = ctx => { const g = G(), p = g.p;
    for (const q of g.pr) C.drawProj(q, ctx);
    for (const f of g.fx) if (f.over) { if (f._ph) C.asPhantom(f._ph, () => f.over(f, ctx)); else if (f._tg) { if (!f.vision) C.withTarget(f._tg, () => f.over(f, ctx)); } else f.over(f, ctx); }   // vision fx (Lights Out) aimed at another player: only on their screen
    for (const q of g.pt) { const [sx, sy] = w2s(q.x, q.y), s = q.l > .2 ? 2 : 1; ctx.fillStyle = q.c; ctx.fillRect(Math.round(sx), Math.round(sy - q.z * 16), s, s); }
    for (const e of g.en) if (e._gl && e.spawnT <= 0 && !e.faded && !e.hide) { const q = e._gl; if (q[6]) { ctx.save(); ctx.translate(q[7], q[8]); ctx.scale(q[6], q[6]); ctx.translate(-q[7], -q[8]); } if (q[3]) { C.posed(ctx, q[3], q[4], q[5]); if (q[3].a < 1) ctx.globalAlpha = q[3].a; } ctx.drawImage(q[0], q[1], q[2]); if (q[3]) { ctx.globalAlpha = 1; ctx.restore(); } if (q[6]) ctx.restore(); }   // eyes that shine in the dark (sprite glow chars)
    for (const h of C.hooks.over) h(ctx);
    // enemy health bars (damaged or magic/rare) + rare names
    for (const e of g.en) { if (e.spawnT > 0 || e.boss && !e.def.mini || e.asleep || e.topY === undefined || (e.hp >= e.mhp && !e.rar)) continue; const [sx] = w2s(e.x, e.y), w = e.def.mini ? 30 : e.rar ? 18 : 12, X = Math.round(sx) - (w >> 1), Y = e.topY - 4; if (Y < -4 || Y > LW.VH) continue;
      LW.R(X - 1, Y - 1, w + 2, 3, '#0a0810'); LW.R(X, Y, Math.max(1, Math.round(w * e.hp / e.mhp)), 1, e.rar === 2 ? '#f8d040' : e.rar === 1 ? '#7fa8f8' : '#e04038');
      if ((e.rar === 2 || e.def.mini) && e.name) LW.txs(e.name, Math.round(sx), Y - 8, e.rar === 2 ? '#f8e060' : '#f0a060', 1, 1); }
    for (const q of g.txt) { const [sx, sy] = w2s(q.x, q.y); LW.txs(q.s, sx, sy - 26 - (0.8 - q.t) * 22, q.c, 1, 1); } };
})();
