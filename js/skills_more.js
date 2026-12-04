'use strict';
// ============================================================ LW.Skills, part 2: the skill kinds added 2026-11-27 (data + budgets: js/data/skills.js)
//   boomerang  Spectral Throw            channel  Flameblast (mode 'blast'), Spirit Snapshot (mode 'photo'), Dart Gatling (mode 'gun'), Flamethrower (mode 'flame'),
//                                                Snowglobe (mode 'globe')
//   clone      Shadow Clone              curse    Doom Mark, Wither Hex, Hound's Mark
//   rift       Prism / Ember / Lens Rift plague   Black Contagion
// plus the projectile art for Night Kunai / Grave Spear. Plugs into js/skills.js through K.KIND (cast), K.hooks (update / reset / cast /
// draw) and K.auto (auto-cast rules). Walking minions are js/minions.js. Mirror any change to a kind's numbers in js/dpslab.js.
(function () {
  const C = LW.Combat, Bal = LW.Bal, K = LW.Skills, KIND = K.KIND, COL = C.COL, rnd = LW.rnd, clamp = LW.clamp;
  const G = () => LW.G, P = () => LW.G.p, raw = () => P().st.raw;
  const area = r => r * P().st.areaMult, dur = d => d * P().st.durMult, pspd = s => s * (1 + (raw().projSpeed || 0) / 100);
  const w2s = (x, y, z) => LW.World.w2s(x, y, z);
  const clampTo = (p, a, range) => { let x = a.x, y = a.y; const l = Math.hypot(x - p.x, y - p.y); if (l > range) { x = p.x + (x - p.x) / l * range; y = p.y + (y - p.y) / l * range; } return { x, y }; };
  const wallAt = (x, y) => { const k = LW.World.cur.kindAt(x, y); return k === 'wall' || k === 'void'; };
  // screen direction of a world vector (the iso projection: x - y across, (x + y) / 2 down)
  const sdir = (vx, vy) => { const sx = vx - vy, sy = (vx + vy) * .5, l = Math.hypot(sx, sy) || 1; return [sx / l, sy / l]; };
  let sndT = {}; const sndOnce = (id, gap = .06) => { const t = G().t; if ((sndT[id] || -9) > t - gap) return; sndT[id] = t; LW.snd(id); };

  // ================================================================= projectile art
  // Night Kunai: a dark violet blade with a pale edge, a wrapped grip and a ring at the tail
  K.gfxDraw.kunai = (q, ctx, X, Y) => { const [ux, uy] = sdir(q.vx, q.vy), L = 5, a = q.l / q.life;
    ctx.globalAlpha = a < .25 ? a / .25 : 1;
    LW.pline(ctx, X - ux * L, Y - uy * L + 1, X + ux * L, Y + uy * L + 1, '#2a1448');                // shadow side
    LW.pline(ctx, X - ux * 1, Y - uy * 1, X + ux * L, Y + uy * L, '#9a6ad8'); LW.pline(ctx, X + ux * 1, Y + uy * 1 - 1, X + ux * L, Y + uy * L, '#e0c8ff');   // blade + edge
    LW.pline(ctx, X - ux * L, Y - uy * L, X - ux * 1, Y - uy * 1, '#4a2a7a'); LW.R(Math.round(X - ux * (L + 1)), Math.round(Y - uy * (L + 1)), 1, 1, '#c8a4f0');   // grip + ring
    ctx.globalAlpha = 1; };
  // Grave Spear: a long bone lance with a black-violet wake
  K.gfxDraw.spear = (q, ctx, X, Y) => { const [ux, uy] = sdir(q.vx, q.vy), L = 11;
    for (let i = 1; i <= 4; i++) { ctx.globalAlpha = .35 - i * .07; LW.pline(ctx, X - ux * (L + i * 5), Y - uy * (L + i * 5), X - ux * (L + i * 5 - 6), Y - uy * (L + i * 5 - 6), '#6a3aa8'); }
    ctx.globalAlpha = 1; LW.pline(ctx, X - ux * L, Y - uy * L + 1, X + ux * L, Y + uy * L + 1, '#3a1e5a');
    LW.pline(ctx, X - ux * L, Y - uy * L, X + ux * (L - 3), Y + uy * (L - 3), '#d8ccb0'); LW.pline(ctx, X - ux * (L - 4), Y - uy * (L - 4) - 1, X + ux * (L - 5), Y + uy * (L - 5) - 1, '#f4ecd8');
    LW.pline(ctx, X + ux * (L - 3), Y + uy * (L - 3), X + ux * (L + 2), Y + uy * (L + 2), '#ffffff');   // the point
    if (Math.random() < .5) C.part(q.x, q.y, q.z, 1, COL.shadow, .4, .35); };
  // ...and it punches through a row of rings as it goes, O O O O ---- O: one every SPEAR_GAP tiles, standing across its path
  // (a disc seen edge-on: wide across the flight line, thin along it), flashing white-violet, swelling and fading behind it.
  // Spawned from the update (not the draw) so a paused game doesn't pile them up.
  const SPEAR_GAP = 1.1;
  function spearRing(x, y, z, ux, uy, first) { const D = first ? .38 : .3, r0 = first ? 5 : 3.5, r1 = first ? 11 : 8;
    return { x, y, dur: D, over(f, ctx) { const v = f.t / D, [sx, sy] = w2s(x, y, z), R = r0 + (r1 - r0) * (1 - (1 - v) ** 3), th = .34, px = -uy, py = ux, al = 1 - v * v;
      const ring = (rr, w, cNear, cFar, a) => { ctx.globalAlpha = a; const n = Math.round(rr * 8);
        for (let i = 0; i < n; i++) { const t = i / n * 6.283, c = Math.cos(t), sn = Math.sin(t), X = Math.round(sx + px * rr * c + ux * rr * th * sn), Y = Math.round(sy + py * rr * c + uy * rr * th * sn);
          LW.R(X, Y, w, w, sn < 0 ? cNear : cFar); } };
      ctx.globalAlpha = .18 * al; LW.ell(ctx, Math.round(sx), Math.round(sy), Math.round(R * Math.max(Math.abs(px), Math.abs(ux) * th) + 1), Math.round(R * Math.max(Math.abs(py), Math.abs(uy) * th) + 1), '#6a3aa8');   // a faint glow filling the O
      ring(R + 1, 1, '#4a2a7a', '#2a1448', .6 * al);                                       // dark outline
      ring(R, 2, v < .18 ? '#ffffff' : '#e0c8ff', v < .18 ? '#f0e4ff' : '#9a6ad8', al);       // the ring itself: 2 px, pale near side
      ctx.globalAlpha = 1; } }; }
  K.hooks.update.push(() => { const g = G(); for (const q of g.pr) { if (q.draw !== K.gfxDraw.spear || q.dead) continue;
    if (q.ringX === undefined) { q.ringX = q.x; q.ringY = q.y; const [ux, uy] = sdir(q.vx, q.vy); C.addFx(spearRing(q.x, q.y, q.z + C.projBase(q), ux, uy, true)); continue; }
    if (Math.hypot(q.x - q.ringX, q.y - q.ringY) >= SPEAR_GAP) { q.ringX = q.x; q.ringY = q.y; const [ux, uy] = sdir(q.vx, q.vy); C.addFx(spearRing(q.x, q.y, q.z + C.projBase(q), ux, uy, false)); } } });

  // ================================================================= boomerang (Spectral Throw)
  // out: decelerates from speed to ~0 over `range` (or bounces off a wall), then flies home to the witch, speeding up. The hit set is
  // cleared at the turn, so every enemy can be struck going out and again coming back.
  function boomUpd(q, dt) { const b = q.boom, p = P(); b.spin += dt * 24; b.t += dt;
    if (b.out) { const T = 2 * b.R / b.sp, u = Math.min(1, b.t / T), v = b.sp * (1 - u) + .5, s = Math.hypot(q.vx, q.vy) || 1; q.vx = q.vx / s * v; q.vy = q.vy / s * v;
      if (u >= 1 || wallAt(q.x + q.vx * dt * 2.5, q.y + q.vy * dt * 2.5)) { b.out = false; b.t = 0; q.hitSet.clear(); } }
    else { const dx = p.x - q.x, dy = p.y - q.y, l = Math.hypot(dx, dy) || 1, v = Math.min(b.sp * 1.2, 1 + b.t * b.sp * 1.8); q.vx = dx / l * v; q.vy = dy / l * v; if (l < .5) q.l = 0; }
    const g = G(); if (g.pt.length < 600 && Math.random() < .5) g.pt.push({ x: q.x, y: q.y, z: q.z, vx: rnd(.3, -.3), vy: rnd(.3, -.3), vz: rnd(.4), l: .22, c: COL.light[(Math.random() * 3) | 0], g: 0 }); }
  // a spinning four-pointed spectral glaive with two fading after-images
  function boomDraw(q, ctx, X, Y) { const b = q.boom, s = (q.gfx.size || 3) + 2, ps = [];
    for (let k = 2; k >= 0; k--) { const a = b.spin - k * .5, al = k ? .25 / k : 1; ps.length = 0;
      for (let i = 0; i < 4; i++) { const t = a + i * Math.PI / 2, c = Math.cos(t), sn = Math.sin(t); ps.push([X + c * s * 1.4, Y + sn * s * .7]); }
      ctx.globalAlpha = al;
      for (let i = 0; i < 4; i++) { const [x1, y1] = ps[i], [x2, y2] = ps[(i + 1) % 4], mx = X + (x2 - X) * .25 + (x1 - X) * .1, my = Y + (y2 - Y) * .25 + (y1 - Y) * .1;
        LW.pline(ctx, x1, y1, mx, my, k ? '#b8a0f0' : '#f8ec70'); LW.pline(ctx, X, Y, x1, y1, k ? '#8a86b8' : '#fffff0'); } }
    ctx.globalAlpha = 1; LW.disc(ctx, X, Y, 1, '#ffffff'); }
  KIND.boomerang = (sk, a) => { const p = P(), pr = sk.params, hit = K.hit(sk), n = 1 + (raw().projCount || 0), base = Math.atan2(a.y - p.y, a.x - p.x), sp = pspd(pr.speed), R = pr.range * Math.sqrt(sp / pr.speed);
    for (let i = 0; i < n; i++) { const ang = base + (i - (n - 1) / 2) * pr.spread;
      const q = C.shoot({ x: p.x, y: p.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 4, r: pr.r, hit, pierce: 1e9, chain: (raw().chain || 0), kb: pr.kb, z: .8, wallPass: true,
        gfx: { kind: 'orb', size: 3, c: COL.light, trail: false, light: '#f8ec70' }, onHit: (q, e) => K.ail(e, sk, hit.avg) });
      q.boom = { out: true, t: 0, R, sp, spin: rnd(6) }; q.upd = boomUpd; q.draw = boomDraw; }
    LW.snd(pr.snd || 'zap'); };

  // ================================================================= channel (Flameblast, Spirit Snapshot, Dart Gatling, Flamethrower, Snowglobe)
  // K.chan = { sk, t (charge seconds, 0..maxT), slot, auto, x/y (blast centre), ang (photo aim) }. While it runs: the witch is slowed /
  // rooted (p.chanMul), every other spell and the primary are locked out (p.lockT), mana drains per real second; charging is faster
  // with cast speed (channelling speed IS cast speed). Let go (or run dry, or an auto-cast reaching full) = release.
  const chanCostPerSec = sk => { const st = P().st; return Bal.manaCost(Bal.skillLevel(st, sk)) * sk.params.drain * st.costMult; };
  const chargeOf = c => clamp(c.t / c.sk.params.maxT, 0, 1);
  // channels aim at the mouse cursor whatever key cast them (a key-cast spell otherwise aims at the auto-target / the way you walk);
  // touch / gamepad / auto-cast keep the usual aim point
  const chanAim = auto => !auto && !LW.mouse.touch && LW.joy.id === null ? { x: G().aim.x, y: G().aim.y } : K.aimPoint();
  KIND.channel = (sk, a) => { const p = P(), pr = sk.params; if (K.chan) return false; a = chanAim(K.autoNow);
    const c = K.chan = { sk, t: 0, slot: K.castSlot, auto: !!K.autoNow, ang: Math.atan2(a.y - p.y, a.x - p.x), tick: 0, x: p.x, y: p.y };
    if (pr.mode === 'blast') { const at = clampTo(p, a, Bal.REACH); if (!LW.World.cur.blocked(at.x, at.y, .1)) { c.x = at.x; c.y = at.y; } }
    if (pr.mode === 'gun' || pr.mode === 'flame') c.acc = 1;   // the first dart / lick goes at once (the start cost paid for it)
    if (pr.mode === 'flame') LW.snd('whoosh');
    if (pr.mode === 'globe') { globeStart(c); c.stage = globeStage(c); LW.snd('ice', { vol: .5 }); }
    p.chanMul = pr.move !== undefined ? pr.move : Bal.CHAN_MOVE; if (pr.mode === 'blast') LW.snd('cast'); };   // charging is silent (playtest: the ticks were grating)
  K.chanRelease = () => { const c = K.chan; if (!c) return; K.chan = null; if (!c.auto) K.chanHold = c.slot; const p = P(), sk = c.sk, pr = sk.params, u = chargeOf(c), mult = 1 + (pr.maxMul - 1) * Math.pow(u, pr.curve || 1);   // curve > 1: an early release is punished
    p.chanMul = undefined; p.lockT = Math.max(p.lockT || 0, (sk.cast || .3) / p.st.castMult); p.cast = .25;
    if (pr.mode === 'gun' || pr.mode === 'flame') return;   // the darts / licks were the damage (each one echoes on its own)
    if (pr.mode === 'globe') { globeFire(c); return; }   // the globe does its own shooting (each snowball echoes on its own)
    if (pr.mode === 'blast') blastFire(c, mult, u); else photoFire(c, mult, u);
    // shadow clones release it too, from their own spot (a blast circle shifted by the clone's offset from the witch)
    const x0 = p.x, y0 = p.y; K.cloneRepeat(sk, (s, cl) => { const c2 = Object.assign({}, c, { sk: s, x: c.x + cl.x - x0, y: c.y + cl.y - y0 }); if (pr.mode === 'blast') blastFire(c2, mult, u); else photoFire(c2, mult, u); });
    // Twice Told / Echo Bell (ks_echo): the release goes off again .35 s later per source, at the same charge - Inferno erupts again
    // on the same circle, Snapshot snaps again at the same offset from the witch (a fresh picture)
    const nE = K.cloning ? 0 : +(raw().ks_echo || 0);
    if (nE) { let k = 0; if (pr.mode === 'photo') photoEchoes++;
      C.addFx({ t: 0, upd(f) { while (k < nE && f.t >= .35 * (k + 1)) { k++; if (pr.mode === 'blast') blastFire(c, mult, u); else photoFire(c, mult, u); } if (k >= nE && pr.mode === 'photo') photoEchoes--; return k < nE; } }); } };
  let photoEchoes = 0;   // snapshot echoes still to come: keep capturing frames for their pictures
  function chanUpdate(dt) { const c = K.chan; if (!c) return; const p = P(), g = G(), pr = c.sk.params;
    if (p.hp <= 0 || g.mode !== 'play') { K.chan = null; p.chanMul = undefined; return; }
    const full = c.t >= pr.maxT, rate = p.st.castMult * (C.frozen(p) ? 0 : C.chillMult(p));
    let dry = false;
    if (!full) { const need = chanCostPerSec(c.sk) * dt; if (raw().ks_bloodMagic) { if (p.hp - need < 1) dry = true; else p.hp -= need; } else if (p.mp < need) dry = true; else p.mp -= need; }
    if (!dry) c.t = Math.min(pr.maxT, c.t + dt * rate);   // rate = cast speed: faster casting charges faster
    if (pr.mode === 'blast') { const u = chargeOf(c), tr = blastTier(u); if (tr > (c.tier || 1)) blastStep(c, tr, false); c.tier = tr; if (u >= 1 && !c.maxed) { c.maxed = true; blastStep(c, tr, true); } }
    p.lockT = Math.max(p.lockT || 0, .05); p.castT = Math.max(p.castT || 0, .05); p.cast = .2;
    if (pr.mode === 'gun' && !dry) dry = gunUpdate(c, dt, rate);
    else if (pr.mode === 'flame' && !dry) dry = flameUpdate(c, dt, rate);
    if (pr.mode === 'photo') { const a = chanAim(c.auto); c.ang = Math.atan2(a.y - p.y, a.x - p.x); LW.Game.faceTo(a.x - p.x, a.y - p.y);
      // with a mouse the frame sits on the cursor (the ground under the frame's centre, which is drawn 10 px up), only held back by
      // the reach the charge allows; gamepad / touch / auto-cast have no distance to read and use the full reach
      if (!c.auto && !LW.mouse.touch && LW.joy.id === null) { const [wx, wy] = LW.World.s2w(LW.mouse.x, LW.mouse.y + 10); c.ang = Math.atan2(wy - p.y, wx - p.x); c.want = Math.hypot(wx - p.x, wy - p.y); }
      else c.want = Infinity; }
    else if (pr.mode === 'globe') globeTick(c);   // no aim: she faces the way she crawls
    else if (pr.mode === 'gun' || pr.mode === 'flame') { const a = chanAim(c.auto); c.ang = Math.atan2(a.y - p.y, a.x - p.x); LW.Game.faceTo(a.x - p.x, a.y - p.y); }
    else { if (pr.mode === 'blast' && !c.auto && !LW.mouse.touch && LW.joy.id === null) {   // the circle glides after the cursor (ground under it)
        const at = clampTo(p, G().aim, Bal.REACH); if (!LW.World.cur.blocked(at.x, at.y, .1)) { const k = Math.min(1, dt * 12); c.x += (at.x - c.x) * k; c.y += (at.y - c.y) * k; } }
      LW.Game.faceTo(c.x - p.x, c.y - p.y); }
    if (pr.mode === 'blast' && g.pt.length < 600) { const R = blastR(pr, chargeOf(c)); for (let i = 0; i < 2; i++) { const a = rnd(6.283); g.pt.push({ x: c.x + Math.cos(a) * R, y: c.y + Math.sin(a) * R, z: .1, vx: -Math.cos(a) * R * .9, vy: -Math.sin(a) * R * .9, vz: rnd(1.2, .3), l: .5, c: COL.fire[(Math.random() * 3) | 0], g: -1 }); } }
    // keep charging while the button stays down, even if the cursor passes over a loot label / UI (K.held ignores clicks on those,
    // which is right for STARTING a cast but must not cut a running one)
    const bd = K.bind(c.slot), held = c.auto ? (pr.mode === 'gun' ? !!K.autoTarget(8) : pr.mode === 'flame' ? !!K.autoTarget(flameDims(pr).L + 1) : !full) : (K.isMouse(bd) ? !!LW.mouse.down[+bd.slice(5)] && !LW.mouse.touch : K.held(bd)) || g.touchSlot === c.slot;
    if (!held || dry) K.chanRelease(); }

  // ---- Dart Gatling: darts per second = rate0 x cast speed x (1 + (maxMul - 1) x spin-up), spin-up = c.t / maxT (c.t runs at cast speed).
  // Every dart after the first costs `shot` mana units, unrounded (so the price is smooth at any level). Returns true = ran dry.
  const gunRate = (c, rate) => c.sk.params.rate0 * rate * (1 + (c.sk.params.maxMul - 1) * chargeOf(c));
  const gunShotCost = sk => { const st = P().st; return Bal.manaCost(Bal.skillLevel(st, sk)) * sk.params.shot * st.costMult * (raw().ks_echo ? 1.5 : 1); };
  function gunUpdate(c, dt, rate) { const p = P(); c.acc += dt * gunRate(c, rate);
    while (c.acc >= 1) { if (c.free === undefined) c.free = 1;
      if (!c.free) { const need = gunShotCost(c.sk); if (raw().ks_bloodMagic) { if (p.hp - need < 1) return true; p.hp -= need; } else { if (p.mp < need) return true; p.mp -= need; } }
      c.free = 0; c.acc -= 1; gunDart(c);
      const aim = chanAim(c.auto); K.cloneRepeat(c.sk, (s, cl) => gunDart({ sk: s, ang: Math.atan2(aim.y - cl.y, aim.x - cl.x), echo: true }));   // shades shoot too, at the same spot
      const nE = +(raw().ks_echo || 0), ang = c.ang; for (let k = 1; k <= nE; k++) C.addFx({ t: 0, upd(f) { if (f.t < .35 * k) return true; gunDart({ sk: c.sk, ang, echo: true }); return false; } }); }
    return false; }
  function gunDart(c) { const p = P(), sk = c.sk, pr = sk.params; if (!p || p.hp <= 0) return;
    const a = c.ang + rnd(pr.jitter, -pr.jitter), hx = p.x + Math.cos(c.ang) * .35, hy = p.y + Math.sin(c.ang) * .35;
    K.shootProj(sk, hx, hy, a, null, K.hit(sk));
    C.part(hx, hy, .6, 2, COL.shadow, 1.2, .18); if (!c.echo) p.cast = .2;
    const t = G().t; if (t - gunSndT >= .09) { gunSndT = t; LW.snd('kunai', { vol: 3.5 }); } }   // at most ~11 a second however fast the darts go
  // kunai plays at -60.8 dB (inaudible under a stream of darts); x3.5 = +10.9 dB -> ~-50 dB, still under the 'quiet' cap (ice - 3 = -48.3)
  let gunSndT = -9;
  // the dart: a short black needle with a violet glint at the point and a faint streak behind
  K.gfxDraw.dart = (q, ctx, X, Y) => { const [ux, uy] = sdir(q.vx, q.vy), L = 3, a = q.l / q.life;
    ctx.globalAlpha = (a < .2 ? a / .2 : 1) * .35; LW.pline(ctx, X - ux * (L + 5), Y - uy * (L + 5), X - ux * L, Y - uy * L, '#6a3aa8');
    ctx.globalAlpha = a < .2 ? a / .2 : 1; LW.pline(ctx, X - ux * L, Y - uy * L, X + ux * L, Y + uy * L, '#2a1448');
    LW.pline(ctx, X, Y - 1, X + ux * L, Y + uy * L - 1, '#9a6ad8'); LW.R(Math.round(X + ux * (L + 1)), Math.round(Y + uy * (L + 1)), 1, 1, '#e0c8ff');
    ctx.globalAlpha = 1; };


  // ---- Flamethrower (mode 'flame'): hold to spray licks of flame at the cursor, `rate0` a second x cast speed. Every lick is a piercing
  // band of fire flying out from the hand along the aim it left with (swinging the aim bends the stream), shaped so the licks together
  // draw a LEAF / club: thin at the stem, fattest a bit past the middle, closing to a rounded tip where it fades out (leafW). Each lick
  // hits every enemy it sweeps over once, for dmg x sweet(u) (u = how far along the flame: 0 hand .. 1 tip), so the middle of the leaf
  // is the sweet spot and the stem and the tip burn less. The licks ride along WITH the witch (their spot = her spot + distance x aim),
  // so walking into or away from your own flames never makes them look longer or shorter. Projectile speed makes the flame longer
  // (len x speed), area makes it longer (x sqrt) and fatter (x area). Every lick after the first costs `shot` mana units, unrounded.
  const FLAME_HAND = .35, FLAME_Z = .6;
  const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const flameDims = pr => { const a = P().st.areaMult; return { L: pr.len * (1 + (raw().projSpeed || 0) / 100) * Math.sqrt(a), W: pr.w * a }; };
  const leafW = u => Math.max(.07, Math.pow(Math.sin(Math.PI * Math.pow(clamp(u, 0, 1), 1.35)), .7));   // x W: .25 at u .1, 1 at u .6, .53 at .9, 0 at the tip
  const sweet = u => u < .4 ? .4 + .6 * smooth(u / .4) : u <= .7 ? 1 : 1 - .7 * smooth((u - .7) / .3);   // damage x: stem .4 -> 1 in the middle -> .3 at the tip
  const flameRate = (c, rate) => c.sk.params.rate0 * rate;
  const flameShotCost = sk => { const st = P().st; return Bal.manaCost(Bal.skillLevel(st, sk)) * sk.params.shot * st.costMult * (raw().ks_echo ? 1.5 : 1); };
  let flameSndT = -9;
  function flameUpdate(c, dt, rate) { const p = P(); c.acc += dt * flameRate(c, rate);
    while (c.acc >= 1) { if (c.free === undefined) c.free = 1;
      if (!c.free) { const need = flameShotCost(c.sk); if (raw().ks_bloodMagic) { if (p.hp - need < 1) return true; p.hp -= need; } else { if (p.mp < need) return true; p.mp -= need; } }
      c.free = 0; c.acc -= 1; flameLick(c.sk, c.ang + rnd(c.sk.params.jitter, -c.sk.params.jitter));
      const nE = +(raw().ks_echo || 0), ang = c.ang, sk = c.sk; for (let k = 1; k <= nE; k++) C.addFx({ t: 0, upd(f) { if (f.t < .35 * k) return true; flameLick(sk, ang, k); return false; } }); }
    const t = G().t; if (t - flameSndT >= .24) { flameSndT = t; LW.snd('whoosh', { vol: .7 }); }   // a soft rushing roar, not a tick
    return false; }
  // one lick: a G().fx object (so another player's flames animate the same through C.addFx's phantom tag, and deal nothing). Licks do the
  // damage; the picture is drawn once per STREAM (flameStream below) through all the live licks of one caster + lane (lane k = the k-th
  // Twice Told echo), so it reads as one body of fire rather than a row of balls.
  function flameLick(sk, ang, lane = 0) { const p = P(); if (!p || p.hp <= 0) return; const pr = sk.params, D = flameDims(pr), st = flameStream(lane);
    const f = { x: p.x, y: p.y, sk, ang, L: D.L, W: D.W, T: pr.life, d: 0, hit: K.hit(sk), hits: new Set(), u: 0, hot: Math.random(),
      upd(f, dt) { const p = P(); if (!p || f.t >= f.T) { f.gone = true; return false; }
        const ux = Math.cos(f.ang), uy = Math.sin(f.ang), d0 = f.d, v = f.t / f.T;
        f.d = flameD(f, v); f.u = f.d / f.L;   // fast out of the hand, slowing as it spreads
        f.x = p.x + ux * f.d; f.y = p.y + uy * f.d;
        if (wallAt(f.x, f.y)) { C.part(f.x - ux * .2, f.y - uy * .2, FLAME_Z, 3, COL.fire, 1.4, .3, -1); f.gone = true; return false; }   // splashes on the wall
        const kb = pr.kb || 0;
        for (const e of G().en) { if (e.dead || e.hide || e.spawnT > 0 || (e.faded && !C.ghostsight()) || f.hits.has(e)) continue; const er = e.r || .4, rx = e.x - p.x, ry = e.y - p.y, al = rx * ux + ry * uy;
          if (al < d0 - .3 - er || al > f.d + er) continue;   // the band this lick swept this frame (a little thick, so nothing slips between frames)
          const u = clamp(al / f.L, 0, 1); if (Math.abs(rx * uy - ry * ux) > leafW(u) * f.W + er) continue;
          f.hits.add(e); const d = K.hitE(e, f.sk, f.hit, { mult: sweet(u), quiet: true, kx: ux * kb, ky: uy * kb });
          if (d > 0) { const t = G().t; e.flNum = (e.flNum || 0) + d; if (t - (e.flShow || -9) >= .4) { e.flShow = t; C.text(e.x, e.y, Math.round(e.flNum), LW.UIC.elem.fire || '#ff9a40'); e.flNum = 0; } } }
        if (f.u > .5 && Math.random() < dt * 7) { const s = rnd(1, -1) * leafW(f.u) * f.W; pt({ x: f.x - uy * s, y: f.y + ux * s, z: FLAME_Z + .4, vx: ux * 1.2 + rnd(.4, -.4), vy: uy * 1.2 + rnd(.4, -.4), vz: rnd(1.6, .6), l: rnd(.6, .3), c: FL[(1 + Math.random() * 4) | 0], g: -1.5 }); }   // embers off the fat end
        return true; },
      light(f) { if (f.u > .15 && f.u < .85 && f.hot < .5) LW.Light.add(f.x, f.y, FLAME_Z, 26 + 30 * leafW(f.u) * f.W, '#ff7030', .35); } };
    C.addFx(f); st.licks.push(f); st.last = G().t; st.rate = pr.rate0; }
  const flameD = (f, v) => FLAME_HAND + (f.L - FLAME_HAND) * (1 - Math.pow(1 - clamp(v, 0, 1), 1.5));

  // ---- the stream picture. Centre line: the hand (while it's still pouring), then every live lick by distance (each at its own aim, so
  // a swing bends it), subdivided. Around it 5 layered bodies, each a pixel polygon (scanline fill, no blur): a dark-red rim, red, orange,
  // yellow, a white-hot core; the inner ones end sooner (the core only near the hand). Every edge ripples with waves running OUT along
  // the flame (phase d x k - t x w) plus sharp tongues on the rim, so the fire visibly licks forward. Past the middle the segments fade.
  // Loose tongues peel off the top and float up; the tip breaks into them as the stream ends.
  const FL = ['#fffbe8', '#fff0b0', '#ffd070', '#ff9a40', '#ff6a28', '#e0381c', '#a8181a', '#6a0c10'];   // ember colours
  const owners = new WeakMap(), ME = {};
  function flameStream(lane) { const who = C.phantom || ME; let m = owners.get(who); if (!m) owners.set(who, m = {});
    let st = m[lane]; if (st && !st.gone && G().fx.includes(st)) return st;   // (a zone change clears G().fx)
    st = m[lane] = { licks: [], wisps: [], last: G().t, rate: 14, seed: rnd(100),
      upd(st, dt) { st.licks = st.licks.filter(f => !f.gone);
        for (let i = st.wisps.length - 1; i >= 0; i--) { const w = st.wisps[i]; w.t += dt; w.z += dt * w.vz; w.x += w.vx * dt; w.y += w.vy * dt; if (w.t >= w.life) st.wisps.splice(i, 1); }
        if (!st.licks.length && !st.wisps.length && G().t - st.last > .2) { st.gone = true; return false; } return true; },
      over: drawStream };
    return C.addFx(st); }
  const FLAYER = [ // [width x, colour, ends at u, alpha, phase]
    [1.0, '#7a1210', 1.02, .75, 0], [.8, '#d8301a', .97, .9, 1.7], [.58, '#ff7a28', .86, .95, 3.1], [.36, '#ffc850', .7, 1, 4.6], [.15, '#fffbe0', .42, 1, 5.9]];
  function fillPoly(ctx, xs, ys, col) { const n = xs.length; let y0 = 1e9, y1 = -1e9; for (const y of ys) { if (y < y0) y0 = y; if (y > y1) y1 = y; }
    ctx.fillStyle = col; const X = [];
    for (let y = Math.ceil(y0 - .5); y + .5 < y1; y++) { const yc = y + .5; X.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) { const ya = ys[i], yb = ys[j]; if ((ya <= yc) !== (yb <= yc)) X.push(xs[i] + (yc - ya) / (yb - ya) * (xs[j] - xs[i])); }
      X.sort((a, b) => a - b); for (let k = 0; k + 1 < X.length; k += 2) { const a = Math.round(X[k]), b = Math.round(X[k + 1]); if (b > a) { if (LW.REC) LW.R(a, y, b - a, 1, col); else ctx.fillRect(a, y, b - a, 1); } } } }
  function drawStream(st, ctx) { const p = P(); if (!p) return; const L = st.licks.slice().sort((a, b) => a.d - b.d), t = G().t, live = t - st.last < 2.2 / st.rate;
    if (!L.length && !st.wisps.length) return;
    // centre-line samples {d, a, u, W}
    const key = [], S = [];
    if (live && L.length) { const nw = L.reduce((a, b) => a.t < b.t ? a : b); key.push({ d: FLAME_HAND * .7, a: nw.ang, L: nw.L, W: nw.W }); }
    for (const f of L) if (f.d > 0) key.push({ d: f.d, a: f.ang, L: f.L, W: f.W });
    for (let i = 0; i < key.length; i++) { const A = key[i], B = key[i + 1]; if (!B) { S.push(A); break; }
      for (let k = 0; k < 3; k++) { const m = k / 3; S.push({ d: A.d + (B.d - A.d) * m, a: A.a + (B.a - A.a) * m, L: A.L, W: A.W }); } }
    if (S.length >= 2) {
      const P2 = S.map(s => { const u = clamp(s.d / s.L, 0, 1), [x, y] = w2s(p.x + Math.cos(s.a) * s.d, p.y + Math.sin(s.a) * s.d, FLAME_Z + u * u * .55); return { x, y, u, d: s.d, hw: leafW(u) * s.W * 13 }; });
      // flame is a volume: the same pixel width whichever way it points (a screen-space normal, not the ground's)
      for (let i = 0; i < P2.length; i++) { const a = P2[Math.max(0, i - 1)], b = P2[Math.min(P2.length - 1, i + 1)]; let tx = b.x - a.x, ty = b.y - a.y; const l = Math.hypot(tx, ty) || 1; P2[i].nx = -ty / l; P2[i].ny = tx / l; }
      const tail = !live;   // the stream has stopped: the stem end tapers too
      for (const [sc, col, cut, al, ph] of FLAYER) { const lx = [], ly = [], rx = [], ry = [];
        for (const q of P2) { const wave = (s) => 1 + .2 * Math.sin(q.d * 4.3 - t * 19 + ph + s + st.seed) + .12 * Math.sin(q.d * 9.7 - t * 33 + ph * 2.3 + s * 2)
              + (sc === 1 ? .55 * Math.pow(Math.max(0, Math.sin(q.d * 6.1 - t * 26 + s * 1.3 + st.seed)), 8) : 0);   // rim tongues
            let w = q.hw * sc * clamp((cut - q.u) / .14, 0, 1); if (tail) w *= clamp((q.u - P2[0].u) / .12, 0, 1);
            const wl = w * wave(0) + (sc === 1 ? .5 : 0), wr = w * wave(2.1) + (sc === 1 ? .5 : 0);
            lx.push(q.x + q.nx * wl); ly.push(q.y + q.ny * wl - wl * .25); rx.push(q.x - q.nx * wr); ry.push(q.y - q.ny * wr - wr * .25); }   // the -w x .25 lifts the body: fire climbs
        for (let i = 0; i + 1 < P2.length; i++) { const um = (P2[i].u + P2[i + 1].u) / 2; if (um > cut) break;
          const fade = um < .58 ? 1 : Math.pow(Math.max(0, (1 - um) / .42), 1.3); if (fade <= .02) continue;
          ctx.globalAlpha = al * fade; fillPoly(ctx, [lx[i], lx[i + 1], rx[i + 1], rx[i]], [ly[i], ly[i + 1], ry[i + 1], ry[i]], col); } }
      ctx.globalAlpha = 1;
      if (live) { const h = P2[0], fl = 1 + (Math.sin(t * 47) > 0 ? 1 : 0); LW.disc(ctx, Math.round(h.x), Math.round(h.y), 1 + fl, '#ffc850'); LW.disc(ctx, Math.round(h.x), Math.round(h.y), fl - 1, '#ffffff'); }   // nozzle flare
      // loose tongues: peel off the upper edge past the middle (more as the stream thins out at the tip)
      if (!st._wt || t - st._wt > .03) { st._wt = t; for (const q of P2) if (q.u > .45 && q.u < .97 && Math.random() < .07) {
        const [wx, wy] = LW.World.s2w(q.x + rnd(q.hw * .6, -q.hw * .6), q.y + (FLAME_Z + .3) * 16); st.wisps.push({ x: wx, y: wy, z: FLAME_Z + .3 + q.u * q.u * .55, vx: rnd(.6, -.6), vy: rnd(.6, -.6), vz: rnd(1.6, .9), t: 0, life: rnd(.4, .22), h: rnd(5, 3) | 0 }); } } }
    for (const w of st.wisps) { const v = w.t / w.life, [x, y] = w2s(w.x, w.y, w.z), X = Math.round(x), Y = Math.round(y), h = Math.max(1, Math.round(w.h * (1 - v * .6)));
      ctx.globalAlpha = 1 - v * v;   // a little tapered flame: 2 px wide at the root, a 1 px flick on top, cooling as it rises
      LW.R(X - 1, Y - 1, 3, 2, v < .4 ? '#ff7a28' : '#a8201a'); LW.R(X, Y - h, 1, h, v < .3 ? '#ffc850' : v < .65 ? '#ff7a28' : '#7a1210'); }
    ctx.globalAlpha = 1; }
  const pt = o => { const g = G(); if (g.pt.length < 600) g.pt.push(o); };

  // ---- Flameblast: the decorated circle (ground) and the explosion
  // the circle's radius springs out fast and slows near r1, like the Snapshot frame's reach (1 - (1-u)^growEase)
  const blastR = (pr, u) => area(pr.r0 + (pr.r1 - pr.r0) * (1 - Math.pow(1 - u, pr.growEase || 1)));
  const FB = ['#5a0c10', '#9a1418', '#d82a1c', '#ff5a28', '#ff9a40', '#ffd070', '#fff4c0'];
  function isoPt(cx, cy, r, a) { const [x, y] = w2s(cx + Math.cos(a) * r, cy + Math.sin(a) * r); return [x, y]; }
  function drawBlastCircle(ctx, c) { const g = G(), u = chargeOf(c), pr = c.sk.params, R = blastR(pr, u), t = g.t, hot = Math.min(6, 1 + Math.floor(u * 5.5)), pulse = .75 + .25 * Math.sin(t * (6 + u * 14));
    const [cx, cy] = w2s(c.x, c.y);
    ctx.globalAlpha = (.18 + .25 * u) * pulse; LW.ell(ctx, Math.round(cx), Math.round(cy), Math.round(R * 22.6), Math.round(R * 11.3), FB[1]); ctx.globalAlpha = 1;
    C.isoRing(ctx, c.x, c.y, R, FB[hot]); C.isoRing(ctx, c.x, c.y, R * .9, FB[Math.max(1, hot - 2)]);
    // rune ticks rotating round the rim: every 4th is a tall glyph
    const n = 24; for (let i = 0; i < n; i++) { const a = t * .7 + i / n * 6.283, [x1, y1] = isoPt(c.x, c.y, R * .9, a), [x2, y2] = isoPt(c.x, c.y, R * (i % 4 ? .82 : .74), a);
      LW.pline(ctx, x1, y1, x2, y2, i % 4 ? FB[Math.max(1, hot - 1)] : FB[hot]); }
    // a hexagram turning the other way, and an inner ring
    for (let k = 0; k < 2; k++) { const pts = []; for (let i = 0; i < 3; i++) pts.push(isoPt(c.x, c.y, R * .72, -t * .5 + k * Math.PI / 3 + i * 2.094));
      for (let i = 0; i < 3; i++) LW.pline(ctx, pts[i][0], pts[i][1], pts[(i + 1) % 3][0], pts[(i + 1) % 3][1], FB[Math.max(2, hot - 1)]); }
    C.isoRing(ctx, c.x, c.y, R * .36, FB[hot]);
    // eruption pips: three flame marks at the front of the rim, one per eruption the release will give (lit = earned);
    // the next one fills up from the bottom as you approach it
    const tier = blastTier(u), next = tier < 3 ? (u - TIER_AT[tier - 1]) / (TIER_AT[tier] - TIER_AT[tier - 1]) : 1;
    for (let i = 0; i < 3; i++) { const a = Math.PI * .25 + (i - 1) * .22, [x, y] = isoPt(c.x, c.y, R * 1.12, a), X = Math.round(x) - 1, Y = Math.round(y) - 6, lit = i < tier;
      LW.R(X - 1, Y - 1, 5, 8, '#1a0608'); LW.R(X, Y, 3, 6, FB[1]);
      if (lit) { const fl = Math.floor(t * 12 + i) & 1; LW.R(X, Y + 1, 3, 5, FB[u >= 1 ? 6 : 4]); LW.R(X + 1, Y - (fl ? 1 : 0), 1, 3, FB[u >= 1 ? 6 : 5]); }
      else if (i === tier) { const h = Math.round(5 * next); if (h > 0) LW.R(X, Y + 6 - h, 3, h, FB[2]); } }
    // MAX: a white-hot crown of flame tongues licking up all round the rim, and a bright pulsing edge
    if (u >= 1) { const m = 20; for (let i = 0; i < m; i++) { const a = t * .4 + i / m * 6.283, [x, y] = isoPt(c.x, c.y, R, a), h = 3 + Math.round(4 * Math.abs(Math.sin(t * 9 + i * 1.7)));
        LW.R(Math.round(x), Math.round(y) - h, 1, h, FB[5]); LW.R(Math.round(x), Math.round(y) - h, 1, 1, FB[6]); }
      ctx.globalAlpha = .55 + .45 * Math.sin(t * 14); C.isoRing(ctx, c.x, c.y, R * 1.04, FB[6]); C.isoRing(ctx, c.x, c.y, R * 1.06, '#ffffff'); ctx.globalAlpha = 1; } }
  // a step up in charge: 2nd / 3rd eruption earned (small pop), MAX reached (a big white flare off the rim)
  function blastStep(c, tier, max) { const R = blastR(c.sk.params, chargeOf(c));
    if (max) { C.addFx(C.ringFx(c.x, c.y, R * 1.25, '#fff4c0', .35)); C.addFx(C.ringFx(c.x, c.y, R * 1.1, '#ffffff', .25));
      for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; C.part(c.x + Math.cos(a) * R, c.y + Math.sin(a) * R, .2, 1, ['#ffffff', '#fff4c0', '#ffd070'], 1, .6, -5); }
      C.shake(.12); G().flash = Math.max(G().flash || 0, .12); LW.snd('nova', { vol: .5, rate: 1.2 }); }
    else { C.addFx(C.ringFx(c.x, c.y, R * 1.12, '#ffd070', .25)); for (let i = 0; i < 10; i++) { const a = rnd(6.283); C.part(c.x + Math.cos(a) * R, c.y + Math.sin(a) * R, .2, 1, COL.fire, .8, .4, -4); }
      LW.snd('cast', { rate: .9 + .25 * tier }); } }
  // (no round fireball puffs: playtest liked the flare + pillars alone)
  // Release: 1 eruption below 40% charge, 2 below 85%, 3 near full, .28 s apart; the damage (mult) is split between them, the last
  // one biggest. Every eruption is a fireball over the whole circle plus fire geysers bursting up at random spots inside it.
  const ERUPT = { 1: [1], 2: [.45, .55], 3: [.28, .3, .42] }, TIER_AT = [0, .4, .85];
  const blastTier = u => u >= TIER_AT[2] ? 3 : u >= TIER_AT[1] ? 2 : 1;
  function geyserFx(x, y, H, del) { const D = .5, w = rnd(2, 3) | 0;
    return { x, y, t: -del, upd(f) { return f.t < D; },
      over(f, ctx) { if (f.t < 0) return; const v = f.t / D, [sx, sy] = w2s(x, y), h = Math.round(H * (v < .2 ? v / .2 : 1 - (v - .2) / .8 * .7)), al = v < .7 ? 1 : 1 - (v - .7) / .3;
        ctx.globalAlpha = al; for (let k = 0; k < h; k += 2) { const q = k / Math.max(1, h), ww = Math.max(1, Math.round(w * (1 - q * .7) + Math.sin(f.t * 40 + k) * .8)), ci = Math.max(1, Math.min(6, Math.round(6 - q * 5 - v * 2)));
          LW.R(Math.round(sx) - ww, Math.round(sy) - k - 2, ww * 2, 2, FB[ci]); }
        ctx.globalAlpha = 1; },
      light(f) { if (f.t >= 0) LW.Light.add(x, y, .8, 26, '#ff9a40', .6 * (1 - f.t / D)); } }; }
  // the blinding heart of an eruption (looks only: the damage is the same across the whole circle): a white-hot core fading through
  // yellow and orange to red at the rim, added on top of the scene so it glows; a tall column of light and rays fanning up out of it
  const CORE = ['#c81c08', '#ff4a10', '#ff8a20', '#ffc040', '#ffe890', '#ffffff'];
  // u = the released charge: a full charge gets the whole blaze, a short one a much smaller, dimmer heart (S .3 at a tap -> 1 at full)
  function coreFx(x, y, R, k, last, u) { const S = .3 + .7 * Math.pow(u, 1.5), D = (.5 + (last ? .25 : 0) + .05 * k) * (.6 + .4 * S), I = ((last ? 1 : .75) + .1 * k) * S, rays = [];
    for (let i = 0; i < Math.round((9 + 3 * k) * S); i++) rays.push({ a: -Math.PI / 2 + rnd(1.1, -1.1), L: rnd(1, .45), w: Math.random() < .3 ? 2 : 1 });
    return { x, y, dur: D, over(f, ctx) { const v = f.t / D, grow = Math.min(1, f.t / .08), al = I * Math.pow(1 - v, 1.4), [sx, sy] = w2s(x, y);
      const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < CORE.length; i++) { const q = 1 - i / CORE.length, r = R * (.12 + .9 * q) * (.5 + .5 * grow);   // big dim red outside -> small white centre
        ctx.globalAlpha = Math.min(1, al * (.34 + .3 * i / CORE.length)); LW.ell(ctx, sx, sy - 2, Math.round(r * 22.6), Math.round(r * 11.3), CORE[i]); }
      const H = Math.round((34 + 22 * R) * (last ? 1.3 : 1) * grow * S), Wc = Math.max(2, Math.round(R * 5));   // the column of light
      // the column: drawn row by row, narrowing and fading as it rises (no flat top), its edges wavering like heat
      for (let j = 0; j < 3; j++) { const Hj = H * (1 - j * .2), col = ['#ff7a30', '#ffc060', '#fff4c0'][j];
        for (let yy = 0; yy < Hj; yy += 2) { const q = yy / Hj, w = Wc * (1 - j * .3) * (1 - q * .65) * (1 + .18 * Math.sin(f.t * 30 + yy * .35 + j * 2));
          ctx.globalAlpha = al * (.3 - j * .06) * Math.pow(1 - q, 1.6); LW.R(Math.round(sx - w), Math.round(sy - 2 - yy) - 2, Math.max(1, Math.round(w * 2)), 2, col); } }
      for (const r of rays) { const L = (20 + 30 * R) * r.L * (.4 + .6 * grow) * (.5 + .5 * S); ctx.globalAlpha = al * .55;
        LW.pline(ctx, Math.round(sx), Math.round(sy - 4), Math.round(sx + Math.cos(r.a) * L), Math.round(sy - 4 + Math.sin(r.a) * L * .9), '#fff4c0'); if (r.w > 1) LW.pline(ctx, Math.round(sx) + 1, Math.round(sy - 4), Math.round(sx + Math.cos(r.a) * L) + 1, Math.round(sy - 4 + Math.sin(r.a) * L * .9), '#ffd070'); }
      ctx.globalAlpha = al; LW.ell(ctx, sx, sy - 3, Math.round(R * 4 * (1 - v * .5)), Math.round(R * 2.2 * (1 - v * .5)), '#ffffff');   // the white pinpoint
      ctx.globalCompositeOperation = op; ctx.globalAlpha = 1; },
      light(f) { LW.Light.add(x, y, .8, (60 + 30 * R) * (.5 + .5 * S), '#ffb060', I * (1 - f.t / D)); } }; }
  function eruption(x, y, R, sk, hit, k, last, u, kb) { const pr = sk.params;
    K.aoe(x, y, R, sk, hit, { kb: kb * (last ? 1 : .35) });
    if (k === 0) C.addFx(K.fx.scorch(x, y, R)); C.addFx(coreFx(x, y, R, k, last, u));
    C.addFx(C.ringFx(x, y, R * 1.1, last ? '#fff4c0' : '#ff7030', .4));
    const nG = Math.round((3 + 3 * k) * (.6 + .4 * R / 2.5)); for (let i = 0; i < nG; i++) { const a = rnd(6.283), d = Math.sqrt(Math.random()) * R * .85, gx = x + Math.cos(a) * d, gy = y + Math.sin(a) * d;
      C.addFx(geyserFx(gx, gy, (20 + 14 * k + rnd(10)) * (last ? 1.25 : 1), rnd(.12))); C.part(gx, gy, .2, 4, COL.fire, 1.5, .6, -4); }
    C.part(x, y, .3, Math.round(14 + 14 * k + 20 * u), COL.fire, 2 + 3 * R, .7, 5);
    C.shake(pr.shake * (.25 + .25 * k + (last ? .3 * u : 0))); G().flash = Math.max(G().flash || 0, .12 + .12 * k + (last ? .15 * u : 0));
    LW.snd('boom', { rate: 1.1 - .12 * k, vol: .75 + .15 * k }); }
  function blastFire(c, mult, u) { const sk = c.sk, pr = sk.params, R = blastR(pr, u), n = blastTier(u), sh = ERUPT[n], x = c.x, y = c.y;
    const hits = sh.map(f => K.hit(sk, mult * f)), kb = pr.kb * (.4 + .6 * u); let k = 0;
    const ghost = { sk, x, y, t: u * pr.maxT }, endT = (n - 1) * .28 + .35;   // the rune circle stays lit under the eruptions
    C.addFx({ t: 0, upd(f) { while (k < n && f.t >= k * .28) { eruption(x, y, R, sk, hits[k], k, k === n - 1, u, kb); k++; } return f.t < endT; },
      ground(f, ctx) { drawBlastCircle(ctx, ghost); } });
    }

  // ---- Spirit Snapshot: a screen-space viewfinder. Centre = the witch + aim x distance(charge); size shrinks with charge.
  // how far out the frame MAY sit: the reach springs out fastest at the start and slows as it nears d1, like stretching an elastic.
  // The frame goes where you point (c.want) inside that reach, so a full charge can still be a close-up.
  // (damage and shrink still follow the plain charge u)
  const photoReach = (pr, u) => pr.d0 + (pr.d1 - pr.d0) * (1 - Math.pow(1 - u, pr.distEase || 1));
  const photoDist = (c, u) => Math.min(c.want == null ? Infinity : c.want, photoReach(c.sk.params, u));
  function photoRect(c) { const p = P(), pr = c.sk.params, u = chargeOf(c), A = Math.sqrt(P().st.areaMult), d = photoDist(c, u);
    const [cx, cy] = w2s(p.x + Math.cos(c.ang) * d, p.y + Math.sin(c.ang) * d), w = (pr.w0 + (pr.w1 - pr.w0) * u) * A, h = (pr.h0 + (pr.h1 - pr.h0) * u) * A;
    return { x: Math.round(cx - w / 2), y: Math.round(cy - 10 - h / 2), w: Math.round(w), h: Math.round(h), cx: Math.round(cx), cy: Math.round(cy - 10) }; }
  function drawPhoto(ctx, c, rc, col, al) { const L = Math.max(4, Math.round(Math.min(rc.w, rc.h) * .22)), x0 = rc.x, y0 = rc.y, x1 = rc.x + rc.w - 1, y1 = rc.y + rc.h - 1;
    ctx.globalAlpha = al;
    for (const [x, y, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { LW.R(dx > 0 ? x : x - L + 1, y, L, 1, col); LW.R(x, dy > 0 ? y : y - L + 1, 1, L, col); }
    ctx.globalAlpha = al * .3; LW.frame(ctx, x0, y0, rc.w, rc.h, col); ctx.globalAlpha = al;
    LW.R(rc.cx - 3, rc.cy, 7, 1, col); LW.R(rc.cx, rc.cy - 3, 1, 7, col); ctx.globalAlpha = 1; }
  // enemies / enemy shots whose on-screen body is inside the frame
  const inRect = (rc, x, y, z) => { const [sx, sy] = w2s(x, y, z); return sx >= rc.x && sx < rc.x + rc.w && sy >= rc.y && sy < rc.y + rc.h; };
  // THE PICTURE: while aiming, the first over-hook copies the finished world frame (lit, before the viewfinder and HUD are drawn) into
  // a buffer every frame; on release the framed part of it becomes a still that hangs there, anchored to the world, until the
  // animation ends - so whatever was in shot stays in the photo even if it just died.
  let shotBuf = null;
  C.hooks.over.unshift(Object.assign(() => { const c = K.chan; if ((!c || c.sk.params.mode !== 'photo') && !photoEchoes && !K.photoWatch) return; const cv = LW.cv;   // photoWatch: another player is framing a Snapshot (online)
    if (!shotBuf || shotBuf.width !== cv.width || shotBuf.height !== cv.height) shotBuf = LW.mk(cv.width, cv.height); const g = shotBuf.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(cv, 0, 0); }, { _noRec: 1 }));   // _noRec: not part of the look shared online (js/net.js)
  function photoFire(c, mult, u) { const sk = c.sk, pr = sk.params, rc = photoRect(c), hit = K.hit(sk, mult), g = G(), p = P(); let n = 0;
    // the still (taken before anyone is hit / killed)
    // the canvas backing store is LW.DPX device px per game px: crop in device px, keep full resolution
    let still = null; if (shotBuf && rc.w > 2 && rc.h > 2) { const k = shotBuf.width / LW.W; still = LW.mk(Math.round(rc.w * k), Math.round(rc.h * k)); still.getContext('2d').drawImage(shotBuf, rc.x * k, rc.y * k, rc.w * k, rc.h * k, 0, 0, still.width, still.height); }
    const d = photoDist(c, u), ax = p.x + Math.cos(c.ang) * d, ay = p.y + Math.sin(c.ang) * d, [s0x, s0y] = w2s(ax, ay);
    for (const e of g.en.slice()) { if (e.dead || e.hide || e.spawnT > 0) continue; if (inRect(rc, e.x, e.y, .6) || inRect(rc, e.x, e.y, .1)) { K.hitE(e, sk, hit, {}); n++; } }
    if (pr.clearProj) g.pr = g.pr.filter(q => q.friendly || !inRect(rc, q.x, q.y, q.z + C.projBase(q)));
    const D = .45 + .15 * u;
    C.addFx({ dur: D, over(f, ctx) { const v = f.t / D, [sx, sy] = w2s(ax, ay), R = { x: rc.x + Math.round(sx - s0x), y: rc.y + Math.round(sy - s0y), w: rc.w, h: rc.h };
      const al = v > .3 ? 1 - (v - .3) / .7 : 1;
      if (still) { ctx.globalAlpha = .35 * al; LW.R(R.x + 2, R.y + 3, R.w, R.h, '#000000');   // a drop shadow: the photo sits ON the scene
        ctx.globalAlpha = al; LW.R(R.x - 2, R.y - 2, R.w + 4, R.h + 4, '#f4f0e8'); ctx.drawImage(still, R.x, R.y, R.w, R.h); }
      if (f.t < .08) { ctx.globalAlpha = (1 - f.t / .08) * (.6 + .35 * u); LW.R(R.x, R.y, R.w, R.h, '#ffffff'); }   // the flash
      ctx.globalAlpha = al; LW.frame(ctx, R.x - 3, R.y - 3, R.w + 6, R.h + 6, u >= 1 ? '#f8ec70' : '#c8c0a8'); ctx.globalAlpha = 1; } });
    g.flash = Math.max(g.flash || 0, .12 + .3 * u);
    // the shutter: higher and louder the longer it was held (playtest: the old full charge is the new tap, ~ice +6 dB; full ~ice +8, still under the explosion); a full charge adds the flashbulb's crackle
    LW.snd('shutter', { rate: 1.3 + .15 * u, vol: 1 + .3 * u }); if (u >= .95) LW.snd('zap', { vol: .9 }); C.shake(.05 + .15 * u); }

  // ---- Snowglobe (mode 'globe'): hold to shake up a winter snowglobe over your head. It gains a STAGE every maxT / (stages - 1) s
  // (stage 1 at once: the start cost buys it; cast speed charges faster) while the witch crawls at params.move x speed (far slower
  // than other channels). Let go: the globe stays over her head for perStage s per stage (x duration) and lobs a snowball at the
  // nearest enemy in `range` every 1 / rate s; each one bursts in a puff of snow on contact (burst radius x area) for dmg x blast to
  // all in it (the struck enemy also takes the graze). Charge it, then run. One globe each: channelling again shakes the old one into
  // the new charge (its whole stages left come back as charge, so topping up never wastes what you paid).
  const SNOW = ['#ffffff', '#f0faff', '#d8f0ff', '#a8e4fc'];
  const globeStage = c => { const pr = c.sk.params; return 1 + Math.floor(chargeOf(c) * (pr.stages - 1) + 1e-6); };
  const myGlobe = () => { const who = C.phantom || null; return G().fx.find(f => f.globe && !f.gone && (f._ph || null) === who); };
  const GLOBE_Z = 2.6;   // the globe's height over the witch's feet (world z; ~16 px a unit)
  function globeStart(c) { const old = myGlobe(); if (!old) return; const pr = c.sk.params, left = Math.floor(old.left / old.per + 1e-6);
    if (left > 1) c.t = pr.maxT * Math.min(1, (left - 1) / (pr.stages - 1));
    old.gone = true; }
  function globeFire(c) { const p = P(); if (!p || p.hp <= 0) return; const sk = c.sk, pr = sk.params, n = globeStage(c), per = dur(pr.perStage);
    const old = myGlobe(); if (old) old.gone = true;
    C.addFx({ globe: true, sk, n, per, left: per * n, acc: 1, flash: 0, ph: rnd(6),
      upd(f, dt) { const p = P(); if (f.gone) return false; if (!p || p.hp <= 0 || (f.left -= dt) <= 0) { globePop(f); return false; }
        f.flash = Math.max(0, f.flash - dt); f.acc = Math.min(1, f.acc + dt * f.sk.params.rate);
        if (f.acc >= 1) { const e = K.autoTarget(f.sk.params.range); if (e) { f.acc -= 1; f.flash = .15; globeShot(f.sk, Math.atan2(e.y - p.y, e.x - p.x));
          const nE = C.phantom ? 0 : +(raw().ks_echo || 0); for (let k = 1; k <= nE; k++) C.addFx({ t: 0, upd(q) { if (q.t < .35 * k) return true; const p = P(), e2 = p && K.autoTarget(f.sk.params.range); if (e2) globeShot(f.sk, Math.atan2(e2.y - p.y, e2.x - p.x)); return false; } }); } }
        return true; },
      over(f, ctx) { const p = P(); if (!p) return; const [sx, sy] = w2s(p.x, p.y); drawGlobe(ctx, sx, sy, f.left / f.per, f.n, f.sk.params.stages, f.flash / .15, f.ph, Math.min(1, f.left / .4)); },
      light(f) { const p = P(); if (p) LW.Light.add(p.x, p.y, GLOBE_Z, 18 + 3 * f.n, '#a8e4fc', .35 + .25 * f.flash / .15); } });
    C.part(p.x, p.y, GLOBE_Z, 10, SNOW, 1.5, .6, 1.5); LW.snd('ice', { vol: .6 }); }
  // the globe's time is up: the glass breaks into a shower of snow
  function globePop(f) { const p = P(); if (!p) return; C.part(p.x, p.y, GLOBE_Z, 16, SNOW, 2.2, .8, 2); C.part(p.x, p.y, GLOBE_Z, 6, ['#a8e4fc', '#6ab8e8'], 2.8, .4, 4); }
  // one snowball, lobbed from the globe: it drops from head height toward knee height as it flies
  function globeShot(sk, ang) { const p = P(); if (!p || p.hp <= 0) return; const pr = sk.params;
    K.shootProj(sk, p.x, p.y, ang, null, K.hit(sk, pr.graze), { z: GLOBE_Z, upd: (q, dt) => { q.z += (.6 - q.z) * Math.min(1, dt * 5); }, onStop: q => snowBurst(sk, q) });
    const t = G().t; if (t - globeSndT >= .15) { globeSndT = t; LW.snd('ice', { vol: .35 }); } }   // soft: it goes off every ~2/3 s for 12 s
  let globeSndT = -9, burstSndT = -9;
  // the snowball bursts: everything in the puff takes the blast; a white splash on the ground, a cloud of flakes drifting down
  function snowBurst(sk, q) { const pr = sk.params, R = area(pr.burstR), x = q.x - q.vx * .02, y = q.y - q.vy * .02;
    K.aoe(x, y, R, sk, K.hit(sk, pr.blast), { kb: pr.kb });
    C.part(x, y, .5, 12, SNOW, 2.4 * Math.sqrt(R), .7, 1.2); C.part(x, y, .3, 5, ['#a8e4fc', '#6ab8e8'], 1.5, .4, 2);
    const specks = []; for (let i = 0; i < 9; i++) { const a = rnd(6.283), d = Math.sqrt(Math.random()) * R; specks.push([Math.cos(a) * d, Math.sin(a) * d, Math.random() < .3 ? 2 : 1]); }
    C.addFx({ x, y, dur: .8, ground(f, ctx) { const u = f.t / f.dur, [sx, sy] = w2s(x, y), r = Math.round(R * 16 * Math.min(1, .5 + u * 4));   // a ring puffing out + flecks of snow left lying
        ctx.globalAlpha = .5 * (1 - u); LW.ering(ctx, sx, sy, r, Math.round(r * .5), '#e8f6ff'); ctx.globalAlpha = .8 * (1 - u * u);
        for (const [dx, dy, sz] of specks) { const [px, py] = w2s(x + dx, y + dy); LW.R(Math.round(px), Math.round(py), sz, 1, '#f0faff'); } ctx.globalAlpha = 1; },
      light(f) { LW.Light.add(x, y, .3, 20 + R * 14, '#a8e4fc', .5 * (1 - f.t / f.dur)); } });
    const t = G().t; if (t - burstSndT >= .12) { burstSndT = t; LW.snd('ice', { vol: .3 }); } }
  // the snowball: a lumpy white ball with a blue shaded underside, shedding flakes
  K.gfxDraw.snowball = (q, ctx, X, Y) => { X = Math.round(X); Y = Math.round(Y);
    ctx.globalAlpha = .35; LW.ell(ctx, X, Y + Math.round(q.z * 16), 2, 1, '#1a3858'); ctx.globalAlpha = 1;   // its shadow on the ground
    LW.disc(ctx, X, Y, 3, '#6ab8e8'); LW.disc(ctx, X - 1, Y - 1, 2, '#e8f6ff'); LW.R(X - 2, Y - 2, 2, 1, '#ffffff'); LW.R(X + 2, Y + 1, 1, 1, '#3a78b8');
    if (Math.random() < .5) C.part(q.x, q.y, q.z, 1, SNOW, .3, .5, 1); };
  // the snowglobe, centred over the witch's head (sx, sy = her feet on screen). s = stages of snow left (fractional), n = stages it
  // was shaken to, N = the most there can be, fl = a shot's flash 0..1, a = fade. The glass grows with n; the snow in it settles into a
  // drift at the bottom as it runs down; a little pine stands in it from stage 2; the pips on top count the stages left.
  function drawGlobe(ctx, sx, sy, s, n, N, fl, ph, a) { const t = G().t, R = 5 + n, cx = Math.round(sx), cy = Math.round(sy - 34 - R + Math.sin(t * 2.2 + ph) * 1.2);
    ctx.globalAlpha = a;
    LW.R(cx - R + 2, cy + R - 1, 2 * R - 3, 3, '#5a3a24'); LW.R(cx - R + 3, cy + R - 1, 2 * R - 5, 1, '#8a5a34'); LW.R(cx - R + 1, cy + R + 2, 2 * R - 1, 1, '#3a2414');   // the wooden base
    ctx.globalAlpha = a * .6; LW.disc(ctx, cx, cy, R, '#12305a'); ctx.globalAlpha = a * .45; LW.disc(ctx, cx, cy - 1, R - 1, '#3a78b8'); ctx.globalAlpha = a;
    const h = Math.max(1, Math.round(R * .25 + Math.min(s, n) * .7));   // the drift at the bottom
    for (let y = 0; y < h; y++) { const yy = R - 1 - y, w = Math.floor(Math.sqrt(Math.max(0, (R - 1) * (R - 1) - yy * yy))); LW.R(cx - w, cy + yy, 2 * w + 1, 1, y === h - 1 ? '#ffffff' : '#d8f0ff'); }
    if (n >= 2) { const th = 2 + Math.min(n, 6), by = cy + R - h;   // a little pine, snow on its tiers
      LW.R(cx, by - 1, 1, 2, '#5a3a24'); for (let i = 0; i < th; i++) { const w = Math.floor((th - i) * .45); LW.R(cx - w, by - 2 - i, 2 * w + 1, 1, i % 2 ? '#2a6a50' : '#1e4a3c'); if (i % 2 === 0 && w) LW.R(cx - w, by - 2 - i, 1, 1, '#ffffff'); } LW.R(cx, by - 2 - th, 1, 1, '#ffffff'); }
    const nf = 3 + Math.round(Math.min(s, n) * 3);   // flakes swirling inside, more the more snow is left
    for (let i = 0; i < nf; i++) { const k = i * 2.39996 + ph, fall = (k * .37 + t * (.18 + (i % 3) * .07)) % 1, fy = cy - R + 2 + fall * (2 * R - h - 2), fx = cx + Math.sin(t * 1.7 + k * 3) * (R - 2) * ((i * .618) % 1);
      if ((fx - cx) * (fx - cx) + (fy - cy) * (fy - cy) < (R - 1) * (R - 1)) LW.R(Math.round(fx), Math.round(fy), 1, 1, '#ffffff'); }
    LW.ering(ctx, cx, cy, R, R, fl > 0 ? '#ffffff' : '#a8e4fc');   // the glass
    LW.R(cx - Math.round(R * .55), cy - Math.round(R * .6), 2, 1, '#ffffff'); LW.R(cx - Math.round(R * .7), cy - Math.round(R * .35), 1, 2, '#ffffff');   // its shine
    if (fl > 0) { ctx.globalAlpha = a * fl * .6; LW.disc(ctx, cx, cy, R - 1, '#ffffff'); ctx.globalAlpha = a; }
    for (let i = 0; i < N; i++) { const px = cx - N * 2 + 1 + i * 4, py = cy - R - 4, on = i < Math.ceil(s - 1e-6), last = i === Math.ceil(s - 1e-6) - 1 && s % 1 > 0 && s % 1 < .35 && Math.floor(t * 8) & 1;   // the last pip blinks as it runs out
      LW.R(px, py, 3, 2, i >= n ? '#12305a' : on && !last ? '#ffffff' : '#3a78b8'); }
    ctx.globalAlpha = 1; }
  // while charging: the globe over her head fills up stage by stage (a puff of snow and a shake each time it gains one)
  function globeCharge(ctx, c) { const p = P(), pr = c.sk.params, n = globeStage(c), [sx, sy] = w2s(p.x, p.y), sh = Math.max(0, (c.shake || 0) - G().t) * 10;
    drawGlobe(ctx, sx + (sh ? Math.round(Math.sin(G().t * 70) * sh) : 0), sy, n, n, pr.stages, 0, 0, 1); }
  function globeTick(c) { const n = globeStage(c); if (n > (c.stage || 1)) { const p = P(); C.part(p.x, p.y, GLOBE_Z, 6 + n, SNOW, 1.4, .5, 1); c.shake = G().t + .15; } c.stage = n; }

  // ================================================================= Shadow Clone
  // K.clones = [{ sk, t, max, x, y (where it was cast: clones don't move), face }]. A shadow damage cast (any, primary too) is re-cast by each
  // clone from its own spot at the same aim, x echo damage, a beat later. Lasting single-instance kinds (beam, vortex) are skipped.
  // Channels are not re-cast at the START: they mirror each thing that deals damage (every Gatling dart, an Inferno / Snapshot release)
  // through K.cloneRepeat. ANY new shadow kind whose damage comes later than its cast (a channel, a delayed burst...) must call
  // K.cloneRepeat(sk, (s, cl) => ...) at that moment and add itself to CLONE_SKIP; kinds that do their damage in the cast need nothing.
  const CLONE_SKIP = { beam: 1, vortex: 1, channel: 1 };
  KIND.clone = (sk) => { const p = P(), pr = sk.params, L = K.clones || (K.clones = []), max = pr.max + (raw().cloneCount || 0);
    while (L.length >= max) L.shift();
    // stand to one side of the witch: alternate left / right of where she faces, else anywhere free
    const side = L.length % 2 ? 1 : -1, fa = Math.atan2(p.mvy || .7, p.mvx || .7); let ox = Math.cos(fa + side * 1.9) * pr.side, oy = Math.sin(fa + side * 1.9) * pr.side;
    for (let k = 0; k < 8 && LW.World.cur.blocked(p.x + ox, p.y + oy, .3); k++) { const a = rnd(6.283); ox = Math.cos(a) * pr.side; oy = Math.sin(a) * pr.side; }
    L.push({ sk, t: dur(pr.dur), max: dur(pr.dur), x: p.x + ox, y: p.y + oy, ph: rnd(6) });   // stays put where it was cast
    C.part(p.x + ox, p.y + oy, .7, 20, COL.shadow, 2, .6, -1); LW.snd('dark'); };
  // run fn as clone cl: the witch stands on its spot, damage x echo, K.cloning set (no echoes, no re-mirroring), free
  function asClone(cl, sk, fn) { const p = P(), x0 = p.x, y0 = p.y, ds = K.dmgScale, an = K.autoNow;
    if (!K.clones || !K.clones.includes(cl) || !p) return;
    p.x = cl.x; p.y = cl.y; K.dmgScale = sk.cloneEcho || .4; K.cloning = true;
    try { fn(); } finally { p.x = x0; p.y = y0; K.dmgScale = ds; K.cloning = false; K.autoNow = an; }
    cl.cast = .2; C.part(cl.x, cl.y, .9, 3, COL.shadow, 1, .3); }
  // every live clone repeats fire(skCopy, clone) a beat later (shadow damage skills only; never from inside a clone's own repeat)
  K.cloneRepeat = (sk, fire) => { if (!K.clones || !K.clones.length || K.cloning || sk.elem !== 'shadow' || !sk.dmg) return;
    const s2 = Object.assign({}, sk, { cloneEcho: K.clones[0].sk.params.echo });
    K.clones.forEach((cl, i) => K.active.push({ t: .07 + i * .05, fn: () => asClone(cl, s2, () => fire(s2, cl)) })); };
  K.hooks.cast.push((sk, a) => { if (CLONE_SKIP[sk.kind] || !K.echoes(sk)) return;
    const g = G(), aim = g.aimMouse ? { x: g.aim.x, y: g.aim.y } : { x: a.x, y: a.y };
    K.cloneRepeat(sk, s => K.KIND[s.kind](s, aim)); });
  // the witch's own sprite, re-coloured as a translucent violet shade (cached per doll image)
  const shade = new WeakMap();
  // a flat SILHOUETTE of any sprite: deep violet where it has pixels (nothing outside its shape), a paler violet rim on the
  // top / left edges (lit from the upper left like everything else). Cached per image.
  function shadeOf(img) { let c = shade.get(img); if (c) return c; const w = img.width, h = img.height; c = LW.mk(w, h); const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const D = x.getImageData(0, 0, w, h), d = D.data, A = (X, Y) => X < 0 || Y < 0 || X >= w || Y >= h ? 0 : d[(Y * w + X) * 4 + 3];
    const a0 = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) a0[i] = d[i * 4 + 3];
    for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) { const i = Y * w + X; if (a0[i] < 40) { d[i * 4 + 3] = 0; continue; }
      const edge = (X === 0 || a0[i - 1] < 40) || (Y === 0 || a0[i - w] < 40), rgb = edge ? [122, 82, 192] : [30, 14, 54];
      d[i * 4] = rgb[0]; d[i * 4 + 1] = rgb[1]; d[i * 4 + 2] = rgb[2]; d[i * 4 + 3] = 255; }
    x.putImageData(D, 0, 0); shade.set(img, c); return c; }
  // the shade stands where it was cast, turned toward where you aim, breathing a little; drawn like the witch (body + held lantern / staff)
  function drawClone(ctx, cl) { const p = P(), D = LW.Doll && LW.Doll.get(p); if (!D) return; const g = G(), [sx, sy] = w2s(cl.x, cl.y), fl = cl.face > 0, V = D.front, H = D.held;
    const fade = Math.min(1, (cl.max - cl.t) * 4, cl.t * 1.5), X = Math.round(sx) - 12, Y = Math.round(sy) - 30, lift = cl.cast > 0 ? 4 : 0;
    const hx = fl ? X + 24 - H.x - H.w : X + H.x, hy = Y + H.y + 1 - lift;
    ctx.globalAlpha = (.78 + .08 * Math.sin(g.t * 4 + cl.ph)) * fade; ctx.drawImage(shadeOf((fl ? V.ff : V.f)[0]), X - 4, Y); ctx.drawImage(shadeOf(fl ? H.ff : H.f), hx, hy); ctx.globalAlpha = 1;
    if (cl.cast > 0) { const tx = fl ? hx + H.w - 1 - H.tx : hx + H.tx; LW.R(tx - 1, hy + H.ty - 1, 3, 3, '#9a6ad8'); LW.R(tx, hy + H.ty, 1, 1, '#e0c8ff'); }
    if (Math.random() < .15) C.part(cl.x + rnd(.3, -.3), cl.y + rnd(.3, -.3), .2, 1, COL.shadow, .3, .6, -1.5); }

  // ================================================================= curses
  // e.curses = [{ id, t (game time it ends), eff:{taken, weak, slow, minionTaken} (already scaled), elem }]
  const CURSE_COL = { shadow: ['#e0c8ff', '#9a6ad8', '#4a2a7a'], cold: ['#f0fcff', '#8fd8f8', '#3a78b8'], fire: ['#ffd0a0', '#ff7030', '#c82820'], light: COL.light };
  K.applyCurse = (e, sk) => { if (C.phantom) return; const g = G(), pr = sk.params, lim = 1 + (raw().curseLimit || 0), f = (1 + (raw().curseEffect || 0) / 100) * (e.boss ? .6 : 1), eff = {};
    for (const k in pr.eff) eff[k] = pr.eff[k] * f;
    e.curses = (e.curses || []).filter(c => c.id !== sk.id && c.t > g.t); e.curses.push({ id: sk.id, t: g.t + dur(pr.dur), eff, elem: sk.elem, ph: rnd(6) });
    while (e.curses.length > lim) e.curses.shift(); };
  const curseSum = (e, k) => { if (!e || !e.curses) return 0; const t = G().t; let v = 0; for (const c of e.curses) if (c.t > t && c.eff[k]) v += c.eff[k]; return v; };
  K.curseSum = curseSum;
  // damage multiplier on a cursed enemy (combat.hitEnemy): o.minion = the hit came from a minion
  K.curseVuln = (e, o) => { if (!e.curses) return 1; return (1 + curseSum(e, 'taken') / 100) * (o && o.minion ? 1 + curseSum(e, 'minionTaken') / 100 : 1); };
  K.curseWeak = src => src && src.curses ? Math.max(.1, 1 - curseSum(src, 'weak') / 100) : 1;
  KIND.curse = (sk, a) => { const p = P(), pr = sk.params, at = clampTo(p, a, Bal.REACH), R = area(pr.r), col = CURSE_COL[sk.elem] || COL.shadow;
    for (const e of C.enemiesIn(at.x, at.y, R)) if (e.spawnT <= 0 && !e.dead) { K.applyCurse(e, sk); C.part(e.x, e.y, 1, 4, col, 1, .5, -2); }
    C.addFx(sigilFx(at.x, at.y, R, col, sk.id));
    C.part(at.x, at.y, .2, 18, col, R * 1.4, .6, -1); LW.snd('curse'); };
  // the hex circle: the same ring + four outward ticks as the curse icons, and each curse's own sign inside (eye / broken arrow / paw),
  // drawn flat on the ground but upright to the screen; it pops in, glows and fades
  const circ = (cx, cy, r, n = 14) => { const L = []; for (let i = 0; i <= n; i++) { const a = i / n * 6.283; L.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return L; };
  const SIGILS = {   // polylines in screen-upright ground coords: u right, v up (away), radius 1
    doom_mark: (() => { const up = [], lo = []; for (let i = 0; i <= 12; i++) { const x = -.9 + i / 12 * 1.8, h = .5 * (1 - (x / .9) ** 2); up.push([x, h]); lo.push([x, -h]); }   // pointed almond
      return [up, lo, circ(0, 0, .28, 12), [[0, .2], [0, -.2]], [[-.06, .16], [-.06, -.16]], [[.06, .16], [.06, -.16]]]; })(),                                   // an eye with a slit pupil
    wither_hex: [[[0, .85], [0, .35]], [[0, .15], [0, -.75]], [[-.4, -.35], [0, -.78], [.4, -.35]],        // a broken arrow, sagging down,
      [[0, .55], [-.35, .7], [-.6, .4]], [[0, .55], [.35, .7], [.6, .4]]],                                  // with two wilted branches
    hound_mark: [circ(0, -.3, .38), circ(-.58, .22, .15, 8), circ(-.2, .55, .15, 8), circ(.2, .55, .15, 8), circ(.58, .22, .15, 8)],   // a paw
  };
  // the curse circle's ornate rim (turning the other way to the sign): a double ring with a band of little runes between them
  // (ticks, diamonds, chevrons, dots in turn), lace scallops round the outside and a dotted ring just inside
  function hexBorder(ctx, x, y, R, col, rot) { const P = (a, r) => { const [sx, sy] = w2s(x + Math.cos(a) * r, y + Math.sin(a) * r); return [Math.round(sx), Math.round(sy)]; };
    const ln = (a0, r0, a1, r1, c) => { const [ax, ay] = P(a0, r0), [bx, by] = P(a1, r1); LW.pline(ctx, ax, ay, bx, by, c); };
    C.isoRing(ctx, x, y, R, col[1]); C.isoRing(ctx, x, y, R * 1.14, col[1]);
    const N = 20, st = 6.283 / N;
    for (let i = 0; i < N; i++) { const a = rot + i * st, m = R * 1.07, w = st * .22;
      switch (i % 4) {
        case 0: ln(a, R * 1.015, a, R * 1.125, col[0]); break;                                                         // a tick
        case 1: ln(a - w, m, a, R * 1.12, col[0]); ln(a, R * 1.12, a + w, m, col[0]); ln(a + w, m, a, R * 1.02, col[0]); ln(a, R * 1.02, a - w, m, col[0]); break;   // a diamond
        case 2: ln(a - w, R * 1.03, a, R * 1.1, col[0]); ln(a, R * 1.1, a + w, R * 1.03, col[0]); break;              // a chevron
        default: { const [px, py] = P(a, m); LW.R(px, py, 1, 1, col[0]); } } }
    for (let i = 0; i < N * 2; i++) { const a = rot + (i + .5) * st / 2, h = st / 4;                                    // lace: little arches on the outside
      ln(a - h, R * 1.14, a, R * 1.23, col[2]); ln(a, R * 1.23, a + h, R * 1.14, col[2]); }
    for (let i = 0; i < N * 2; i++) { const [px, py] = P(-rot * .5 + i * st / 2, R * .93); LW.R(px, py, 1, 1, col[1]); } }   // dotted inner ring
  const VS = 1.25;   // with the sign spinning, keep VS x size <= ~.9 so no angle pokes out of the ring
  function sigilFx(x, y, R, col, id) { const a0 = rnd(6.283), b0 = rnd(6.283), D = .9, S = SIGILS[id] || SIGILS.doom_mark, k = Math.SQRT1_2;
    let ca = 1, sa = 0;   // the sign turns slowly, like the old pentagram did (set per frame from f.t)
    const at = (u0, v0, s) => { const u = u0 * ca - v0 * sa, v = u0 * sa + v0 * ca; return w2s(x + (u - v * VS) * k * s, y + (-u - v * VS) * k * s); };   // u along screen-right, v along screen-up (stretched x VS so the sign reads upright, not squashed flat)
    return { x, y, upd(f) { return f.t < D; },
      ground(f, ctx) { const t = f.t / D, pop = Math.min(1, f.t / .12), s = R * .7 * (.7 + .3 * pop); ca = Math.cos(a0 + f.t * 2); sa = Math.sin(a0 + f.t * 2); ctx.globalAlpha = t < .6 ? 1 : 1 - (t - .6) / .4;
        hexBorder(ctx, x, y, R, col, b0 - f.t * .7);
        for (const line of S) for (let i = 1; i < line.length; i++) { const [ax, ay] = at(line[i - 1][0], line[i - 1][1], s), [bx, by] = at(line[i][0], line[i][1], s);
          const c = f.t < .15 ? '#ffffff' : col[0]; LW.pline(ctx, Math.round(ax), Math.round(ay), Math.round(bx), Math.round(by), c); LW.pline(ctx, Math.round(ax) + 1, Math.round(ay), Math.round(bx) + 1, Math.round(by), c); }
        ctx.globalAlpha = 1; },
      light(f) { LW.Light.add(x, y, .3, R * 26, col[1], .5 * (1 - f.t / D)); } }; }

  // ================================================================= rifts
  // K.rifts = [{ sk, uid, x, y, ux, uy (unit vector ALONG the tear), hl (half length), hw (half thickness), t, max }]: a long rectangle
  // standing across the witch -> aim line. Each friendly projectile is changed once per rift (q.rifts[uid]); split copies can't split.
  let riftUid = 0;
  KIND.rift = (sk, a) => { const p = P(), pr = sk.params, at = clampTo(p, a, Bal.REACH), L = K.rifts || (K.rifts = []), owner = C.phantom ? C.phantom.owner : null, mine = L.filter(r => r.sk.id === sk.id && r.owner === owner);
    if (mine.length >= pr.max) L.splice(L.indexOf(mine[0]), 1);
    const aim = Math.atan2(at.y - p.y, at.x - p.x) + Math.PI / 2, ux = Math.cos(aim), uy = Math.sin(aim), hl = area(pr.len) / 2;
    L.push({ sk, owner, uid: ++riftUid, x: at.x, y: at.y, ux, uy, hl, hw: pr.w / 2, t: dur(pr.dur), max: dur(pr.dur), ph: rnd(6) });
    for (let i = 0; i < 14; i++) { const k = rnd(hl, -hl); C.part(at.x + ux * k, at.y + uy * k, 1, 1, RIFT_COL[pr.mode], 2, .5); } LW.snd('rift'); };
  // is (x, y) (plus a body radius) inside the tear's rectangle?
  const inRift = (rf, x, y, r) => { const dx = x - rf.x, dy = y - rf.y; return Math.abs(dx * rf.ux + dy * rf.uy) <= rf.hl + r && Math.abs(-dx * rf.uy + dy * rf.ux) <= rf.hw + r; };
  const RIFT_COL = { split: ['#ffffff', '#f8ec70', '#8fd8f8', '#ff9ad8', '#b8f070'], explode: ['#fff0b0', '#ff9a40', '#ff5a28', '#c82820'], amp: ['#ffffff', '#c8f0ff', '#8fd8f8', '#4a90c8'] };
  function riftBoom(q, x, y) { const pr = q.riftEx; if (!pr || q.booms >= 4) return; q.booms = (q.booms || 0) + 1; const R = area(pr.er), hit = Object.assign({}, q.hit, { elem: 'fire' });
    for (const e of C.enemiesIn(x, y, R)) if (e.spawnT <= 0) C.hitEnemy(e, hit, { mult: pr.mult * (q.mult === undefined ? 1 : q.mult) * (q.amp || 1), elem: 'fire', quiet: Math.random() < .4 });
    C.addFx(K.fx.explode(x, y, R * .8, 'fire')); C.part(x, y, .4, 10, COL.fire, 3, .4); sndOnce('boom', .12); LW.Game.hitProp(x, y, R); }
  function riftPass(rf, q) { const pr = rf.sk.params, g = G();
    if (pr.mode === 'split') { if (q.noSplit) return; q.noSplit = true; const sp = Math.hypot(q.vx, q.vy), a0 = Math.atan2(q.vy, q.vx);
      for (let i = 1; i <= pr.n; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * pr.ang, c = Object.assign({}, q, { hitSet: new Set(q.hitSet), rifts: Object.assign({}, q.rifts), noSplit: true, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp });
        if (q.boom) c.boom = Object.assign({}, q.boom); g.pr.push(c); } }
    else if (pr.mode === 'explode') { if (q.riftEx) return; q.riftEx = pr; const oh = q.onHit, oe = q.onEnd;
      q.onHit = (q2, e) => { if (oh) oh(q2, e); riftBoom(q2, e.x, e.y); }; q.onEnd = q2 => { if (oe) oe(q2); if (!q2.booms) riftBoom(q2, q2.x, q2.y); }; }
    else if (pr.mode === 'amp') { q.amp = (q.amp || 1) * pr.mult; q.vx *= pr.speed; q.vy *= pr.speed; q.pierce = (q.pierce || 0) + pr.pierce; q.r *= 1.25; q.gfx = Object.assign({}, q.gfx, { size: (q.gfx.size || 3) + 1 }); if (q.boom) q.boom.sp *= pr.speed; }
    C.part(q.x, q.y, q.z, 5, RIFT_COL[pr.mode], 1.5, .3); }
  function riftUpdate(dt) { const L = K.rifts; if (!L || !L.length) return; const g = G();
    for (let i = L.length - 1; i >= 0; i--) if ((L[i].t -= dt) <= 0) L.splice(i, 1);
    for (const q of g.pr.slice()) { if (!q.friendly) continue; const qo = q._ph ? q._ph.owner : q.ghost ? -1 : null;   // a rift only changes its own caster's shots
      for (const rf of L) { if (rf.owner !== qo || !inRift(rf, q.x, q.y, q.r)) continue; const m = q.rifts || (q.rifts = {}); if (m[rf.uid]) continue; m[rf.uid] = 1; if (q._ph) C.asPhantom(q._ph, () => riftPass(rf, q)); else riftPass(rf, q); } }
    for (const rf of L) if (g.pt.length < 600 && Math.random() < .8) { const cs = RIFT_COL[rf.sk.params.mode], k = rnd(rf.hl, -rf.hl); g.pt.push({ x: rf.x + rf.ux * k + rnd(.15, -.15), y: rf.y + rf.uy * k + rnd(.15, -.15), z: rnd(.3, 0), vx: rnd(.6, -.6), vy: rnd(.6, -.6), vz: rnd(1.6, .6), l: .6, c: cs[(Math.random() * cs.length) | 0], g: 0 }); } }
  // a long rectangular tear lying open on the ground across your line of fire: a black void with jagged glowing lips that ripple
  // along both long edges, light-motes rising out of it (riftUpdate). Flat, so it reads as the same rectangle from any angle.
  function drawRift(ctx, rf) { const g = G(), pr = rf.sk.params, cs = RIFT_COL[pr.mode], fade = Math.min(1, (rf.max - rf.t) * 5, rf.t * 2), open = Math.min(1, (rf.max - rf.t) * 4);
    const pt = (a, b) => w2s(rf.x + rf.ux * a - rf.uy * b, rf.y + rf.uy * a + rf.ux * b), hl = rf.hl, hw = rf.hw * open, n = Math.max(6, Math.round(hl * 4));
    // the lip of one long side at step i: wobbling in and out, pinched toward the two short ends
    const lip = (i, side) => { const a = -hl + 2 * hl * i / n, end = Math.min(1, (hl - Math.abs(a)) * 2.5 + .25); return pt(a, side * hw * end * (1 + .18 * Math.sin(g.t * 7 + i * 1.3 + rf.ph + side))); };
    const A = [], B = []; for (let i = 0; i <= n; i++) { A.push(lip(i, 1)); B.push(lip(i, -1)); }
    ctx.globalAlpha = .85 * fade; ctx.fillStyle = '#0a0614'; ctx.beginPath(); ctx.moveTo(A[0][0], A[0][1]);
    for (const q of A) ctx.lineTo(q[0], q[1]); for (let i = n; i >= 0; i--) ctx.lineTo(B[i][0], B[i][1]); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = fade;
    for (let i = 0; i < n; i++) { const c = pr.mode === 'split' ? cs[((i + Math.floor(g.t * 8)) % (cs.length - 1)) + 1] : cs[1 + ((i + Math.floor(g.t * 10)) % 3 === 0 ? 1 : 0)];
      LW.pline(ctx, A[i][0], A[i][1], A[i + 1][0], A[i + 1][1], c); LW.pline(ctx, B[i][0], B[i][1], B[i + 1][0], B[i + 1][1], c); }
    LW.pline(ctx, A[0][0], A[0][1], B[0][0], B[0][1], cs[1]); LW.pline(ctx, A[n][0], A[n][1], B[n][0], B[n][1], cs[1]);
    // sparks glinting in the void
    for (let k = 0; k < 3; k++) { const a = Math.sin(g.t * (1.3 + k) + rf.ph * (k + 1)) * hl * .85, [x, y] = pt(a, 0); LW.R(Math.round(x), Math.round(y), 1, 1, cs[0]); }
    ctx.globalAlpha = 1; }

  // ================================================================= plague (Black Contagion)
  // e.plague = { sk, hit, t (s left), tick, acc, num (damage not yet shown), jumps }
  const PLG = ['#e0c8ff', '#9a6ad8', '#4a2a7a', '#7a9a48'];
  function infect(e, sk, hit, jumps) { if (e.dead || C.phantom) return; const old = e.plague; e.plague = { sk, hit, t: dur(sk.params.dur), tick: 0, num: 0, numT: .5, jumps: Math.max(jumps, old ? old.jumps : 0) }; C.part(e.x, e.y, .8, 6, PLG, 1.2, .5, -2); }
  KIND.plague = (sk, a) => { const p = P(), pr = sk.params, at = clampTo(p, a, Bal.REACH), R = area(pr.r), hit = K.hit(sk);
    for (const e of C.enemiesIn(at.x, at.y, R)) if (e.spawnT <= 0) infect(e, sk, hit, pr.jump);
    C.addFx(C.ringFx(at.x, at.y, R, PLG[1], .5)); C.addFx(cloudFx(at.x, at.y, R)); LW.snd('plague'); };
  // a squat rolling cloud of rot
  function cloudFx(x, y, R) { const puffs = []; for (let i = 0; i < 14; i++) { const a = rnd(6.283), d = Math.sqrt(Math.random()) * R * .8; puffs.push({ dx: Math.cos(a) * d, dy: Math.sin(a) * d, r: rnd(5, 2.5), del: rnd(.15) }); }
    return { x, y, upd(f) { return f.t < .9; }, over(f, ctx) { for (const q of puffs) { const v = (f.t - q.del) / .75; if (v <= 0 || v >= 1) continue; const [px, py] = w2s(x + q.dx, y + q.dy), r = Math.max(1, Math.round(q.r * (.5 + v)));
      ctx.globalAlpha = (1 - v) * .8; LW.disc(ctx, Math.round(px), Math.round(py - 3 - v * 8), r, v < .3 ? PLG[1] : PLG[2]); LW.disc(ctx, Math.round(px) - 1, Math.round(py - 4 - v * 8), Math.max(1, r - 2), v < .3 ? PLG[0] : PLG[3]); } ctx.globalAlpha = 1; } }; }
  // a wriggling smoky tendril from a to b: the head races over in .25 s, dragging a trail of rot motes, then fades
  function tendril(a, b, onLand) { const x0 = a.x, y0 = a.y, ph = rnd(6), D = .25;
    const pos = u => { const nx = -(b.y - y0), ny = b.x - x0, l = Math.hypot(nx, ny) || 1, w = Math.sin(u * Math.PI * 2 + ph) * .35 * Math.sin(u * Math.PI); return [x0 + (b.x - x0) * u + nx / l * w, y0 + (b.y - y0) * u + ny / l * w, .5 + Math.sin(u * Math.PI) * .8]; };
    C.addFx({ x: b.x, y: b.y, dur: D + .3, landed: false, upd(f) { if (!f.landed && f.t >= D) { f.landed = true; if (onLand) onLand(); } return f.t < f.dur; },
      over(f, ctx) { const head = Math.min(1, f.t / D), fade = f.t > D ? 1 - (f.t - D) / .3 : 1, n = 12;
        for (let i = 0; i < n; i++) { const u = head * i / n; if (u > head) break; const [x, y, z] = pos(u), [sx, sy] = w2s(x, y, z); ctx.globalAlpha = fade * (.4 + .6 * i / n); LW.disc(ctx, Math.round(sx), Math.round(sy), i > n - 3 ? 2 : 1, i % 3 ? PLG[1] : PLG[3]); }
        ctx.globalAlpha = 1; } }); }
  function spreadFrom(e, pl, all) { const pr = pl.sk.params, R = area(pr.spread), cands = C.enemiesIn(e.x, e.y, R).filter(o => o !== e && !o.dead && o.spawnT <= 0 && (all || !o.plague));
    const hit = K.hit(pl.sk), tg = all ? cands : cands.sort((A, B) => Math.hypot(A.x - e.x, A.y - e.y) - Math.hypot(B.x - e.x, B.y - e.y)).slice(0, pl.jumps);
    for (const o of tg) tendril(e, o, () => infect(o, pl.sk, hit, all ? pl.jumps : pl.jumps - 1));
    if (tg.length) sndOnce('plague', .15); return tg.length; }
  K.onKill = e => { const pl = e.plague; if (!pl || pl.t <= 0) return; e.plague = null; C.addFx(cloudFx(e.x, e.y, 1)); spreadFrom(e, pl, true); };
  function plagueUpdate(dt) { const g = G();
    for (const e of g.en) { const pl = e.plague; if (!pl || e.dead) continue;
      pl.t -= dt; pl.tick += dt; const tk = pl.sk.params.tick;
      while (pl.tick >= tk && !e.dead) { pl.tick -= tk; pl.num += C.hitEnemy(e, pl.hit, { mult: tk, quiet: true, noAil: true }); }
      if ((pl.numT -= dt) <= 0) { pl.numT = .5; if (pl.num >= 1) C.text(e.x, e.y, Math.round(pl.num), '#b88ae8'); pl.num = 0; }
      if (Math.random() < dt * 6) C.part(e.x + rnd(.3, -.3), e.y + rnd(.3, -.3), .5, 1, PLG, .5, .7, -1.5);
      if (pl.t <= 0 && e.plague === pl) { e.plague = null; if (pl.jumps > 0) spreadFrom(e, pl, false); } } }

  // ================================================================= hooks
  K.hooks.update.push(dt => { chanUpdate(dt); riftUpdate(dt); plagueUpdate(dt);
    const p = P(); if (K.clones) for (let i = K.clones.length - 1; i >= 0; i--) { const cl = K.clones[i]; cl.t -= dt; cl.cast = Math.max(0, (cl.cast || 0) - dt);
      const a = K.aimPoint(); cl.face = (a.x - cl.x) - (a.y - cl.y) > 0 ? 1 : -1;
      if (cl.t <= 0) { C.part(cl.x, cl.y, .7, 14, COL.shadow, 1.5, .5, -1); K.clones.splice(i, 1); } } });
  K.hooks.reset.push(() => { const p = P(); photoEchoes = 0; if (K.chan) { K.chan = null; if (p) p.chanMul = undefined; } K.rifts = []; K.clones = []; });   // stationary shades stay behind in the old zone
  K.hooks.draw.push(dl => { for (const cl of K.clones || []) dl.push({ k: cl.x + cl.y, fn: ctx => drawClone(ctx, cl) });
 });
  C.hooks.ground.push(ctx => { for (const rf of K.rifts || []) drawRift(ctx, rf); });   // rifts lie flat on the ground
  C.hooks.ground.push(ctx => { const c = K.chan; if (c && c.sk.params.mode === 'blast') drawBlastCircle(ctx, c); });
  C.hooks.over.push(ctx => { const g = G(), c = K.chan;
    if (c && c.sk.params.mode === 'globe') globeCharge(ctx, c);
    if (c && c.sk.params.mode === 'photo') { const u = chargeOf(c), rc = photoRect(c), full = u >= 1; drawPhoto(ctx, c, rc, full ? (Math.floor(g.t * 8) & 1 ? '#ffffff' : '#f8ec70') : '#f8ec70', .65 + .35 * u);
      LW.R(rc.x + 2, rc.y + rc.h + 2, Math.round((rc.w - 4) * u), 1, '#f8ec70'); if (Math.floor(g.t * 2) & 1) LW.R(rc.x + rc.w - 5, rc.y + 3, 2, 2, '#ff4040'); }   // charge meter + a blinking REC dot
    // curse sigils over cursed enemies: a small turning ring with three beads, in the curse's colour
    // (online: curses are synced, so every screen draws its own sigils: not part of the shared recordings)
    if (!LW.REC) for (const e of g.en) { if (!e.curses || e.dead || e.hide || e.topY === undefined) continue; const live = e.curses.filter(c => c.t > g.t); if (!live.length) continue;
      const [sx] = w2s(e.x, e.y); live.forEach((c, i) => { const col = CURSE_COL[c.elem] || COL.shadow, X = Math.round(sx) + (i - (live.length - 1) / 2) * 9, Y = e.topY - 5, a = g.t * 3 + c.ph;
        LW.ering(ctx, X, Y, 4, 2, col[2]); for (let k = 0; k < 3; k++) { const t = a + k * 2.094; LW.R(Math.round(X + Math.cos(t) * 4), Math.round(Y + Math.sin(t) * 2), 1, 1, col[0]); } }); } });
  C.hooks.lights.push(() => { const p = P(); if (!p) return; const c = K.chan;
    if (c && c.sk.params.mode === 'blast') LW.Light.add(c.x, c.y, .3, 30 + 50 * chargeOf(c), '#ff5a28', .4 + .5 * chargeOf(c));
    if (c && c.sk.params.mode === 'gun') LW.Light.add(p.x + Math.cos(c.ang) * .5, p.y + Math.sin(c.ang) * .5, .7, 14 + 16 * chargeOf(c), '#9a6ad8', .25 + .35 * chargeOf(c));
    if (c && c.sk.params.mode === 'flame') LW.Light.add(p.x + Math.cos(c.ang) * .5, p.y + Math.sin(c.ang) * .5, FLAME_Z, 26, '#ffb050', .5);
    if (c && c.sk.params.mode === 'globe') LW.Light.add(p.x, p.y, GLOBE_Z, 18 + 3 * globeStage(c), '#a8e4fc', .4);
    for (const rf of K.rifts || []) for (const k of [-.6, 0, .6]) LW.Light.add(rf.x + rf.ux * rf.hl * k, rf.y + rf.uy * rf.hl * k, 1, 30, RIFT_COL[rf.sk.params.mode][1], .5);
    for (const cl of K.clones || []) LW.Light.add(cl.x, cl.y, .8, 18, '#9a6ad8', .35); });

  // ================================================================= auto-cast rules (true = cast now)
  const near7 = () => K.autoTarget(7);
  K.auto.channel = (sk, near) => { const m = sk.params.mode; if (!near || K.chan) return false;
    if (m === 'flame' && Math.hypot(near.x - P().x, near.y - P().y) > flameDims(sk.params).L + .5) return false;   // only when something is in the flame's reach
    if (m === 'globe') { const gl = myGlobe(); return !gl || gl.left < 1; }   // a new globe when the old one is nearly out
    return (m !== 'gun' && m !== 'flame') || raw().ks_bloodMagic || P().mp >= P().st.maxMana * .5; };   // the gatling / flamethrower wait for half a pool (else they stutter at empty)
  K.auto.clone = sk => !!near7() && (K.clones || []).filter(c => c.t > 1.5).length < sk.params.max + (raw().cloneCount || 0);
  K.auto.curse = (sk, near) => !!near && !(near.curses || []).some(c => c.id === sk.id && c.t > G().t + 1);
  // rifts: auto-cast opens one BETWEEN you and what you are shooting at (the last primary shot's aim point, else the nearest enemy),
  // whenever an enemy is on screen and none of your rifts of that kind still lies across that line of fire
  const RIFT_GAP = 2;   // at least this many s between two auto-cast rifts of a kind
  const enemyOnScreen = () => G().en.some(e => { if (e.dead || e.hide || e.asleep || e.spawnT > 0 || (e.faded && !C.ghostsight())) return false; const [sx, sy] = w2s(e.x, e.y); return sx > -8 && sx < LW.W + 8 && sy > -8 && sy < LW.VH + 8; });
  const shotTarget = () => { const s = K.lastShot; if (s && G().t - s.t < .6) return { x: s.tx, y: s.ty }; const t = K.autoTarget(12); return t ? { x: t.x, y: t.y } : null; };
  KIND.rift.autoAim = () => { const p = P(), t = shotTarget() || K.aimPoint(true); let dx = t.x - p.x, dy = t.y - p.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    for (let d = Math.max(1.2, Math.min(4, l * .5)); d > .9; d -= .4) if (!wallAt(p.x + dx * d, p.y + dy * d)) return { x: p.x + dx * d, y: p.y + dy * d };   // halfway there (1.2..4 tiles out), pulled in off walls
    return { x: p.x + dx, y: p.y + dy }; };
  // does one of these rifts lie across the line from the witch to t?
  const crossesLine = (L, p, t) => { const l = Math.hypot(t.x - p.x, t.y - p.y), n = Math.ceil(l / .25);
    for (let i = 1; i <= n; i++) { const x = p.x + (t.x - p.x) * i / n, y = p.y + (t.y - p.y) * i / n; if (L.some(r => inRift(r, x, y, .1))) return true; } return false; };
  K.auto.rift = sk => { const p = P(), owner = C.phantom ? C.phantom.owner : null, mine = (K.rifts || []).filter(r => r.sk.id === sk.id && r.owner === owner);
    if (!enemyOnScreen()) return false;
    const t = shotTarget(); if (!t) return false;
    if (mine.some(r => r.max - r.t < RIFT_GAP)) return false;   // the newest one only just opened
    return !crossesLine(mine.filter(r => r.t > .3), p, t); };
  K.auto.plague = (sk, near) => !!near && !near.plague;

  // ================================================================= other players' clones / channels, online (js/net.js)
  // net.js sends what they are (a clone at x,y; an Inferno circle at x,y charged t s; a Snapshot frame; a gatling spinning up), and every
  // machine draws / animates them with the code above, as the caster's phantom (G().p = their stand-in, C.asPhantom: nothing counts).
  // c = { sk, x, y, ang, want, t, tier, maxed, acc } like K.chan.
  K.photoWatch = 0;
  K.remote = {
    clone: (ctx, cl) => drawClone(ctx, cl),
    cloneLight: cl => LW.Light.add(cl.x, cl.y, .8, 18, '#9a6ad8', .35),
    chanGround: (ctx, c) => { if (c.sk.params.mode === 'blast') drawBlastCircle(ctx, c); },
    chanOver: (ctx, c) => { if (c.sk.params.mode === 'globe') { globeCharge(ctx, c); return; } if (c.sk.params.mode !== 'photo') return; const g = G(), u = chargeOf(c), rc = photoRect(c), full = u >= 1;
      drawPhoto(ctx, c, rc, full ? (Math.floor(g.t * 8) & 1 ? '#ffffff' : '#f8ec70') : '#f8ec70', .65 + .35 * u); LW.R(rc.x + 2, rc.y + rc.h + 2, Math.round((rc.w - 4) * u), 1, '#f8ec70'); },
    chanLight: c => { const p = P(), m = c.sk.params.mode, u = chargeOf(c);
      if (m === 'blast') LW.Light.add(c.x, c.y, .3, 30 + 50 * u, '#ff5a28', .4 + .5 * u);
      else if (m === 'gun') LW.Light.add(p.x + Math.cos(c.ang) * .5, p.y + Math.sin(c.ang) * .5, .7, 14 + 16 * u, '#9a6ad8', .25 + .35 * u);
      else if (m === 'flame') LW.Light.add(p.x + Math.cos(c.ang) * .5, p.y + Math.sin(c.ang) * .5, FLAME_Z, 26, '#ffb050', .5);
      else if (m === 'globe') LW.Light.add(p.x, p.y, GLOBE_Z, 18 + 3 * globeStage(c), '#a8e4fc', .4); },
    // per frame: the circle's sparks and its tier pops, or the gatling's darts at the caster's rate (castMult: their cast speed)
    chanTick: (c, dt, castMult) => { const pr = c.sk.params, g = G();
      if (pr.mode === 'blast') { const u = chargeOf(c), tr = blastTier(u); if (tr > (c.tier || 1)) blastStep(c, tr, false); c.tier = tr; if (u >= 1 && !c.maxed) { c.maxed = true; blastStep(c, tr, true); }
        if (g.pt.length < 600) { const R = blastR(pr, u); for (let i = 0; i < 2; i++) { const a = rnd(6.283); g.pt.push({ x: c.x + Math.cos(a) * R, y: c.y + Math.sin(a) * R, z: .1, vx: -Math.cos(a) * R * .9, vy: -Math.sin(a) * R * .9, vz: rnd(1.2, .3), l: .5, c: COL.fire[(Math.random() * 3) | 0], g: -1 }); } } }
      else if (pr.mode === 'gun') { c.acc = (c.acc || 0) + dt * gunRate(c, castMult || 1); let n = 0; while (c.acc >= 1 && n++ < 4) { c.acc -= 1; gunDart({ sk: c.sk, ang: c.ang, echo: true }); } }
      else if (pr.mode === 'globe') { if (!c.started) { c.started = true; const old = myGlobe(); if (old) old.gone = true; } globeTick(c); }   // their old globe went into this charge
      else if (pr.mode === 'flame') { c.acc = (c.acc || 0) + dt * flameRate(c, castMult || 1); let n = 0; while (c.acc >= 1 && n++ < 4) { c.acc -= 1; flameLick(c.sk, c.ang + rnd(pr.jitter, -pr.jitter), 0); } } },
    // let go: the same eruptions / snap (and Twice Told repeats) as chanRelease
    release: c => { const pr = c.sk.params, u = chargeOf(c), mult = 1 + (pr.maxMul - 1) * Math.pow(u, pr.curve || 1); if (pr.mode === 'gun' || pr.mode === 'flame') return; if (pr.mode === 'globe') { globeFire(c); return; }
      const fire = () => { if (pr.mode === 'blast') blastFire(c, mult, u); else photoFire(c, mult, u); }; fire();
      const nE = +(raw().ks_echo || 0); if (nE) { let k = 0; if (pr.mode === 'photo') photoEchoes++;
        C.addFx({ t: 0, upd(f) { while (k < nE && f.t >= .35 * (k + 1)) { k++; fire(); } if (k >= nE && pr.mode === 'photo') photoEchoes--; return k < nE; } }); } } };
})();
