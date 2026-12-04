'use strict';
// ============================================================ LW.Minions: the witch's allies with a body (kind 'minion' in js/data/skills.js)
// M.list = [{ sk, id, kind, x, y, z, r, hp, mhp, body, t (s left; Infinity = permanent), cd, wind, tgt, face, ph, flash, age }]
//   ranged  Infernal Seals  follow the witch within `leash`, stop and spit at the nearest enemy in `range` (line of sight)
//   slam    Rime Brutes     wade into the nearest enemy near the witch (`aggro`), wind up, slam an area in front of them
//   skull   Storm Skulls    fly (over walls) at the nearest enemy and bite every `rate` s; live `dur` s; no body (can't be hit)
//   decoy   Rimecaps        planted at the aim point; enemies near it attack it instead of you; every blow it takes bursts
//                           spores in `burst` tiles for dmg x (its max life / its base max life): minion life IS its damage
// Life = Bal.mDmg(level) x params.life (std enemy hits) x (1 + minionLife%). Limits: params.max + minionCount (noLimit: params.cap).
// ENEMY TARGETING: every .4 s an awake enemy picks the witch or a minion body nearer than her (a decoy within its `taunt` counts as
// 3x nearer). AI.update is wrapped: while a brain runs against a minion, G().p is a proxy standing on the minion and C.hitPlayer hurts
// the minion instead (combat.enemyAoe and enemy shots hit minions in their way too: C.allyAoe / C.allyShot). Bosses always want you.
// Permanent minions follow the witch between zones and are saved by id (Game.save -> M.saveList / continueGame -> M.restore).
(function () {
  const C = LW.Combat, Bal = LW.Bal, S = LW.SKILLS, K = LW.Skills, AI = LW.AI, COL = C.COL, rnd = LW.rnd;
  const G = () => LW.G, P = () => LW.G.p, raw = () => P().st.raw;
  const M = LW.Minions = { list: [] };
  const w2s = (x, y, z) => LW.World.w2s(x, y, z);
  const capOf = sk => sk.params.noLimit ? sk.params.cap : sk.params.max + (raw().minionCount || 0);
  const baseLife = sk => Bal.mDmg(P().lvl) * sk.params.life;
  const lifeOf = sk => Math.max(10, Math.round(baseLife(sk) * (1 + (raw().minionLife || 0) / 100)));
  const area = r => r * P().st.areaMult, dur = d => d * P().st.durMult;
  let sndT = {}; const sndOnce = (id, gap = .08) => { const t = G().t; if ((sndT[id] || -9) > t - gap) return; sndT[id] = t; LW.snd(id); };
  const KCOL = { ranged: COL.fire, slam: COL.cold, skull: COL.light, decoy: ['#ffffff', '#c8f0ff', '#8fd8f8'] };
  const LIGHT = { ranged: ['#ff8a40', 26, .5], slam: ['#8fd8f8', 30, .45], skull: ['#f8ec70', 20, .55], decoy: ['#a8e4fc', 24, .45] };

  // ---------------------------------------------------------- summon / die
  let muid = 0;   // uid: online co-op names minions so the host's monsters can fight other players' minions (js/net.js)
  function make(sk, x, y) { const pr = sk.params, body = pr.ai !== 'skull', mhp = body ? lifeOf(sk) : 0;
    return { uid: ++muid, sk, id: sk.id, kind: pr.ai, x, y, z: pr.ai === 'skull' ? 1 : 0, r: pr.r || .35, hp: mhp, mhp, body, t: pr.dur ? dur(pr.dur) : Infinity, max: pr.dur ? dur(pr.dur) : 0,
      cd: rnd(.6, .2), wind: 0, face: -1, ph: rnd(6.283), alt: .75 + rnd(.75), flash: 0, age: 0, burstT: 0, ai: { los: true }, slow: 1, spMul: 1, lifeT: 0 }; }
  function freeNear(x, y, rmin, rmax) { const W = LW.World.cur; for (let k = 0; k < 14; k++) { const a = rnd(6.283), d = rnd(rmax, rmin), nx = x + Math.cos(a) * d, ny = y + Math.sin(a) * d; if (!W.blocked(nx, ny, .3)) return { x: nx, y: ny }; } return { x, y }; }
  K.KIND.minion = (sk, a) => { const p = P(), pr = sk.params, mine = M.list.filter(m => m.id === sk.id && !m.dead);
    if (mine.length >= capOf(sk)) die(mine[0], true);   // at the limit the oldest one goes
    let at = freeNear(p.x, p.y, .7, 1.4);
    if (pr.ai === 'decoy') { let x = a.x, y = a.y; const l = Math.hypot(x - p.x, y - p.y); if (l > LW.Bal.REACH) { x = p.x + (x - p.x) / l * LW.Bal.REACH; y = p.y + (y - p.y) / l * LW.Bal.REACH; } if (!LW.World.cur.blocked(x, y, .35)) at = { x, y }; }
    const m = make(sk, at.x, at.y); M.list.push(m);
    C.part(m.x, m.y, .5, 16, KCOL[m.kind], 2, .5, -2); LW.snd(pr.ai === 'ranged' ? 'seal' : pr.ai === 'skull' ? 'zap' : pr.ai === 'decoy' ? 'spore' : 'ice'); };
  function die(m, quiet) { if (m.dead) return; m.dead = true; C.part(m.x, m.y, .5 + m.z, 14, KCOL[m.kind], 2, .5);
    if (m.kind === 'decoy' && !quiet) burst(m, 2, true);   // a rimecap goes off one last time when it dies, bigger
    if (!quiet) sndOnce(m.kind === 'slam' ? 'shatter' : 'kill', .1); }
  M.kill = die;
  M.clear = () => { M.list = []; };
  M.saveList = () => M.list.filter(m => !m.dead && m.t === Infinity).map(m => m.id);
  M.restore = ids => { for (const id of ids || []) if (S[id] && S[id].kind === 'minion' && !S[id].params.dur) M.list.push(make(Object.assign({ id }, S[id]), 0, 0)); };
  M.count = id => M.list.filter(m => m.id === id && !m.dead).length;

  // ---------------------------------------------------------- taking damage
  M.hurt = (m, amt, elem, src) => { if (!m || m.dead || !m.body || m.sw) return 0;
    let d = amt * (K.curseWeak ? K.curseWeak(src) : 1) * (elem === 'phys' ? .9 : .8); d = Math.max(1, Math.round(d)); m.hp -= d; m.flash = .12;
    if (m.kind === 'decoy') m.pend = Math.min(3, (m.pend || 0) + 1);   // every blow counts; BR.decoy lets them out (several at once = a bigger burst)
    if (m.hp <= 0) die(m); return d; };
  C.allyShot = q => { for (const m of M.list) { if (!m.body || m.dead || m.sw || Math.hypot(m.x - q.x, m.y - q.y) > q.r + m.r) continue; M.hurt(m, q.dmg, q.elem, q.src); C.part(q.x, q.y, q.z, 5, q.gfx.c, 2, .3); return true; } return false; };
  C.allyAoe = (x, y, r, dmg, elem, src) => { for (const m of M.list) if (m.body && !m.dead && Math.hypot(m.x - x, m.y - y) < r + m.r) M.hurt(m, dmg, elem, src); };

  // ---------------------------------------------------------- brains
  const BR = {};
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const faceTo = (m, x, y) => { const s = (x - m.x) - (y - m.y); if (Math.abs(s) > .05) m.face = s > 0 ? 1 : -1; };
  // SWOOSH home: a minion too far behind (or stuck on terrain) flies back to the witch in a quick arc over the walls, trailing
  // sparks of its colour, and lands beside her. m.sw = { t, T, x0, y0 } while in flight (no brain, no collisions, can't be hit).
  const warp = m => { if (m.sw) return; m.sw = { t: 0, T: .35 + Math.min(.35, dist(m, P()) * .02), x0: m.x, y0: m.y }; m.tgt = null; m.wind = 0; m.stuckT = 0; sndOnce('whoosh', .15); };
  function swoosh(m, dt) { const p = P(), s = m.sw, g = G(); s.t += dt; const u = Math.min(1, s.t / s.T), e = u * u * (3 - 2 * u);
    if (!s.land || dist(s.land, p) > 2.5) s.land = freeNear(p.x, p.y, .7, 1.4);   // she kept walking: aim at her again
    const L = s.land; m.x = s.x0 + (L.x - s.x0) * e; m.y = s.y0 + (L.y - s.y0) * e; m.z = (m.kind === 'skull' ? 1 : 0) + Math.sin(u * Math.PI) * 1.4; m.moving = true; faceTo(m, L.x, L.y);
    if (g.pt.length < 600) for (let i = 0; i < 2; i++) g.pt.push({ x: m.x, y: m.y, z: m.z + .4, vx: rnd(.5, -.5), vy: rnd(.5, -.5), vz: rnd(.4), l: .35, c: KCOL[m.kind][(Math.random() * 3) | 0], g: 0 });
    if (u >= 1) { m.sw = null; m.z = m.kind === 'skull' ? 1 : 0; C.part(m.x, m.y, .3, 10, KCOL[m.kind], 1.5, .4); } }
  // stuck: it is trying to walk but has barely moved for 1.2 s (wedged on a wall corner, a ledge, behind a river)
  function stuckCheck(m, dt) { if (m.kind === 'decoy' || m.kind === 'skull') return; const p = P();
    if (!m.moving || dist(m, p) < 2.5) { m.stuckT = 0; m.sx = m.x; m.sy = m.y; return; }
    m.stuckT = (m.stuckT || 0) + dt; if (m.stuckT < 1.2) return;
    if (Math.hypot(m.x - (m.sx === undefined ? m.x : m.sx), m.y - (m.sy === undefined ? m.y : m.sy)) < .4) warp(m); m.stuckT = 0; m.sx = m.x; m.sy = m.y; }
  // stay near the witch: each minion keeps its own spot on a ring round her (by its phase), hurrying when far behind
  function follow(m, dt) { const p = P(), pr = m.sk.params, a = m.ph + G().t * .15, tx = p.x + Math.cos(a) * pr.leash * .7, ty = p.y + Math.sin(a) * pr.leash * .7, d = Math.hypot(tx - m.x, ty - m.y);
    if (d > .5) { AI.step(m, tx, ty, pr.sp * (dist(m, p) > 5 ? 1.6 : 1), dt); faceTo(m, tx, ty); } else m.moving = false; }
  // nearest awake enemy within `range` of (x, y), re-picked every .4 s
  function target(m, x, y, range, dt, needLos) { if (m.tgt && (m.tgt.dead || m.tgt.hide)) m.tgt = null; if ((m.retT = (m.retT || 0) - dt) > 0 && m.tgt) return m.tgt; m.retT = .4;
    let t = C.nearest(x, y, range); if (t && (t.spawnT > 0 || t.asleep || (t.faded && !C.ghostsight()) || (needLos && !C.los(m.x, m.y, t.x, t.y)))) t = null; return m.tgt = t; }
  BR.ranged = (m, dt) => { const p = P(), pr = m.sk.params, dP = dist(m, p); if (dP > 10) return warp(m);
    const t = dP < pr.leash * 3 ? target(m, m.x, m.y, pr.range, dt, true) : null;
    if (!t) return follow(m, dt);
    const d = dist(m, t); faceTo(m, t.x, t.y); if (d > pr.range * .8) AI.step(m, t.x, t.y, pr.sp, dt); else m.moving = false;
    if (m.cd <= 0 && d < pr.range) { m.cd = pr.rate * rnd(1.1, .9); m.atk = .3; const sk = m.sk, hit = K.hit(sk), n = 1 + (raw().projCount || 0), a0 = Math.atan2(t.y - m.y, t.x - m.x), sp = pr.speed * (1 + (raw().projSpeed || 0) / 100);
      for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .2;
        C.shoot({ x: m.x, y: m.y, z: .45, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: pr.range / sp + .3, r: .3, hit, minion: true, kb: .2, gfx: { kind: 'orb', size: 3, c: COL.fire },
          onHit: (q, e) => { K.ail(e, sk, hit.avg); for (const o of C.enemiesIn(e.x, e.y, area(pr.splash))) if (o !== e && o.spawnT <= 0) C.hitEnemy(o, hit, { mult: .5, minion: true, quiet: true }); C.part(e.x, e.y, .5, 8, COL.fire, 2, .35); } }); }
      sndOnce('seal', .25); } };
  BR.slam = (m, dt) => { const p = P(), pr = m.sk.params;
    if (m.wind > 0) { m.wind -= dt; m.moving = false; if (m.wind <= 0) slam(m); return; }
    if (dist(m, p) > 10) return warp(m);
    let t = target(m, p.x, p.y, pr.aggro, dt, false); if (t && dist(t, p) > pr.aggro * 1.4) t = m.tgt = null;
    if (!t) return follow(m, dt);
    const d = dist(m, t), reach = t.r + m.r + area(pr.slam) * .45; faceTo(m, t.x, t.y);
    if (d > reach) AI.step(m, t.x, t.y, pr.sp, dt); else { m.moving = false; if (m.cd <= 0) { m.wind = pr.windup; m.sa = Math.atan2(t.y - m.y, t.x - m.x); m.atk = pr.windup + .25; } } };
  function slamAt(m) { const R = area(m.sk.params.slam); return { x: m.x + Math.cos(m.sa) * R * .55, y: m.y + Math.sin(m.sa) * R * .55, R }; }
  function slam(m) { const pr = m.sk.params, s = slamAt(m), hit = K.hit(m.sk); m.cd = pr.rate;
    for (const e of C.enemiesIn(s.x, s.y, s.R)) { if (e.spawnT > 0) continue; const l = dist(e, s) || 1; K.hitE(e, m.sk, hit, { minion: true, kx: (e.x - s.x) / l * pr.kb, ky: (e.y - s.y) / l * pr.kb }); }
    LW.Game.hitProp(s.x, s.y, s.R); slamLook(s.x, s.y, s.R); M.emit('slam', [s.x, s.y, s.R]); C.shake(.12); }
  function slamLook(x, y, R) { C.addFx(C.ringFx(x, y, R, '#a8e4fc', .35)); C.addFx(crackFx(x, y, R)); C.part(x, y, .2, 22, COL.cold, R * 2.2, .5, 4); sndOnce('slam', .1); }
  // frost cracks running out over the ground from the slam
  function crackFx(x, y, R) { const L = []; for (let i = 0; i < 7; i++) { const a = rnd(6.283), pts = [[0, 0]]; let cx = 0, cy = 0, ang = a; for (let k = 0; k < 4; k++) { ang += rnd(.6, -.6); cx += Math.cos(ang) * R * .28; cy += Math.sin(ang) * R * .28; pts.push([cx, cy]); } L.push(pts); }
    return { x, y, upd(f) { return f.t < 1.1; }, ground(f, ctx) { const u = f.t / 1.1; ctx.globalAlpha = 1 - u;
      for (const pts of L) for (let i = 1; i < pts.length; i++) { const [ax, ay] = w2s(x + pts[i - 1][0], y + pts[i - 1][1]), [bx, by] = w2s(x + pts[i][0], y + pts[i][1]); LW.pline(ctx, ax, ay, bx, by, i < 2 ? '#ffffff' : '#8fd8f8'); }
      ctx.globalAlpha = 1; } }; }
  // Skulls keep apart so a swarm reads as an army, not one blob: each has its own flying height, the skulls on one target share
  // out evenly spaced slots on a ring around it (the ring widens when there are many), idle ones circle the witch evenly spaced,
  // and any two that still get closer than SKULL_GAP push off each other (they fly, so walls don't matter).
  const SKULL_GAP = .55, BASH = .24, BASH_HIT = .42;   // bash length (s), and how far into it the head connects
  // screen-px offset of a bashing skull along its line to the target: back 2, snap in 5, ease back out
  const bashOff = m => { if (!(m.bashT > 0)) return 0; const u = 1 - m.bashT / BASH, h = BASH_HIT;
    return u < h * .75 ? -2 * u / (h * .75) : u < h ? -2 + 7 * (u - h * .75) / (h * .25) : 5 * (1 - (u - h) / (1 - h)) ** 2; };
  // the bite's spark: a few short jagged forks crackling out of the impact point, white-hot then yellow, gone in a blink
  function sparkFx(x, y, z) { const F = []; for (let i = 0; i < 4; i++) { let a = rnd(6.283), px = 0, py = 0; const pts = [[0, 0]];
      for (let k = 0; k < 3; k++) { a += rnd(1, -1); const L = 2 + rnd(2.5); px += Math.cos(a) * L; py += Math.sin(a) * L * .7; pts.push([px, py]); } F.push(pts); }
    return { x, y, dur: .14, over(f, ctx) { const [sx, sy] = w2s(x, y, z), v = f.t / .14, flick = Math.floor(f.t * 60) & 1;
      for (const pts of F) for (let i = 1; i < pts.length; i++) { if (i > 3 - v * 3 + 1) break;
        LW.pline(ctx, Math.round(sx + pts[i - 1][0]), Math.round(sy + pts[i - 1][1]), Math.round(sx + pts[i][0]), Math.round(sy + pts[i][1]), v < .35 ? '#ffffff' : flick ? '#f8ec70' : '#fff8c0'); }
      if (v < .4) { ctx.globalAlpha = .9; LW.R(Math.round(sx) - 1, Math.round(sy) - 1, 3, 3, '#ffffff'); ctx.globalAlpha = 1; } },
      light() { LW.Light.add(x, y, z + .3, 18, '#f8ec70', .5); } }; }
  function skullSlots(g, p) { const on = new Map(), idle = [];
    for (const m of M.list) { if (m.dead || m.kind !== 'skull' || m.sw) continue; const t = m.tgt;
      if (t && !t.dead) { let L = on.get(t); if (!L) on.set(t, L = []); L.push(m); } else idle.push(m); }
    const share = (L, cx, cy, R, spin) => { const n = L.length, st = 6.283 / n;   // keep their current order round the ring so nobody crosses
      for (const m of L) m.ang0 = Math.atan2(m.y - cy, m.x - cx); L.sort((a, b) => a.ang0 - b.ang0);
      let sx = 0, sy = 0; L.forEach((m, i) => { sx += Math.cos(m.ang0 - i * st); sy += Math.sin(m.ang0 - i * st); });
      const base = (n > 1 ? Math.atan2(sy, sx) : L[0].ang0) + spin;
      L.forEach((m, i) => { m.slotA = base + i * st; m.slotR = R; }); };
    for (const [t, L] of on) share(L, t.x, t.y, t.r + .45 + Math.max(0, L.length * SKULL_GAP / 6.283 - t.r - .45), .9 * g.dtS);
    if (idle.length) share(idle, p.x, p.y, 1.5 + Math.max(0, idle.length * SKULL_GAP / 6.283 - 1.5), 1.4 * g.dtS); }
  BR.skull = (m, dt) => { const p = P(), pr = m.sk.params, g = G(); m.z = m.alt + Math.sin(g.t * 6 + m.ph) * .12;
    if (dist(m, p) > 14) { die(m, true); return; }   // skulls never swoosh home: left behind, they fizzle out - cast more
    const t = target(m, m.x, m.y, pr.range, dt, false); let tx, ty, sp = pr.sp;
    if (t) { const d = dist(m, t), ring = m.slotR || t.r + .45, reach = ring + .35; faceTo(m, t.x, t.y);
      if (d > reach + .8) { tx = t.x; ty = t.y; } else { const a = m.slotA == null ? m.ph : m.slotA + Math.sin(g.t * 7 + m.ph) * .12; tx = t.x + Math.cos(a) * ring; ty = t.y + Math.sin(a) * ring; sp *= .7; }
      if (d <= reach) {
        if (m.cd <= 0 && !(m.bashT > 0)) { m.cd = pr.rate; m.bashT = m.atk = BASH; m.bashE = t; m.bashHit = false; const [ax, ay] = w2s(m.x, m.y, m.z), [bx, by] = w2s(t.x, t.y, .6), l = Math.hypot(bx - ax, by - ay) || 1; m.bashDx = (bx - ax) / l; m.bashDy = (by - ay) / l; } } }
    else { const a = m.slotA == null ? m.ph : m.slotA, R = m.slotR || 1.5; tx = p.x + Math.cos(a) * R; ty = p.y + Math.sin(a) * R; faceTo(m, tx, ty); }
    // the head-bash: rear back, snap in - the bite lands on the snap - then bob back out (drawn in drawM)
    if (m.bashT > 0) { m.bashT -= dt; const e = m.bashE;
      if (!m.bashHit && m.bashT <= BASH * (1 - BASH_HIT)) { m.bashHit = true;
        if (e && !e.dead) { K.hitE(e, m.sk, K.hit(m.sk), { minion: true, kx: (e.x - m.x) * .5, ky: (e.y - m.y) * .5 }); const l = dist(m, e) || 1, ix = e.x - (e.x - m.x) / l * e.r * .8, iy = e.y - (e.y - m.y) / l * e.r * .8;
          biteLook(ix, iy, (m.z + .6) / 2); M.emit('bite', [ix, iy, (m.z + .6) / 2]); } } }
    const dx = tx - m.x, dy = ty - m.y, l = Math.hypot(dx, dy) || 1, s = Math.min(l, sp * dt); m.x += dx / l * s; m.y += dy / l * s; m.moving = true;   // flies: no walls
    if (g.pt.length < 600 && Math.random() < .35) g.pt.push({ x: m.x, y: m.y, z: m.z + .3, vx: rnd(.6, -.6), vy: rnd(.6, -.6), vz: rnd(.6), l: .2, c: COL.light[(Math.random() * 3) | 0], g: 0 }); };
  BR.decoy = (m, dt) => { m.moving = false; m.burstT -= dt; if (m.pend > 0 && m.burstT <= 0) { burst(m, m.pend); m.pend = 0; m.burstT = m.sk.params.every; } };
  function burst(m, k, last) { const sk = m.sk, pr = sk.params, R = area(pr.burst) * (last ? 1.3 : 1), hit = K.hit(sk, m.mhp / Math.max(1, baseLife(sk)) * k);
    for (const e of C.enemiesIn(m.x, m.y, R)) { if (e.spawnT > 0) continue; const l = dist(e, m) || 1; K.hitE(e, sk, hit, { minion: true, kx: (e.x - m.x) / l * 1.5, ky: (e.y - m.y) / l * 1.5, quiet: Math.random() < .3 }); }
    burstLook(m.x, m.y, R); M.emit('burst', [m.x, m.y, R]); m.puff = .25; }
  function biteLook(x, y, z) { C.addFx(sparkFx(x, y, z)); C.part(x, y, .7, 6, COL.light, 2.5, .25); sndOnce('bite', .07); }
  function burstLook(x, y, R) { C.addFx(C.ringFx(x, y, R, '#c8f0ff', .35)); C.part(x, y, .6, 18, KCOL.decoy, R * 1.8, .7, -1); sndOnce('spore', .12); }
  // online (js/net.js): M.emit tells the other players about an attack's look; M.look replays one they told us about.
  // M.remote draws another player's minion from what they send (no brain here: it lives on its owner's machine).
  M.emit = () => { };
  M.look = (k, a) => k === 'slam' ? slamLook(a[0], a[1], a[2]) : k === 'bite' ? biteLook(a[0], a[1], a[2]) : k === 'burst' ? burstLook(a[0], a[1], a[2]) : null;
  M.remote = { draw: (ctx, m) => drawM(ctx, m),
    ground: (ctx, m) => { if (m.wind > 0) { const s = slamAt(m), u = 1 - m.wind / m.sk.params.windup; C.isoRing(ctx, s.x, s.y, s.R, '#a8e4fc', 3); C.isoRing(ctx, s.x, s.y, s.R * u, '#ffffff'); }
      if (m.kind === 'decoy') { ctx.globalAlpha = .25; C.isoRing(ctx, m.x, m.y, m.sk.params.taunt * .25, '#8fd8f8', 4); ctx.globalAlpha = 1; } },
    light: m => { const L = LIGHT[m.kind]; LW.Light.add(m.x, m.y, .6 + m.z, L[1], L[0], L[2]); },
    over: (ctx, m) => { if (m._gl) { ctx.globalAlpha = m._gl[3]; ctx.drawImage(m._gl[0], m._gl[1], m._gl[2]); ctx.globalAlpha = 1; } } };

  // ---------------------------------------------------------- per frame
  K.hooks.update.push(dt => { const g = G(), p = P(); if (!p) return;
    // live limits (respec / gear swaps): the oldest above the limit go
    const by = {}; for (const m of M.list) if (!m.dead) (by[m.id] = by[m.id] || []).push(m);
    for (const id in by) { const cap = capOf(by[id][0].sk); for (let i = 0; i < by[id].length - cap; i++) die(by[id][i], true); }
    for (const m of M.list) { if (m.dead) continue; m.age += dt; m.flash -= dt; m.cd -= dt; m.atk = (m.atk || 0) - dt; m.puff = (m.puff || 0) - dt;
      if (m.t !== Infinity && (m.t -= dt) <= 0) { die(m, true); C.part(m.x, m.y, .5 + m.z, 10, KCOL[m.kind], 1.5, .4); continue; }
      if (m.body && (m.lifeT -= dt) <= 0) { m.lifeT = .5; const want = lifeOf(m.sk); if (want !== m.mhp) { m.hp = Math.max(1, m.hp * want / m.mhp); m.mhp = want; } }   // minion life follows the sheet
      if (m.sw) { swoosh(m, dt); continue; }
      BR[m.kind](m, dt); stuckCheck(m, dt); }
    g.dtS = dt; skullSlots(g, p);
    for (const a of M.list) { if (a.dead || a.kind !== 'skull' || a.sw) continue;   // skulls push off each other
      for (const b of M.list) { if (b === a || b.dead || b.kind !== 'skull' || b.sw) continue; const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
        if (d < SKULL_GAP) { const k = d > .001 ? (SKULL_GAP - d) * .5 / d : 0, j = d > .001 ? 0 : rnd(6.283); a.x += d > .001 ? dx * k : Math.cos(j) * .05; a.y += d > .001 ? dy * k : Math.sin(j) * .05; } } }
    // minions shoulder each other apart (skulls fly)
    for (let i = 0; i < M.list.length; i++) { const a = M.list[i]; if (a.dead || !a.body || a.kind === 'decoy') continue;
      for (let j = 0; j < M.list.length; j++) { const b = M.list[j]; if (i === j || b.dead || !b.body) continue; const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy), mn = a.r + b.r; if (d < mn && d > .001) C.moveEnt(a, dx / d * (mn - d) * .5, dy / d * (mn - d) * .5, a.r); } }
    M.list = M.list.filter(m => !m.dead); });
  // a new zone: permanent minions arrive with the witch, temporary ones are gone
  K.hooks.reset.push(() => { const p = P(); M.list = M.list.filter(m => m.t === Infinity && !m.dead); if (!p) return; for (const m of M.list) { const at = freeNear(p.x, p.y, .6, 1.5); m.x = at.x; m.y = at.y; m.tgt = null; m.wind = 0; } });

  // ---------------------------------------------------------- enemies attack minions
  function pickTarget(e, dP) { const g = G(); if (e.mt && (e.mt.dead || !e.mt.body)) { e.mt = null; e.mtN = 0; }
    if (g.t < (e.mtN || 0)) return e.mt; e.mtN = g.t + .4;
    let best = null, bs = dP; for (const m of M.list) { if (!m.body || m.dead || m.sw) continue; const d = dist(m, e); if (d > 8) continue;
      const sc = m.kind === 'decoy' ? (d < m.sk.params.taunt ? d * .33 : d) : d * 1.15; if (sc < bs) { bs = sc; best = m; } }
    return e.mt = best; }
  const upd0 = AI.update;
  AI.update = (e, dt, d) => { if (!M.list.length || e.boss || e.def.boss) return upd0(e, dt, d); const tg = pickTarget(e, d); if (!tg) return upd0(e, dt, d);
    const g = G(), real = g.p, hp0 = C.hitPlayer, nf = AI.noFlow, proxy = Object.create(real);
    // the proxy stands on the minion's near edge: enemy reach is measured to the witch's small body, a mushroom is wider
    const l = dist(tg, e) || 1, edge = Math.max(0, Math.min(tg.r - .15, l - .3)); proxy.x = tg.x + (e.x - tg.x) / l * edge; proxy.y = tg.y + (e.y - tg.y) / l * edge; proxy.mvx = 0; proxy.mvy = 0; proxy.moving = false;
    M.realP = real; M.hitPlayer0 = hp0; g.p = proxy; C.hitPlayer = (amt, elem, o) => M.hurt(tg, amt, elem, o && o.src); AI.noFlow = true;
    try { upd0(e, dt, dist(proxy, e)); } finally { g.p = real; C.hitPlayer = hp0; AI.noFlow = nf; M.realP = null; M.hitPlayer0 = null; } };

  // ---------------------------------------------------------- drawing
  function drawM(ctx, m) { const Sp = LW.SPR[m.sk.params.spr]; if (!Sp) return; const g = G(), [sx, sy] = w2s(m.x, m.y), nf = Sp.f.length;
    const fi = nf > 2 && (m.atk > 0 || m.wind > 0) ? 2 : nf > 1 && (m.moving || m.kind === 'skull') ? Math.floor(g.t * 6 + m.ph) % 2 : 0;
    const right = m.face > 0, img = m.flash > 0 ? (right ? Sp.whf : Sp.wh)[fi] : (right ? Sp.ff : Sp.f)[fi], fly = Sp.fly || 0;
    const squash = m.kind === 'decoy' && m.puff > 0 ? 1 : 0, bo = bashOff(m), X = Math.round(sx) - (Sp.w >> 1) + Math.round((m.bashDx || 0) * bo), Y = Math.round(sy) - Sp.h - fly - Math.round(m.z * 16) + squash + Math.round((m.bashDy || 0) * bo);
    if (fly || m.z) { ctx.globalAlpha = .3; LW.ell(ctx, Math.round(sx), Math.round(sy), 3, 1, '#000000'); }
    const fade = m.t === Infinity ? 1 : Math.min(1, m.t * 2.5); ctx.globalAlpha = Math.min(1, m.age * 5) * fade; ctx.drawImage(img, X, Y); ctx.globalAlpha = 1;
    m._gl = Sp.gf ? [(right ? Sp.gff : Sp.gf)[fi], X, Y, fade] : null;
    if (m.body && m.hp < m.mhp) { const w = 12, bx = Math.round(sx) - 6, by = Y - 3; LW.R(bx, by, w, 2, '#10161a'); LW.R(bx, by, Math.max(1, Math.round(w * m.hp / m.mhp)), 2, '#58d040'); } }
  K.hooks.draw.push(dl => { for (const m of M.list) dl.push({ k: m.x + m.y, fn: ctx => drawM(ctx, m) }); });
  C.hooks.ground.push(ctx => { for (const m of M.list) if (m.wind > 0) { const s = slamAt(m), u = 1 - m.wind / m.sk.params.windup; C.isoRing(ctx, s.x, s.y, s.R, '#a8e4fc', 3); C.isoRing(ctx, s.x, s.y, s.R * u, '#ffffff'); }
    for (const m of M.list) if (m.kind === 'decoy') { ctx.globalAlpha = .25; C.isoRing(ctx, m.x, m.y, m.sk.params.taunt * .25, '#8fd8f8', 4); ctx.globalAlpha = 1; } });
  C.hooks.over.push(ctx => { for (const m of M.list) if (m._gl && !m.dead) { ctx.globalAlpha = m._gl[3]; ctx.drawImage(m._gl[0], m._gl[1], m._gl[2]); ctx.globalAlpha = 1; } });
  C.hooks.lights.push(() => { for (const m of M.list) { const L = LIGHT[m.kind]; LW.Light.add(m.x, m.y, .6 + m.z, L[1], L[0], L[2]); } });

  // ---------------------------------------------------------- auto-cast: keep permanent minions topped up; skulls / decoys while fighting
  K.auto.minion = (sk, near) => { const pr = sk.params, n = M.count(sk.id);
    if (pr.noLimit) return !!near && n < 6;
    if (pr.ai === 'decoy') return !!near && n < capOf(sk);
    return n < capOf(sk); };
})();
