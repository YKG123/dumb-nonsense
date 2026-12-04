'use strict';
// ============================================================ LW.Skills, part 3: fire ordnance (added 2026-12-01; data + budgets: js/data/skills.js)
//   Explosive Shot  kind 'proj' + params.fuse: fused arrows that graze, then STICK where the shot finally stops and blow up later
//   Cluster Bomb    kind 'grenade': a lobbed bomb that lands, rolls, blows up on the first enemy it touches and scatters bomblets
// Plugs into js/skills.js through K.KIND / K.fuseStick / K.gfxDraw / K.hooks. Everything here lives in G().fx objects, so another
// player's casts (online phantoms, C.addFx tags them) animate the same and deal nothing. Mirror any number change in js/dpslab.js.
(function () {
  const C = LW.Combat, K = LW.Skills, KIND = K.KIND, COL = C.COL, rnd = LW.rnd, clamp = LW.clamp;
  const G = () => LW.G, P = () => LW.G.p;
  const area = r => r * P().st.areaMult, dur = d => d * P().st.durMult;
  const w2s = (x, y, z) => LW.World.w2s(x, y, z);
  const sdir = (vx, vy) => { const sx = vx - vy, sy = (vx + vy) * .5, l = Math.hypot(sx, sy) || 1; return [sx / l, sy / l]; };   // screen direction of a world vector
  let sndT = {}; const sndOnce = (id, gap = .06) => { const t = G().t; if ((sndT[id] || -9) > t - gap) return; sndT[id] = t; LW.snd(id); };
  const FIRE = ['#ffffff', '#fff0b0', '#ffb050', '#ff7030', '#e04020', '#a02810'];
  const pt = o => { const g = G(); if (g.pt.length < 600) g.pt.push(o); };

  // ================================================================= Explosive Shot
  // The arrow only grazes what it hits (params.fuse.tip x the hit). When the kernel says the shot is really done (C.projGoOn has no
  // chain / pierce / bounce / future fork-split left: q.onStop) the arrow sticks there - in the enemy (and rides along with it), in the
  // wall or prop (backed out to the last open spot), or in the ground if it simply ran out - and after fuse.t s (x duration: more
  // duration = a longer fuse) explodes for the full hit in fuse.r tiles (x area).
  K.fuseStick = (sk, q, why, e, dt, boom) => { const fz = sk.params.fuse, T = dur(fz.t), ang = Math.atan2(q.vy, q.vx);
    const s = { x: q.x, y: q.y, z: q.z, vx: q.vx, vy: q.vy, e: null, ground: false };
    if (why === 'enemy' && e && !e.dead) { let ox = q.x - e.x, oy = q.y - e.y; const l = Math.hypot(ox, oy) || 1, m = e.r * .55; if (l > m) { ox *= m / l; oy *= m / l; }
      s.e = e; s.ox = ox; s.oy = oy; s.z = .35 + rnd(.45); }
    else if (why === 'wall' || why === 'prop') { const sp = Math.hypot(q.vx, q.vy) || 1; let b = (dt || .016) * sp;   // back out of the wall face
      for (let k = 0; k < 10 && (C.isWall(s.x, s.y) || LW.World.cur.solid(s.x, s.y)); k++) { s.x -= q.vx / sp * b; s.y -= q.vy / sp * b; b = .08; } }
    else s.ground = true;   // ran its course: drops point-first into the ground
    C.part(s.x, s.y, s.z, 5, COL.fire, 1.5, .3); sndOnce('hit', .05);
    C.addFx({ x: s.x, y: s.y, s, ang, T,
      upd(f, dt) { if (s.e) { if (s.e.dead || s.e.hide) { s.e = null; s.fall = true; } else { s.x = s.e.x + s.ox; s.y = s.e.y + s.oy; } }
        if (s.fall || s.ground) s.z = Math.max(.06, s.z - dt * (s.ground ? 6 : 3));
        f.x = s.x; f.y = s.y;
        const u = f.t / T, [ux, uy] = [Math.cos(ang), Math.sin(ang)];
        if (Math.random() < .35 + u * .6) pt({ x: s.x - ux * .2, y: s.y - uy * .2, z: s.z + .05, vx: rnd(.8, -.8), vy: rnd(.8, -.8), vz: rnd(1.6, .4), l: rnd(.3, .12), c: FIRE[1 + ((Math.random() * 3) | 0)], g: 3 });   // the fuse fizzing
        if (f.t < T) return true;
        const R = area(fz.r); K.aoe(s.x, s.y, R, sk, boom, { kb: fz.kb || 0 });
        C.addFx(haloBurst(s.x, s.y, s.z, R)); C.shake(.12); sndOnce('boom', .1);
        return false; },
      light(f) { const u = f.t / T, b = .5 + .5 * Math.sin(f.t * (8 + 34 * u * u)); LW.Light.add(s.x, s.y, s.z, 16 + 14 * u + 6 * b, '#ff7030', .45 + .45 * b); },
      over(f, ctx) { const u = f.t / T; drawArrow(ctx, s.x, s.y, s.z, s.vx, s.vy, s.ground ? 1 : s.e ? .55 : .7, .5 + .5 * Math.sin(f.t * (8 + 34 * u * u)), u, s.ground); } }); };
  // Explosive Shot's own blast (not the shared fireball): the arrow tip's red-orange halo swells outward into a round glowing burst that
  // covers the hit radius, hollows out from the middle into a ring and fades. Additive light only - no smoke, no puffs, no scorch.
  // Every layer is kept faint on purpose (user, 2026-12-03) so overlapping blasts add up into a brighter bloom instead of an opaque blob.
  const HALO = ['#ffffff', '#ffe070', '#ffb050', '#ff5a20', '#c82820'];
  function haloBurst(x, y, z, R) { const D = .5, PX = R * 22.6, sparks = [];
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + rnd(.2, -.2); sparks.push({ a, v: rnd(1.1, .75), w: Math.random() < .4 }); }
    return { x, y, upd(f) { return f.t < D; },
      light(f) { const u = f.t / D; LW.Light.add(x, y, z + .3, 30 + PX * 1.2, '#ff7030', .7 * Math.max(0, 1 - u * 1.2)); },
      ground(f, ctx) { const u = f.t / D, e = 1 - Math.pow(1 - Math.min(1, u * 3), 3), [gx, gy] = w2s(x, y);   // the glow cast on the ground under it
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .14 * (1 - u);
        LW.ell(ctx, Math.round(gx), Math.round(gy), Math.round(PX * e), Math.round(PX * e * .5), '#c82820');
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; },
      over(f, ctx) { const t = f.t, u = t / D, [sx, sy] = w2s(x, y, z), X = Math.round(sx), Y = Math.round(sy);
        const e = 1 - Math.pow(1 - Math.min(1, t / .14), 3), r = Math.max(3, PX * .8 * e), fade = u < .3 ? 1 : 1 - (u - .3) / .7;
        const hole = u < .25 ? 0 : (u - .25) / .75;   // the middle burns out first, leaving an expanding ring of glow
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = .12 * fade; LW.disc(ctx, X, Y, Math.round(r + 3), HALO[4]);
        ctx.globalAlpha = .16 * fade; LW.disc(ctx, X, Y, Math.round(r), HALO[3]);
        if (hole < .85) { ctx.globalAlpha = .2 * fade * (1 - hole); LW.disc(ctx, X, Y, Math.round(r * (.72 - hole * .5)), HALO[2]); }
        if (hole < .5) { ctx.globalAlpha = .28 * (1 - hole * 2); LW.disc(ctx, X, Y, Math.round(r * (.42 - hole * .6)), HALO[1]); }
        if (t < .1) { ctx.globalAlpha = .4 * (1 - t / .1); LW.disc(ctx, X, Y, Math.round(2 + r * .25), HALO[0]); }   // the white flash of the point going off
        // thin bright rim racing out just ahead of the glow
        if (u < .7) { const rr = Math.round(r + 2 + u * 6); ctx.globalAlpha = .25 * (1 - u / .7);
          for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; LW.R(Math.round(X + Math.cos(a) * rr), Math.round(Y + Math.sin(a) * rr), 1, 1, HALO[1]); } }
        // sparks flung straight out from the centre, streaking
        for (const s of sparks) { const d = (r + 2) * s.v * (.6 + u * .6), l = 3 + (1 - u) * 4, ca = Math.cos(s.a), sa = Math.sin(s.a);
          ctx.globalAlpha = .4 * Math.max(0, 1 - u * 1.4); LW.pline(ctx, X + ca * (d - l), Y + sa * (d - l), X + ca * d, Y + sa * d, s.w ? HALO[1] : HALO[2]); }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } }; }
  // one fused arrow. bury: 0 = whole arrow (in flight) .. 1 = only the tail shows. glow 0..1 pulses the halo; u (0..1) = fuse burnt.
  function drawArrow(ctx, x, y, z, vx, vy, bury, glow, u, down) { let [ux, uy] = sdir(vx, vy);
    if (down) { ux *= .45; uy = .9; }   // stuck in the ground: tail up and back
    const [sx, sy] = w2s(x, y, z), X = Math.round(sx), Y = Math.round(sy), L = 8, head = Math.round(L * (1 - bury) * .4);
    const hx = X + ux * head, hy = Y + uy * head, tx = X - ux * L, ty = Y - uy * L;
    if (z > .15) { const [gx, gy] = w2s(x, y); ctx.globalAlpha = .3; LW.ell(ctx, Math.round(gx), Math.round(gy), 3, 1, '#100604'); ctx.globalAlpha = 1; }
    // the halo round the point: red-orange, swelling as the fuse burns down
    const hr = 2.5 + glow * 1.5 + u * 2.5; ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = .22 + .2 * glow; LW.disc(ctx, Math.round(hx), Math.round(hy), Math.round(hr + 1.5), '#c82820');
    ctx.globalAlpha = .35 + .3 * glow; LW.disc(ctx, Math.round(hx), Math.round(hy), Math.round(hr), '#ff5a20');
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    LW.pline(ctx, tx, ty + 1, hx, hy + 1, '#2a1408'); LW.pline(ctx, tx, ty, hx, hy, '#8a5a34');                      // shaft + its dark side
    LW.pline(ctx, tx + ux * 2, ty + uy * 2 - 1, X - ux * 2, Y - uy * 2 - 1, '#b07a48');                               // lit edge
    const px = -uy, py = ux; LW.pline(ctx, tx, ty, tx - ux * 2 + px * 2, ty - uy * 2 + py * 2, '#f0e0c0'); LW.pline(ctx, tx, ty, tx - ux * 2 - px * 2, ty - uy * 2 - py * 2, '#c8b490');   // fletching
    LW.R(Math.round(X - ux * L * .45), Math.round(Y - uy * L * .45), 1, 1, '#ffb050');                                // the fuse wrap
    if (bury < .9) { LW.pline(ctx, hx - ux, hy - uy, hx + ux * 2, hy + uy * 2, '#ffe070'); LW.R(Math.round(hx + ux * 2), Math.round(hy + uy * 2), 1, 1, '#ffffff'); }   // glowing point
    else { ctx.globalCompositeOperation = 'lighter'; LW.R(Math.round(hx) - 1, Math.round(hy), 3, 1, '#ffb050'); ctx.globalCompositeOperation = 'source-over'; } }
  K.gfxDraw.xarrow = (q, ctx) => { const t = G().t; drawArrow(ctx, q.x, q.y, q.z + C.projBase(q), q.vx, q.vy, 0, .5 + .5 * Math.sin(t * 20 + q.x), 0, false); };
  // the burning fuse leaves a thin trail of sparks behind each arrow (spawned from the update, not the draw)
  K.hooks.update.push(() => { for (const q of G().pr) { if (q.draw !== K.gfxDraw.xarrow || Math.random() > .55) continue; const sp = Math.hypot(q.vx, q.vy) || 1;
    pt({ x: q.x - q.vx / sp * .35, y: q.y - q.vy / sp * .35, z: q.z + C.projBase(q), vx: rnd(.5, -.5), vy: rnd(.5, -.5), vz: rnd(.8), l: rnd(.25, .1), c: FIRE[1 + ((Math.random() * 3) | 0)], g: 2 }); } });

  // ================================================================= Cluster Bomb (kind 'grenade')
  // params: min / reach = throw distance clamp (tiles), air = seconds in the air, keep = fraction of the throw speed kept when it lands,
  // rollSp = top rolling speed, fric = rolling deceleration (tiles/s^2), roll = max rolling seconds, r = main blast radius,
  // n bomblets spread evenly round the blast (+- jit rad of noise), each lobbed d0..d1 tiles (x sqrt area), bouncing off walls / rocks,
  // exploding where they come down: mr radius, mmult x the hit. Harmless in the air; armed from the moment it first touches down.
  // It blows up on touching an enemy while rolling, or where it comes to rest.
  const GRAV = 26;   // tiles/s^2
  // a lobbed body: { x, y, z (above the ground here), vx, vy, vz, gz (ground height under it) }. Moves one step, bouncing off walls and
  // rocks (keeps `wallK` of its speed); returns true on the step it touches down.
  function lob(b, dt, wallK) { const Z = LW.World.cur, nx = b.x + b.vx * dt, ny = b.y + b.vy * dt, top = b.gz + b.z;
    const hard = (x, y) => C.isWall(x, y, top) || Z.solid(x, y);
    if (hard(nx, ny)) { const bx = hard(nx, b.y), by = hard(b.x, ny); if (bx || !by) b.vx = -b.vx * wallK; if (by || !bx) b.vy = -b.vy * wallK; b.bonk = (b.bonk || 0) + 1; }
    else { b.x = nx; b.y = ny; }
    const g1 = C.groundZ(b.x, b.y); b.z += b.gz - g1; b.gz = g1;   // rolling off a ledge: it drops; up a ramp: it climbs
    b.vz -= GRAV * dt; b.z += b.vz * dt;
    if (b.z <= 0) { b.z = 0; const land = b.vz < 0; b.vz = b.vz < -3 ? -b.vz * .28 : 0; return land; }
    return false; }
  // initial vertical speed so a body thrown from height z0 comes down after T seconds
  const vzFor = (T, z0) => (GRAV * T * T / 2 - z0) / T;
  KIND.grenade = (sk, a) => { const p = P(), pr = sk.params, hit = K.hit(sk);
    let dx = a.x - p.x, dy = a.y - p.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const d = clamp(l, pr.min, pr.reach), T = pr.air, v = d / T, z0 = .8;
    let x = p.x + dx * .3, y = p.y + dy * .3; if (C.isWall(x, y) || LW.World.cur.solid(x, y)) { x = p.x; y = p.y; }
    C.addFx(bombFx(sk, hit, { x, y, z: z0, vx: dx * v, vy: dy * v, vz: vzFor(T, z0), gz: C.groundZ(x, y) }));
    LW.snd('whoosh'); };
  const touching = (b, rr) => { for (const e of G().en) if (!e.dead && !e.hide && !(e.spawnT > 0) && Math.hypot(e.x - b.x, e.y - b.y) < e.r + rr) return e; return null; };
  function bombFx(sk, hit, b) { const pr = sk.params; b.live = false; b.roll = 0; b.spin = rnd(6.283); b.rest = 0;
    return { x: b.x, y: b.y, b,
      upd(f, dt) { const landed = lob(b, dt, .55); f.x = b.x; f.y = b.y;
        if (landed && !b.live) { b.live = true; const sp = Math.hypot(b.vx, b.vy) || 1, ns = Math.min(sp * pr.keep, pr.rollSp); b.vx *= ns / sp; b.vy *= ns / sp; C.part(b.x, b.y, .05, 5, ['#6a5a4a', '#8a7a60', '#4a3a30'], 1.2, .3); }
        const sp = Math.hypot(b.vx, b.vy); b.spin += sp * dt * 3;
        if (Math.random() < .6) pt({ x: b.x, y: b.y, z: b.z + .3, vx: rnd(.6, -.6), vy: rnd(.6, -.6), vz: rnd(1.4, .4), l: rnd(.25, .1), c: FIRE[1 + ((Math.random() * 3) | 0)], g: 3 });   // the fuse
        if (!b.live) return true;
        b.roll += dt; if (b.z <= 0 && sp > 0) { const ns = Math.max(0, sp - pr.fric * dt); b.vx *= ns / sp; b.vy *= ns / sp; }
        if (sp < .3) b.rest += dt;
        if (!(touching(b, .3) || b.rest > .25 || b.roll > pr.roll)) return true;
        clusterBlast(sk, hit, b); return false; },
      ground(f, ctx) { const [gx, gy] = w2s(b.x, b.y), s = Math.max(.35, 1 - b.z * .25); ctx.globalAlpha = .35; LW.ell(ctx, Math.round(gx), Math.round(gy), Math.round(3 * s), Math.max(1, Math.round(1.5 * s)), '#0c0604'); ctx.globalAlpha = 1; },
      light(f) { LW.Light.add(b.x, b.y, b.z + .3, 14, '#ff9040', .45 + .3 * Math.sin(f.t * 30)); },
      over(f, ctx) { drawBomb(ctx, b, 3, f.t); } }; }
  // a round iron bomb with a fizzing fuse; the highlight turns as it rolls
  function drawBomb(ctx, b, r, t) { const [sx, sy] = w2s(b.x, b.y, b.z), X = Math.round(sx), Y = Math.round(sy) - r;
    LW.disc(ctx, X, Y, r, '#1c1418'); LW.disc(ctx, X, Y, Math.max(1, r - 1), '#3a3036');
    const ha = b.spin, hx = Math.round(X + Math.cos(ha) * r * .45 - 1), hy = Math.round(Y + Math.sin(ha) * r * .3 - 1); LW.R(hx, hy, 1, 1, '#8a8090'); if (r > 2) LW.R(hx + 1, hy, 1, 1, '#5a5058');
    const fx = Math.round(X + Math.cos(ha + 1.2) * (r - 1)), fy = Y - r; LW.R(fx, fy, 1, 1, '#a07040');
    ctx.globalCompositeOperation = 'lighter'; LW.R(fx + (Math.sin(t * 40) > 0 ? 1 : 0), fy - 1, 1, 1, Math.sin(t * 53) > 0 ? '#ffe070' : '#ff7030'); ctx.globalCompositeOperation = 'source-over'; }
  // Cluster Bomb's own blast (not the fireball, not Explosive Shot's glow): the iron shell bursting FLAT along the ground.
  // A four-point flare pops at the centre, jagged fire cracks race out across the ground in a star, a thin shockwave ring runs out
  // to the hit radius, and black-iron shrapnel is flung out in arcs, bouncing once and cooling from red to dark. It leaves a
  // star-shaped burn of cracks that fades. No smoke, no puffs. big: 1 = the main bomb, 0 = a bomblet (fewer, shorter, quicker).
  const SHELL = ['#ffffff', '#fff4c0', '#ffd060', '#ff8a30', '#d84a20', '#6a2414'];
  function shrapnelBlast(x, y, R, big) { const D = big ? 2.2 : 1.4, nS = big ? 9 : 5, nF = big ? 16 : 7, cracks = [], frags = [], a0 = rnd(6.283);
    for (let i = 0; i < nS; i++) { const a = a0 + i / nS * 6.283 + rnd(.25, -.25), L = R * rnd(1, .7), pts = [[0, 0]];   // a jagged crack: 4 kinked segments
      for (let k = 1; k <= 4; k++) { const d = L * k / 4, j = k < 4 ? rnd(.35, -.35) * R * .18 : 0; pts.push([Math.cos(a) * d - Math.sin(a) * j, Math.sin(a) * d + Math.cos(a) * j]); }
      cracks.push({ pts, del: rnd(.03) }); }
    for (let i = 0; i < nF; i++) { const a = rnd(6.283), v = rnd(big ? 5.5 : 3.5, 1.5); frags.push({ x, y, z: .2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rnd(big ? 5 : 3.5, 1.5), b: 0, heat: 1, sz: Math.random() < .3 ? 2 : 1 }); }
    const at = (px, py) => w2s(x + px, y + py);
    return { x, y, upd(f, dt) { for (const q of frags) { if (q.b > 1) { q.heat = Math.max(0, q.heat - dt * .8); continue; }
          q.x += q.vx * dt; q.y += q.vy * dt; q.vz -= 22 * dt; q.z += q.vz * dt; q.heat = Math.max(0, q.heat - dt * .9);
          if (q.z <= 0) { q.z = 0; q.b++; q.vz = -q.vz * .3; q.vx *= .45; q.vy *= .45; } }
        return f.t < D; },
      light(f) { const u = f.t / .35; if (u < 1) LW.Light.add(x, y, .2, (big ? 50 : 26) + R * 14, '#ffa040', (big ? .9 : .55) * (1 - u)); },
      ground(f, ctx) { const t = f.t;
        // the burn left behind: dark cracks in the same star, fading out
        ctx.globalAlpha = .5 * Math.min(1, t * 8) * Math.max(0, 1 - t / D);
        for (const c of cracks) for (let k = 0; k < 4; k++) { const [ax, ay] = at(...c.pts[k]), [bx, by] = at(...c.pts[k + 1]); LW.pline(ctx, ax, ay, bx, by, '#140a06'); }
        ctx.globalCompositeOperation = 'lighter';
        // fire running along the cracks: shoots out over .1 s, then cools from the inside out
        for (const c of cracks) { const g = Math.min(1, Math.max(0, (t - c.del) / .1)), cool = Math.max(0, (t - .08) / .45); if (g <= 0 || cool >= 1) continue;
          for (let k = 0; k < 4; k++) { const v = (k + 1) / 4; if (v > g + .01 || v < cool) continue;   // segments still lit
            const [ax, ay] = at(...c.pts[k]), [bx, by] = at(...c.pts[k + 1]), h = 1 - cool;
            ctx.globalAlpha = .35 * h; LW.pline(ctx, ax, ay - 1, bx, by - 1, SHELL[4]); LW.pline(ctx, ax, ay + 1, bx, by + 1, SHELL[4]);
            ctx.globalAlpha = .7 * h; LW.pline(ctx, ax, ay, bx, by, k < 2 && cool < .4 ? SHELL[1] : SHELL[3]); } }
        // the shockwave: a thin ring flat on the ground, out to the radius
        const w = t / .22; if (w < 1) { const rr = R * (.15 + .85 * (1 - Math.pow(1 - w, 2))), n = Math.round(24 + rr * 20);
          ctx.globalAlpha = .55 * (1 - w); for (let i = 0; i < n; i++) { const a = i / n * 6.283, [sx, sy] = at(Math.cos(a) * rr, Math.sin(a) * rr); LW.R(Math.round(sx), Math.round(sy), 1, 1, w < .4 ? SHELL[1] : SHELL[2]); } }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; },
      over(f, ctx) { const t = f.t, [cx, cy] = w2s(x, y, .25), X = Math.round(cx), Y = Math.round(cy);
        // four-point flare: long thin arms, quickly shrinking
        const u = t / (big ? .16 : .11); if (u < 1) { const L = Math.round((big ? 16 : 9) * (1 - u * .6) * Math.sqrt(R)), l2 = Math.round(L * .45);
          ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .8 * (1 - u);
          LW.R(X - L, Y, L * 2 + 1, 1, SHELL[2]); LW.R(X, Y - l2, 1, l2 * 2 + 1, SHELL[2]); LW.R(X - (L >> 1), Y, L + 1, 1, SHELL[0]); LW.R(X, Y - (l2 >> 1), 1, l2 + 1, SHELL[0]);
          LW.disc(ctx, X, Y, big ? 2 : 1, SHELL[0]); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
        // shrapnel: black iron chips, red-hot at first
        for (const q of frags) { const [sx, sy] = w2s(q.x, q.y, q.z), qx = Math.round(sx), qy = Math.round(sy), fade = Math.min(1, (D - t) / .4); if (fade <= 0) continue;
          ctx.globalAlpha = fade; LW.R(qx, qy, q.sz, 1, '#2a2226'); if (q.sz > 1) LW.R(qx, qy - 1, 1, 1, '#4a4046');
          if (q.heat > .05) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fade * q.heat; LW.R(qx, qy, 1, 1, q.heat > .6 ? SHELL[2] : SHELL[4]);
            if (q.b === 0 && q.heat > .5) { ctx.globalAlpha = fade * q.heat * .4; LW.R(Math.round(qx - q.vx * .02), Math.round(qy - q.vy * .02), 1, 1, SHELL[3]); }
            ctx.globalCompositeOperation = 'source-over'; } }
        ctx.globalAlpha = 1; } }; }
  // the main blast, then n bomblets lobbed out evenly round it with a little noise
  function clusterBlast(sk, hit, b) { const pr = sk.params, R = area(pr.r), x = b.x, y = b.y;
    K.aoe(x, y, R, sk, hit, { kb: pr.kb || 0 });
    C.addFx(shrapnelBlast(x, y, R, 1)); if (pr.shake) C.shake(pr.shake); LW.snd('boom');
    const n = pr.n, a0 = rnd(6.283), ds = Math.sqrt(P().st.areaMult);
    for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283 + rnd(pr.jit, -pr.jit), d = rnd(pr.d1, pr.d0) * ds, T = rnd(.5, .38), z0 = .35;
      C.addFx(bombletFx(sk, hit, { x, y, z: z0, vx: Math.cos(a) * d / T, vy: Math.sin(a) * d / T, vz: vzFor(T, z0), gz: b.gz, spin: rnd(6.283), del: rnd(.05) })); } }
  function bombletFx(sk, hit, m) { const pr = sk.params, trail = [];
    return { x: m.x, y: m.y, m,
      upd(f, dt) { if (f.t < m.del) return true; const landed = lob(m, dt, .6); f.x = m.x; f.y = m.y; m.spin += dt * 14;
        const [sx, sy] = w2s(m.x, m.y, m.z); trail.unshift({ x: sx, y: sy, a: 0 }); for (const q of trail) q.a += dt; while (trail.length && trail[trail.length - 1].a > .22) trail.pop();
        if (!landed && f.t < 2) return true;
        const R = area(pr.mr); K.aoe(m.x, m.y, R, sk, hit, { mult: pr.mmult, kb: (pr.kb || 0) * .4 });
        C.addFx(shrapnelBlast(m.x, m.y, R, 0)); sndOnce('boom', .12);
        return false; },
      ground(f, ctx) { if (f.t < m.del) return; const [gx, gy] = w2s(m.x, m.y); ctx.globalAlpha = .3; LW.ell(ctx, Math.round(gx), Math.round(gy), 2, 1, '#0c0604'); ctx.globalAlpha = 1; },
      over(f, ctx) { if (f.t < m.del) return; ctx.globalCompositeOperation = 'lighter';   // a curl of smoke-and-spark trail behind it
        for (let i = trail.length - 1; i > 0; i--) { const q = trail[i], a = q.a / .22; ctx.globalAlpha = (1 - a) * .8; LW.R(Math.round(q.x), Math.round(q.y) - 2, 1, 1, FIRE[2 + Math.min(3, Math.floor(a * 4))]); }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; drawBomb(ctx, m, 2, f.t); } }; }
})();
