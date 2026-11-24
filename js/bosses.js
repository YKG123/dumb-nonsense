'use strict';
// ============================================================ LW.Boss — phase machine + the boss move library (ARCHITECTURE.md table).
// Every big hit is telegraphed. Moves w:0 (or once:true) fire once on phase entry. Bosses with sp:0 never walk.
(function () {
  const C = LW.Combat, rnd = LW.rnd, COL = C.COL, UE = LW.UIC.elem;
  const Bo = LW.Boss = {};
  const G = () => LW.G, P = () => LW.G.p, W = () => LW.World.cur;
  const hurt = (e, m) => e.dmg * (m || 1) * (e.dmgMul || 1);
  const center = () => W().bossSpot || { x: W().N / 2, y: W().N / 2 };
  const proj = (e, x, y, ang, speed, m, el, extra) => C.shoot(Object.assign({ x, y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, life: 16 / speed + .5, r: .3, friendly: false, dmg: hurt(e, m), elem: el, src: e, z: .8, gfx: { c: COL[el] || COL.phys, size: 3, kind: 'orb' } }, extra || {}));
  const later = (e, t, fn) => { if (!e.bs) Bo.init(e); e.bs.q.push({ t, fn }); };
  const aimAt = e => Math.atan2(P().y - e.y, P().x - e.x);

  // ---------------------------------------------------------- moves: fn(e, m) -> seconds the boss is busy (stands still)
  const M = {};
  M.volley = (e, m) => { const b = m.bursts || 1; for (let k = 0; k < b; k++) later(e, k * (m.gap || .25), () => { const a0 = aimAt(e), n = m.n || 5; for (let i = 0; i < n; i++) proj(e, e.x, e.y, a0 + (n > 1 ? (i / (n - 1) - .5) * 2 * (m.spread || .5) : 0), m.speed || 6, m.mult, m.elem || e.def.elem); LW.snd('cast'); e.atkAnim = .3; }); return .3 + b * (m.gap || .25); };
  M.ring = (e, m) => { const r = m.rings || 1; for (let k = 0; k < r; k++) later(e, k * (m.gap || .5), () => { const n = m.n || 12, o = (e.bs.twist = (e.bs.twist || 0) + (m.twist || 0)) + (k % 2 ? Math.PI / n : 0); for (let i = 0; i < n; i++) proj(e, e.x, e.y, o + i / n * 6.283, m.speed || 4.5, m.mult, m.elem || e.def.elem); LW.snd('nova'); e.atkAnim = .3; }); return .3 + r * (m.gap || .5); };
  M.spiral = (e, m) => { const n = Math.round((m.dur || 3) * (m.rate || 7)), dir = Math.random() < .5 ? 1 : -1, a0 = rnd(6.28); for (let k = 0; k < n; k++) later(e, k / (m.rate || 7), () => { for (let j = 0; j < (m.arms || 3); j++) proj(e, e.x, e.y, a0 + dir * k * .32 + j / (m.arms || 3) * 6.283, m.speed || 4.5, m.mult, m.elem || e.def.elem); e.atkAnim = .2; }); return m.dur || 3; };
  M.charge = (e, m) => { const p = P(), a = aimAt(e), dx = Math.cos(a), dy = Math.sin(a), len = m.len || 9, wu = m.windup || .8;
    C.addFx({ dur: wu, upd(f) { return f.t < f.dur && !e.dead; }, ground(f, ctx) { const [x0, y0] = LW.World.w2s(e.x, e.y), [x1, y1] = LW.World.w2s(e.x + dx * len, e.y + dy * len); ctx.globalAlpha = .3 + .5 * f.t / f.dur; for (let o = -2; o <= 2; o++) LW.pline(ctx, x0, y0 + o, x1, y1 + o, '#ff5040'); ctx.globalAlpha = 1; } });
    later(e, wu, () => { e.bs.dash = { dx, dy, t: len / (m.speed || 12), sp: m.speed || 12, hit: false, m, acc: 0 }; e.atkAnim = .5; LW.snd('roar'); });
    return wu + len / (m.speed || 12) + .2; };
  M.slam = (e, m) => { const p = P(), at = m.at === 'player' ? { x: p.x, y: p.y } : { x: e.x, y: e.y }, R = m.r || 2, el = m.elem || e.def.elem;
    C.telegraph({ x: at.x, y: at.y, r: R, t: m.delay || .9, col: UE[el], fire: () => { C.enemyAoe(at.x, at.y, R, hurt(e, m.mult), el, e); C.addFx(C.ringFx(at.x, at.y, R, UE[el], .35)); C.part(at.x, at.y, .2, 30, COL[el] || COL.phys, 4, .6); C.shake(.35); LW.snd('boom'); e.atkAnim = .4;
      const rot = rnd(6.283); for (let s = 0; s < (m.shock || 0); s++) later(e, .25 + s * .45, () => wave(e, at.x, at.y, 5, .7, m.mult * .6, el, R, rot + s * .45)); } });
    return (m.delay || .9) * .6; };
  // expanding shockwave ring (used by nova and slam shock)
  // Shockwaves always have `ng` openings of `ga` radians (fixed angle, so they widen as the ring grows): stand in one to let it
  // pass. A full ring would only be survivable with blink i-frames. `rot` = angle of the first opening (twist it between rings).
  const angDist = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  function wave(e, x, y, speed, width, mult, el, r0 = 0, rot = rnd(6.283), ng = 3, ga = .8) { let hit = false; const gaps = []; for (let i = 0; i < ng; i++) gaps.push(rot + i / ng * 6.283);
    const inGap = a => gaps.some(g => angDist(a, g) < ga / 2), col = UE[el] || '#ff5040', dark = COL[el] ? COL[el][2] : '#802020';
    C.addFx({ x, y, r: r0, dur: 16 / speed, upd(f, dt) { f.r += speed * dt; const p = P(), d = Math.hypot(p.x - f.x, p.y - f.y);
        if (!hit && Math.abs(d - f.r) < width / 2 + .15 && p.inv <= 0 && !inGap(Math.atan2(p.y - f.y, p.x - f.x))) { hit = true; C.hitPlayer(hurt(e, mult), el, { src: e }); } return f.t < f.dur && f.r < 18; },
      ground(f, ctx) { const n = Math.max(24, Math.ceil(f.r * 36)), w2s = LW.World.w2s, R2 = Math.max(0, f.r - width * .5);
        for (let i = 0; i < n; i++) { const a = i / n * 6.283; if (inGap(a)) continue; const ca = Math.cos(a), sa = Math.sin(a), [sx, sy] = w2s(f.x + ca * f.r, f.y + sa * f.r), [ix, iy] = w2s(f.x + ca * R2, f.y + sa * R2);
          LW.R(sx - 1, sy, 3, 2, col); LW.R(ix, iy, 2, 1, dark); }
        for (const g of gaps) for (const s of [-1, 1]) { const a = g + s * ga / 2, [px, py] = w2s(f.x + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r); LW.R(px - 1, py - 5, 3, 6, '#fff4d0'); LW.R(px, py - 7, 1, 2, col); } },   // bright posts mark each opening
      light(f) { } }); }
  M.nova = (e, m) => { const n = m.n || 1; C.telegraph({ x: e.x, y: e.y, r: 1.2, t: .6, col: UE[m.elem] }); const rot = rnd(6.283); for (let k = 0; k < n; k++) later(e, .6 + k * (m.gap || .6), () => { wave(e, e.x, e.y, m.speed || 5, m.width || .8, m.mult, m.elem || e.def.elem, 0, rot + k * .45, m.gaps || 3, m.gapA || .8); LW.snd('nova'); e.atkAnim = .3; }); return .6 + n * (m.gap || .6); };
  M.rain = (e, m) => { const n = m.n || 6, c = center(); for (let k = 0; k < n; k++) later(e, k / n * (m.dur || 1.5), () => { const p = P(), o = m.track ? p : c, sr = m.spreadR || 4, x = o.x + rnd(sr, -sr) * (m.track && k % 3 === 0 ? .15 : 1), y = o.y + rnd(sr, -sr) * (m.track && k % 3 === 0 ? .15 : 1), R = m.r || 1.1, el = m.elem || e.def.elem;
      if (W().kindAt(x, y) === 'void') return; C.telegraph({ x, y, r: R, t: m.delay || .9, col: UE[el], fire: () => { C.enemyAoe(x, y, R, hurt(e, m.mult), el, e); C.part(x, y, .2, 12, COL[el] || COL.phys, 3, .4); LW.snd('hit'); } }); }); e.atkAnim = .5; return .6; };
  M.beam = (e, m) => { const nb = m.beams || 1, a0 = aimAt(e) + Math.PI / nb * .5, dir = Math.random() < .5 ? 1 : -1, len = m.len || 10, wu = m.windup || .9, el = m.elem || e.def.elem;
    // a beam sweeping over you is a real HIT (60% of the move's damage, ailments, i-frames: blink through it), again every .45 s you
    // stay in it. (It used to tick 20% every .2 s as a dot, and a sweep is only on you ~.2 s: one tiny tick, i.e. no damage at all.)
    const f = { a: a0, t: 0, dur: wu + (m.dur || 3), cd: new Array(nb).fill(0), upd(f, dt) { if (e.dead) return false; const on = f.t > wu; if (on) f.a += dir * (m.rotSpeed || .8) * dt;
        if (on) { const p = P(); for (let i = 0; i < nb; i++) { f.cd[i] -= dt; const a = f.a + i / nb * 6.283, dx = Math.cos(a), dy = Math.sin(a), px = p.x - e.x, py = p.y - e.y, along = px * dx + py * dy, perp = Math.abs(px * dy - py * dx);
            if (along > 0 && along < len && perp < .45 + (p.r || .28) && f.cd[i] <= 0) { f.cd[i] = .45; C.hitPlayer(hurt(e, m.mult) * .6, el, { src: e }); } } }
        return f.t < f.dur; },
      over(f, ctx) { const on = f.t > wu; for (let i = 0; i < nb; i++) { const a = f.a + i / nb * 6.283, [x0, y0] = LW.World.w2s(e.x, e.y, .8), [x1, y1] = LW.World.w2s(e.x + Math.cos(a) * len, e.y + Math.sin(a) * len, .8);
          if (!on) { ctx.globalAlpha = .4 + .4 * (Math.floor(f.t * 10) & 1); LW.pline(ctx, x0, y0, x1, y1, '#ff5040'); ctx.globalAlpha = 1; } else { const c = COL[el] || COL.fire; for (let o = -2; o <= 2; o++) LW.pline(ctx, x0, y0 + o, x1, y1 + o, Math.abs(o) === 2 ? c[2] : Math.abs(o) === 1 ? c[1] : c[0]); } } },
      light(f) { if (f.t > wu) for (let i = 0; i < nb; i++) { const a = f.a + i / nb * 6.283; for (let s = 2; s < len; s += 3) LW.Light.add(e.x + Math.cos(a) * s, e.y + Math.sin(a) * s, .8, 30, UE[el] || '#ff7030', .5); } } };
    C.addFx(f); e.atkAnim = m.dur || 3; LW.snd('warn'); return wu + (m.dur || 3); };
  M.summon = (e, m) => { const alive = G().en.filter(o => o.master === e && !o.dead).length; for (let i = 0; i < (m.n || 2) && alive + i < (m.max || 6); i++) { const o = LW.AI.spawnNear(m.id, e, { master: e }); if (o && m.rar) o.rar = 0; } e.atkAnim = .5; LW.snd('dark'); return .5; };
  M.teleport = (e, m) => { const p = P(), c = center(); let to = null;
    for (let t = 0; t < 20 && !to; t++) { let x, y; if (m.to === 'center') { x = c.x + rnd(.5, -.5); y = c.y + rnd(.5, -.5); } else if (m.to === 'near') { const a = rnd(6.28); x = p.x + Math.cos(a) * 2.2; y = p.y + Math.sin(a) * 2.2; } else { const a = rnd(6.28), r = rnd(9, 5); x = c.x + Math.cos(a) * r; y = c.y + Math.sin(a) * r; if (Math.hypot(x - p.x, y - p.y) < 5) continue; }
      if (!W().blocked(x, y, e.r)) to = { x, y }; }
    if (!to) return .2; C.part(e.x, e.y, .8, 24, e.def.blood || COL.shadow, 3, .5); const fx = e.x, fy = e.y; e.x = to.x; e.y = to.y; e.fl = .15; C.part(e.x, e.y, .8, 24, e.def.blood || COL.shadow, 3, .5); LW.snd('blink');
    let busy = .35; if (m.then) { const nm = m.then; later(e, .45, () => { const b = Bo.run(e, nm); e.bs.busy = Math.max(e.bs.busy, b); }); busy = .5; } return busy; };
  M.pools = (e, m) => { const p = P(), c = center(); for (let i = 0; i < (m.n || 3); i++) { const o = m.at === 'player' ? p : c, sr = m.at === 'player' ? 2.5 : 8, x = o.x + rnd(sr, -sr) * (i ? 1 : .2), y = o.y + rnd(sr, -sr) * (i ? 1 : .2), R = m.r || 1.2, el = m.elem || e.def.elem;
      if (W().kindAt(x, y) === 'void') continue; C.telegraph({ x, y, r: R, t: .8, col: UE[el], fire: () => C.zone({ x, y, r: R, dur: m.dur || 5, friendly: false, dmg: hurt(e, m.mult), elem: el, col: UE[el] }) }); } e.atkAnim = .4; return .5; };
  M.orbs = (e, m) => { for (let i = 0; i < (m.n || 3); i++) { const a = i / (m.n || 3) * 6.283 + rnd(.5), el = m.elem || e.def.elem, sp = m.speed || 2.5;
      proj(e, e.x, e.y, a, sp, m.mult, el, { life: m.life || 6, r: .4, gfx: { c: COL[el] || COL.shadow, size: 4, kind: 'orb' }, upd(q, dt) { const p = P(), h = Math.atan2(q.vy, q.vx); let d = Math.atan2(p.y - q.y, p.x - q.x) - h; d = Math.atan2(Math.sin(d), Math.cos(d)); const nh = h + LW.clamp(d, -1.6 * dt, 1.6 * dt); q.vx = Math.cos(nh) * sp; q.vy = Math.sin(nh) * sp; }, wallPass: true }); } e.atkAnim = .4; LW.snd('dark'); return .5; };
  M.wall = (e, m) => { const p = P(), c = center(), R = 13, el = m.elem || e.def.elem, sp = m.speed || 4, gw = m.gapW || 2.5;
    let nx, ny; if (m.dir === 'x') { nx = Math.random() < .5 ? 1 : -1; ny = 0; } else if (m.dir === 'y') { nx = 0; ny = Math.random() < .5 ? 1 : -1; } else { const a = aimAt(e); nx = Math.cos(a); ny = Math.sin(a); }
    const ox = c.x - nx * R, oy = c.y - ny * R, gap = rnd(R * .6, -R * .6), tx = -ny, ty = nx, tele = .9; const hitSet = { done: false };
    // along = distance travelled by the line from (ox,oy); the line spans +-R laterally with a gap of gw centred at `gap`
    C.addFx({ dur: tele + 2 * R / sp, upd(f, dt) { if (f.t > tele && !hitSet.done) { const s = (f.t - tele) * sp, px = p.x - ox, py = p.y - oy, al = px * nx + py * ny, lat = px * tx + py * ty; if (Math.abs(al - s) < .45 && Math.abs(lat - gap) > gw / 2 && Math.abs(lat) < R) { hitSet.done = true; C.hitPlayer(hurt(e, m.mult), el, { src: e }); } } return f.t < f.dur; },
      ground(f, ctx) { const s = f.t > tele ? (f.t - tele) * sp : 0, draw = (a, b, col) => { const [x0, y0] = LW.World.w2s(ox + nx * s + tx * a, oy + ny * s + ty * a), [x1, y1] = LW.World.w2s(ox + nx * s + tx * b, oy + ny * s + ty * b); LW.pline(ctx, x0, y0, x1, y1, col); LW.pline(ctx, x0, y0 + 1, x1, y1 + 1, col); };
        const col = f.t > tele ? UE[el] || '#ff5040' : (Math.floor(f.t * 10) & 1 ? '#ff5040' : '#802020'); draw(-R, gap - gw / 2, col); draw(gap + gw / 2, R, col);
        if (f.t > tele && Math.random() < .7) { const a = rnd(R, -R); if (Math.abs(a - gap) > gw / 2) C.part(ox + nx * s + tx * a, oy + ny * s + ty * a, .2, 1, COL[el] || COL.fire, 1, .4, -3); } } });
    LW.snd('warn'); e.atkAnim = .5; return .8; };
  M.shield = (e, m) => { e.invuln = true; e.bs.shieldT = m.dur || 6; e.bs.shieldAdds = []; if (m.summon) for (let i = 0; i < (m.summon.n || 2); i++) { const o = LW.AI.spawnNear(m.summon.id, e, { master: e }); if (o) e.bs.shieldAdds.push(o); } LW.snd('warn'); return .6; };
  M.enrage = (e, m) => { e.bs.spM *= (m.sp || 1); e.bs.cdM *= (m.cdMult || 1); e.dmgMul = (e.dmgMul || 1) * (m.dmgMult || 1); C.part(e.x, e.y, 1, 40, COL.blood, 4, .8); LW.snd('roar'); C.shake(.4); return .4; };
  Bo.MOVES = M;
  Bo.H = { proj, later, hurt, aimAt, center, wave };   // shared with js/boss_moves.js
  // run a move: + a body pose for it (Bo.autoPose, unless the move set its own) + the boss's taunt (def.laugh) now and then
  Bo.run = (e, m) => { const f = M[m.use]; if (!f) return .3; const had = e.bs.pz, b = f(e, m) || 0;
    if (e.bs.pz === had && Bo.autoPose) Bo.autoPose(e, m, b);
    const L = e.def.laugh; if (L && !m.noLaugh && m.use !== 'laugh' && G().t - (e.bs.laughT || -99) > (L.cd || 6) && Math.random() < (L.p || .2)) { e.bs.laughT = G().t; later(e, Math.max(.2, b * .7), () => M.laugh(e, L)); }
    return b; };

  // ---------------------------------------------------------- phase machine
  function enterPhase(e, i) { const ph = e.def.phases[i]; e.bs.ph = i; e.bs.sp = ph.sp !== undefined ? ph.sp : (e.def.sp || 0);
    if (i > 0) { if (ph.say) { const s = LW.t(ph.say); LW.Game.toast(s, '#ff9080', 3.5); C.text(e.x, e.y, '', '#fff'); } C.part(e.x, e.y, 1, 30, e.def.blood || COL.blood, 4, .7); C.shake(.3); }
    for (const m of ph.moves) if (!(m.w > 0) || m.once) { const b = Bo.run(e, m); e.bs.busy = Math.max(e.bs.busy, b); } }
  Bo.init = e => { e.bs = { ph: -1, cd: 1.5, busy: 0, q: [], spM: 1, cdM: 1 }; enterPhase(e, 0); };
  Bo.update = (e, dt, dist) => {
    if (!e.bs) Bo.init(e); const bs = e.bs, p = P(), def = e.def;
    if (!e.introDone) { e.introDone = true; if (e.boss) LW.Game.bossWake(e); }
    if (Bo.poseTick) Bo.poseTick(e, dt);
    const s = (p.x - e.x) - (p.y - e.y); if (Math.abs(s) > .05 && !bs.dash && !bs.faceLock) e.face = s > 0 ? 1 : -1;
    if (e.atkAnim > 0) e.atkAnim -= dt;
    // phase transitions
    while (bs.ph + 1 < def.phases.length && e.hp / e.mhp <= def.phases[bs.ph + 1].at) enterPhase(e, bs.ph + 1);
    // queued sub-actions
    for (let i = bs.q.length - 1; i >= 0; i--) { const a = bs.q[i]; a.t -= dt; if (a.t <= 0) { bs.q.splice(i, 1); if (!e.dead) a.fn(); } }
    // shield
    if (bs.shieldT > 0) { bs.shieldT -= dt; const adds = bs.shieldAdds.filter(o => !o.dead); if (bs.shieldT <= 0 || (bs.shieldAdds.length && !adds.length)) { bs.shieldT = 0; e.invuln = false; C.part(e.x, e.y, 1, 30, COL.gold, 3, .6); } }
    // special states from js/boss_moves.js (leaps, burrowing, bat form, spinning, fleeing, ...): they drive the body themselves
    if (Bo.pre && Bo.pre(e, dt, dist)) { bs.busy -= dt; bs.cd -= dt * .5; return; }
    // dash
    if (bs.dash) { const d = bs.dash, st = d.sp * dt; d.t -= dt; const mv = C.moveEnt(e, d.dx * st, d.dy * st, e.r); e.moving = true; d.acc += dt;
      if (d.m.trail && d.acc > .15) { d.acc = 0; const t = d.m.trail; C.zone({ x: e.x, y: e.y, r: .9, dur: t.dur || 3, friendly: false, dmg: hurt(e, t.mult || .4), elem: t.elem || 'fire', col: UE[t.elem || 'fire'] }); }
      if (!d.hit && Math.hypot(p.x - e.x, p.y - e.y) < e.r + .45) { d.hit = true; C.hitPlayer(hurt(e, d.m.mult), d.m.elem || def.elem, { src: e }); }
      if (d.t <= 0 || mv < st * .2) { bs.dash = null; if (mv < st * .2) C.shake(.25); } return; }
    if (bs.busy > 0) { bs.busy -= dt * (e.slow || 1); e.moving = false; return; }
    // walk: keep a comfortable distance
    const sp = (bs.sp || 0) * bs.spM * (e.slow || 1);
    // def.keep: preferred distance (default 3.2). Melee bosses (keep < 2) walk right up to you and never back off.
    const melee = def.keep !== undefined && def.keep < 2, want = def.keep !== undefined ? def.keep : 3.2;
    if (sp > 0) { if (dist > want + (melee ? .25 : 1)) LW.AI.step(e, p.x, p.y, sp, dt); else if (!melee && dist < want - 1.5) LW.AI.step(e, p.x, p.y, sp * .6, dt, -1); else e.moving = false; } else e.moving = false;
    bs.cd -= dt * (e.slow || 1);
    // a melee boss only swings a self-centred slam once you are actually inside it (otherwise it keeps walking)
    // (must be well inside the slam: it used to start at the slam's very edge, so it planted itself short and whiffed)
    const inReach = m => !(melee && m.use === 'slam' && m.at === 'self' && dist > Math.min((m.r || 2) * .6, want + .45));
    if (bs.cd <= 0) { const ph = def.phases[bs.ph], list = ph.moves.filter(m => m.w > 0 && !m.once && inReach(m)).map(m => [m, m.w]), m = list.length ? LW.wpick(list) : null;
      if (!m && melee) { bs.cd = .15; return; }
      if (m) { bs.busy = Bo.run(e, m); bs.cd = Math.max(.35, (m.cd || 2) * bs.cdM - bs.busy); } else bs.cd = 1; }
  };
})();
