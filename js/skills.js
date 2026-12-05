'use strict';
// ============================================================ LW.Skills — implements every skill `kind` from the header of js/data/skills.js
// with the Combat kernel primitives. Bar: p.bar[0] = LMB (auto-fire), p.bar[1..5] = RMB Space MMB E Q by default (K.DEFBINDS, rebindable; hold to repeat);
// any skill goes in any slot (a primary keeps its free shot rhythm, p.castT, wherever it sits),
// per-skill auto-cast toggle LW.opts.autoCast[id]. Beams / vortex are per zone. The newer kinds (boomerang, channel, clone, curse, rift, plague)
// live in js/skills_more.js and the walking minions in js/minions.js; they plug in through K.KIND / K.hooks / K.auto.
(function () {
  const C = LW.Combat, Bal = LW.Bal, S = LW.SKILLS, COL = C.COL, rnd = LW.rnd, clamp = LW.clamp;
  const K = LW.Skills = { active: [], echo: [], hooks: { update: [], reset: [], cast: [], draw: [] }, auto: {}, dmgScale: 1 };
  const G = () => LW.G, P = () => LW.G.p, U = () => LW.UIC;
  // ---------------------------------------------------------- bindings (rebindable in the Grimoire; LW.opts.binds[slot] = KeyboardEvent.code or 'Mouse0'..'Mouse4')
  // Mouse-first defaults: fewer letter keys under the WASD hand.
  K.DEFBINDS = ['Mouse0', 'Mouse2', 'Space', 'Mouse1', 'KeyE', 'KeyQ'];
  // keys the game already uses for something else (cannot be bound to spells)
  K.RESERVED = ['Escape', 'Enter', 'Tab', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyI', 'KeyK', 'KeyP', 'KeyM', 'KeyF', 'KeyV'];
  K.bind = s => (LW.opts.binds && LW.opts.binds[s]) || K.DEFBINDS[s];
  const PAIR = { ShiftLeft: 'ShiftRight', ControlLeft: 'ControlRight', AltLeft: 'AltRight' };
  K.isMouse = code => code.startsWith('Mouse');
  K.held = code => K.isMouse(code) ? !!LW.mouse.down[+code.slice(5)] && !G().uiHover && !LW.mouse.touch : !!(LW.K[code] || (PAIR[code] && LW.K[PAIR[code]]));
  const MNAME = ['LMB', 'MMB', 'RMB', 'M4', 'M5'], KNAME = { Space: 'SPC', ShiftLeft: 'SHF', ShiftRight: 'SHF', ControlLeft: 'CTL', ControlRight: 'CTL', AltLeft: 'ALT', AltRight: 'ALT', Backquote: '`', CapsLock: 'CAP', Backspace: 'BSP' };
  K.keyName = code => K.isMouse(code) ? MNAME[+code.slice(5)] : KNAME[code] || code.replace(/^(Key|Digit|Numpad)/, '').slice(0, 3).toUpperCase();
  K.slotKey = s => K.keyName(K.bind(s));

  // ---------------------------------------------------------- helpers
  const raw = () => P().st.raw;
  const ctxOf = sk => { const p = P(); return { moving: !!p.moving, lowLife: p.hp < p.st.maxLife * .35, mult: LW.TreeFx ? LW.TreeFx.ctxMult(sk) : 1 }; };
  K.hit = (sk, mult = 1) => Bal.skillHit(sk, P().st, ctxOf(sk), mult * K.dmgScale);   // dmgScale: shadow clones re-cast at a fraction
  const area = r => r * P().st.areaMult, dur = d => d * P().st.durMult, pspd = s => s * (1 + (raw().projSpeed || 0) / 100);
  K.cdOf = sk => (sk.cd || 0) * P().st.cdrMult;   // utility skills only; damage skills are gated by mana + cast time
  K.cost = sk => Bal.skillCost(sk, P().st);
  K.known = id => S[id] && S[id].unlock <= P().lvl;
  // extra ailments from params.ail + leech, applied after a hit landed
  function ail(e, sk, dealt, pow = 1) { if (C.phantom) return; const a = sk.params.ail, p = P(); if (e.dead) { if (sk.params.leech && dealt) C.heal(Math.min(dealt * sk.params.leech / 100, p.st.maxLife * .05), true); return; }
    if (a) { if (a.burn && Math.random() * 100 < a.burn) { e.st.burnDps = Math.max(e.st.burnDps, dealt * Bal.AIL.burnPct); e.st.burn = Bal.AIL.burnDur * p.st.durMult; }
      if (a.shock && Math.random() * 100 < a.shock) e.st.shock = Bal.AIL.shockDur * p.st.durMult;
      if (a.freeze) { if (e.boss) { e.st.chill = Bal.AIL.chillDur; e.chillAmt = .15; } else e.st.freeze = a.freeze * p.st.durMult; }
      if (a.freezeCh && Math.random() * 100 < a.freezeCh * pow) { if (e.boss) { e.st.chill = Bal.AIL.chillDur; e.chillAmt = Math.max(e.chillAmt || 0, .15); } else e.st.freeze = Math.max(e.st.freeze || 0, (a.freezeDur || .8) * p.st.durMult); } }
    if (sk.params.leech && dealt) C.heal(Math.min(dealt * sk.params.leech / 100, p.st.maxLife * .05), true); }
  const hitE = (e, sk, hit, o = {}) => { const d = C.hitEnemy(e, hit, o); ail(e, sk, d); return d; };
  const aoeS = (x, y, r, sk, hit, o = {}) => { let n = 0; for (const e of C.enemiesIn(x, y, r)) { if (e.spawnT > 0) continue; const l = Math.hypot(e.x - x, e.y - y) || 1, kb = o.kb || 0; hitE(e, sk, hit, Object.assign({}, o, { kx: (e.x - x) / l * kb, ky: (e.y - y) / l * kb })); n++; } LW.Game.hitProp(x, y, r, hit, o.mult); return n; };
  K.aoe = aoeS; K.ail = ail; K.hitE = hitE; K.shootProj = (...a) => shootProj(...a);
  K.gfxDraw = {};   // custom projectile art by gfx.kind (js/skills_more.js: kunai, spear)
  const flash = v => { if (v) G().flash = Math.max(G().flash || 0, v * .5); };
  const sndOf = el => el === 'cold' ? 'ice' : el === 'light' ? 'zap' : el === 'shadow' ? 'dark' : 'cast';

  // aim: the world point the witch is aiming at, and the preferred target enemy
  // a spell you cast yourself with a mouse aims at the cursor, whatever key cast it; auto-casts / auto-fire, gamepad and touch aim at the nearest enemy
  K.aimPoint = auto => { const g = G(), p = g.p; if (!auto && g.aimMouse) return { x: g.aim.x, y: g.aim.y }; const t = K.autoTarget(); if (t) return { x: t.x, y: t.y }; return { x: p.x + (p.mvx || .7) * 3, y: p.y + (p.mvy || .7) * 3 }; };
  K.autoTarget = (range = 10) => { const p = P(); let b = null, bd = range; for (const e of G().en) { if (e.dead || e.hide || e.asleep || e.spawnT > 0 || (e.faded && !LW.Combat.ghostsight())) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd && C.los(p.x, p.y, e.x, e.y)) { bd = d; b = e; } } return b; };
  const nearestTo = K.nearestTo = (x, y, maxd, skip) => { let b = null, bd = maxd; for (const e of G().en) { if (e.dead || e.hide || e.spawnT > 0 || (skip && skip.has(e)) || e.asleep && !e.seen) continue; const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; b = e; } } return b; };

  // ---------------------------------------------------------- kinds
  const KIND = K.KIND = {};
  function shootProj(sk, x0, y0, ang, spread, hit, extra) {
    const pr = sk.params, r = raw(), n = (pr.count || 1) + (r.projCount || 0), sp = pspd(pr.speed);
    const sp0 = spread == null ? (pr.spread || .14) : spread;
    for (let i = 0; i < n; i++) {
      // pr.scatter (0..1): STRATIFIED random cone - the fan is cut into n equal slices and each shot lands at a random angle inside
      // its own slice (x scatter), so it reads random but stays balanced (never all to one side). pr.speedVar: +-fraction of speed.
      const a = ang + (i - (n - 1) / 2) * sp0 + (pr.scatter ? rnd(.5, -.5) * pr.scatter * sp0 : 0);
      const spI = pr.speedVar ? sp * (1 + rnd(pr.speedVar, -pr.speedVar)) : sp;
      let sx = x0, sy = y0; if (pr.side) { const s = (i % 2 ? 1 : -1) * pr.side; sx += -Math.sin(ang) * s; sy += Math.cos(ang) * s; }
      const q = C.shoot(Object.assign({ x: sx, y: sy, vx: Math.cos(a) * spI, vy: Math.sin(a) * spI, life: pr.life, r: pr.r, hit, pierce: (pr.pierce || 0) + (r.pierce || 0), chain: (pr.chain || 0) + (r.chain || 0), kb: pr.kb || .25, gfx: pr.gfx,
        onHit: (q, e) => ail(e, sk, hit.avg * (q.mult || 1), q.mult || 1) }, extra || {}));
      if (pr.bounceChain) q.bounce = q.chain;   // ricochets off walls once per chain
      if (pr.falloff) { q.mult = 1; const up0 = q.upd; q.upd = (q, dt) => { if (up0) up0(q, dt); q.mult = 1 - pr.falloff * clamp(1 - q.l / q.life, 0, 1); }; }
      if (pr.gfx && pr.gfx.kind === 'pulse') pulseInit(q); else if (pr.gfx && K.gfxDraw[pr.gfx.kind]) q.draw = K.gfxDraw[pr.gfx.kind];
      if (pr.homing || pr.wobble) { q.wob = 0; q.upd = (q, dt) => { const s = Math.hypot(q.vx, q.vy) || 1; let h = Math.atan2(q.vy, q.vx);
        if (pr.homing) { const t = nearestTo(q.x, q.y, pr.seek || 7, q.hitSet); if (t) { let d = Math.atan2(t.y - q.y, t.x - q.x) - h; d = Math.atan2(Math.sin(d), Math.cos(d)); h += clamp(d, -pr.homing * dt, pr.homing * dt); } }
        if (pr.wobble) { q.wob -= dt; if (q.wob <= 0) { q.wob = 1 / 12; q.wa = rnd(pr.wobble, -pr.wobble); } h += (q.wa || 0) * dt * 6; }
        q.vx = Math.cos(h) * s; q.vy = Math.sin(h) * s; }; }
    }
  }
  // Freezing Pulse art: a crescent of frost  )  bowed toward where it flies, thick in the middle and tapering to points,
  // bright leading edge / dark trailing edge, rippling a little; it widens as it spreads and thins out as the pulse weakens.
  const PULSE = ['#ffffff', '#e4f8ff', '#b4e8fc', '#7cc8f0', '#4a90c8', '#2c5c94'];
  function pulseInit(q) { q.ph = rnd(6.283); q.age = 0;
    const up0 = q.upd; q.upd = (q, dt) => { if (up0) up0(q, dt); q.age += dt; const g = G(); if (g.pt.length < 600 && Math.random() < .9) { const a = rnd(6.283), d = rnd(q.r * .9); g.pt.push({ x: q.x + Math.cos(a) * d, y: q.y + Math.sin(a) * d, z: q.z + rnd(.4, -.3), vx: rnd(.5, -.5) - q.vx * .08, vy: rnd(.5, -.5) - q.vy * .08, vz: rnd(.6, -.2), l: rnd(.45, .2), c: PULSE[(Math.random() * 4) | 0], g: .5 }); } };
    q.draw = pulseDraw; }
  function pulseDraw(q, ctx, X, Y) { const pow = q.mult === undefined ? 1 : q.mult, t = q.age, grow = Math.min(1, .45 + t * 6), R = q.r * 17 * (.75 + .4 * pow) * grow;
    const a = Math.atan2((q.vx + q.vy) * .5, q.vx - q.vy), ca = Math.cos(a), sa = Math.sin(a), cx = X - ca * R * .85, cy = Y - sa * R * .85, al = .55 + .45 * pow;
    const W = Math.max(1.5, R * .32 * (.7 + .3 * pow)), SPAN = 1.15, N = Math.max(9, Math.round(R * 1.4)), pts = [];
    for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, th = a + u * SPAN, rr = R * (1 + .06 * Math.sin(t * 18 + u * 5 + q.ph));
      pts.push({ x: cx + Math.cos(th) * rr, y: cy + Math.sin(th) * rr * .8, w: W * Math.pow(1 - u * u, .6) }); }
    const pass = (off, k, col) => { for (const p of pts) if (p.w * k >= .5) LW.disc(ctx, Math.round(p.x + ca * off), Math.round(p.y + sa * off), Math.max(1, Math.round(p.w * k)), col); };
    ctx.globalAlpha = al * .45; LW.ell(ctx, X - Math.round(ca * R * .2), Y + Math.round(q.z * 16), Math.round(R * .9), Math.round(R * .4), '#1a3858');   // cold shadow on the ground
    ctx.globalAlpha = al; pass(-W * .55, .9, PULSE[5]); pass(-W * .25, .95, PULSE[4]); pass(0, .8, PULSE[3]); pass(W * .3, .55, PULSE[2]);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .7 * al; pass(W * .55, .28, PULSE[1]); ctx.globalAlpha = .9 * al; pass(W * .7, .12, PULSE[0]);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  KIND.proj = (sk, a) => { const p = P(), pr = sk.params; let hit = K.hit(sk), spread = null, extra = null;
    // focus: the closer the aim point is to the witch, the wider the fan
    if (pr.focus) { const d = Math.hypot(a.x - p.x, a.y - p.y), u = clamp((d - pr.focusD[0]) / (pr.focusD[1] - pr.focusD[0]), 0, 1); spread = pr.focus[0] + (pr.focus[1] - pr.focus[0]) * u; }
    if (pr.burst) extra = { onHit: (q, e) => { ail(e, sk, hit.avg); iceBurst(sk, q, e); } };
    // fuse (Explosive Shot): the shot itself only grazes (x fuse.tip); where it finally STOPS (C.projGoOn spent) it sticks and blows up later
    if (pr.fuse && K.fuseStick) { const boom = hit; hit = K.hit(sk, pr.fuse.tip); extra = Object.assign(extra || {}, { onStop: (q, why, e, dt) => K.fuseStick(sk, q, why, e, dt, boom) }); }
    shootProj(sk, p.x, p.y, Math.atan2(a.y - p.y, a.x - p.x), spread, hit, extra); LW.snd(pr.snd || sndOf(sk.elem)); };
  // Ice Shot burst: a forward cone of ice from the struck enemy along the shard's flight. The struck enemy is always inside it.
  function iceBurst(sk, q, e0) { const b = sk.params.burst, ang = Math.atan2(q.vy, q.vx), co = Math.cos(ang), si = Math.sin(ang), R = area(b.range), ox = e0.x - co * .6, oy = e0.y - si * .6;
    for (const e of C.enemiesIn(ox, oy, R + .6)) { if (e.spawnT > 0) continue;
      if (e !== e0) { let d = Math.atan2(e.y - oy, e.x - ox) - ang; d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); if (d > b.half + .12) continue; }
      hitE(e, sk, q.hit, { mult: b.mult, kx: co * 2, ky: si * 2, quiet: e === e0 && Math.random() < .5 }); }
    LW.Game.hitProp(e0.x + co * R * .5, e0.y + si * R * .5, R * .4);
    C.addFx(spikeFx(ox, oy, ang, R + .6, b.half)); C.part(e0.x, e0.y, .5, 10, COL.cold, 3, .4); LW.snd('ice'); }
  // a fan of ice spikes erupting from the ground, nearest first, leaning the way the cone points
  const ICE = ['#ffffff', '#d8f4ff', '#a8e4fc', '#6ab8e8', '#3a78b8', '#1e4878'];
  function spikeFx(x, y, ang, R, half) { const sp = [], n = Math.round(9 + 6 * R), D = .7;
    for (let i = 0; i < n; i++) { const d = .5 + Math.sqrt(Math.random()) * (R - .5), a = ang + rnd(half, -half) * Math.min(1, d / 1.2 + .3);
      sp.push({ dx: Math.cos(a) * d, dy: Math.sin(a) * d, del: d / R * .14, h: rnd(15, 8) * (1.1 - d / R * .45), w: rnd(1.8, 1.1) }); }
    sp.sort((A, B) => A.dx + A.dy - B.dx - B.dy);
    const lean = (Math.cos(ang) - Math.sin(ang)) * .35;
    return { x, y, upd(f) { return f.t < D + .2; },
      light(f) { LW.Light.add(x + Math.cos(ang) * R * .5, y + Math.sin(ang) * R * .5, .4, 26 + R * 10, '#8fd8f8', .8 * Math.max(0, 1 - f.t / D)); },
      ground(f, ctx) { for (const s of sp) { const u = (f.t - s.del) / D; if (u <= 0 || u >= 1) continue; const [sx, sy] = LW.World.w2s(x + s.dx, y + s.dy); ctx.globalAlpha = .4 * (1 - u); LW.ell(ctx, Math.round(sx), Math.round(sy), Math.round(3 * s.w + 1), Math.round(1.5 * s.w + .5), '#bfeeff'); } ctx.globalAlpha = 1; },
      over(f, ctx) { for (const s of sp) { const u = (f.t - s.del) / D; if (u <= 0 || u >= 1) continue;
          const grow = Math.min(1, u * 7), shrink = u > .6 ? 1 - (u - .6) / .4 : 1, h = Math.max(1, Math.round(s.h * grow * (.4 + .6 * shrink))), [sx, sy] = LW.World.w2s(x + s.dx, y + s.dy), X = Math.round(sx), Y = Math.round(sy);
          ctx.globalAlpha = u > .75 ? 1 - (u - .75) / .25 : 1;
          for (let k = 0; k < h; k++) { const v = k / h, w = Math.max(1, Math.round(s.w * 2 * (1 - v))), cx = Math.round(X + lean * k - w / 2);
            LW.R(cx, Y - k, w, 1, ICE[v > .8 ? 1 : 3]); if (w > 1) LW.R(cx + w - 1, Y - k, 1, 1, ICE[4]); if (v < .7) LW.R(cx, Y - k, 1, 1, ICE[2]); }
          LW.R(Math.round(X + lean * h), Y - h, 1, 1, ICE[0]); }
        ctx.globalAlpha = 1; } }; }
  KIND.cone = (sk, a) => { const p = P(), pr = sk.params, ang = Math.atan2(a.y - p.y, a.x - p.x), R = area(pr.range), hit = K.hit(sk);
    for (const e of C.enemiesIn(p.x, p.y, R)) { if (e.spawnT > 0) continue; let d = Math.atan2(e.y - p.y, e.x - p.x) - ang; d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); if (d <= pr.half + .15) hitE(e, sk, hit, { kx: Math.cos(ang) * (pr.kb || 0) * 10, ky: Math.sin(ang) * (pr.kb || 0) * 10 }); }
    for (let i = 0; i < 9; i++) { const aa = ang + rnd(pr.half, -pr.half), v = rnd(R * 3.2, R * 1.6); G().pt.push({ x: p.x, y: p.y, z: .6, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, vz: rnd(1), l: .3, c: COL[sk.elem][(Math.random() * 3) | 0], g: -2 }); }
    LW.Game.hitProp(p.x + Math.cos(ang) * R * .6, p.y + Math.sin(ang) * R * .6, R * .4); LW.snd('cast'); };
  // Ray burst (ported from the legacy Radiant Burst): `n` light rays shoot out from the witch's chest, the bright inner part
  // retracting outward as they fade, a white core flash, ~1/3 of the rays drawn thick. Drawn above the lighting so it glows.
  const RAYCOL = { fire: ['#f8ec70', '#e8c840', '#fffff0', '#fffbe0'], cold: ['#bfeeff', '#7fc8f0', '#ffffff', '#eefaff'], light: ['#fff6a0', '#f0d860', '#ffffff', '#fffff0'], shadow: ['#d8b0ff', '#a070e0', '#fff0ff', '#f4e8ff'] };
  const rayFx = (elem, n, R, dur = .6) => { const rays = [], k = R / 4.6, col = RAYCOL[elem] || RAYCOL.fire;
    for (let i = 0; i < n; i++) rays.push({ a: i / n * 6.283 + rnd(.14), l: rnd(115, 30) * k, w: Math.random() < .35 });
    return { upd(f) { return f.t < dur; }, light(f) { const p = P(); LW.Light.add(p.x, p.y, 1, 140 * k, col[1], .9 * Math.max(0, 1 - f.t / dur)); },
      over(f, c) { const p = P(), [sx, sy] = LW.World.w2s(p.x, p.y), cx = Math.round(sx), cy = Math.round(sy) - 14, u = f.t / dur;
        for (const r of rays) { const len = r.l * Math.min(1, u * 4), inn = 6 + r.l * Math.max(0, (u - .3) / .7), co = Math.cos(r.a), si = Math.sin(r.a) * .85; if (len <= inn) continue;
          c.fillStyle = u < .4 ? col[0] : col[1]; LW.pline(c, cx + co * inn, cy + si * inn, cx + co * len, cy + si * len);
          if (r.w) { LW.pline(c, cx + co * inn + 1, cy + si * inn, cx + co * len * .8 + 1, cy + si * len * .8); LW.pline(c, cx + co * inn, cy + si * inn + 1, cx + co * len * .8, cy + si * len * .8 + 1); }
          if (u < .5) { c.fillStyle = col[2]; const m = inn + (len - inn) * .6; LW.pline(c, cx + co * inn, cy + si * inn, cx + co * m, cy + si * m); } }
        if (u < .7) { c.globalAlpha = .85 * (1 - u / .7); LW.disc(c, cx, cy, Math.round(20 * k * (1 - u * .6)), col[3]); c.globalAlpha = 1; } } }; };
  KIND.nova = (sk) => { const p = P(), pr = sk.params, R = area(pr.r), n = pr.pulses || 1;
    const pulse = () => { const hit = K.hit(sk); if (pr.rays) C.addFx(rayFx(sk.elem, pr.rays, R, pr.rayDur)); else C.addFx(C.ringFx(p.x, p.y, R, COL[sk.elem][1], .4)); C.part(p.x, p.y, .5, 26, COL[sk.elem], R * 1.6, .5); aoeS(p.x, p.y, R, sk, hit, { kb: pr.kb || 0 });
      if (pr.clearProj) { const g = G(); g.pr = g.pr.filter(q => q.friendly || Math.hypot(q.x - p.x, q.y - p.y) > R); }
      if (pr.shake) C.shake(pr.shake); flash(pr.flash); LW.snd(sk.elem === 'cold' ? 'ice' : 'nova'); };
    pulse(); for (let i = 1; i < n; i++) K.active.push({ t: i * (pr.gap || .5), fn: pulse }); };
  // where a blink would land: { dx, dy, x0, y0, lx, ly }. Shared by the blink itself and KIND.blink.can (the dry run K.cast does first).
  const blinkLand = (sk, a) => { const p = P(), pr = sk.params, g = G(); let dx = p.mvx, dy = p.mvy;
    // mouse play: always toward the cursor (never toward the auto-target enemy). Touch / gamepad: movement direction, else aim.
    // auto-cast: an escape, straight AWAY from the nearest enemy (the cursor usually sits on whatever you are fighting)
    const m = LW.mouse, cl = Math.hypot(g.aim.x - p.x, g.aim.y - p.y), near = K.autoNow && K.autoTarget(4);
    if (near) { const l = Math.hypot(p.x - near.x, p.y - near.y) || 1; dx = (p.x - near.x) / l; dy = (p.y - near.y) / l; }
    else if (!m.touch && LW.joy.id === null && cl > .3) { dx = (g.aim.x - p.x) / cl; dy = (g.aim.y - p.y) / cl; }
    else if (!p.moving) { const l = Math.hypot(a.x - p.x, a.y - p.y) || 1; dx = (a.x - p.x) / l; dy = (a.y - p.y) / l; }
    if (C.phantom) { const l = Math.hypot(a.x - p.x, a.y - p.y) || 1; dx = (a.x - p.x) / l; dy = (a.y - p.y) / l; }   // another player's blink (online): toward where they landed
    const x0 = p.x, y0 = p.y;
    // the blink passes THROUGH decorations (props, low clutter, rocks) and over ledges (cliff feet between terraces): scan the line,
    // stopping only at real walls / void / pits, and land on the furthest spot along it where the witch can stand. If that gets
    // nowhere (a wall right ahead), fall back to the old slide along the wall.
    const Z = LW.World.cur, hard = (x, y) => { const k = Z.kindAt(x, y); return k === 'wall' || k === 'void' || (k === 'pit' && Z.col(x, y) > 0); };   // shallow walkable pits are ground
    let lx = null, ly = null; for (let s = .1; s <= pr.dist + 1e-6; s += .1) { const x = x0 + dx * s, y = y0 + dy * s;
      if (hard(x, y) || hard(x - dy * .2, y + dx * .2) || hard(x + dy * .2, y - dx * .2)) break;   // no squeezing between diagonal wall corners
      if (!Z.blocked(x, y, .28)) { lx = x; ly = y; } }
    const sl = { x: x0, y: y0 }; for (let k = 0; k < pr.dist / .2; k++) if (!C.moveEnt(sl, dx * .2, dy * .2, .28)) break;
    if (lx === null || Math.hypot(sl.x - x0, sl.y - y0) > Math.hypot(lx - x0, ly - y0)) { lx = sl.x; ly = sl.y; }
    return { dx, dy, x0, y0, lx, ly }; };
  KIND.blink = (sk, a) => { const p = P(), pr = sk.params, { x0, y0, lx, ly } = blinkLand(sk, a), hit = sk.dmg ? K.hit(sk) : null; p.inv = Math.max(p.inv, pr.inv || .4);
    const steps = Math.max(1, Math.round(Math.hypot(lx - x0, ly - y0) / .2)); for (let k = 0; k <= steps; k++) C.part(x0 + (lx - x0) * k / steps, y0 + (ly - y0) * k / steps, .7, 2, COL.cold, 1, .4);
    p.x = lx; p.y = ly;
    if (hit) { aoeS(x0, y0, area(pr.r || 1.5), sk, hit); aoeS(p.x, p.y, area(pr.r || 1.5), sk, hit); } LW.snd('blink'); };
  // a blink that would barely move her (a wall right ahead) is not cast at all: no mana, no cooldown (K.cast asks before anything)
  const BLINK_MIN = 1;   // tiles
  KIND.blink.can = (sk, a) => { if (C.phantom) return true; const { x0, y0, lx, ly } = blinkLand(sk, a); return Math.hypot(lx - x0, ly - y0) >= Math.min(BLINK_MIN, sk.params.dist * .5); };
  KIND.heal = (sk) => { const p = P(), pr = sk.params; C.heal(p.st.maxLife * pr.pct); if (pr.regen) p.regenBuf = { per: p.st.maxLife * pr.regen / pr.dur, t: pr.dur };
    if (pr.cleanse) { p.chill = 0; p.burn = 0; } C.part(p.x, p.y, .6, 20, COL.gold, 1.5, .8, -3); LW.snd('heal'); };
  KIND.target = (sk, a) => { const p = P(), pr = sk.params, R = area(pr.r), n = pr.count || 1;
    let tx = a.x, ty = a.y; const l = Math.hypot(tx - p.x, ty - p.y); if (l > LW.Bal.REACH) { tx = p.x + (tx - p.x) / l * LW.Bal.REACH; ty = p.y + (ty - p.y) / l * LW.Bal.REACH; }
    // each strike: a comet falls from the sky onto (x,y) (its shadow grows on the ground - no hitbox circle), then explodes
    const strike = (x, y) => { C.addFx(cometFx(x, y, R, sk.elem, pr.delay, () => { const hit = K.hit(sk); aoeS(x, y, R, sk, hit, { kb: pr.kb || 0 });
      C.addFx(explodeFx(x, y, R, sk.elem)); C.addFx(scorchFx(x, y, R)); const k = R / 2.3; C.part(x, y, .3, Math.round(26 * k), COL[sk.elem], 4.5 * k, .8, 6);
      if (pr.shake) C.shake(pr.shake * Math.min(1.6, k)); flash(.35); LW.snd('boom'); })); };
    strike(tx, ty); for (let i = 1; i < n; i++) K.active.push({ t: i * (pr.gap || .2), fn: () => strike(tx + rnd(pr.scatter || 1, -(pr.scatter || 1)), ty + rnd(pr.scatter || 1, -(pr.scatter || 1))) });
    LW.snd('cast'); };
  // ---- comet / explosion art. Everything is sized from the real radius R (tiles), so area bonuses grow the whole effect.
  //  1 tile of radius = 22.6 px across the iso ellipse, 11.3 px down.
  const RAMP = { fire: ['#ffffff', '#fff6c8', '#ffe070', '#ffb040', '#ff7a28', '#d84a1c', '#7a3424', '#4e3a36', '#3c3438', '#2c2a30'],
    cold: ['#ffffff', '#eefaff', '#c8f0ff', '#90d8f8', '#60b0e8', '#4080c8', '#305890', '#283c60', '#22283c', '#1c1c28'],
    light: ['#ffffff', '#fffff0', '#fff8a0', '#f8e060', '#e8c040', '#c09030', '#806020', '#4a3a20', '#30282a', '#222028'],
    shadow: ['#ffffff', '#f4e8ff', '#d8b8ff', '#b088f0', '#8858d8', '#6038a8', '#402878', '#2c2050', '#221c34', '#1a1824'] };
  const ease = u => 1 - (1 - u) * (1 - u);
  function cometFx(x, y, R, elem, delay, onLand) { const ramp = RAMP[elem] || RAMP.fire, k = Math.sqrt(R / 2.3), trail = [];
    // falls along a fixed diagonal from up-right; head z = height in tiles
    const pos = u => { const [sx, sy] = LW.World.w2s(x, y, (1 - u) * 10); return [sx + (1 - u) * 70, sy]; };
    return { x, y, upd(f, dt) { if (f.t >= delay) { onLand(); return false; } const u = f.t / delay, [hx, hy] = pos(u);
        trail.unshift({ x: hx + rnd(1.5, -1.5), y: hy + rnd(1.5, -1.5), a: 0 }); for (const q of trail) q.a += dt; while (trail.length && trail[trail.length - 1].a > .42) trail.pop(); return true; },
      ground(f, ctx) { const u = f.t / delay, [sx, sy] = LW.World.w2s(x, y); ctx.globalAlpha = .18 + .3 * u; LW.ell(ctx, sx, sy, Math.round(R * 22.6 * .45 * ease(u)), Math.round(R * 11.3 * .45 * ease(u)), '#120408');
        ctx.globalAlpha = .25 * u; LW.ell(ctx, sx, sy, Math.round(R * 22.6 * .22 * u), Math.round(R * 11.3 * .22 * u), ramp[4]); ctx.globalAlpha = 1; },
      light(f) { const u = f.t / delay; LW.Light.add(x, y, (1 - u) * 10, 60 * k, ramp[3], .8); },
      over(f, ctx) { const u = f.t / delay, [hx, hy] = pos(u), hr = Math.round((4 + 3 * u) * k);
        for (let i = trail.length - 1; i >= 0; i--) { const q = trail[i], a = q.a / .42, r = Math.max(1, Math.round(hr * (1 - a) * 1.1)); ctx.globalAlpha = a > .6 ? 1 - (a - .6) / .4 : 1; LW.disc(ctx, Math.round(q.x), Math.round(q.y), r, ramp[Math.min(9, 3 + Math.floor(a * 7))]); }
        ctx.globalAlpha = 1; LW.disc(ctx, Math.round(hx), Math.round(hy), hr + 1, ramp[5]); LW.disc(ctx, Math.round(hx), Math.round(hy), hr, ramp[3]); LW.disc(ctx, Math.round(hx - 1), Math.round(hy - 1), Math.max(1, hr - 2), ramp[1]); } }; }
  // billowing fireball: puffs spawn in a wave from the centre outward, swell, rise and cool white -> yellow -> orange -> red -> smoke
  function explodeFx(x, y, R, elem) { const ramp = RAMP[elem] || RAMP.fire, k = R / 2.3, puffs = [], tongues = [], n = Math.round(22 + 16 * k), D = 1.15, ks = Math.pow(k, .8);
    for (let i = 0; i < n; i++) { const a = rnd(6.283), d = Math.sqrt(Math.random()) * R * .8;
      puffs.push({ dx: Math.cos(a) * d, dy: Math.sin(a) * d, del: d / R * .18 + rnd(.05), life: rnd(.7, .4), r: rnd(7, 3.5) * ks, rise: rnd(20, 4) * Math.pow(k, .7) }); }
    for (let i = 0; i < Math.round(6 + 3 * k); i++) puffs.push({ dx: rnd(.2, -.2) * R, dy: rnd(.2, -.2) * R, del: .1 + i * .06, life: rnd(1, .7), r: rnd(7, 4.5) * ks, rise: (26 + i * 8) * Math.pow(k, .7), smoke: 1 });   // smoke column
    for (let i = 0; i < Math.round(10 + 8 * k); i++) { const a = rnd(6.283), d = Math.sqrt(Math.random()) * R * .6; tongues.push({ dx: Math.cos(a) * d, dy: Math.sin(a) * d, l: rnd(16, 7) * ks, del: .04 + rnd(.1), life: rnd(.32, .18) }); }
    return { x, y, upd(f) { return f.t < D; },
      light(f) { const u = f.t / D; LW.Light.add(x, y, .6, 70 * Math.sqrt(k) + 40, ramp[3], 1.3 * Math.max(0, 1 - u * 1.3)); },
      over(f, ctx) { const t = f.t, [sx, sy] = LW.World.w2s(x, y), W2 = LW.World.w2s;
        // impact flash (additive)
        if (t < .12) { const u = t / .12, e = (.15 + .3 * ease(u)); ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = (1 - u) * .45; LW.ell(ctx, sx, sy - 3, Math.round(R * 22.6 * e * 1.4), Math.round(R * 11.3 * e * 1.4 + 2), ramp[3]);
          ctx.globalAlpha = (1 - u) * .7; LW.ell(ctx, sx, sy - 3, Math.round(R * 22.6 * e), Math.round(R * 11.3 * e + 2), ramp[2]);
          ctx.globalAlpha = 1 - u; LW.ell(ctx, sx, sy - 4, Math.round(R * 22.6 * e * .45), Math.round(R * 11.3 * e * .45 + 2), ramp[0]); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
        const live = puffs.map(q => ({ q, a: (t - q.del) / q.life })).filter(o => o.a > 0 && o.a < 1).sort((A, B) => (A.q.smoke ? -1 : 0) - (B.q.smoke ? -1 : 0) || A.q.dy + A.q.dx - B.q.dy - B.q.dx);
        for (const { q, a } of live) { const [px, py] = W2(x + q.dx, y + q.dy), r = Math.max(1, Math.round(q.r * ease(Math.min(1, a * 2.8)) * (q.smoke ? 1 + .6 * a : a < .5 ? 1 : 1.25 - .5 * a))), X = Math.round(px), Y = Math.round(py - q.rise * ease(a) - 3);
          const ci = Math.min(8, Math.floor((q.smoke ? .55 + a * .45 : a * .95) * 10)), hot = ci <= 3;
          ctx.globalAlpha = (a > .6 ? 1 - (a - .6) / .4 : 1) * (q.smoke || ci >= 6 ? .7 : 1);
          if (hot) ctx.globalCompositeOperation = 'lighter';
          LW.disc(ctx, X + Math.round(r * .15), Y + Math.round(r * .2), r, ramp[Math.min(9, ci + 2)]);   // shadowed underside
          LW.disc(ctx, X, Y, Math.max(1, Math.round(r * .82)), ramp[Math.min(9, ci + 1)]);                 // body
          if (r > 2) LW.disc(ctx, X - Math.round(r * .25), Y - Math.round(r * .3), Math.max(1, Math.round(r * .42)), ramp[ci]);   // lit top
          ctx.globalCompositeOperation = 'source-over'; }
        // flame tongues licking upward early on
        ctx.globalCompositeOperation = 'lighter';
        for (const g of tongues) { const a = (t - g.del) / g.life; if (a <= 0 || a >= 1) continue; const [px, py] = W2(x + g.dx, y + g.dy), X = Math.round(px), l = g.l * ease(a), y0 = Math.round(py - 2 - a * g.l * .5);
          ctx.globalAlpha = (1 - a) * .9; LW.R(X - 1, y0 - l, 3, l, ramp[4]); LW.R(X, y0 - l * .8, 1, l * .8, ramp[2]); LW.R(X - 1, y0 - l * .35, 3, l * .35, ramp[1]); }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } }; }
  K.fx = { comet: (...a) => cometFx(...a), explode: (...a) => explodeFx(...a), scorch: (...a) => scorchFx(...a), rays: (...a) => rayFx(...a) };   // for previews / debugging
  // lingering scorch with dying embers
  function scorchFx(x, y, R) { const D = 3.2, em = []; for (let i = 0; i < Math.round(10 * R); i++) { const a = rnd(6.283), d = Math.sqrt(Math.random()) * R * .7; em.push({ dx: Math.cos(a) * d, dy: Math.sin(a) * d, l: rnd(D, D * .3), ph: rnd(6) }); }
    return { x, y, upd(f) { return f.t < D; }, ground(f, ctx) { const u = f.t / D, [sx, sy] = LW.World.w2s(x, y); ctx.globalAlpha = .45 * (1 - u); LW.ell(ctx, sx, sy, Math.round(R * 22.6 * .62), Math.round(R * 11.3 * .62), '#140806');
        ctx.globalAlpha = .35 * (1 - u); LW.ell(ctx, sx, sy, Math.round(R * 22.6 * .35), Math.round(R * 11.3 * .35), '#0a0404'); ctx.globalAlpha = 1;
        for (const e of em) { if (f.t > e.l) continue; const [ex, ey] = LW.World.w2s(x + e.dx, y + e.dy), b = Math.sin(f.t * 9 + e.ph) > 0; LW.R(ex, ey, 1, 1, f.t < e.l * .5 ? (b ? '#ffd060' : '#ff8030') : (b ? '#ff6020' : '#a02810')); } } }; }
  KIND.arc = (sk, a) => { const p = P(), pr = sk.params; let t = nearestTo(a.x, a.y, 3); if (!t || Math.hypot(t.x - p.x, t.y - p.y) > pr.range) t = K.autoTarget(pr.range); if (!t) return false;
    const seen = new Set(); let src = { x: p.x, y: p.y }, mult = 1, hit = K.hit(sk); const pts = [[p.x, p.y]];
    for (let i = 0; i <= pr.chain + (raw().chain || 0) && t; i++) { seen.add(t); hitE(t, sk, hit, { mult }); pts.push([t.x, t.y]); mult *= pr.falloff; src = t; t = nearestTo(src.x, src.y, pr.jump, seen); }
    C.addFx({ pts, dur: .25, over(f, ctx) { for (let i = 1; i < f.pts.length; i++) bolt(ctx, f.pts[i - 1], f.pts[i], COL.light); }, light(f) { for (const q of f.pts) LW.Light.add(q[0], q[1], .6, 30, '#f8ec70', .6); } });
    LW.snd('zap'); };
  K.bolt = (...v) => bolt(...v);   // (online: another player's beam, js/net.js)
  function bolt(ctx, a, b, c) { const [x0, y0] = LW.World.w2s(a[0], a[1], .7), [x1, y1] = LW.World.w2s(b[0], b[1], .7); let px = x0, py = y0; const n = 6; for (let i = 1; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u + (i < n ? rnd(4, -4) : 0), y = y0 + (y1 - y0) * u + (i < n ? rnd(4, -4) : 0); LW.pline(ctx, px, py, x, y, c[i & 1 ? 0 : 1]); px = x; py = y; } }
  K.bolt = bolt;
  // Shard Vortex: every cast adds one stack (own timer) of `per` icicles; at `max` the oldest stack is replaced
  KIND.vortex = (sk) => { const pr = sk.params, p = P(); let v = K.vortex; if (!v || v.sk.id !== sk.id) v = K.vortex = { sk, a: 0, acc: 0, st: [] };
    const ics = []; for (let i = 0; i < pr.per; i++) ics.push({ ph: rnd(6.283), rr: rnd(1, .45), z: rnd(1.1, .45), sp: rnd(1.25, .8), bob: rnd(6.283) });
    v.st.push({ t: dur(pr.dur), age: 0, ics }); while (v.st.length > pr.max) v.st.shift();
    C.part(p.x, p.y, .7, 8, COL.cold, 2.5, .4); LW.snd('ice'); };
  K.vortexStacks = () => K.vortex ? K.vortex.st.length : 0;
  KIND.zone = (sk, a) => { const p = P(), pr = sk.params; let tx = a.x, ty = a.y; const l = Math.hypot(tx - p.x, ty - p.y); if (l > LW.Bal.REACH) { tx = p.x + (tx - p.x) / l * LW.Bal.REACH; ty = p.y + (ty - p.y) / l * LW.Bal.REACH; }
    const hit = K.hit(sk), R = area(pr.r);
    C.addFx(Object.assign({ skId: sk.id, x: tx, y: ty, r: R, dur: dur(pr.dur), tick: pr.tick, acc: 0, col: COL[sk.elem][1] }, {
      upd(f, dt) { f.acc += dt; for (const e of C.enemiesIn(f.x, f.y, f.r)) { if (pr.slow) { e.st.chill = Math.max(e.st.chill, .3); e.chillAmt = Math.max(e.chillAmt || 0, pr.slow); } }
        if (f.acc >= f.tick) { f.acc -= f.tick; for (const e of C.enemiesIn(f.x, f.y, f.r)) if (e.spawnT <= 0) hitE(e, sk, hit, { mult: f.tick, quiet: Math.random() < .5 }); } return f.t < f.dur; },
      ground(f, ctx) { const fade = Math.min(1, (f.dur - f.t) * 2, f.t * 4), [sx, sy] = LW.World.w2s(f.x, f.y); ctx.globalAlpha = .25 * fade; LW.ell(ctx, sx, sy, Math.round(f.r * 22.6), Math.round(f.r * 11.3), f.col); ctx.globalAlpha = fade; C.isoRing(ctx, f.x, f.y, f.r, COL[sk.elem][0], 2); ctx.globalAlpha = 1; if (Math.random() < .6) C.part(f.x + rnd(f.r, -f.r) * .7, f.y + rnd(f.r, -f.r) * .7, 0, 1, COL[sk.elem], .5, .6, -2); },
      light(f) { LW.Light.add(f.x, f.y, .3, f.r * 28, f.col, .4); } }));
    LW.snd('dark'); };
  KIND.beam = (sk, a) => { const pr = sk.params; let t = nearestTo(a.x, a.y, 3); const p = P(); if (!t || Math.hypot(t.x - p.x, t.y - p.y) > pr.range) t = K.autoTarget(pr.range); if (!t) return false;
    K.beam = { sk, t: dur(pr.dur), tgt: t, acc: 0 }; LW.snd('dark'); };
  KIND.buff = (sk) => { const p = P(), pr = sk.params;
    if (pr.lifeCost) { const c = Math.min(p.hp - 1, p.hp * pr.lifeCost); p.hp -= c; C.text(p.x, p.y, '-' + Math.round(c), '#c82838'); }
    p.buffs = p.buffs.filter(b => b.id !== sk.id); const b = { id: sk.id, t: dur(pr.dur), max: dur(pr.dur), stats: pr.stats || {}, onHitChill: !!pr.onHitChill };
    p.buffs.push(b); LW.Game.recalc(); if (pr.barrier) p.barrier = p.st.maxLife * pr.barrier; if (pr.refillWard) p.ward = p.st.maxWard;
    C.addFx(C.ringFx(p.x, p.y, 1.4, COL[sk.elem][1], .5)); LW.snd('heal'); };

  // ---------------------------------------------------------- casting
  // cast(slot, auto) -> bool (true if the skill went off). On failure K.why = 'lock' | 'cd' | 'mana' | 'life' | 'target' | 'reserve' | 'blocked'.
  // Timers: p.lockT = a mana skill's cast time (blocks everything); p.castT = the primary's shot recovery (blocks only the primary).
  // movement skills (tag 'move': blink, and any later ones) ignore the cast lock and cancel it, so they always go off at once
  K.isMove = sk => !!sk && (sk.tags || []).includes('move');
  // which skills Twice Told / Echo Bell repeat: damage casts only (no buffs, heals, summons, curses, rifts, clones, channels)
  const NOECHO = { buff: 1, heal: 1, minion: 1, clone: 1, curse: 1, rift: 1, channel: 1 };   // channels: the START never echoes; their release does (js/skills_more.js chanRelease)
  K.echoes = sk => !NOECHO[sk.kind] && !(sk.tags || []).includes('move');
  K.cast = (slot, auto) => {
    const g = G(), p = g.p, id = p.bar[slot]; K.why = null; if (!id || !K.known(id)) return false; const sk = Object.assign({ id }, S[id]);
    if ((p.cd[id] || 0) > 0) { K.why = 'cd'; return false; }
    const mv = K.isMove(sk); if (!mv && (p.lockT || 0) > 0) { K.why = 'lock'; return false; }   // movement skills cut through any cast lock
    if (sk.primary && (p.castT || 0) > 0) { K.why = 'lock'; return false; }   // a primary keeps its own shot rhythm in whichever slot it sits
    if (C.frozen(p)) { K.why = 'frozen'; return false; }
    const free = LW.TreeFx && LW.TreeFx.isFree(sk), cost = free ? 0 : K.cost(sk), blood = raw().ks_bloodMagic;   // Candlemass: every 4th mana skill is free
    if (auto && cost && !blood && p.mp < cost + p.st.maxMana * .3) { K.why = 'reserve'; return false; }   // auto-cast keeps 30% of the pool in reserve
    if (cost) { if (blood) { if (p.hp - cost < 1) { K.why = 'life'; if (!auto) say(LW.t('msg.noLife'), '#e05a5a'); return false; } } else if (p.mp < cost) { K.why = 'mana'; if (!auto) say(LW.t('msg.noMana'), '#7fb8f0'); return false; } }
    const a = auto && KIND[sk.kind].autoAim ? KIND[sk.kind].autoAim(sk) : K.aimPoint(auto); K.autoNow = !!auto; K.castSlot = slot;   // autoAim: a kind that picks its own auto-cast spot (rifts)
    if (KIND[sk.kind].can && !KIND[sk.kind].can(sk, a)) { K.why = 'blocked'; return false; }   // e.g. a blink into a wall: nothing spent, no cooldown
    if (mv && K.chan && K.chanRelease) K.chanRelease();   // blinking out of a channel lets it go off first
    if (KIND[sk.kind](sk, a) === false) { K.why = 'target'; return false; }
    if (cost) { if (blood) p.hp = Math.max(1, p.hp - cost); else p.mp -= cost; }
    if (mv) { p.lockT = 0; p.castT = 0; K.buf = null; }   // a movement skill cancels the spell being cast (and any queued press): you move NOW
    else if (!sk.primary && sk.cast) p.lockT = sk.cast / p.st.castMult;
    if (sk.primary) p.castT = (sk.cast || Bal.PRIMARY_CAST) / p.st.castMult;
    if (!sk.primary) { if (sk.cd) p.cd[id] = K.cdOf(sk); if (raw().ks_echo && K.echoes(sk)) for (let i = 1; i <= +raw().ks_echo; i++) K.echo.push({ t: .35 * i, sk, a, mouse: G().aimMouse }); }   // each ks_echo source (tree, Echo Bell) adds a repeat
    if (LW.TreeFx) LW.TreeFx.onCast(sk);   // spends Static / the Blood Oath store, counts Candlemass casts
    for (const h of K.hooks.cast) h(sk, a, slot);   // shadow clones re-cast it
    p.cast = .2; const dx = a.x - p.x, dy = a.y - p.y; LW.Game.faceTo(dx, dy);
    if (sk.primary) { const l = Math.hypot(dx, dy); if (l > .01) K.lastShot = { x: dx / l, y: dy / l, tx: a.x, ty: a.y, t: g.t }; }   // what you are shooting at (auto rifts open between you and it)
    return true;
  };
  // throttled floating text over the witch explaining why a manual cast failed
  const say = (s, c) => { const p = P(); if (p.noManaT > 0) return; C.text(p.x, p.y, s, c); p.noManaT = .8; };
  // auto-cast is effect-aware: a lasting effect (storm, orbit, beam, buff, turret, ground zone) is only re-cast when it is about to
  // run out (or its beam lost its target / the zone sits where no enemy is), never spammed while it is still working.
  const ENDING = .25;
  const stillUp = (sk) => { const p = P();
    if (sk.kind === 'vortex') { const v = K.vortex; return !!v && v.sk.id === sk.id && v.st.length >= sk.params.max && v.st[0].t > 1; }   // keep stacking until full, then top up as the oldest fades
    if (sk.kind === 'beam') return K.beam && K.beam.sk.id === sk.id && K.beam.t > ENDING && K.beam.tgt && !K.beam.tgt.dead;
    if (sk.kind === 'buff') return p.buffs.some(b => b.id === sk.id && b.t > ENDING);
    if (sk.kind === 'zone') { const near = K.autoTarget(7); return G().fx.some(f => f.skId === sk.id && f.dur - f.t > ENDING && near && Math.hypot(near.x - f.x, near.y - f.y) < f.r); }
    return false; };
  const wantAuto = (sk) => { const p = P(), near = K.autoTarget(7), R = K.auto[sk.kind];
    if (R) return R(sk, near);   // the newer kinds decide for themselves (js/skills_more.js, js/minions.js)
    if (stillUp(sk)) return false;
    if (sk.kind === 'heal') return p.hp < p.st.maxLife * .6;
    if (sk.kind === 'blink') return !!near && Math.hypot(near.x - p.x, near.y - p.y) < 1.6;
    if (sk.kind === 'buff') return !!near && (!sk.params.lifeCost || p.hp > p.st.maxLife * .6);
    if (sk.kind === 'nova') return !!near && Math.hypot(near.x - p.x, near.y - p.y) < area(sk.params.r) * .9;
    return !!near; };

  // ---------------------------------------------------------- per-frame
  K.update = dt => {
    const g = G(), p = g.p, st = p && p.st; if (!p || g.mode !== 'play' || p.ghost) return;   // ghost: fell online, waiting for a revive
    for (const id in p.cd) if (p.cd[id] > 0) p.cd[id] -= dt;
    p.noManaT = Math.max(0, (p.noManaT || 0) - dt);
    const cdt = C.frozen(p) ? 0 : dt * C.chillMult(p); p.castT = (p.castT || 0) - cdt; p.lockT = (p.lockT || 0) - cdt;   // chill slows casting; a freeze stops it
    // mana skills (held input, touch-held, or auto-cast). A fresh press that can't go off yet (another spell still casting, or a
    // utility cooldown about to end) is buffered for .6 s; any other failure says why.
    const prev = K.prevHeld || (K.prevHeld = []);
    if (K.buf && (K.buf.t -= dt) <= 0) K.buf = null;
    // auto-cast first: while a spell is held down (spammed), an auto-cast lasting skill that is running out (clone, buff, curse, storm...)
    // still gets its turn the moment the cast lock ends -- otherwise a held spell in an earlier slot starves it forever
    if (!g.ui && (p.lockT || 0) <= 0 && !K.chan) { let anyHeld = false; for (let s = 1; s < 6; s++) if (K.held(K.bind(s)) || g.touchSlot === s) { anyHeld = true; break; }
      if (anyHeld) for (let s = 1; s < 6; s++) { const id = p.bar[s]; if (!id || !K.known(id) || !LW.opts.autoCast[id] || K.held(K.bind(s)) || g.touchSlot === s || (p.cd[id] || 0) > 0) continue;
        const sk = Object.assign({ id }, S[id]); if (!K.isMove(sk) && wantAuto(sk) && K.cast(s, true)) break; } }
    if (!g.ui) for (let s = 1; s < 6; s++) { const id = p.bar[s], held = K.held(K.bind(s)) || g.touchSlot === s, press = held && !prev[s]; prev[s] = held;
      if (K.chanHold === s) { if (held) continue; K.chanHold = null; }   // a released channel (blinked out of, ran dry) needs the key let go before it can start again
      if (!id || !K.known(id)) { if (press) say(LW.t(id && S[id] ? 'skillUi.unlock' : 'msg.emptySlot', { n: id && S[id] && S[id].unlock }), U().dim); continue; }
      if (held || (K.buf && K.buf.s === s)) { if (K.cast(s, false)) { if (K.buf && K.buf.s === s) K.buf = null; continue; }
        if (press) { if (K.why === 'lock' || K.why === 'frozen' || (K.why === 'cd' && p.cd[id] < .6)) K.buf = { s, t: .6 }; else if (K.why === 'cd') say(LW.t('msg.notReady', { t: p.cd[id].toFixed(1) }), U().dim); else if (K.why === 'target') say(LW.t('msg.noTarget'), U().dim); else if (K.why === 'life') say(LW.t('msg.noLife'), U().red); } }
      else if (LW.opts.autoCast[id] && (p.cd[id] || 0) <= 0 && wantAuto(Object.assign({ id }, S[id]))) K.cast(s, true); }
    else prev.length = 0;
    // slot 0 (LMB, auto-fire): any skill since 2026-12-02. A primary there fills every gap between spells (free); any other skill is
    // held like the other slots, and auto-fire casts it by the same effect-aware rules as auto-cast
    const prim = p.bar[0] && S[p.bar[0]];
    if (prim && K.known(p.bar[0]) && (p.castT <= 0 || !prim.primary) && p.lockT <= 0 && !K.buf && !g.ui && !g.noFire) {
      const hold = K.held(K.bind(0)), want = hold || (LW.opts.autoFire && (prim.primary ? K.autoTarget(9) : (p.cd[p.bar[0]] || 0) <= 0 && wantAuto(Object.assign({ id: p.bar[0] }, prim))));
      if (want) K.cast(0, !hold);
    }
    // timers
    for (let i = K.active.length - 1; i >= 0; i--) { const a = K.active[i]; a.t -= dt; if (a.t <= 0) { K.active.splice(i, 1); if (a.ph) C.asPhantom(a.ph, a.fn); else a.fn(); } }   // a.ph: another player's spell re-run for its look (online)
    for (let i = K.echo.length - 1; i >= 0; i--) { const e = K.echo[i]; e.t -= dt; if (e.t <= 0) { K.echo.splice(i, 1); KIND[e.sk.kind](e.sk, e.mouse ? { x: g.aim.x, y: g.aim.y } : K.aimPoint()); } }   // a mouse-aimed cast echoes at the cursor even after the button is let go
    // buffs
    let changed = false; for (let i = p.buffs.length - 1; i >= 0; i--) { const b = p.buffs[i]; b.t -= dt; if (b.t <= 0) { p.buffs.splice(i, 1); changed = true; if (S[b.id] && S[b.id].params.barrier) p.barrier = 0; } }
    if (changed) LW.Game.recalc();
    if (p.regenBuf) { p.regenBuf.t -= dt; C.heal(p.regenBuf.per * dt, true); if (p.regenBuf.t <= 0) p.regenBuf = null; }
    // vortex: stacks tick down on their own; one area hit per tick x live stacks
    const vx = K.vortex; if (vx) { const pr = vx.sk.params; vx.a += pr.spin * dt;
      for (let i = vx.st.length - 1; i >= 0; i--) { const s = vx.st[i]; s.t -= dt; s.age += dt; if (s.t <= 0) vx.st.splice(i, 1); }
      if (!vx.st.length) K.vortex = null;
      else { vx.acc += dt; if (vx.acc >= pr.tick) { vx.acc -= pr.tick; const R = area(pr.r), n = vx.st.length, hit = K.hit(vx.sk);
          for (const e of C.enemiesIn(p.x, p.y, R)) { if (e.spawnT > 0) continue; const l = Math.hypot(e.x - p.x, e.y - p.y) || 1;
            hitE(e, vx.sk, hit, { mult: n, kx: (-(e.y - p.y) / l + (e.x - p.x) / l * .4) * pr.kb, ky: ((e.x - p.x) / l + (e.y - p.y) / l * .4) * pr.kb, quiet: Math.random() < .4 }); }
          LW.Game.hitProp(p.x, p.y, R); }
        if (g.pt.length < 600) for (const s of vx.st) if (Math.random() < .15) { const ic = s.ics[0], [x, y] = vortexPos(vx, s, ic, p); g.pt.push({ x, y, z: ic.z, vx: 0, vy: 0, vz: -.3, l: .3, c: COL.cold[(Math.random() * 2) | 0], g: 0 }); } } }
    // beam
    const bm = K.beam; if (bm) { bm.t -= dt; const pr = bm.sk.params; let t = bm.tgt;
      if (!t || t.dead || Math.hypot(t.x - p.x, t.y - p.y) > pr.range * 1.3) t = bm.tgt = K.autoTarget(pr.range);
      if (t) { bm.acc += dt; while (bm.acc >= pr.tick) { bm.acc -= pr.tick; hitE(t, bm.sk, K.hit(bm.sk), { quiet: true }); } }
      if (bm.t <= 0) K.beam = null; }
    for (const h of K.hooks.update) h(dt);
  };
  K.reset = () => { K.active = []; K.echo = []; K.vortex = null; K.beam = null; for (const h of K.hooks.reset) h(); };

  // ---------------------------------------------------------- drawing (registered as kernel hooks)
  // icicle position: fresh icicles fly out from the witch, fading ones drift outward and drop
  function vortexPos(v, s, ic, p) { const R = area(v.sk.params.r), out = Math.min(1, s.age * 4), a = v.a * ic.sp + ic.ph, rr = R * ic.rr * (.92 + .08 * Math.sin(v.a * .7 + ic.bob)) * out * (s.t < .4 ? 1 + (.4 - s.t) : 1);
    return [p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr, a]; }
  // an icicle pointing along its flight: dark underside, 2px body thinning to a white tip, faint ground glint below
  function drawIcicle(ctx, x, y, z, a, fade) { const [sx, sy] = LW.World.w2s(x, y, z), X = Math.round(sx), Y = Math.round(sy), tx = -Math.sin(a), ty = Math.cos(a), ux = (tx - ty) * .7, uy = (tx + ty) * .35, len = 6;
    const [gx, gy] = LW.World.w2s(x, y); ctx.globalAlpha = .35 * fade; LW.R(Math.round(gx) - 1, Math.round(gy), 3, 1, ICE[4]);
    ctx.globalAlpha = fade; LW.pline(ctx, X - ux * len, Y - uy * len + 1, X + ux * len * .5, Y + uy * len * .5 + 1, ICE[5]);
    LW.pline(ctx, X - ux * len, Y - uy * len, X + ux * len * .7, Y + uy * len * .7, ICE[3]); LW.pline(ctx, X - ux * len * .6, Y - uy * len * .6 - 1, X + ux * len * .4, Y + uy * len * .4 - 1, ICE[2]);
    LW.pline(ctx, X - ux * len * .1, Y - uy * len * .1, X + ux * len, Y + uy * len, ICE[1]); LW.R(Math.round(X + ux * len), Math.round(Y + uy * len), 1, 1, ICE[0]); ctx.globalAlpha = 1; }
  // the icicles of vortex v around p (also another player's, online: js/net.js)
  K.vortexDl = (dl, v, p) => { const g = G(); for (const s of v.st) { const fade = s.t < .4 ? s.t / .4 : 1; for (const ic of s.ics) { const [x, y, a] = vortexPos(v, s, ic, p), z = ic.z + Math.sin(g.t * 3 + ic.bob) * .08 - (s.t < .4 ? (.4 - s.t) : 0);
      dl.push({ k: x + y, fn: ctx => drawIcicle(ctx, x, y, z, a, fade) }); } } };
  K.vortexIcicles = per => { const ics = []; for (let i = 0; i < per; i++) ics.push({ ph: rnd(6.283), rr: rnd(1, .45), z: rnd(1.1, .45), sp: rnd(1.25, .8), bob: rnd(6.283) }); return ics; };
  C.hooks.depth.push(dl => { const g = G(), v = K.vortex, p = g.p;
    if (v && p) K.vortexDl(dl, v, p);
    for (const h of K.hooks.draw) h(dl); });
  C.hooks.over.push(ctx => { const g = G(), p = g.p; if (!p) return;
    const bm = K.beam; if (bm && bm.tgt && !bm.tgt.dead) { bolt(ctx, [p.x, p.y], [bm.tgt.x, bm.tgt.y], COL.shadow); }
    if (p.barrier > 0) { const [sx, sy] = LW.World.w2s(p.x, p.y); ctx.globalAlpha = .5; LW.ering(ctx, sx, sy - 14, 13, 17, '#a8e4fc', 2); ctx.globalAlpha = 1; } });
  C.hooks.lights.push(() => { const g = G(), p = g.p; if (!p) return;
    const v = K.vortex; if (v) LW.Light.add(p.x, p.y, .7, 30 + area(v.sk.params.r) * 8 + v.st.length * 3, '#8fd8f8', .25 + v.st.length * .05);
    const bm = K.beam; if (bm && bm.tgt) LW.Light.add(bm.tgt.x, bm.tgt.y, .6, 30, '#b88ae8', .6); });

  // ---------------------------------------------------------- tooltip text
  K.desc = id => { const sk = Object.assign({ id }, S[id]), p = P(), U = LW.UIC, L = [];
    const h = sk.dmg ? K.hit(sk) : null, dm = h ? Math.round(h.min) + '-' + Math.round(h.max) : '';
    L.push({ t: LW.t('skill.' + id + '.name'), c: U.elem[sk.elem] || U.text });
    L.push({ t: LW.t('kind.' + sk.kind) + '  ' + sk.tags.map(t => LW.t('tag.' + t)).join(', '), c: U.dim });
    for (const ln of LW.wrap(LW.t('skill.' + id + '.desc').replace('{dmg}', dm), 40)) L.push({ t: ln, c: U.text });
    if (sk.dmg && LW.has('skillUi.ail.' + sk.elem) && LW.altHeld()) for (const ln of LW.wrap(LW.t('skillUi.ail.' + sk.elem, { b: Bal.AIL.burnChance, s: Bal.AIL.shockChance, sa: Math.round(Bal.AIL.shockAmp * 100), sd: Bal.AIL.shockDur, cs: Math.round(Bal.AIL.chillSlow * 100) }), 40)) L.push({ t: ln, c: U.elem[sk.elem] });   // what this element's ailment does
    if (sk.primary) L.push({ t: LW.t('ui.skills.primary'), c: U.dim });
    if (sk.cast && !sk.primary) L.push({ t: LW.t('skillUi.cast', { v: (Math.round(sk.cast / p.st.castMult * 100) / 100) }), c: U.dim });
    if (sk.cd) L.push({ t: LW.t('skillUi.cd', { v: (Math.round(K.cdOf(sk) * 10) / 10) }), c: U.dim });
    const c = K.cost(sk); if (c) L.push({ t: p.st.raw.ks_bloodMagic ? LW.t('skillUi.life', { v: c }) : LW.t('skillUi.mana', { v: c }), c: U.blue });
    if (sk.unlock > p.lvl) L.push({ t: LW.t('skillUi.unlock', { n: sk.unlock }), c: U.red });
    if (sk.dmg && LW.has('skillUi.ail.' + sk.elem) && !LW.altHeld()) L.push({ t: LW.t('altDetails'), c: U.dim });
    return L; };
})();
