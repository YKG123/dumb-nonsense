'use strict';
// ============================================================ LW.AI — basic enemy brains for the archetype table in ARCHITECTURE.md,
// monster affixes (LW.MODS), onDeath effects. Movement and attack timers are scaled by e.slow (chill).
(function () {
  const C = LW.Combat, Bal = LW.Bal, rnd = LW.rnd, COL = C.COL;
  const AI = LW.AI = {};
  const G = () => LW.G, P = () => LW.G.p;
  const CULT = { acolyte: 1, chanter: 1, pyrecaller: 1, crossbowman: 1, zealot: 1, bannerman: 1 };

  // ---------------------------------------------------------- pathing
  // Flow field on the collision grid (4 cells per tile): BFS distance to the player, rebuilt when the player changes tile.
  // A cell counts as open only if every cell within 2 of it is free, i.e. an enemy body (up to ~.5 tiles) centred there touches no wall,
  // so following the field never wedges an enemy on a corner. Enemies chasing the player follow it when they have no line of
  // sight or keep bumping into a wall, so they walk around walls instead of grinding on them.
  const FLOW = { Z: null };
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const FLOW_MAX = 70 * 4;   // search radius: 70 tiles of walking
  const PAD = []; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 5) PAD.push([dx, dy]);   // ~.6 tiles of clearance
  function flowPass(Z) { const CG = Z.N * 4, COL = Z.COL, pass = new Uint8Array(CG * CG);
    for (let y = 2; y < CG - 2; y++) for (let x = 2; x < CG - 2; x++) { let ok = 1; for (const [dx, dy] of PAD) if (COL[(y + dy) * CG + x + dx]) { ok = 0; break; } pass[y * CG + x] = ok; }
    return pass; }
  function flowUpdate() { const Z = LW.World.cur, p = P(); if (!Z || !Z.COL) return null; const CG = Z.N * 4;
    if (FLOW.Z !== Z) { Object.assign(FLOW, { Z, CG, pass: flowPass(Z), dist: new Int16Array(CG * CG), q: new Int32Array(CG * CG), key: -1, n: 0 }); }
    const key = Math.floor(p.y) * Z.N + Math.floor(p.x); if (key === FLOW.key) return FLOW;
    FLOW.key = key; if (++FLOW.n % 10 === 0) FLOW.pass = flowPass(Z);   // props get broken / added: refresh now and then
    const D = FLOW.dist, Q = FLOW.q, pass = FLOW.pass; D.fill(-1);
    const sx = Math.floor(p.x * 4), sy = Math.floor(p.y * 4); if (sx < 0 || sy < 0 || sx >= CG || sy >= CG) return FLOW;
    let h = 0, t = 0; D[sy * CG + sx] = 0; Q[t++] = sy * CG + sx;
    while (h < t) { const i = Q[h++], x = i % CG, y = (i / CG) | 0, dn = D[i] + 1; if (dn > FLOW_MAX) continue;
      for (let k = 0; k < 8; k++) { const nx = x + DIRS[k][0], ny = y + DIRS[k][1]; if (nx < 0 || ny < 0 || nx >= CG || ny >= CG) continue; const j = ny * CG + nx; if (D[j] >= 0 || !pass[j]) continue;
        if (k >= 4 && (!pass[y * CG + nx] || !pass[ny * CG + x])) continue;   // no corner cutting
        D[j] = dn; Q[t++] = j; } }
    return FLOW; }
  // next waypoint toward the player: walk down the field up to ~3 tiles and keep the farthest point reachable in a straight line
  function flowTarget(e) { const F = flowUpdate(); if (!F) return null; const Z = F.Z, CG = F.CG, D = F.dist, pass = F.pass;
    let x = Math.floor(e.x * 4), y = Math.floor(e.y * 4); if (x < 0 || y < 0 || x >= CG || y >= CG) return null;
    if (D[y * CG + x] < 0) {   // off the field (wedged against a wall): head for a nearby field cell it can walk to in a straight line
      let bw = null, bs = 1e9, nw = null, ns = 1e9;
      for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= CG || ny >= CG) continue; const j = ny * CG + nx; if (D[j] < 0) continue;
        const w = { x: (nx + .5) / 4, y: (ny + .5) / 4 }, sc = D[j] + 3 * Math.hypot(dx, dy); if (sc < ns) { ns = sc; nw = w; } if (sc < bs && clearPath(Z, e.x, e.y, w.x, w.y, e.r)) { bs = sc; bw = w; } }
      return bw || nw; }
    let first = null, best = null;
    for (let s = 0; s < 12; s++) { const i = y * CG + x; let bi = -1, bd = D[i];
      for (let k = 0; k < 8; k++) { const nx = x + DIRS[k][0], ny = y + DIRS[k][1]; if (nx < 0 || ny < 0 || nx >= CG || ny >= CG) continue; const j = ny * CG + nx, dj = D[j];
        if (dj < 0 || dj >= bd) continue; if (k >= 4 && (!pass[y * CG + nx] || !pass[ny * CG + x])) continue; bd = dj; bi = j; }
      if (bi < 0) break; x = bi % CG; y = (bi / CG) | 0; const w = { x: (x + .5) / 4, y: (y + .5) / 4 }; if (!first) first = w;
      if ((s & 3) === 3 || D[bi] === 0) { if (clearPath(Z, e.x, e.y, w.x, w.y, e.r)) best = w; else break; }
      if (D[bi] === 0) break; }
    return best || first; }
  function clearPath(Z, x0, y0, x1, y1, r) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d * 5); for (let i = 1; i <= n; i++) { const t = i / n; if (Z.blocked(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r)) return false; } return true; }
  AI.flowTarget = flowTarget;   // AI.noFlow = true turns the flow field off (debug / comparison)

  // ---------------------------------------------------------- movement
  // step toward (tx,ty) at speed sp (tiles/s); dir=-1 flees. Wall-slide with a remembered side (e.av) like the legacy game.
  // Chasing the player without line of sight (or after bumping a wall) follows the flow field instead of the straight line.
  function step(e, tx, ty, sp, dt, dir = 1) {
    if (dir === 1 && !e.phase && e.ai && !AI.noFlow) { const p = P(), near = Math.hypot(tx - p.x, ty - p.y) < 3;
      e.flowT = Math.max(0, (e.flowT || 0) - dt);
      if (near && (!e.ai.los || e.flowT > 0) && Math.hypot(p.x - e.x, p.y - e.y) > 1.2) { const w = flowTarget(e); if (w) { tx = w.x; ty = w.y; } } }
    let dx = (tx - e.x) * dir, dy = (ty - e.y) * dir; const l = Math.hypot(dx, dy); if (l < .01) return 0; dx /= l; dy /= l;
    // separation
    for (const o of G().en) { if (o === e || o.dead || o.spawnT > 0) continue; const ox = e.x - o.x, oy = e.y - o.y, d = Math.hypot(ox, oy), m = e.r + o.r; if (d < m && d > .001) { dx += ox / d * (m - d) / m * 1.5; dy += oy / d * (m - d) / m * 1.5; } }
    const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
    const s = sp * dt * (e.slow || 1) * (e.spMul || 1);
    if (e.phase) { const W = LW.World.cur; if (W.kindAt(e.x + dx * s, e.y + dy * s) !== 'void') { e.x += dx * s; e.y += dy * s; } e.moving = true; return s; }
    let mv = C.moveEnt(e, dx * s, dy * s, e.r);
    if (mv < s * .3 && dir === 1) e.flowT = 1.5;   // bumped a wall: path around it for a while
    if (mv < s * .3) { e.av = e.av || (Math.random() < .5 ? 1 : -1); for (const a of [.8, 1.5]) { const ca = Math.cos(a * e.av), sa = Math.sin(a * e.av), rx = dx * ca - dy * sa, ry = dx * sa + dy * ca; mv = C.moveEnt(e, rx * s, ry * s, e.r); if (mv > s * .3) break; } if (mv < s * .3) e.av = -e.av; }
    e.moving = mv > 0.001; return mv;
  }
  AI.step = step;
  const faceP = e => { const p = P(), s = (p.x - e.x) - (p.y - e.y); if (Math.abs(s) > .05) e.face = s > 0 ? 1 : -1; };
  const hurt = (e, mult) => e.dmg * (mult || 1) * (e.dmgMul || 1);
  const elemOf = e => e.elemO || e.def.elem || 'phys';
  const gfxOf = (e, g) => Object.assign({ c: COL[elemOf(e)] || COL.phys, size: 3, kind: 'orb' }, g || {});
  function shootAt(e, ang, a, mult) { const g = gfxOf(e, a.gfx); C.shoot({ x: e.x, y: e.y, vx: Math.cos(ang) * (a.speed || 5.5), vy: Math.sin(ang) * (a.speed || 5.5), life: (a.range || 8) / (a.speed || 5.5) + .6, r: .25, friendly: false, dmg: hurt(e, mult), elem: elemOf(e), src: e, gfx: g, z: .6 }); }
  AI.shootAt = shootAt;

  // ---------------------------------------------------------- archetypes
  const BR = {};
  BR.melee = (e, dt, d, a) => { const p = P(), A = e.ai, rng = (a.range || .65) + e.r;
    if (A.wind > 0) { A.wind -= dt * e.slow; e.moving = false; if (A.wind <= 0) { e.atkAnim = .25; if (Math.hypot(p.x - e.x, p.y - e.y) < rng + .35) C.hitPlayer(hurt(e), elemOf(e), { src: e }); A.cd = a.cd || .9; } return; }
    if (d > rng) step(e, p.x, p.y, e.sp, dt); else { e.moving = false; if (A.cd <= 0) A.wind = a.windup || .25; } };
  BR.swarm = (e, dt, d, a) => { const p = P(), A = e.ai, rng = (a.range || .6) + e.r;
    if (d > rng) { const w = Math.sin(G().t * 3 + e.ph) * Math.min(1.5, d * .3), px = -(p.y - e.y) / (d || 1), py = (p.x - e.x) / (d || 1); step(e, p.x + px * w, p.y + py * w, e.sp, dt); }
    else { e.moving = false; if (A.cd <= 0) { e.atkAnim = .2; C.hitPlayer(hurt(e), elemOf(e), { src: e }); A.cd = a.cd || .7; } } };
  BR.ranged = (e, dt, d, a) => { const p = P(), A = e.ai, keep = a.keep || 4, rng = a.range || 7;
    if (d < keep - .6) step(e, p.x, p.y, e.sp * .8, dt, -1); else if (d > rng - .5 || !A.los) step(e, p.x, p.y, e.sp, dt);
    else { A.str = A.str || (Math.random() < .5 ? 1 : -1); const px = -(p.y - e.y) / d, py = (p.x - e.x) / d; if (step(e, e.x + px * A.str, e.y + py * A.str, e.sp * .4, dt) < .001) A.str = -A.str; }
    if (A.cd <= 0 && d < rng && A.los) { const n = a.count || 1, base = Math.atan2(p.y - e.y, p.x - e.x); for (let i = 0; i < n; i++) shootAt(e, base + (i - (n - 1) / 2) * (a.spread || 0), a, a.mult); e.atkAnim = .3; A.cd = (a.cd || 2.2) * rnd(1.15, .85); LW.snd('cast'); } };
  BR.charger = (e, dt, d, a) => { const p = P(), A = e.ai;
    if (A.dash > 0) { A.dash -= dt; const s = (a.speed || 11) * dt, mv = C.moveEnt(e, A.dx * s, A.dy * s, e.r); e.moving = true; if (!A.hit && Math.hypot(p.x - e.x, p.y - e.y) < e.r + .4) { A.hit = 1; C.hitPlayer(hurt(e, a.mult || 1.6), elemOf(e), { src: e }); } if (mv < s * .2) A.dash = 0; if (A.dash <= 0) A.cd = a.cd || 3.5; return; }
    if (A.wind > 0) { A.wind -= dt * e.slow; e.moving = false; if (A.wind <= 0) { A.dash = ((a.range || 6) + 2) / (a.speed || 11); A.hit = 0; e.atkAnim = .4; } return; }
    if (A.cd <= 0 && d < (a.range || 6) && A.los) { A.wind = a.windup || .6; const l = d || 1; A.dx = (p.x - e.x) / l; A.dy = (p.y - e.y) / l; const x = e.x, y = e.y, len = (a.range || 6) + 2, dx = A.dx, dy = A.dy;
      C.addFx({ dur: A.wind, upd(f) { return f.t < f.dur && !e.dead; }, ground(f, ctx) { const [x0, y0] = LW.World.w2s(e.x, e.y), [x1, y1] = LW.World.w2s(e.x + dx * len, e.y + dy * len); ctx.globalAlpha = .35 + .4 * (f.t / f.dur); LW.pline(ctx, x0, y0, x1, y1, '#ff5040'); LW.pline(ctx, x0, y0 + 1, x1, y1 + 1, '#ff5040'); ctx.globalAlpha = 1; } }); return; }
    if (d > 1.2) step(e, p.x, p.y, e.sp, dt); else BR.melee(e, dt, d, { range: .7, cd: 1.2, windup: .3 }); };
  BR.caster = (e, dt, d, a) => { const p = P(), A = e.ai, rng = a.range || 8;
    if (d > rng * .85 || !A.los) step(e, p.x, p.y, e.sp, dt); else if (d < 3) step(e, p.x, p.y, e.sp * .7, dt, -1); else e.moving = false;
    if (A.cd <= 0 && d < rng && A.los) { const n = a.count || 1, R = a.r || 1.4; for (let i = 0; i < n; i++) { const x = p.x + (i ? rnd(2, -2) : (p.mvx || 0) * (p.moving ? 1 : 0)), y = p.y + (i ? rnd(2, -2) : (p.mvy || 0) * (p.moving ? 1 : 0));
        C.telegraph({ x, y, r: R, t: a.delay || .9, col: LW.UIC.elem[elemOf(e)], fire: () => { C.enemyAoe(x, y, R, hurt(e, a.mult || 1.5), elemOf(e), e); C.part(x, y, .2, 16, COL[elemOf(e)] || COL.phys, 3, .5); } }); }
      e.atkAnim = .4; A.cd = (a.cd || 3) * rnd(1.15, .85); LW.snd('cast'); } };
  BR.exploder = (e, dt, d, a) => { const p = P(), A = e.ai;
    if (A.fuse > 0) { A.fuse -= dt; e.fl = Math.floor(A.fuse * 12) & 1 ? .05 : 0; e.moving = false; if (A.fuse <= 0) { const R = a.r || 1.8; C.enemyAoe(e.x, e.y, R, hurt(e, a.mult || 2), elemOf(e), e); C.addFx(C.ringFx(e.x, e.y, R, '#ff7030', .35)); C.part(e.x, e.y, .4, 30, COL.fire, 4, .6); LW.snd('boom'); C.shake(.2); e.exploded = true; e.noLoot = true; C.kill(e, 'fire'); } return; }
    if (d < 1.1) { A.fuse = a.fuse || .6; C.telegraph({ x: e.x, y: e.y, r: a.r || 1.8, t: A.fuse, follow: e }); } else step(e, p.x, p.y, e.sp, dt); };
  BR.summoner = (e, dt, d, a) => { const p = P(), A = e.ai;
    if (d < 5) step(e, p.x, p.y, e.sp, dt, -1); else if (d > 8) step(e, p.x, p.y, e.sp, dt); else e.moving = false;
    if (A.cd <= 0) { const mine = G().en.filter(o => o.master === e && !o.dead).length; if (mine < (a.max || 6)) { for (let i = 0; i < (a.n || 2) && mine + i < (a.max || 6); i++) AI.spawnNear(a.summon, e, { master: e }); e.atkAnim = .5; LW.snd('dark'); } A.cd = a.cd || 5; } };
  BR.turret = (e, dt, d, a) => { const p = P(), A = e.ai; e.moving = false;
    if (A.burst > 0) { A.bt -= dt; if (A.bt <= 0) { A.burst--; A.bt = .15; shootAt(e, Math.atan2(p.y - e.y, p.x - e.x) + rnd(.12, -.12), a, a.mult); } return; }
    if (A.cd <= 0 && d < 10 && A.los) { const n = a.count || 8, pat = a.pattern || 'ring';
      if (pat === 'ring') { const o = rnd(6.28); for (let i = 0; i < n; i++) shootAt(e, o + i / n * 6.283, a, a.mult); }
      else if (pat === 'burst') { A.burst = n; A.bt = 0; }
      else { const b = Math.atan2(p.y - e.y, p.x - e.x); for (let i = 0; i < Math.min(n, 3); i++) shootAt(e, b + (i - 1) * .15, a, a.mult); }
      e.atkAnim = .3; A.cd = a.cd || 2.5; LW.snd('cast'); } };
  BR.leaper = (e, dt, d, a) => { const p = P(), A = e.ai;
    if (A.air > 0) { A.air -= dt; const u = 1 - A.air / A.airT; e.x = A.fx + (A.tx - A.fx) * u; e.y = A.fy + (A.ty - A.fy) * u; e.z = Math.sin(u * Math.PI) * 1.5; e.moving = true; if (A.air <= 0) { e.z = 0; if (LW.World.cur.blocked(e.x, e.y, e.r)) { e.x = A.fx; e.y = A.fy; } A.cd = a.cd || 3; } return; }
    if (A.cd <= 0 && d < (a.range || 5) && d > 1.5 && A.los) { A.fx = e.x; A.fy = e.y; A.tx = p.x; A.ty = p.y; A.airT = A.air = a.air || .6; const R = a.r || 1.1, x = p.x, y = p.y;
      C.telegraph({ x, y, r: R, t: A.air, col: '#ff5040', fire: () => { if (e.dead) return; C.enemyAoe(x, y, R, hurt(e, a.mult || 1.3), elemOf(e), e); C.part(x, y, .1, 12, COL.phys, 2.5, .4); C.shake(.1); } }); e.atkAnim = .6; return; }
    if (d > .9) step(e, p.x, p.y, e.sp, dt); else BR.melee(e, dt, d, { range: .65, cd: 1, windup: .3 }); };
  BR.lobber = (e, dt, d, a) => { const p = P(), A = e.ai, rng = a.range || 7;
    if (d > rng * .9 || !A.los) step(e, p.x, p.y, e.sp, dt); else if (d < 3.5) step(e, p.x, p.y, e.sp * .8, dt, -1); else e.moving = false;
    if (A.cd <= 0 && d < rng && A.los) { const x = p.x, y = p.y, R = a.r || 1.2, el = elemOf(e), fl = .4 + d * .09, g = gfxOf(e, a.gfx), x0 = e.x, y0 = e.y;
      C.telegraph({ x, y, r: R, t: fl, col: LW.UIC.elem[el], fire: () => { C.enemyAoe(x, y, R, hurt(e, a.mult || .8), el, e); C.part(x, y, .2, 14, COL[el] || COL.phys, 3, .5);
        if (a.pool) C.zone({ x, y, r: R, dur: a.pool, friendly: false, dmg: hurt(e, a.poolMult || .5), elem: el, col: LW.UIC.elem[el] }); LW.snd('boom'); } });
      C.addFx({ dur: fl, upd(f) { return f.t < f.dur; }, over(f, ctx) { const u = f.t / f.dur, [sx, sy] = LW.World.w2s(x0 + (x - x0) * u, y0 + (y - y0) * u, .6 + Math.sin(u * Math.PI) * 3); LW.disc(ctx, Math.round(sx), Math.round(sy), 3, g.c[2]); LW.disc(ctx, Math.round(sx), Math.round(sy), 2, g.c[1]); LW.disc(ctx, Math.round(sx), Math.round(sy), 0, g.c[0]); } });
      e.atkAnim = .4; A.cd = (a.cd || 3) * rnd(1.15, .85); } };
  BR.healer = (e, dt, d, a) => { const p = P(), A = e.ai;
    if (d < 4.5) step(e, p.x, p.y, e.sp, dt, -1); else if (d > 8) step(e, p.x, p.y, e.sp, dt); else e.moving = false;
    if (A.cd <= 0) { const R = a.r || 4, hurtA = G().en.filter(o => !o.dead && o !== e && o.hp < o.mhp && Math.hypot(o.x - e.x, o.y - e.y) < R);
      if (hurtA.length) { for (const o of hurtA) { o.hp = Math.min(o.mhp, o.hp + o.mhp * (a.heal || .15)); C.part(o.x, o.y, .6, 6, COL.green, 1.5, .6, -3); } C.addFx(C.ringFx(e.x, e.y, R, '#80f060', .5)); e.atkAnim = .4; LW.snd('heal'); A.cd = a.cd || 4; } else A.cd = .5; } };
  BR.phaser = (e, dt, d, a) => { const p = P(), A = e.ai; e.phase = true; A.ft = (A.ft || 0) + dt; const per = a.fade || 2;
    const was = e.faded; e.faded = (A.ft % (per * 2)) > per && d > 1.4; e.invuln = e.faded; if (was !== e.faded) C.part(e.x, e.y, .6, 6, COL.shadow, 1.5, .4);
    const rng = (a.range || .7) + e.r;
    if (A.wind > 0) { A.wind -= dt * e.slow; if (A.wind <= 0) { e.atkAnim = .25; if (d < rng + .35) C.hitPlayer(hurt(e), elemOf(e), { src: e }); A.cd = a.cd || 1.2; } return; }
    if (d > rng) step(e, p.x, p.y, e.sp, dt); else if (!e.faded && A.cd <= 0) A.wind = .3; };

  // ---------------------------------------------------------- lifecycle
  AI.init = e => { e.ai = { cd: rnd(1.2, .3), los: true, losT: 0 }; e.slow = 1; e.z = 0; if (e.def.ai === 'phaser') e.phase = true; };
  AI.spawnNear = (id, src, o = {}) => { const W = LW.World.cur; for (let t = 0; t < 12; t++) { const a = rnd(6.283), r = rnd(1.8, .6), x = src.x + Math.cos(a) * r, y = src.y + Math.sin(a) * r;
      if (!W.blocked(x, y, .3)) { const m = C.spawnEnemy(id, x, y, src.lvl, 0, { awake: true, minion: true, noLoot: true, spawnT: .45 }); if (m) { m.master = o.master || null; m.asleep = false; m.seen = true; } return m; } } return null; };
  AI.update = (e, dt, d) => {
    const A = e.ai, def = e.def, a = def.atk || {}; e.slow = e.slow || 1;
    if (e.held > 0) { e.held -= dt; e.moving = false; return; }                                   // puppeted by a boss move (Mannequeen's display)
    if (def.brain && LW.Boss.BRAINS && LW.Boss.BRAINS[def.brain]) { LW.Boss.BRAINS[def.brain](e, dt, d); return; }   // boss minions with their own script (js/boss_moves.js)
    A.cd -= dt * e.slow; if (e.atkAnim > 0) e.atkAnim -= dt;
    A.losT -= dt; if (A.losT <= 0) { A.losT = .3; A.los = C.los(e.x, e.y, P().x, P().y); }
    faceP(e);
    if (!A.barked && CULT[e.id] && Math.random() < .15) { const b = LW.t('bark.cult'); if (Array.isArray(b)) C.text(e.x, e.y - .5, LW.pick(b), '#ff8a80'); } A.barked = true;
    (BR[def.ai] || BR.melee)(e, dt, d, a);
    // monster affix behaviours
    for (const m of e.mods) { const M = LW.MODS[m]; if (!M.fx) continue; A.mt = A.mt || {};
      if (M.fx === 'pulse') { A.mt[m] = (A.mt[m] || rnd(M.cd)) - dt; if (A.mt[m] <= 0) { A.mt[m] = M.cd; const o = rnd(6.28); for (let i = 0; i < M.n; i++) { const an = o + i / M.n * 6.283; C.shoot({ x: e.x, y: e.y, vx: Math.cos(an) * M.speed, vy: Math.sin(an) * M.speed, life: 3, r: .25, friendly: false, dmg: hurt(e, M.mult), elem: M.elem, src: e, gfx: { c: COL[M.elem], size: 2 } }); } } }
      else if (M.fx === 'trail') { A.mt[m] = (A.mt[m] || 0) - dt; if (A.mt[m] <= 0 && e.moving) { A.mt[m] = M.every; C.zone({ x: e.x, y: e.y, r: M.r, dur: M.dur, friendly: false, dmg: hurt(e, M.mult), elem: M.elem, col: LW.UIC.elem[M.elem] }); } }
      else if (M.fx === 'aura') { for (const o of G().en) if (o !== e && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < M.r) { o.auraT = .3; o.auraSp = M.sp; o.auraDmg = M.dmg; } }
      else if (M.fx === 'regen') { if (G().t - (e.lastHit || -9) > 3) e.hp = Math.min(e.mhp, e.hp + e.mhp * M.pct / 100 * dt); }
      else if (M.fx === 'blink') { A.mt[m] = (A.mt[m] === undefined ? M.cd : A.mt[m]) - dt; if (A.mt[m] <= 0 && d > 2.5) { A.mt[m] = M.cd; const p = P(); for (let t = 0; t < 8; t++) { const an = rnd(6.28), x = p.x + Math.cos(an) * 1.6, y = p.y + Math.sin(an) * 1.6; if (!LW.World.cur.blocked(x, y, e.r)) { C.part(e.x, e.y, .6, 10, COL.shadow, 2, .4); e.x = x; e.y = y; C.part(x, y, .6, 10, COL.shadow, 2, .4); break; } } } } }
    if (e.auraT > 0) { e.auraT -= dt; e.spMul = e.auraSp; e.dmgMul = e.auraDmg; } else { e.spMul = 1; e.dmgMul = 1; }
    if (e.curses && LW.Skills.curseSum) { const sl = LW.Skills.curseSum(e, 'slow'); if (sl) e.spMul *= Math.max(.2, 1 - sl / 100); }   // Wither Hex
  };
  AI.onDeath = e => { const od = e.def.onDeath || {}, el = elemOf(e); if (LW.Boss.died) LW.Boss.died(e);
    if (od.explode) { const R = od.explode.r || 1.5; C.telegraph({ x: e.x, y: e.y, r: R, t: .55, fire: () => { C.enemyAoe(e.x, e.y, R, hurt(e, od.explode.mult || 1), el, null); C.addFx(C.ringFx(e.x, e.y, R, LW.UIC.elem[el] || '#ff7030', .3)); C.part(e.x, e.y, .3, 16, COL[el] || COL.fire, 3, .5); LW.snd('boom'); } }); }
    if (od.spawn) for (let i = 0; i < (od.spawn.n || 2); i++) AI.spawnNear(od.spawn.id, e);
    if (od.pool) C.zone({ x: e.x, y: e.y, r: od.pool.r || 1.2, dur: od.pool.dur || 3, friendly: false, dmg: hurt(e, od.pool.mult || .4), elem: el === 'phys' ? 'shadow' : el, col: LW.UIC.elem[el === 'phys' ? 'shadow' : el] });
    for (const m of e.mods) { const M = LW.MODS[m];
      if (M.fx === 'deathBlast') C.telegraph({ x: e.x, y: e.y, r: M.r, t: M.delay, col: '#ff8a40', fire: () => { C.enemyAoe(e.x, e.y, M.r, hurt(e, M.mult), M.elem || 'fire', null); C.addFx(C.ringFx(e.x, e.y, M.r, '#ff8a40', .3)); LW.snd('boom'); } });
      else if (M.fx === 'deathSpawn') for (let i = 0; i < M.n; i++) AI.spawnNear(e.id, e); }
    if (CULT[e.id] && Math.random() < .2) { const b = LW.t('bark.cult_die'); if (Array.isArray(b)) C.text(e.x, e.y, LW.pick(b), '#ff8a80'); }
  };
  // magic: 1 mod, rare: 2-3 mods
  AI.applyMods = e => { const n = e.rar === 1 ? 1 : 2 + (Math.random() < .4 ? 1 : 0), pool = Object.keys(LW.MODS).filter(k => (LW.MODS[k].minLvl || 1) <= e.lvl && !e.mods.includes(k));   // (a map can hand every monster an affix first: js/maps.js)
    for (let i = 0; i < n && pool.length; i++) { const id = LW.wpick(pool.map(k => [k, LW.MODS[k].w])); pool.splice(pool.indexOf(id), 1); const M = LW.MODS[id]; e.mods.push(id);
      if (M.hp) { e.mhp = Math.round(e.mhp * M.hp); e.hp = e.mhp; } if (M.dmg) e.dmg *= M.dmg; if (M.sp) e.sp *= M.sp; if (M.size) { e.size = (e.size || 1) * M.size; e.r *= M.size; } if (M.res) for (const k of ['fire', 'cold', 'light', 'shadow']) e.res[k] = (e.res[k] || 0) + M.res; if (M.elem && !M.fx) e.elemO = M.elem; }
    if (e.rar === 2) { const T = LW.TEXT.mobName; e.name = LW.pick(T.a) + ' ' + LW.pick(T.b); }
    else e.name = e.mods.map(m => LW.t('mod.' + m)).join(' ') + ' ' + LW.t('enemy.' + e.id + '.name'); };
  // leech mod hook: called by the kernel? (kept simple: lifesteal heals when the enemy deals damage via its own hit)
})();
