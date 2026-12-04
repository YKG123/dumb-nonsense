'use strict';
// ============================================================ LW.Boss extras — what makes each boss THAT boss.
// Loaded after js/bosses.js. Adds:
//   * body animation: def.idle (breathe / float / sway / jitter / pulse / heave / flicker) + a pose per move (crouch on wind-ups,
//     stretch on release, inflate, retch, laugh, spin, fade, sink, rise, play-dead, rear). Bo.pose(e, kind, dur). Drawn by combat.js.
//   * hidden / airborne states driven by Bo.pre(): leaps & pounces, ceiling drops, burrowing, bat form, broom spins, running away.
//   * signature moves (Bo.MOVES): batform, drain, laugh, spew, bloat, leap, pounce, drop, burrow, web, toss, hose, fissure, chase,
//     meteor, brand, lockon, pull, gust, whirl, display, checker, typewriter, toll, sermon, congregation, quartet, flurry, detach,
//     clap, brood, wail, lightsout, pages, dreamswap, ninelives, flee.
//   * minion brains (Bo.BRAINS, enemy def.brain): the Grasp's floating hands, ghast eggs.
//   * linked health: e.link / e.linkMul (combat.js hitEnemy) — hands, Vael's doubles and Yselde's congregation feed the boss bar.
(function () {
  const C = LW.Combat, Bo = LW.Boss, M = Bo.MOVES, rnd = LW.rnd, clamp = LW.clamp, COL = C.COL, UE = LW.UIC.elem;
  const { proj, later, hurt, aimAt, center, wave } = Bo.H;
  const G = () => LW.G, P = () => LW.G.p, W = () => LW.World.cur, w2s = (x, y, z) => LW.World.w2s(x, y, z);
  const free = (x, y, r) => !W().blocked(x, y, r === undefined ? .45 : r) && W().kindAt(x, y) !== 'void';
  const colOf = (m, el) => COL[m.col] || COL[el] || COL.phys;
  const say = (e, key, col) => { if (e.def && e.def.quiet) return; const s = LW.t(key); if (s && s !== key) C.text(e.x, e.y, s, col || '#ff9080', true); };   // def.quiet: map rulers never shout
  const minions = (e, test) => G().en.filter(o => o.master === e && !o.dead && (!test || test(o)));
  // a free spot at angle a, distance R from (o.x,o.y), pulled inward until it is walkable
  const spotNear = (o, a, R, r) => { for (let d = R; d > .8; d -= .4) { const x = o.x + Math.cos(a) * d, y = o.y + Math.sin(a) * d; if (free(x, y, r)) return { x, y }; } return { x: o.x, y: o.y }; };
  const puff = (x, y, c, n) => C.part(x, y, .8, n || 22, c || COL.shadow, 3, .5);

  // ================================================================ poses (body animation)
  const pose = Bo.pose = (e, k, dur) => { if (!e.bs) Bo.init(e); e.bs.pz = { k, t: 0, dur: dur || .5 }; };
  Bo.poseTick = (e, dt) => {
    const bs = e.bs, T = G().t * 1 + e.ph, f = e.face > 0 ? 1 : -1;
    let sx = 1, sy = 1, rot = 0, ox = 0, oy = 0, a = 1;
    switch (e.def.idle) {
      case 'breathe': sy = 1 + .03 * Math.sin(T * 2.2); sx = 1 - .015 * Math.sin(T * 2.2); break;
      case 'float': oy = Math.round(Math.sin(T * 2.3) * 2.5) - 2; break;
      case 'sway': rot = Math.sin(T * 1.5) * .045; break;
      case 'jitter': if (Math.sin(T * 5.3) > .93) { ox = Math.sin(T * 91) > 0 ? 1 : -1; rot = .06 * ox; } break;   // mannequins: twitch now and then
      case 'pulse': { const k = 1 + .045 * Math.sin(T * 3); sx = k; sy = k; break; }
      case 'heave': { const k = Math.max(0, Math.sin(T * 3)); sy = 1 + .05 * k; sx = 1 + .035 * (1 - k); break; }
      case 'flicker': sy = 1 + .035 * Math.sin(T * 9) + .02 * Math.sin(T * 23); ox = Math.round(Math.sin(T * 13) * .7); break;
    }
    const z = bs.pz;
    if (z) { z.t += dt; const u = Math.min(1, z.t / z.dur), hump = Math.sin(u * Math.PI);
      if (z.t > z.dur) bs.pz = null;
      else switch (z.k) {
        case 'crouch': sy *= 1 - .16 * Math.min(1, u * 1.6); sx *= 1 + .1 * Math.min(1, u * 1.6); ox += u > .55 ? rnd(1.2, -1.2) : 0; break;   // gathering for a big hit
        case 'stretch': sy *= 1 + .18 * (1 - u); sx *= 1 - .09 * (1 - u); break;                                                           // the release
        case 'rear': rot -= f * .14 * hump; sy *= 1 + .08 * hump; break;                                                                    // throws head back (casting)
        case 'inflate': sx *= 1 + .5 * u * u; sy *= 1 + .38 * u * u; ox += rnd(1, -1) * u * 1.6; break;                                   // Bloatmonster swelling
        case 'retch': rot += f * (.1 + .08 * Math.sin(z.t * 22)); sy *= 1 + .1 * Math.sin(z.t * 22); ox -= f * 2 * hump; break;           // heaving forward
        case 'laugh': oy -= Math.round(Math.abs(Math.sin(z.t * 16)) * 2.5); rot -= f * .12 * hump; sy *= 1 + .05 * Math.sin(z.t * 32); break;
        case 'spin': sx *= Math.cos(z.t * 26) || .05; break;                                                                                 // fake 3-d spin
        case 'fade': a = 1 - u; sy *= 1 + .35 * u; sx *= 1 - .6 * u; break;                                                                  // dissolving into bats
        case 'appear': a = u; sy *= 1.3 - .3 * u; sx *= .4 + .6 * u; break;
        case 'sink': sy *= 1 - .9 * u; a = 1 - .5 * u; break;                                                                                // burrowing
        case 'rise': sy *= .2 + .8 * Math.min(1, u * 1.5); sx *= 1 + .15 * (1 - u); break;
        case 'dead': rot = f * 1.5 * Math.min(1, z.t * 7); oy += 3; sy *= .95; break;                                                       // nine lives: plays dead
        case 'shake': ox += rnd(2, -2); break;
        case 'stagger': ox += rnd(2.5, -2.5) * (1 - u); rot += f * .2 * (1 - u); break;
      } }
    if (e.bs.leap || e.bs.lift) { const L = e.bs.leap; if (L) { rot += f * -.25 * Math.sin(L.t / L.dur * Math.PI); sy *= 1.12; sx *= .92; } }
    e.pose = (sx !== 1 || sy !== 1 || rot || ox || oy || a !== 1) ? { sx, sy, rot, ox, oy, a } : null;
  };
  // a pose for every stock move, so even the old kit reads as a body doing something
  const AUTO = { slam: m => m.at === 'self' ? ['crouch', (m.delay || .9) * .9] : ['rear', .5], charge: m => ['crouch', m.windup || .8], ring: () => ['rear', .45], nova: () => ['crouch', .6],
    volley: () => ['stretch', .3], spiral: m => ['shake', Math.min(1, m.dur || 1)], beam: m => ['shake', m.windup || .9], summon: () => ['rear', .55], rain: () => ['rear', .6], pools: () => ['stretch', .35],
    orbs: () => ['rear', .45], wall: () => ['crouch', .5], shield: () => ['rear', .7], enrage: () => ['shake', .7] };
  Bo.autoPose = (e, m) => { const A = AUTO[m.use]; if (A) { const [k, d] = A(m); pose(e, k, d); } };

  const setHide = (e, on) => { e.hide = on; if (on) { e.pose = null; e.bs.pz = null; } };

  // ================================================================ thrown things
  // lob: something arcs from `from` {x,y,z} to (tx,ty) in t seconds, `h` tiles high at the top; drawFn(ctx,X,Y,f) paints it; land() on arrival.
  function lob(from, tx, ty, t, h, drawFn, land, tele) {
    if (tele) C.telegraph({ x: tx, y: ty, r: tele.r, t, col: tele.col });
    C.addFx({ dur: t, upd(f) { if (f.t >= f.dur) { land(); return false; } return true; },
      ground(f, ctx) { const u = f.t / f.dur, [sx, sy] = w2s(from.x + (tx - from.x) * u, from.y + (ty - from.y) * u); LW.ell(ctx, sx, sy, 2, 1, 'rgba(4,6,14,.4)'); },
      over(f, ctx) { const u = f.t / f.dur, z = (from.z || 0) * (1 - u) + 4 * h * u * (1 - u), [X, Y] = w2s(from.x + (tx - from.x) * u, from.y + (ty - from.y) * u, z); drawFn(ctx, Math.round(X), Math.round(Y), f); } });
  }
  const R = (x, y, w, h, c) => LW.R(x, y, w, h, c);
  const OBJ = {
    glob: c => (ctx, X, Y) => { LW.disc(ctx, X, Y - 2, 3, c[2]); LW.disc(ctx, X, Y - 2, 2, c[1]); R(X - 1, Y - 4, 2, 1, c[0]); R(X + 1, Y + 1, 1, 2, c[1]); },
    web: () => (ctx, X, Y, f) => { const k = (f.t * 12 | 0) & 1; R(X - 2, Y - 1, 5, 3, '#c8c0d8'); R(X - 1, Y - 2, 3, 5, '#e8e4f0'); R(X - 3 + k, Y, 1, 1, '#f8f8ff'); R(X + 2 - k, Y - 2, 1, 1, '#f8f8ff'); },
    bottle: c => (ctx, X, Y, f) => { const k = (f.t * 10 | 0) & 1; R(X - 2, Y - 3, 4, 4, c[1]); R(X - 1, Y - 3, 1, 1, c[0]); R(X - 1 + k, Y - 6, 2, 3, '#e8d8c8'); R(X - 1 + k, Y - 7, 2, 1, '#8a6a52'); R(X - 2, Y, 4, 1, c[2]); },
    barrel: c => (ctx, X, Y) => { R(X - 3, Y - 6, 6, 7, '#c8a828'); R(X - 3, Y - 4, 6, 1, c[1]); R(X - 3, Y - 2, 6, 1, c[1]); R(X - 3, Y - 6, 1, 7, '#f0d060'); R(X - 1, Y - 5, 2, 1, '#2a2010'); },
    rock: c => (ctx, X, Y) => { LW.disc(ctx, X, Y - 4, 5, '#3a2018'); LW.disc(ctx, X - 1, Y - 5, 4, '#6a3020'); R(X - 3, Y - 7, 3, 2, c[1]); R(X - 1, Y - 6, 2, 1, c[0]); for (let i = 0; i < 3; i++) R(X + 2 + i * 2, Y - 8 - i * 3, 2, 2, c[i % 3]); },
    letter: c => { const ch = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.random() * 26 | 0]; return (ctx, X, Y) => { R(X - 4, Y - 9, 9, 9, '#2a2e3a'); R(X - 3, Y - 8, 7, 7, '#e8e0d0'); LW.tx(ctx, ch, X + 1, Y - 7, '#20181a', 1, 1); }; },
  };
  // ground spikes (fissures, eruptions): three little blades that jab up and sink
  function spikes(x, y, c, h) { C.addFx({ dur: .45, over(f, ctx) { const u = f.t / f.dur, k = u < .2 ? u / .2 : 1 - (u - .2) / .8, [sx, sy] = w2s(x, y);
      for (const [dx, hh] of [[-4, .7], [0, 1], [4, .8]]) { const H = Math.round((h || 10) * hh * k), X = Math.round(sx + dx), Y = Math.round(sy); LW.pline(ctx, X, Y, X, Y - H, c[1]); LW.pline(ctx, X - 1, Y, X, Y - H, c[0]); LW.pline(ctx, X + 1, Y, X, Y - H, c[2]); } } });
    C.part(x, y, .2, 6, c, 2, .4); }
  const erupt = (e, x, y, r, mult, el, c, delay, h) => C.telegraph({ x, y, r, t: delay, col: c[1], fire: () => { C.enemyAoe(x, y, r, hurt(e, mult), el, e); spikes(x, y, c, h); } });

  // ================================================================ vampires: bat form, life drain, the laugh
  M.laugh = (e, m) => { LW.snd(m.snd || 'laugh'); pose(e, 'laugh', m.dur || 1); say(e, 'fx.' + (m.snd || 'laugh'), m.col); return m.busy !== undefined ? m.busy : .5; };
  // Bat form: the boss bursts into a swarm (each bat hurts), the swarm wheels out and converges on a new spot, the boss re-forms there.
  // m.to: 'near' (beside you) | 'far' (across the arena) | 'behind'; m.then: a move to throw the moment it re-forms.
  M.batform = (e, m) => { const p = P(), n = m.n || 10, el = m.elem || 'shadow', T = m.travel || 1.25; let to = null;
    for (let t = 0; t < 30 && !to; t++) { let x, y;
      if (m.to === 'far') { const c = center(), a = rnd(6.283), r = rnd(8, 4.5); x = c.x + Math.cos(a) * r; y = c.y + Math.sin(a) * r; if (Math.hypot(x - p.x, y - p.y) < 4.5) continue; }
      else if (m.to === 'behind') { const a = Math.atan2(p.y - e.y, p.x - e.x) + rnd(.6, -.6), r = rnd(3, 2); x = p.x + Math.cos(a) * r; y = p.y + Math.sin(a) * r; }
      else { const a = rnd(6.283), r = rnd(3.4, 2.4); x = p.x + Math.cos(a) * r; y = p.y + Math.sin(a) * r; }
      if (free(x, y, e.r)) to = { x, y }; }
    if (!to) to = { x: e.x, y: e.y };
    pose(e, 'fade', .28); LW.snd('bats');
    later(e, .28, () => { const x0 = e.x, y0 = e.y; setHide(e, true); puff(x0, y0, e.def.blood || COL.shadow, 26); e.x = to.x; e.y = to.y;
      for (let i = 0; i < n; i++) bat(e, x0, y0, i / n * 6.283 + rnd(.3), rnd(7, 4.5), to, T, m.mult || .5, el); });
    later(e, .28 + T, () => { setHide(e, false); pose(e, 'appear', .35); puff(e.x, e.y, e.def.blood || COL.shadow, 30); LW.snd('blink');
      if (m.then) { const b = Bo.run(e, m.then); e.bs.busy = Math.max(e.bs.busy, b); } });
    return .28 + T + .25; };
  function bat(e, x, y, a0, sp, to, T, mult, el) { let age = 0;
    proj(e, x, y, a0, sp, mult, el, { life: T + .3, r: .28, wallPass: true, gfx: { c: COL.shadow, size: 2, kind: 'orb', trail: false, light: '#d02c3c' },
      upd(q, dt) { age += dt; q.flap = (q.flap || 0) + dt;
        if (age < .35) { q.vx *= 1 - 2.5 * dt; q.vy *= 1 - 2.5 * dt; return; }   // scatter, slow, then wheel round to the meeting point
        const dx = to.x - q.x, dy = to.y - q.y, d = Math.hypot(dx, dy), rem = Math.max(.08, T - age), s = Math.max(4, d / rem), h = Math.atan2(q.vy, q.vx);
        let df = Math.atan2(dy, dx) - h; df = Math.atan2(Math.sin(df), Math.cos(df)); const nh = h + clamp(df, -8 * dt, 8 * dt); q.vx = Math.cos(nh) * s; q.vy = Math.sin(nh) * s; if (d < .35) q.l = 0; },
      draw: drawBat }); }
  // a bat: dark body, two red eyes, wings that flap between up (a V) and down (a hanging A); outlined so it reads on any floor
  function drawBat(q, ctx, X, Y) { const up = ((q.flap || 0) * 16 | 0) & 1, k = '#120818', w = '#6a4a88', b = '#2e1a40';
    R(X - 2, Y - 2, 5, 4, k); R(X - 1, Y - 3, 3, 1, k); R(X - 1, Y - 2, 3, 3, b); R(X - 1, Y - 4, 1, 1, b); R(X + 1, Y - 4, 1, 1, b);   // body + ears
    if (up) { R(X - 7, Y - 5, 5, 2, k); R(X + 3, Y - 5, 5, 2, k); R(X - 6, Y - 5, 4, 1, w); R(X + 3, Y - 5, 4, 1, w); R(X - 3, Y - 3, 1, 1, w); R(X + 3, Y - 3, 1, 1, w); }
    else { R(X - 7, Y - 1, 5, 3, k); R(X + 3, Y - 1, 5, 3, k); R(X - 6, Y - 1, 4, 1, w); R(X + 3, Y - 1, 4, 1, w); R(X - 6, Y, 1, 1, w); R(X + 6, Y, 1, 1, w); }
    R(X - 1, Y - 2, 1, 1, '#ff5050'); R(X + 1, Y - 2, 1, 1, '#ff5050'); }
  // Blood drain: a tether lashes out; while you stay within m.len it bleeds you and heals the boss. Run, or blink, to snap it.
  M.drain = (e, m) => { const wu = m.windup || .6, dur = m.dur || 3, L = m.len || 7, el = m.elem || 'shadow'; let acc = 0, snapped = false;
    LW.snd('slurp'); pose(e, 'rear', wu);
    C.addFx({ dur: wu + dur, upd(f, dt) { if (e.dead || e.hide || snapped) return false; const p = P(), d = Math.hypot(p.x - e.x, p.y - e.y);
        if (f.t > wu) { if (d > L) { snapped = true; C.part(p.x, p.y, .6, 12, COL.blood, 2, .4); e.bs.busy = Math.min(e.bs.busy, .3); return false; }
          acc += dt; if (acc >= .25) { acc -= .25; C.hitPlayer(hurt(e, m.mult || 1.2) * .25, el, { dot: true }); e.hp = Math.min(e.mhp, e.hp + e.mhp * (m.heal || .0035)); C.part(e.x, e.y, 1, 2, COL.blood, 1, .4, -2); } }
        return f.t < f.dur; },
      over(f, ctx) { const p = P(), on = f.t > wu, [x0, y0] = w2s(e.x, e.y, 1.1), [x1, y1] = w2s(p.x, p.y, .7), n = 14;
        ctx.globalAlpha = on ? 1 : .3 + .35 * ((f.t * 10 | 0) & 1); let px = x0, py = y0;
        for (let i = 1; i <= n; i++) { const u = i / n, wob = Math.sin(u * 9 - f.t * 14) * 3 * Math.sin(u * Math.PI), x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + wob;
          LW.pline(ctx, px, py, x, y, on ? '#e03040' : '#802030'); if (on) LW.pline(ctx, px, py + 1, x, y + 1, '#6a1020'); px = x; py = y; }
        if (on) for (let k = 0; k < 4; k++) { const u = (f.t * 1.4 + k / 4) % 1; R(x1 + (x0 - x1) * u - 1, y1 + (y0 - y1) * u - 1, 3, 3, '#ff8a80'); }
        ctx.globalAlpha = 1; },
      light(f) { if (f.t > wu) LW.Light.add(P().x, P().y, .8, 22, '#d02c3c', .45); } });
    return wu + dur; };

  // ================================================================ leaps, pounces, ceiling drops, burrowing
  // leap: crouch, spring, sail over to where you stand (telegraphed landing), crash down. m.pool / m.ring / m.shock on landing.
  M.leap = (e, m) => { const wu = m.windup === undefined ? .45 : m.windup; pose(e, 'crouch', wu);
    later(e, wu, () => { const p = P(), el = m.elem || e.def.elem, rng = m.range || 9; let dx = p.x - e.x, dy = p.y - e.y; const d = Math.hypot(dx, dy) || 1;
      let tx = p.x, ty = p.y; if (d > rng) { tx = e.x + dx / d * rng; ty = e.y + dy / d * rng; }
      if (!free(tx, ty, e.r)) { const s = spotNear({ x: tx, y: ty }, Math.atan2(e.y - ty, e.x - tx), 2, e.r); tx = s.x; ty = s.y; }
      if (!free(tx, ty, e.r)) { tx = e.x; ty = e.y; }
      const air = m.air || .7; e.bs.leap = { x0: e.x, y0: e.y, x1: tx, y1: ty, t: 0, dur: air, h: m.h || 2.2, m, el };
      C.telegraph({ x: tx, y: ty, r: m.r || 1.8, t: air, col: UE[el] }); LW.snd(m.snd || 'cast'); });
    return wu + (m.air || .7) + (m.rest === undefined ? .45 : m.rest); };
  function land(e, L) { const m = L.m, el = L.el, r = m.r || 1.8, c = colOf(m, el); e.z = 0; pose(e, 'crouch', .25);
    C.enemyAoe(e.x, e.y, r, hurt(e, m.mult || 2), el, e); C.addFx(C.ringFx(e.x, e.y, r, c[1], .3)); C.part(e.x, e.y, .2, 26, c, 4, .6); C.shake(.3); LW.snd('boom');
    if (m.pool) C.zone({ x: e.x, y: e.y, r: m.pool.r || 1.6, dur: m.pool.dur || 5, friendly: false, dmg: hurt(e, m.pool.mult || .5), elem: el, col: c[1], pc: c });
    if (m.ring) { const n = m.ring, o = rnd(6.283); for (let i = 0; i < n; i++) proj(e, e.x, e.y, o + i / n * 6.283, m.ringSpeed || 4.5, m.ringMult || .6, el); }
    if (m.shock) wave(e, e.x, e.y, 5, .7, (m.mult || 2) * .55, el, r); }
  // pounce: a chain of short leaps (cats)
  M.pounce = (e, m) => { const n = m.n || 3; let t = 0; for (let k = 0; k < n; k++) { const wu = k ? (m.chainWind || .22) : (m.windup || .5); later(e, t, () => M.leap(e, Object.assign({}, m, { windup: wu, rest: 0 }))); t += wu + (m.air || .55) + .08; }
    LW.snd(m.snd || 'hiss'); return t + (m.rest || .4); };
  // ceiling drop (spiders): climbs out of sight, its shadow stalks you, then it falls on the spot
  M.drop = (e, m) => { const up = .55, track = m.track || 1.6, fall = m.fall || .55; pose(e, 'stretch', .4); LW.snd(m.snd || 'hiss');
    e.bs.lift = { t: 0, dur: up, z0: 0, z1: 9 };
    later(e, up, () => { setHide(e, true); e.bs.lift = null; const sh = { x: e.x, y: e.y };
      C.addFx({ dur: track + fall, upd(f, dt) { if (e.dead) return false; if (f.t < track) { const p = P(), k = Math.min(1, dt * 4.5); sh.x += (p.x - sh.x) * k; sh.y += (p.y - sh.y) * k; } return f.t < f.dur; },
        ground(f, ctx) { const u = Math.min(1, f.t / (track + fall)), [sx, sy] = w2s(sh.x, sh.y); ctx.globalAlpha = .25 + .45 * u; LW.ell(ctx, sx, sy, Math.round(6 + 14 * u), Math.round(3 + 7 * u), '#06070c'); ctx.globalAlpha = 1;
          if (f.t < track) for (let i = 0; i < 2; i++) LW.pline(ctx, sx, sy - 120, sx + rnd(2, -2), sy - 30 - 20 * u, '#d8d0e8'); } });   // the silk line it hangs from
      later(e, track, () => { const x = free(sh.x, sh.y, e.r) ? sh.x : e.x, y = free(sh.x, sh.y, e.r) ? sh.y : e.y; e.x = x; e.y = y; const el = m.elem || e.def.elem;
        C.telegraph({ x, y, r: m.r || 2, t: fall, col: UE[el] });
        later(e, fall * .5, () => { setHide(e, false); e.bs.lift = { t: 0, dur: fall * .5, z0: 9, z1: 0, land: { m, el } }; }); }); });
    return up + track + fall + (m.rest || .5); };
  // burrow: sinks, a ripple runs at you under the floor, it bursts up underneath (m.ring: a ring of bolts from the hole)
  M.burrow = (e, m) => { pose(e, 'sink', .5); LW.snd('dark'); C.part(e.x, e.y, .1, 18, colOf(m, e.def.elem), 2.5, .5);
    later(e, .5, () => { setHide(e, true); e.bs.burrow = { t: 0, dur: m.dur || 1.8, m, acc: 0 }; });
    return .5 + (m.dur || 1.8) + (m.delay || .7) + .5; };

  // ================================================================ spit, spew, throw
  // acid vomit (the Amalgam): retches over a wedge, then a gushing arc of globs that splash and leave acid puddles
  M.spew = (e, m) => { const wu = m.windup || .85, dur = m.dur || 1.5, half = m.cone || .55, len = m.len || 6.5, a0 = aimAt(e), el = m.elem || 'phys', c = COL[m.col || 'green'];
    pose(e, 'retch', wu + dur); LW.snd('retch'); e.bs.faceLock = true; later(e, wu + dur, () => { e.bs.faceLock = false; });
    C.addFx({ dur: wu, ground(f, ctx) { const u = f.t / f.dur; ctx.globalAlpha = .25 + .5 * u * (((f.t * 10) | 0) & 1 ? 1 : .6);
        for (let r = 1; r <= len; r += .8) for (let k = -4; k <= 4; k++) { const a = a0 + k / 4 * half, [sx, sy] = w2s(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r); R(sx, sy, 2, 1, c[1]); }
        ctx.globalAlpha = 1; } });
    const n = Math.round(dur * (m.rate || 15));
    for (let i = 0; i < n; i++) later(e, wu + i / n * dur, () => { const sw = Math.sin(i / n * Math.PI * 2) * half * .8, a = a0 + sw + rnd(.2, -.2), d = rnd(len, 1.4), tx = e.x + Math.cos(a) * d, ty = e.y + Math.sin(a) * d;
      if (i % 4 === 0) LW.snd('hit'); C.part(e.x + Math.cos(a) * .6, e.y + Math.sin(a) * .6, 1, 3, c, 2.5, .35);
      lob({ x: e.x, y: e.y, z: 1.2 }, tx, ty, .3 + d * .06, .9, OBJ.glob(c), () => { if (W().kindAt(tx, ty) === 'void') return; C.enemyAoe(tx, ty, .55, hurt(e, m.mult || .45), el, e); C.part(tx, ty, .1, 4, c, 2, .35);
        if (i % (m.poolEvery || 3) === 0) C.zone({ x: tx, y: ty, r: m.poolR || .9, dur: m.poolDur || 4.5, friendly: false, dmg: hurt(e, m.poolMult || .35), elem: el, col: c[1], pc: c }); }); });
    return wu + dur + .35; };
  // toss: lob m.n things (m.obj: glob|web|bottle|barrel|rock|letter) at you; each bursts (m.r), maybe leaving m.pool / a m.ring of bolts
  M.toss = (e, m) => { const n = m.n || 3, el = m.elem || e.def.elem, c = colOf(m, el);
    for (let i = 0; i < n; i++) later(e, i * (m.gap || .15), () => { const p = P(), sr = m.spreadR === undefined ? 2.2 : m.spreadR, x = p.x + (i ? rnd(sr, -sr) : 0), y = p.y + (i ? rnd(sr, -sr) : 0), r = m.r || 1.1;
      if (!free(x, y, .1)) return; const air = (m.air || .75) + Math.hypot(x - e.x, y - e.y) * .02;
      lob({ x: e.x, y: e.y, z: 1.3 }, x, y, air, m.h || 1.7, OBJ[m.obj || 'glob'](c), () => { if (m.web) return webZone(x, y, m.r || 1.5, m.dur || 5);
        C.enemyAoe(x, y, r, hurt(e, m.mult || 1.2), el, e); C.part(x, y, .2, 14, c, 3, .5); LW.snd(m.snd || 'hit');
        if (m.pool) C.zone({ x, y, r: m.pool.r || r, dur: m.pool.dur || 4, friendly: false, dmg: hurt(e, m.pool.mult || .4), elem: el, col: c[1], pc: c });
        if (m.ring) { const o = rnd(6.283); for (let k = 0; k < m.ring; k++) proj(e, x, y, o + k / m.ring * 6.283, 4, m.ringMult || .5, el); } }, { r: m.web ? (m.r || 1.5) : r, col: c[1] }); });
    return .35 + n * (m.gap || .15); };
  // spider silk on the floor: slows you while you stand in it
  function webZone(x, y, r, dur) { LW.snd('pick');
    C.addFx({ dur, upd(f) { const p = P(); if (Math.hypot(p.x - x, p.y - y) < r) { p.slowT = .15; p.slowAmt = .5; } return f.t < f.dur; },
      ground(f, ctx) { const fade = Math.min(1, (f.dur - f.t) * 2, f.t * 6); ctx.globalAlpha = .75 * fade;
        for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283, [x0, y0] = w2s(x, y), [x1, y1] = w2s(x + Math.cos(a) * r, y + Math.sin(a) * r); LW.pline(ctx, x0, y0, x1, y1, '#d8d0e8'); }
        for (const q of [.35, .7, 1]) C.isoRing(ctx, x, y, r * q, '#b8b0c8', 2); ctx.globalAlpha = 1; } }); }
  M.web = (e, m) => M.toss(e, Object.assign({ obj: 'web', web: true, n: 3, air: .6, h: 1.2, spreadR: 2.6 }, m));
  // pressure hose (the Liquidator): a sweeping arc of hot slurry
  M.hose = (e, m) => { const wu = m.windup || .6, dur = m.dur || 2, arc = m.arc || 1.5, a0 = aimAt(e) - arc / 2, dir = Math.random() < .5 ? 1 : -1, el = m.elem || e.def.elem, c = colOf(m, el), rate = m.rate || 16, len = m.len || 6.5;
    pose(e, 'shake', wu + dur); LW.snd('steam'); e.bs.faceLock = true; later(e, wu + dur, () => { e.bs.faceLock = false; });
    C.addFx({ dur: wu, ground(f, ctx) { ctx.globalAlpha = .3 + .4 * (((f.t * 10) | 0) & 1); for (let k = 0; k <= 8; k++) { const a = a0 + arc * k / 8, [x0, y0] = w2s(e.x, e.y), [x1, y1] = w2s(e.x + Math.cos(a) * len, e.y + Math.sin(a) * len); LW.pline(ctx, x0, y0, x1, y1, c[1]); } ctx.globalAlpha = 1; } });
    const n = Math.round(dur * rate);
    for (let i = 0; i < n; i++) later(e, wu + i / rate, () => { const u = i / n, a = (dir > 0 ? a0 + arc * u : a0 + arc * (1 - u)) + rnd(.07, -.07), sp = m.speed || 8;
      proj(e, e.x, e.y, a, sp, m.mult || .32, el, { life: len / sp, r: .26, gfx: { c, size: 2, kind: 'orb' } }); if (i % 5 === 0) LW.snd('hit'); });
    return wu + dur + .2; };

  // ================================================================ ground patterns
  // fissure: lines of eruptions racing out from the boss (m.lines lines m.fan radians apart, aimed at you; m.fan = 6.283/m.lines for a star)
  M.fissure = (e, m) => { const n = m.lines || 1, a0 = aimAt(e), len = m.len || 9, step = m.step || .9, el = m.elem || e.def.elem, c = colOf(m, el), r = m.r || .7, fan = m.fan || .45;
    for (let l = 0; l < n; l++) { const a = a0 + (l - (n - 1) / 2) * fan;
      for (let s = 1; s * step <= len; s++) { const x = e.x + Math.cos(a) * s * step, y = e.y + Math.sin(a) * s * step; later(e, s * (m.rate || .055), () => { if (free(x, y, .1)) erupt(e, x, y, r, m.mult || 1.6, el, c, m.delay || .55, m.h || 10); }); } }
    LW.snd('boom'); C.shake(.15); return .55 + (m.rest || .3); };
  // chase: eruptions under your feet, one after another (keep moving)
  M.chase = (e, m) => { const el = m.elem || e.def.elem, c = colOf(m, el); for (let k = 0; k < (m.n || 5); k++) later(e, k * (m.gap || .38), () => { const p = P(); if (free(p.x, p.y, .1)) erupt(e, p.x, p.y, m.r || 1.1, m.mult || 1.5, el, c, m.delay || .6, m.h || 12); }); LW.snd('dark'); return .45; };
  // meteor: one huge rock out of the sky, a long readable telegraph, a lingering crater
  M.meteor = (e, m) => { const el = m.elem || 'fire', c = colOf(m, el), n = m.n || 1;
    for (let k = 0; k < n; k++) later(e, k * (m.gap || .5), () => { const p = P(), x = p.x + (k ? rnd(2.5, -2.5) : 0), y = p.y + (k ? rnd(2.5, -2.5) : 0), t = m.delay || 1.5, r = m.r || 2.8; if (!free(x, y, .1)) return;
      lob({ x: x + 3, y: y - 3, z: 16 }, x, y, t, 0, OBJ.rock(c), () => { C.enemyAoe(x, y, r, hurt(e, m.mult || 3), el, e); C.addFx(C.ringFx(x, y, r, c[1], .4)); C.part(x, y, .3, 40, c, 5, .8); C.shake(.5); LW.snd('boom');
        if (m.pool) C.zone({ x, y, r: r * .7, dur: m.pool.dur || 8, friendly: false, dmg: hurt(e, m.pool.mult || .5), elem: el, col: c[1], pc: c }); }, { r, col: c[1] }); });
    LW.snd('warn'); return .7; };
  // checkerboard (the Chief Engineer's steam grid): half the floor around you vents, then the other half
  M.checker = (e, m) => { const p = P(), s = m.cell || 1.7, N = m.size || 3, el = m.elem || e.def.elem, c = colOf(m, el), ox = p.x, oy = p.y, r = s * .6;
    for (const par of [0, 1]) later(e, par * (m.gap || 1), () => { LW.snd('steam');
      for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) { if (((i + j) & 1) !== par) continue; const x = ox + i * s, y = oy + j * s; if (!free(x, y, .1)) continue;
        C.telegraph({ x, y, r, t: m.delay || .95, col: c[1], fire: () => { C.enemyAoe(x, y, r, hurt(e, m.mult || 1.5), el, e); C.part(x, y, .1, 8, ['#ffffff', '#e0e8f0', '#a0a8b8'], 1.5, .8, -4); } }); } });
    return .6 + (m.gap || 1); };
  // typewriter (the Man Alphabeticist): rows of stamps clack across the floor, DING, carriage return, next row
  M.typewriter = (e, m) => { const p = P(), rows = m.rows || 3, cols = m.cols || 10, step = m.step || 1.25, gap = m.gap || .085, el = m.elem || e.def.elem, c = colOf(m, el), ox = p.x, oy = p.y;
    const ax = Math.random() < .5, dx = ax ? 1 : 0, dy = ax ? 0 : 1, rowGap = m.rowGap || 2.3; let t = 0;
    for (let r = 0; r < rows; r++) { const off = (r - (rows - 1) / 2) * rowGap + rnd(.5, -.5);
      for (let k = 0; k < cols; k++) { const along = (k - cols / 2) * step, x = ox + dx * along - dy * off, y = oy + dy * along + dx * off;
        later(e, t + k * gap, () => { if (free(x, y, .1)) C.telegraph({ x, y, r: m.r || .8, t: m.delay || .55, col: c[1], fire: () => { C.enemyAoe(x, y, m.r || .8, hurt(e, m.mult || 1.5), el, e); C.part(x, y, .2, 5, c, 2, .3); if (k % 3 === 0) LW.snd('hit'); } }); }); }
      t += cols * gap; later(e, t + .45, () => LW.snd('ding')); t += .45; }
    return Math.min(1.2, t); };
  // bell toll (the Gravewarden): a wide tolling shockwave; the dead answer, clawing up out of the ground around you
  M.toll = (e, m) => { LW.snd('bell'); say(e, 'fx.toll', '#c0d8f0'); pose(e, 'rear', .7); const b = M.nova(e, { n: m.n || 1, speed: m.speed || 4.5, width: .8, mult: m.mult || 1.6, elem: m.elem || 'cold', gap: .7 });
    if (m.id) { const p = P(), have = minions(e).length; for (let i = 0; i < (m.raise || 3) && have + i < (m.max || 6); i++) { const s = spotNear(p, rnd(6.283), rnd(4, 2.2), .35), o = C.spawnEnemy(m.id, s.x, s.y, e.lvl, 0, { awake: true, minion: true, noLoot: true, spawnT: .9 }); if (o) { o.master = e; o.asleep = false; o.seen = true; } } }
    return b; };

  // ================================================================ aimed tricks
  // brand (the Inquisitor): a burning sigil latches onto you, follows, locks in place, and goes off. Keep moving when it locks.
  M.brand = (e, m) => { const follow = m.follow || 2, lock = m.lock || .6, r = m.r || 2, el = m.elem || 'fire', n = m.n || 1;
    for (let k = 0; k < n; k++) later(e, k * (m.gap || .8), () => { const p = P(); LW.snd('warn');
      C.addFx({ x: p.x, y: p.y, dur: follow + lock, upd(f, dt) { if (e.dead) return false; if (f.t < follow) { const q = P(), s = Math.min(1, dt * 5); f.x += (q.x - f.x) * s; f.y += (q.y - f.y) * s; }
          if (f.t >= f.dur) { C.enemyAoe(f.x, f.y, r, hurt(e, m.mult || 2.2), el, e); C.addFx(C.ringFx(f.x, f.y, r, UE[el], .35)); C.part(f.x, f.y, .3, 30, COL[el], 4, .6); C.shake(.3); LW.snd('boom');
            if (m.pool) C.zone({ x: f.x, y: f.y, r: r * .7, dur: m.pool.dur || 4, friendly: false, dmg: hurt(e, m.pool.mult || .45), elem: el, col: UE[el] }); return false; }
          return true; },
        ground(f, ctx) { const locked = f.t >= follow, u = f.t / f.dur, col = locked && ((f.t * 16) | 0) & 1 ? '#fff4d0' : UE[el];
          C.isoRing(ctx, f.x, f.y, r, col, locked ? 0 : 3); C.isoRing(ctx, f.x, f.y, r * u, UE[el]);
          for (let k = 0; k < 3; k++) { const a = k / 3 * 6.283 + f.t * (locked ? 0 : 2), [x0, y0] = w2s(f.x + Math.cos(a) * r * .8, f.y + Math.sin(a) * r * .8), [x1, y1] = w2s(f.x + Math.cos(a + 2.1) * r * .8, f.y + Math.sin(a + 2.1) * r * .8); LW.pline(ctx, x0, y0, x1, y1, col); } },
        light(f) { LW.Light.add(f.x, f.y, .3, 40, UE[el], .5); } }); });
    pose(e, 'rear', .5); return .6; };
  // lock-on (the Overseer): a targeting laser tracks you, holds, then a rail beam fires down the line. Sidestep on the blink.
  M.lockon = (e, m) => { const n = m.n || 1; for (let k = 0; k < n; k++) later(e, k * (m.gap || .9), () => laser(e, m)); return (m.track || 1.3) + (m.hold || .35) + (n - 1) * (m.gap || .9) + .3; };
  function laser(e, m) { const track = m.track || 1.3, hold = m.hold || .35, len = m.len || 16, el = m.elem || 'light'; let a = aimAt(e), fired = false; LW.snd('warn');
    C.addFx({ dur: track + hold + .25, upd(f, dt) { if (e.dead || e.hide) return false;
        if (f.t < track) { let d = aimAt(e) - a; d = Math.atan2(Math.sin(d), Math.cos(d)); a += clamp(d, -2.4 * dt, 2.4 * dt); }
        if (!fired && f.t >= track + hold) { fired = true; const p = P(), px = p.x - e.x, py = p.y - e.y, dx = Math.cos(a), dy = Math.sin(a), along = px * dx + py * dy, perp = Math.abs(px * dy - py * dx);
          if (along > 0 && along < len && perp < (m.w || .55)) C.hitPlayer(hurt(e, m.mult || 2.6), el, { src: e }); C.shake(.3); LW.snd('zap');
          for (let s = 1; s < len; s += .7) C.part(e.x + dx * s, e.y + dy * s, .8, 1, COL[el], 1.5, .4); }
        return f.t < f.dur; },
      over(f, ctx) { const [x0, y0] = w2s(e.x, e.y, .9), [x1, y1] = w2s(e.x + Math.cos(a) * len, e.y + Math.sin(a) * len, .9);
        if (!fired) { ctx.globalAlpha = f.t < track ? .55 : (((f.t * 20) | 0) & 1 ? 1 : .35); LW.pline(ctx, x0, y0, x1, y1, '#ff3030'); ctx.globalAlpha = 1; R(x1 - 1, y1 - 1, 3, 3, '#ff3030'); }
        else { const c = COL[el], k = 1 - (f.t - track - hold) / .25; for (let o = -3; o <= 3; o++) if (Math.abs(o) <= 3 * k + .5) LW.pline(ctx, x0, y0 + o, x1, y1 + o, Math.abs(o) >= 2 ? c[2] : Math.abs(o) === 1 ? c[1] : c[0]); } },
      light(f) { if (fired) for (let s = 2; s < len; s += 3) LW.Light.add(e.x + Math.cos(a) * s, e.y + Math.sin(a) * s, .8, 30, UE[el], .5); } }); }
  // vacuum (Netsu): drags you toward it, then the flames go out in a ring. Walk against the pull / blink out.
  M.pull = (e, m) => { const dur = m.dur || 1.8, str = m.str || 2.1; LW.snd('portal'); pose(e, 'rear', dur); say(e, m.say || 'fx.pullDef', '#ffb070');   // m.say: a boss's own line (Netsu: HOSTILE TAKEOVER)
    C.addFx({ dur, upd(f, dt) { if (e.dead) return false; const p = P(), dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy);
        if (d > 1.1 && G().mode === 'play') LW.Game.movePlayer(dx / d * str * dt, dy / d * str * dt);
        if (G().pt.length < 600) for (let i = 0; i < 2; i++) { const a = rnd(6.283), r = rnd(7, 3), x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r, c = colOf(m, m.elem || e.def.elem); G().pt.push({ x, y, z: rnd(1), vx: -Math.cos(a) * r * 1.6, vy: -Math.sin(a) * r * 1.6, vz: 0, l: .55, c: c[(Math.random() * 3) | 0], g: 0 }); }
        return f.t < f.dur; } });
    later(e, dur, () => Bo.run(e, m.then || { use: 'nova', n: 1, speed: 5, mult: 1.8, elem: e.def.elem }));
    return dur + .8; };
  // gust (the Windwarden): a wind shoves you across the arena for a while; streaks show which way
  M.gust = (e, m) => { const dur = m.dur || 2.2, str = m.str || 2.4, a = aimAt(e) + (Math.random() < .5 ? 1 : -1) * Math.PI / 2, dx = Math.cos(a), dy = Math.sin(a); LW.snd('steam'); pose(e, 'rear', .8);
    C.addFx({ dur, upd(f, dt) { if (e.dead) return false; if (f.t > .5 && G().mode === 'play') LW.Game.movePlayer(dx * str * dt, dy * str * dt);
        const p = P(); if (G().pt.length < 600) for (let i = 0; i < 3; i++) G().pt.push({ x: p.x - dx * 6 + rnd(6, -6), y: p.y - dy * 6 + rnd(6, -6), z: rnd(1.5), vx: dx * 12, vy: dy * 12, vz: 0, l: .5, c: '#d8e8f8', g: 0 }); return f.t < f.dur; } });
    return .9; };
  // dream swap (Azgoroth): rings close on you both... and you trade places. Then the dream bites where you were standing.
  M.dreamswap = (e, m) => { const wu = m.windup || 1; LW.snd('portal'); pose(e, 'rear', wu);
    C.addFx({ dur: wu, ground(f, ctx) { const u = 1 - f.t / f.dur, p = P(); for (const o of [p, e]) { C.isoRing(ctx, o.x, o.y, .6 + 1.6 * u, '#b88ae8', 2); C.isoRing(ctx, o.x, o.y, .3 + .8 * u, '#e0c8ff'); } } });
    later(e, wu, () => { const p = P(); if (!free(e.x, e.y, .3) || p.hp <= 0) return; const px = p.x, py = p.y; puff(px, py, COL.shadow); puff(e.x, e.y, COL.shadow); p.x = e.x; p.y = e.y; e.x = px; e.y = py; LW.snd('blink'); C.shake(.2);
      later(e, .25, () => Bo.run(e, m.then || { use: 'ring', n: 18, speed: 4.2, mult: .7, elem: 'shadow', rings: 2, gap: .45 })); });
    return wu + .9; };
  // lights out (Odile, the blind oracle): the dark closes in to a small circle around you; her pages and her eyes still glow
  // (vision: true = only the targeted player's screen goes dark online; js/combat.js / js/net.js)
  M.lightsout = (e, m) => { const dur = m.dur || 5.5; LW.snd('dark'); say(e, 'fx.dark', '#b88ae8');
    C.addFx({ dur, vision: true, over(f, ctx) { const k = Math.min(1, f.t * 2.5, (f.dur - f.t) * 2), p = P(), [sx, sy] = w2s(p.x, p.y, .6), r = 44 + 5 * Math.sin(f.t * 3), H = LW.VH || LW.H || 270;
        ctx.save(); ctx.fillStyle = '#05030a';
        for (const [rr, al] of [[r * 1.35, .5], [r, .4]]) { ctx.globalAlpha = al * k; ctx.beginPath(); ctx.rect(-40, -40, LW.W + 80, H + 80); ctx.ellipse(sx, sy, rr, rr * .7, 0, 0, 6.283); ctx.fill('evenodd'); }
        ctx.restore();
        for (const q of G().pr) if (!q.friendly) { const [x, y] = w2s(q.x, q.y, q.z); if (q.draw) q.draw(q, ctx, Math.round(x), Math.round(y)); else LW.disc(ctx, Math.round(x), Math.round(y), 2, q.gfx.c[1]); } } });
    return .6; };
  // pages (Odile): torn pages that flutter after you
  M.pages = (e, m) => { const n = m.n || 5, el = m.elem || 'shadow', sp = m.speed || 2.7;
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(.4);
      proj(e, e.x, e.y, a, sp, m.mult || .9, el, { life: m.life || 6, r: .35, wallPass: true, gfx: { c: COL.shadow, size: 3, kind: 'orb', trail: false, light: '#b88ae8' },
        upd(q, dt) { q.fl = (q.fl || 0) + dt; const p = P(), h = Math.atan2(q.vy, q.vx); let d = Math.atan2(p.y - q.y, p.x - q.x) - h; d = Math.atan2(Math.sin(d), Math.cos(d)); const nh = h + clamp(d, -1.5 * dt, 1.5 * dt) + Math.sin(q.fl * 7) * .05; q.vx = Math.cos(nh) * sp; q.vy = Math.sin(nh) * sp; },
        draw(q, ctx, X, Y) { const t = ((q.fl || 0) * 8 | 0) % 3; if (t === 0) { R(X - 2, Y - 2, 5, 4, '#f0e4c8'); R(X - 1, Y - 1, 3, 1, '#4a2a7a'); } else if (t === 1) { R(X - 1, Y - 3, 3, 5, '#e0d4b8'); R(X, Y - 2, 1, 2, '#4a2a7a'); } else { R(X - 3, Y - 1, 6, 2, '#f0e4c8'); R(X - 1, Y - 1, 2, 1, '#4a2a7a'); } } }); }
    LW.snd('dark'); return .5; };

  // ================================================================ bodies doing things
  // broom spin (Head Maid): whirls after you, sweeping everything nearby; flings dust bunnies off the bristles
  M.whirl = (e, m) => { const dur = m.dur || 2.4; pose(e, 'spin', dur + .2); e.bs.whirl = { t: 0, dur, m, acc: 0, sacc: 0 }; LW.snd('cast'); return dur + .3; };
  // bloat (Bloatmonster): swells up, shaking... and bursts a scalding ring
  M.bloat = (e, m) => { const wu = m.windup || 1.3, el = m.elem || e.def.elem, r = m.r || 2.4, c = colOf(m, el); pose(e, 'inflate', wu); LW.snd('retch');
    C.telegraph({ x: e.x, y: e.y, r, t: wu, col: c[1], fire: () => { if (e.dead) return; C.enemyAoe(e.x, e.y, r, hurt(e, m.mult || 1.8), el, e); pose(e, 'stretch', .35); C.shake(.4); LW.snd('boom'); C.part(e.x, e.y, .8, 40, c, 4, .7);
      const n = m.n || 14, o = rnd(6.283); for (let i = 0; i < n; i++) proj(e, e.x, e.y, o + i / n * 6.283, m.speed || 4, m.pmult || .6, el);
      if (m.pools) for (let i = 0; i < m.pools; i++) { const a = rnd(6.283), d = rnd(3, 1.5), x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d; if (free(x, y, .1)) C.zone({ x, y, r: 1, dur: 4, friendly: false, dmg: hurt(e, .4), elem: el, col: c[1], pc: c }); } } });
    return wu + .45; };
  // nine lives (Lady Sascha): drops dead... and gets back up, hissing, a life down
  M.ninelives = (e, m) => { const dur = m.dur || 2; e.invuln = true; e.feign = true; pose(e, 'dead', dur); LW.snd('die'); C.part(e.x, e.y, .5, 24, e.def.blood || COL.blood, 2, .6);
    e.bs.lives = (e.bs.lives || 9) - 1; C.text(e.x, e.y, LW.t('fx.lives', { n: e.bs.lives }), '#ff9080', true);
    if (m.id) for (let i = 0; i < (m.n || 3); i++) { const o = LW.AI.spawnNear(m.id, e, { master: e }); if (o) o.rar = 0; }
    later(e, dur, () => { e.invuln = false; e.feign = false; pose(e, 'rise', .4); LW.snd('hiss'); say(e, 'fx.hiss'); C.shake(.2); });
    return dur + .4; };
  // run away (Baron Flutia): cackles, flees from you at a sprint, lobbing poison bottles over his shoulder
  M.flee = (e, m) => { e.bs.flee = { t: 0, dur: m.dur || 1.8, m, acc: 0 }; M.laugh(e, { snd: 'cackle', col: '#d8a0f0' }); return (m.dur || 1.8) + .2; };
  // the Mannequeen's window display: she and three mannequins snap into a ring around you, freeze in a pose, then all lunge at once
  M.display = (e, m) => { const p = P(), Rr = m.r || 4, a0 = rnd(6.283), wu = m.windup || 1.1, spots = [], actors = [], tx = p.x, ty = p.y, mine = Math.random() * 4 | 0;
    const spare = minions(e, o => o.id === (m.id || 'mannequin') && o.spawnT <= 0);
    for (let i = 0; i < 4; i++) spots.push(spotNear(p, a0 + i * Math.PI / 2, Rr, .4));
    spots.forEach((s, i) => { let o;
      if (i === mine) { puff(e.x, e.y, COL.phys, 12); e.x = s.x; e.y = s.y; o = e; }
      else { o = spare.pop();   // reuse her own mannequins first, so displays don't pile up bodies
        if (o) { puff(o.x, o.y, COL.phys, 10); o.x = s.x; o.y = s.y; } else { o = C.spawnEnemy(m.id || 'mannequin', s.x, s.y, e.lvl, 0, { awake: true, minion: true, noLoot: true }); if (o) { o.master = e; o.asleep = false; o.seen = true; } }
        if (o) o.held = wu + .6; }
      if (o) { actors.push(o); o.face = (tx - o.x) - (ty - o.y) > 0 ? 1 : -1; } puff(s.x, s.y, COL.phys, 12); });
    LW.snd('blink'); M.laugh(e, { busy: 0 }); e.bs.faceLock = true;
    C.addFx({ dur: wu, ground(f, ctx) { ctx.globalAlpha = .3 + .5 * f.t / f.dur; for (const s of spots) { const dx = tx - s.x, dy = ty - s.y, L = Math.hypot(dx, dy) || 1, [x0, y0] = w2s(s.x, s.y), [x1, y1] = w2s(s.x + dx / L * (L + 2), s.y + dy / L * (L + 2)); LW.pline(ctx, x0, y0, x1, y1, '#ff5040'); LW.pline(ctx, x0, y0 + 1, x1, y1 + 1, '#802020'); } ctx.globalAlpha = 1; } });
    later(e, wu, () => { e.bs.faceLock = false; LW.snd('roar');
      for (const o of actors) { if (o.dead) continue; const dx = tx - o.x, dy = ty - o.y, L = Math.hypot(dx, dy) || 1, sp = 13, t = (L + 2) / sp;
        if (o === e) e.bs.dash = { dx: dx / L, dy: dy / L, t, sp, hit: false, m: { mult: m.mult || 1.8 }, acc: 0 };
        else { let hit = false; o.held = t + .2; C.addFx({ dur: t, upd(f, dt) { if (o.dead) return false; C.moveEnt(o, dx / L * sp * dt, dy / L * sp * dt, o.r); o.moving = true; const q = P(); if (!hit && Math.hypot(q.x - o.x, q.y - o.y) < o.r + .45) { hit = true; C.hitPlayer(hurt(e, m.mult || 1.8) * .8, 'phys', { src: o }); } return f.t < f.dur; } }); } } });
    return wu + .8; };

  // ================================================================ four of a kind (Ser Vael): he and three doubles, all real enough to cut you.
  // Every double is part of him (damage carries over, m.link) and when they die they burst into bats. Every m.every s the
  // survivors vanish and re-deal themselves around you, so you lose track of the real one.
  M.quartet = (e, m) => { const p = P(), n = m.n || 3, kin = [e];
    for (let i = 0; i < n; i++) { const o = C.spawnEnemy(m.id, e.x, e.y, e.lvl, 0, { awake: true, minion: true, noLoot: true }); if (!o) continue;
      o.master = e; o.link = e; o.linkMul = m.link === undefined ? .5 : m.link; o.mhp = o.hp = Math.round(e.mhp * (m.hp || .1)); o.dmg = e.dmg * (m.dmg || .8); o.asleep = false; o.seen = true; kin.push(o); }
    e.bs.quart = { t: m.every || 9, m }; deal(kin, p, m.r || 4.5); say(e, 'fx.quartet', '#ff6070'); LW.snd('laugh'); pose(e, 'laugh', .9); return .9; };
  function deal(kin, p, r) { const a0 = rnd(6.283); kin.forEach((o, i) => { const s = spotNear(p, a0 + i / kin.length * 6.283, r, o.r); puff(o.x, o.y, COL.blood, 14); o.x = s.x; o.y = s.y; o.fl = .15; puff(s.x, s.y, COL.blood, 14); if (o.bs) { o.bs.dash = null; o.bs.busy = .5; } }); LW.snd('blink'); }
  // flurry: dash, re-aim, dash, re-aim, dash
  M.flurry = (e, m) => { const n = m.n || 3, wu = m.windup || .5, sp = m.speed || 14, len = m.len || 5.5; let t = 0;
    for (let k = 0; k < n; k++) { const w = k ? (m.chainWind || .28) : wu; later(e, t, () => M.charge(e, Object.assign({}, m, { windup: w, len, speed: sp }))); t += w + len / sp + .1; }
    return t + .3; };

  // ================================================================ the congregation (Hierophant Yselde, Deacons-of-the-Deep style)
  // Phase 1 she stands back, shielded, preaching, while her congregation floods the hall. One deacon at a time is ANOINTED (golden halo + pillar of light):
  // she lives in it. Damage to it is damage to her; killing it shatters a piece of her and the blessing hops to another deacon.
  // Ordinary deacons pass on a sliver (m.splash). The congregation is endless until she drops to the next phase.
  M.congregation = (e, m) => { e.bs.cong = { m, ph: e.bs.ph, anoint: null, wait: 1.2, refill: 0, hinted: false }; e.invuln = true; LW.snd('chant'); fill(e, m, m.n || 10); return .8; };
  function deacon(e, m, x, y) { const id = LW.wpick(m.ids || [['acolyte', 1]]), o = C.spawnEnemy(id, x, y, e.lvl, 0, { awake: true, minion: true, noLoot: true, spawnT: .6, hpMult: m.hpMult || .7 });
    if (o) { o.master = e; o.asleep = false; o.seen = true; o.link = e; o.linkMul = m.splash === undefined ? .1 : m.splash; o.deacon = true; } return o; }
  function fill(e, m, n) { const c = center(), p = P(); let k = 0;
    for (let t = 0; t < n * 6 && k < n; t++) { const a = rnd(6.283), r = rnd(9, 3), x = c.x + Math.cos(a) * r, y = c.y + Math.sin(a) * r; if (!free(x, y, .4) || Math.hypot(x - p.x, y - p.y) < 3) continue; if (deacon(e, m, x, y)) k++; } }
  function congTick(e, dt) { const S = e.bs.cong, m = S.m;
    if (e.bs.ph !== S.ph) { endCong(e); return; }
    e.invuln = true;
    const flock = minions(e, o => o.deacon);
    S.refill -= dt; if (S.refill <= 0) { S.refill = m.every || 2.5; if (flock.length < (m.min || 8)) fill(e, m, Math.min(m.batch || 3, (m.max || 14) - flock.length)); }
    if (!S.anoint || S.anoint.dead) { S.wait -= dt;
      if (S.wait <= 0 && flock.length) { const p = P(), pick = flock.filter(o => o.spawnT <= 0).sort((a, b) => Math.hypot(b.x - p.x, b.y - p.y) - Math.hypot(a.x - p.x, a.y - p.y))[Math.random() * Math.min(3, flock.length) | 0] || flock[0];
        const from = S.anoint ? { x: S.anoint.x, y: S.anoint.y } : { x: e.x, y: e.y }; S.anoint = pick; pick.anointed = true; pick.linkMul = 1; pick.mhp = pick.hp = Math.max(pick.hp, Math.round(e.mhp * (m.vessel || .05))); pick.dmg *= 1.25;
        soul(from, pick); LW.snd('bell'); if (!S.hinted) { S.hinted = true; LW.Game.toast(LW.t('boss.yselde.cong'), '#ff9080', 4); } } } }
  function endCong(e) { const S = e.bs.cong; e.bs.cong = null; e.invuln = false; for (const o of minions(e, o => o.deacon)) { o.link = null; o.anointed = false; } if (S.anoint && !S.anoint.dead) soul(S.anoint, e); pose(e, 'rise', .5); LW.snd('roar'); C.shake(.35); }
  // the soul hopping between vessels: a red wisp arcing from one body to the next
  function soul(from, to) { const x0 = from.x, y0 = from.y; C.addFx({ dur: .6, over(f, ctx) { const u = f.t / f.dur, x = x0 + (to.x - x0) * u, y = y0 + (to.y - y0) * u, [X, Y] = w2s(x, y, .8 + 2 * Math.sin(u * Math.PI)); LW.disc(ctx, Math.round(X), Math.round(Y), 3, '#ff4838'); LW.disc(ctx, Math.round(X), Math.round(Y), 1, '#fff0e0'); C.part(x, y, .8 + 2 * Math.sin(u * Math.PI), 1, COL.blood, .5, .4); },
      light(f) { const u = f.t / f.dur; LW.Light.add(x0 + (to.x - x0) * u, y0 + (to.y - y0) * u, 1.5, 30, '#ff4838', .6); } }); }
  // sermon: the whole congregation raises its hands and casts at once
  M.sermon = (e, m) => { const flock = minions(e, o => o.deacon && o.spawnT <= 0).slice(0, m.max || 14), el = m.elem || 'cold'; LW.snd('chant'); pose(e, 'rear', 1);
    for (const o of flock) { o.held = .9; o.atkAnim = .9; C.part(o.x, o.y, 1.3, 4, COL[el], 1, .5, -2); }
    later(e, .8, () => { for (const o of flock) if (!o.dead) { const a = Math.atan2(P().y - o.y, P().x - o.x); proj(e, o.x, o.y, a, m.speed || 3.4, m.mult || .45, el, { life: 5, wallPass: true }); } });
    return 1; };

  // ================================================================ the Grasp's hands
  // detach: the hands tear free and fly at you on their own (and grow back m.regrow s after they die). n = hands wanted in total.
  M.detach = (e, m) => { e.sprAlt = m.spr || 'boss_grasp_bare'; const have = minions(e, o => o.def.brain === 'hand'), want = m.n || 2;
    for (let i = have.length; i < want; i++) hand(e, i, m);
    e.bs.hands = Object.assign(e.bs.hands || {}, { want, m, regrow: e.bs.hands ? e.bs.hands.regrow : 0 }); LW.snd('roar'); C.shake(.45); pose(e, 'rear', .7); return 1; };
  function hand(e, i, m) { const side = i % 2 ? 1 : -1, s = spotNear(e, Math.PI * .25 + side * 1.4 + (i >> 1) * .6, 1.8, .3);
    const o = C.spawnEnemy('grasp_hand', s.x, s.y, e.lvl, 0, { awake: true, minion: true, noLoot: true, spawnT: .25 }); if (!o) return;
    o.master = e; o.link = e; o.linkMul = m.link === undefined ? .35 : m.link; o.mhp = o.hp = Math.round(e.mhp * (m.hp || .07)); o.dmg = e.dmg; o.side = side; o.idx = i; o.asleep = false; o.seen = true;
    o.ai = { st: 'hover', t: rnd(1.6, .8) + i * .5 }; o.z = .5; C.part(s.x, s.y, 1, 20, COL.shadow, 3, .5); }
  // clap: two hands fly to either side of you, then slam together along the line
  M.clap = (e, m) => { const hs = minions(e, o => o.def.brain === 'hand' && /hover|rest/.test(o.ai.st)); if (hs.length < 2) return Bo.run(e, { use: 'volley', n: 5, spread: .6, speed: 6, mult: .7, elem: 'shadow' });
    const p = P(), ang = rnd(6.283), r = m.r || 3.2, wu = m.windup || 1.05, cx = p.x, cy = p.y;
    hs.slice(0, 2).forEach((h, k) => { const s = k ? 1 : -1; h.ai = { st: 'clap', t: wu, x0: h.x, y0: h.y, tx: cx + Math.cos(ang) * r * s, ty: cy + Math.sin(ang) * r * s, cx, cy, wu, lead: !k, mult: m.mult || 2.2 }; });
    C.addFx({ dur: wu, ground(f, ctx) { const [x0, y0] = w2s(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r), [x1, y1] = w2s(cx - Math.cos(ang) * r, cy - Math.sin(ang) * r); ctx.globalAlpha = .3 + .5 * f.t / f.dur; for (let o = -2; o <= 2; o++) LW.pline(ctx, x0, y0 + o, x1, y1 + o, '#ff5040'); ctx.globalAlpha = 1; } });
    LW.snd('warn'); pose(e, 'rear', .5); return .6; };

  // ================================================================ the Ghast Mother's brood
  M.brood = (e, m) => { const p = P(), have = minions(e, o => o.def.brain === 'egg').length;
    for (let i = 0; i < (m.n || 3) && have + i < (m.max || 6); i++) { const s = spotNear(p, rnd(6.283), rnd(5, 2.5), .3), o = C.spawnEnemy('ghast_egg', s.x, s.y, e.lvl, 0, { awake: true, minion: true, noLoot: true, spawnT: .4 });
      if (o) { o.master = e; o.asleep = false; o.seen = true; o.hatchT = m.hatch || 5; o.into = m.id || 'ghastdrone'; o.intoN = m.into || 2; lob({ x: e.x, y: e.y, z: 2 }, s.x, s.y, .4, 1.5, OBJ.glob(COL.blood), () => { }); } }
    LW.snd('retch'); pose(e, 'heave' === e.def.idle ? 'retch' : 'rear', .6); return .7; };
  // wail: a sobbing shockwave; the grief weighs your feet down
  M.wail = (e, m) => { LW.snd('wail'); say(e, 'fx.wail', '#a8d8f8'); pose(e, 'shake', 1.2);
    const b = M.nova(e, { n: m.n || 2, speed: m.speed || 4.6, width: .8, mult: m.mult || 1.5, elem: m.elem || 'cold', gap: .75 });
    later(e, .6, () => { const p = P(); if (Math.hypot(p.x - e.x, p.y - e.y) < (m.reach || 9)) { p.slowT = m.slowDur || 2; p.slowAmt = m.slow || .35; C.part(p.x, p.y, .5, 10, COL.cold, 1, .8); } }); return b; };

  // ================================================================ minion brains (enemy def.brain, called by ai.js)
  Bo.BRAINS = {
    // floating hand of the Grasp. hover beside you -> rise over you -> SLAM (telegraphed) -> rest on the floor (hit it!) ; or swipe through you; or clap (ordered by the boss)
    hand(e, dt) { const A = e.ai, p = P(), B = e.master; if (!B || B.dead) { C.kill(e); return; }
      const sl = e.slow || 1; A.t -= dt * sl; e.moving = true; e.atkAnim = 0;
      const face = () => { const s = (p.x - e.x) - (p.y - e.y); if (Math.abs(s) > .05) e.face = s > 0 ? 1 : -1; };
      const fly = (tx, ty, sp, zt) => { const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy); if (d > .05) { const s = Math.min(d, sp * dt * sl); e.x += dx / d * s; e.y += dy / d * s; } if (zt !== undefined) e.z += (zt - e.z) * Math.min(1, dt * 6); };
      switch (A.st) {
        case 'hover': { const a = Math.atan2(p.y - B.y, p.x - B.x) + e.side * 1.25 + Math.sin(G().t * .8 + e.idx) * .35 + (e.idx >> 1) * .7, tx = p.x - Math.cos(a) * 2.4, ty = p.y - Math.sin(a) * 2.4;
          fly(tx, ty, 3.4, .6 + Math.sin(G().t * 3 + e.idx) * .15); face();
          if (A.t <= 0) { if (Math.random() < .6) { A.st = 'rise'; A.t = .75; } else { A.st = 'swipewind'; A.t = .65; const d = Math.atan2(p.y - e.y, p.x - e.x); A.dx = Math.cos(d); A.dy = Math.sin(d); A.x0 = e.x; A.y0 = e.y;
            C.addFx({ dur: .65, ground(f, ctx) { const [x0, y0] = w2s(A.x0, A.y0), [x1, y1] = w2s(A.x0 + A.dx * 7, A.y0 + A.dy * 7); ctx.globalAlpha = .3 + .5 * f.t / f.dur; LW.pline(ctx, x0, y0, x1, y1, '#ff5040'); LW.pline(ctx, x0, y0 + 1, x1, y1 + 1, '#ff5040'); ctx.globalAlpha = 1; } }); } } break; }
        case 'rise': fly(p.x, p.y, 4.2, 3.2); face(); e.atkAnim = .1; if (A.t <= 0) { A.st = 'fall'; A.t = .55; A.tx = e.x; A.ty = e.y; C.telegraph({ x: e.x, y: e.y, r: 1.5, t: .55, col: '#b88ae8' }); } break;
        case 'fall': e.atkAnim = .1; e.z = Math.max(0, 3.2 * (A.t / .55)); if (A.t <= 0) { e.z = 0; C.enemyAoe(e.x, e.y, 1.5, hurt(e, 2), 'phys', e); C.addFx(C.ringFx(e.x, e.y, 1.5, '#e0dcd0', .3)); C.part(e.x, e.y, .1, 18, COL.phys, 3, .5); C.shake(.3); LW.snd('clap'); A.st = 'rest'; A.t = .9; } break;
        case 'rest': e.moving = false; e.z = 0; if (A.t <= 0) { A.st = 'hover'; A.t = rnd(3, 1.8); } break;
        case 'swipewind': e.atkAnim = .1; e.x += rnd(.04, -.04); if (A.t <= 0) { A.st = 'swipe'; A.t = 7 / 12; A.hit = false; LW.snd('roar'); } break;
        case 'swipe': { e.atkAnim = .1; e.x += A.dx * 12 * dt; e.y += A.dy * 12 * dt; e.z = .3; if (!A.hit && Math.hypot(p.x - e.x, p.y - e.y) < .8) { A.hit = true; C.hitPlayer(hurt(e, 1.8), 'phys', { src: e }); } if (A.t <= 0) { A.st = 'hover'; A.t = rnd(2.8, 1.6); } break; }
        case 'clap': { const u = 1 - Math.max(0, A.t) / A.wu, k = Math.min(1, u / .6); e.x = A.x0 + (A.tx - A.x0) * k; e.y = A.y0 + (A.ty - A.y0) * k; e.z += (.6 - e.z) * Math.min(1, dt * 6); face(); e.atkAnim = u > .6 ? .1 : 0;
          if (A.t <= 0) { const dx = A.cx - e.x, dy = A.cy - e.y, d = Math.hypot(dx, dy) || 1; Object.assign(A, { st: 'clapgo', t: d / 14, dx: dx / d, dy: dy / d, hit: false }); } break; }
        case 'clapgo': { e.atkAnim = .1; e.x += A.dx * 14 * dt; e.y += A.dy * 14 * dt; if (!A.hit && Math.hypot(p.x - e.x, p.y - e.y) < .85) { A.hit = true; C.hitPlayer(hurt(e, A.mult), 'phys', { src: e }); }
          if (A.t <= 0) { if (A.lead) { LW.snd('clap'); C.shake(.35); C.part(A.cx, A.cy, .6, 26, COL.phys, 4, .5); C.addFx(C.ringFx(A.cx, A.cy, 1.2, '#fff4d0', .25)); } A.st = 'rest'; A.t = .7; } break; }
      } },
    // ghast egg: sits there throbbing; hatches into drones if you leave it be
    egg(e, dt) { e.moving = (e.hatchT || 0) < 1.5; e.hatchT -= dt; if (e.hatchT < 1.2) e.fl = (G().t * 10 | 0) & 1 ? .05 : 0;
      if (e.hatchT <= 0) { const B = e.master || e; for (let i = 0; i < (e.intoN || 2); i++) { const o = LW.AI.spawnNear(e.into || 'ghastdrone', e, { master: e.master }); if (o) o.rar = 0; } C.part(e.x, e.y, .4, 16, COL.blood, 2, .5); LW.snd('retch'); e.noLoot = true; C.kill(e); } },
  };
  // something died: hands hurt the boss and grow back; vessels shatter; doubles burst into bats; eggs pop
  Bo.died = e => { const B = e.master;
    if (e.def.brain === 'hand' && B && !B.dead) { B.hp -= Math.round(B.mhp * (B.bs && B.bs.hands && B.bs.hands.m.chunk || .05)); B.fl = .2; if (B.bs) { B.bs.busy = Math.max(B.bs.busy, 1.1); pose(B, 'stagger', 1); if (B.bs.hands) B.bs.hands.regrow = B.bs.hands.m.regrow || 12; } LW.snd('roar'); C.shake(.3); if (B.hp <= 0) C.kill(B, 'phys'); }
    if (e.anointed && B && !B.dead && B.bs && B.bs.cong) { const S = B.bs.cong; B.hp -= Math.round(B.mhp * (S.m.shatter || .03)); C.text(B.x, B.y, LW.t('fx.vessel'), '#ff6050', true); S.wait = S.m.wait || 1.3; C.part(e.x, e.y, 1, 30, COL.blood, 3, .7); LW.snd('shatter'); if (B.hp <= 0) C.kill(B, 'phys'); }
    if (e.def.double) { puff(e.x, e.y, COL.shadow, 26); for (let i = 0; i < 5; i++) bat(e, e.x, e.y, rnd(6.283), rnd(6, 3), { x: e.x + rnd(6, -6), y: e.y + rnd(6, -6) }, 1, .3, 'shadow'); LW.snd('bats'); } };

  // the anointed deacon: a pulsing golden halo on the floor, a pillar of light, a glow — the one to kill
  C.hooks.ground.push(ctx => { for (const o of G().en) if (o.anointed && !o.dead && o.spawnT <= 0) { const t = G().t, k = .5 + .5 * Math.sin(t * 6);
      C.isoRing(ctx, o.x, o.y, .6 + .12 * k, '#fff4d0'); C.isoRing(ctx, o.x, o.y, .95 + .25 * k, '#f8d040', 3); const [sx, sy] = w2s(o.x, o.y); ctx.globalAlpha = .3 + .2 * k; R(Math.round(sx) - 3, Math.round(sy) - 80, 7, 80, '#f8d040'); ctx.globalAlpha = .55 + .3 * k; R(Math.round(sx) - 1, Math.round(sy) - 90, 3, 90, '#fff8d0'); ctx.globalAlpha = 1; } });
  C.hooks.lights.push(() => { for (const o of G().en) if (o.anointed && !o.dead) LW.Light.add(o.x, o.y, 1, 44, '#ffd070', .75); });

  // ================================================================ special states (called from Bo.update before the walk / attack logic)
  Bo.pre = (e, dt, dist) => { const bs = e.bs, p = P();
    if (e.def.double && (!e.master || e.master.dead)) { C.kill(e); return true; }
    if (bs.cong) congTick(e, dt);
    // hands grow back
    if (bs.hands) { const n = minions(e, o => o.def.brain === 'hand').length; if (n < bs.hands.want) { bs.hands.regrow -= dt; if (bs.hands.regrow <= 0) { hand(e, n, bs.hands.m); bs.hands.regrow = bs.hands.m.regrow || 12; LW.snd('dark'); } } }
    // four of a kind re-deal
    if (bs.quart) { bs.quart.t -= dt; if (bs.quart.t <= 0) { const kin = [e].concat(minions(e, o => o.def.double)); bs.quart.t = bs.quart.m.every || 9; if (kin.length > 1 && !bs.dash && !e.hide) { deal(kin, p, bs.quart.m.r || 4.5); bs.busy = Math.max(bs.busy, .6); } } }
    if (bs.lift) { const L = bs.lift; L.t += dt; const u = Math.min(1, L.t / L.dur); e.z = L.z0 + (L.z1 - L.z0) * u; if (u >= 1) { bs.lift = null; e.z = L.z1; if (L.land) land(e, L.land); } return true; }
    if (bs.leap) { const L = bs.leap; L.t += dt; const u = Math.min(1, L.t / L.dur); e.x = L.x0 + (L.x1 - L.x0) * u; e.y = L.y0 + (L.y1 - L.y0) * u; e.z = 4 * L.h * u * (1 - u); e.moving = false;
      if (u >= 1) { bs.leap = null; land(e, L); } return true; }
    if (bs.burrow) { const B = bs.burrow, m = B.m, c = colOf(m, m.elem || e.def.elem); B.t += dt; B.acc += dt;
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy); if (d > .3) C.moveEnt(e, dx / d * (m.speed || 5) * dt, dy / d * (m.speed || 5) * dt, Math.min(e.r, .5));
      if (B.acc > .06) { B.acc = 0; C.part(e.x + rnd(.5, -.5), e.y + rnd(.5, -.5), 0, 2, c, 1.5, .5); }
      if (B.t >= B.dur || d < .4) { bs.burrow = null; const x = e.x, y = e.y, el = m.elem || e.def.elem, r = m.r || 2, delay = m.delay || .7; LW.snd('warn'); C.shake(.15);
        C.telegraph({ x, y, r, t: delay, col: c[1], fire: () => { if (e.dead) return; setHide(e, false); pose(e, 'rise', .4); C.enemyAoe(x, y, r, hurt(e, m.mult || 2.2), el, e); C.addFx(C.ringFx(x, y, r, c[1], .35)); C.part(x, y, .3, 34, c, 4, .7); spikes(x, y, c, 16); C.shake(.4); LW.snd('boom');
          if (m.ring) { const o = rnd(6.283); for (let i = 0; i < m.ring; i++) proj(e, x, y, o + i / m.ring * 6.283, m.ringSpeed || 4.5, m.ringMult || .6, el); } } }); }
      return true; }
    if (bs.whirl) { const S = bs.whirl, m = S.m; S.t += dt; S.acc += dt; S.sacc += dt; LW.AI.step(e, p.x, p.y, (m.speed || 2.8) * (e.slow || 1), dt); e.moving = true;
      if (S.acc >= .3) { S.acc = 0; if (dist < (m.r || 1.4) + .2) C.hitPlayer(hurt(e, m.mult || .7), m.elem || e.def.elem, { src: e }); C.part(e.x, e.y, .3, 8, COL.phys, 3, .3); }
      if (m.spit && S.sacc >= m.spit) { S.sacc = 0; proj(e, e.x, e.y, rnd(6.283), 5.5, m.spitMult || .6, m.elem || e.def.elem); }
      if (S.t >= S.dur) bs.whirl = null; return true; }
    if (bs.flee) { const S = bs.flee, m = S.m; S.t += dt; S.acc += dt; LW.AI.step(e, p.x, p.y, (m.speed || 4) * (e.slow || 1), dt, -1); e.moving = true;
      if (S.acc >= (m.every || .4)) { S.acc = 0; M.toss(e, { n: 1, obj: 'bottle', col: m.col || 'green', elem: m.elem || 'shadow', mult: m.mult || 1, r: 1, pool: { r: 1.1, dur: 4, mult: .4 }, air: .6, snd: 'shatter' }); }
      if (S.t >= S.dur) bs.flee = null; return true; }
    return false; };
})();
