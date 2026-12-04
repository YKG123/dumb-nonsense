'use strict';
// ============================================================ boss moves added for the map rulers (js/data/foes_maps*.js). Loaded after js/boss_moves.js.
//   anchor   (the Diving Bell)  an anchor on a chain hurled along a line, then hauled back: it hits going out AND coming back.
//            {len, mult, n (anchors one after another), gap, speed, elem}
//   bubbles  (the Frothking)    big slow bubbles drift after you and pop where they end (on you, a wall, or when they run out).
//            {n, speed, spread (radians of the fan), life, mult (touching one), pop (pop damage), r (pop radius), elem}
//   lasergrid (Overclock, the Champion, the Director)  lines flicker across the floor around you, then flash: step between them.
//            {n (lines per sweep), gap (tiles between lines), dir 'h' | 'v' | 'x' (both), len, delay, mult, elem, col, waves, wgap}
//   splitter  (the Glacier Heart, the Looking-Glass Queen)  a big shard flies at you and bursts into a ring of small ones where it ends.
//            {n, speed, mult, split (shards per burst), sspeed, smult, spread, elem, col}
//   railway  (the Conductor)    he lays a temporary track through where you stand: chevrons > > > run along it, the horn sounds, and a
//            few seconds later a long train comes through and flattens whatever is on it. He moves on to his next move straight away,
//            so the train lands on top of whatever he does next.  {n (tracks, crossing), len, warn, speed, cars, dmg (fraction of max life)}
//            m.cols: train colours (the Last Carriage: a ghost train)
//   boomerang (the Harvest Kami)  sickles thrown out on a curve that come back to whoever threw them: they cut going out and coming back.
//            {n, spread, len (out distance), speed, curve (turn rate, radians/s), mult, elem, col, gap}
//   rewind   (the Hour Thief)   a clock face shows where he stood `back` seconds ago; he jumps back there, leaves a ring of bolts where he
//            was, and winds back some of the damage you did since (heal, fraction of max life, capped).  {back, windup, ring, heal, elem, col, then}
//   bounce   (the Screensaver)  he flies diagonally and bounces off the walls like an old screensaver, changing colour every bounce;
//            touching him hurts, and when he hits a corner exactly, he bursts.  {dur, speed, mult, corner (bolts), elem}
// Also here: monster TRAILS (def.trail = { cols, life, every }): little dabs left on the floor behind a moving monster (Gallery paintbrushes).
// Map rulers don't speak: these moves shout no lines.
(function () {
  const C = LW.Combat, Bo = LW.Boss, M = Bo.MOVES, rnd = LW.rnd, COL = C.COL;
  const { proj, later, hurt, aimAt } = Bo.H;
  const P = () => LW.G.p;
  // extra particle / projectile colours for the map rulers (the base set lives in js/combat.js)
  if (!COL.brick) COL.brick = ['#ffc0a0', '#ec7050', '#a83226'];
  if (!COL.steam) COL.steam = ['#ffffff', '#e8f0f4', '#a8b8c4'];
  if (!COL.iron) COL.iron = ['#e0e4ec', '#9aa0aa', '#4a4e58'];
  if (!COL.rgb) COL.rgb = ['#ff4060', '#40ff80', '#4080ff'];
  if (!COL.pink) COL.pink = ['#ffe0f8', '#ff70d0', '#a030a0'];
  if (!COL.ink) COL.ink = ['#6a6a90', '#2a2a44', '#0a0a14'];
  if (!COL.sap) COL.sap = ['#ff9080', '#d02020', '#600808'];
  if (!COL.sand) COL.sand = ['#fff0c0', '#e8c070', '#a87830'];
  if (!COL.ghost) COL.ghost = ['#ffd0d0', '#ff3040', '#600010'];

  M.anchor = (e, m) => { const n = m.n || 1, gap = m.gap || .55, len = m.len || 9, sp = m.speed || 13, el = m.elem || 'phys', c = COL[m.col || 'iron'];
    Bo.pose(e, 'crouch', .45);
    for (let k = 0; k < n; k++) later(e, .45 + k * gap, () => { const a = aimAt(e) + (k ? rnd(.25, -.25) : 0), sx = e.x, sy = e.y; LW.snd('swing');
      // out: flies to full length (through walls: it is on a chain), then a second shot hauls it back to where the boss is now
      proj(e, sx, sy, a, sp, m.mult || 1.8, el, { life: len / sp, r: .45, pierce: 9, wallPass: true, gfx: { c, size: 5, kind: 'shard', trail: true },
        onEnd: q => { if (e.dead) return; const back = Math.atan2(e.y - q.y, e.x - q.x), d = Math.hypot(e.x - q.x, e.y - q.y);
          LW.snd('chain'); proj(e, q.x, q.y, back, sp * .9, (m.mult || 1.8) * .75, el, { life: Math.max(.2, d / (sp * .9) - .1), r: .45, pierce: 9, wallPass: true, gfx: { c, size: 5, kind: 'shard', trail: true } }); } }); });
    return .45 + (n - 1) * gap + .5; };

  M.bubbles = (e, m) => { const n = m.n || 6, el = m.elem || 'cold', c = COL[m.col || el] || COL.cold, spread = m.spread === undefined ? .9 : m.spread, R = m.r || 1.3;
    Bo.pose(e, 'inflate', .5); LW.snd('slurp');
    for (let i = 0; i < n; i++) later(e, .4 + i * .09, () => { const a = aimAt(e) + (n > 1 ? (i / (n - 1) - .5) * 2 * spread : 0) + rnd(.12, -.12), s = (m.speed || 1.8) * (.8 + Math.random() * .4);
      proj(e, e.x, e.y, a, s, m.mult || .4, el, { life: m.life || 4.5, r: .5, z: 1, gfx: { c, size: 6, kind: 'orb' },
        // a gentle drift towards you, at the same speed
        upd(q, dt) { const p = P(), b = Math.atan2(p.y - q.y, p.x - q.x), v = Math.hypot(q.vx, q.vy) || 1; q.vx += Math.cos(b) * dt * 1.1; q.vy += Math.sin(b) * dt * 1.1; const k = v / (Math.hypot(q.vx, q.vy) || 1); q.vx *= k; q.vy *= k; },
        onEnd: q => { C.enemyAoe(q.x, q.y, R, hurt(e, m.pop || 1.1), el, e); C.addFx(C.ringFx(q.x, q.y, R, c[1], .25)); C.part(q.x, q.y, .6, 10, c, 2.5, .4); LW.snd('pick'); } }); });
    return .5 + n * .09; };

  M.lasergrid = (e, m) => { const n = m.n || 4, gap = m.gap || 1.8, L = m.len || 16, wu = m.delay || 1, el = m.elem || 'light', c = COL[m.col || el] || COL.light, waves = m.waves || 1, wg = m.wgap || .8;
    Bo.pose(e, 'rear', .5); LW.snd('warn');
    for (let w = 0; w < waves; w++) later(e, w * wg, () => { const p = P(), d = m.dir === 'x' ? (w & 1 ? 'v' : 'h') : (m.dir || (Math.random() < .5 ? 'h' : 'v')), o = rnd(gap), cx = p.x, cy = p.y, lines = [];
      // lines run along world x ('h') or world y ('v'), spaced `gap` apart, one of them close to you
      for (let i = 0; i < n; i++) lines.push((i - (n - 1) / 2) * gap + o - gap / 2);
      const seg = v => d === 'h' ? [cx - L / 2, cy + v, cx + L / 2, cy + v] : [cx + v, cy - L / 2, cx + v, cy + L / 2];
      C.addFx({ dur: wu + .25, upd(f) { return f.t < f.dur; }, ground(f, ctx) { const on = f.t >= wu; if (!on && ((f.t * 14) | 0) % 3 === 2) return;
        ctx.globalAlpha = on ? 1 - (f.t - wu) / .25 : .35 + .4 * f.t / wu;
        for (const v of lines) { const [x0, y0, x1, y1] = seg(v), [a, b] = LW.World.w2s(x0, y0), [q, r] = LW.World.w2s(x1, y1); LW.pline(ctx, a, b, q, r, on ? c[0] : c[2]); if (on) { LW.pline(ctx, a, b - 1, q, r - 1, c[1]); LW.pline(ctx, a, b + 1, q, r + 1, c[1]); } }
        ctx.globalAlpha = 1; } });
      later(e, wu, () => { const p = P(); LW.snd('zap'); for (const v of lines) { const [x0, y0, x1, y1] = seg(v), dd = d === 'h' ? Math.abs(p.y - y0) : Math.abs(p.x - x0), along = d === 'h' ? p.x : p.y, lo = d === 'h' ? x0 : y0, hi = d === 'h' ? x1 : y1;
          if (dd < .5 && along > lo && along < hi) { C.hitPlayer(hurt(e, m.mult || 1.5), el, { src: e }); break; } }
        for (const v of lines) { const [x0, y0, x1, y1] = seg(v); for (let k = 0; k < 4; k++) { const t = Math.random(); C.part(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, .1, 3, c, 1.5, .3); } } }); });
    return .5 + (waves - 1) * wg + .3; };

  M.splitter = (e, m) => { const n = m.n || 1, el = m.elem || 'cold', c = COL[m.col || el] || COL.cold, sp = m.speed || 6, k = m.split || 8;
    Bo.pose(e, 'rear', .4); LW.snd('ice');
    for (let i = 0; i < n; i++) later(e, .35 + i * .3, () => { const a = aimAt(e) + (n > 1 ? (i / (n - 1) - .5) * (m.spread || .8) : 0);
      proj(e, e.x, e.y, a, sp, m.mult || 1.2, el, { life: (m.range || 6) / sp, r: .45, gfx: { c, size: 7, kind: 'orb', trail: true },
        onEnd: q => { LW.snd('shatter'); C.part(q.x, q.y, .4, 10, c, 2.5, .4); const o = rnd(6.283);
          for (let j = 0; j < k; j++) proj(e, q.x, q.y, o + j / k * 6.283, m.sspeed || 5, m.smult || .6, el, { life: 1.4, r: .25, gfx: { c, size: 4, kind: 'shard', trail: true } }); } }); });
    return .4 + n * .3 + .2; };

  // ---------------------------------------------------------------------------------------------- railway (the Conductor)
  const RAILS = []; let hooked = false;
  const TRAIN_SPEC = { cars: 12, carLen: 3.6, H: 1.6, hw: .78 };
  function hookRails() { if (hooked) return; hooked = true;
    C.hooks.depth.push(dl => { const Z = LW.World.cur, ZF = LW.ZoneFx; if (!Z || !ZF || !ZF.trainDepth) return; for (const R of RAILS) if (R.s && R.s.ph === 'pass') ZF.trainDepth(dl, Z, R.r, R.s, R.spec); });
    C.hooks.lights.push(() => { for (const R of RAILS) if (R.s && R.s.ph === 'pass' && LW.Light) { const fa = R.s.front, r = R.r; if (fa > r.a0 - 1 && fa < r.a1 + 1) LW.Light.add(r.ax ? r.c : fa, r.ax ? fa : r.c, .8, 90, '#fff8d0', .7); } }); }
  // the straight run of floor through (x, y) along one axis, up to half each way
  function runAt(Z, x, y, ax, half) { const al = ax ? y : x, c = ax ? x : y, ok = a => { const px = ax ? c : a, py = ax ? a : c; return !Z.solid(px, py) && Z.kindAt(px, py) !== 'void'; };
    let a0 = al, a1 = al; while (a0 > al - half && ok(a0 - .5)) a0 -= .5; while (a1 < al + half && ok(a1 + .5)) a1 += .5; return { ax, c, a0, a1 }; }
  M.railway = (e, m) => { const Z = LW.World.cur, p = P(), n = m.n || 1, half = (m.len || 30) / 2, warn = m.warn || 2.8, v = m.speed || 24;
    hookRails(); Bo.pose(e, 'slam', .4); LW.snd('slam');
    const first = Math.random() < .5;
    for (let k = 0; k < n; k++) later(e, k * .35, () => { const ax = k ? !first : first, q = P();
      let r = runAt(Z, q.x + (k ? rnd(1.5, -1.5) : 0), q.y + (k ? rnd(1.5, -1.5) : 0), ax, half); if (r.a1 - r.a0 < 8) r = runAt(Z, q.x, q.y, !ax, half); if (r.a1 - r.a0 < 6) return;
      const spec = Object.assign({}, TRAIN_SPEC, { cars: m.cars || TRAIN_SPEC.cars }, m.cols ? { cols: m.cols } : {});
      Object.assign(r, { hw: spec.hw, zb: Z.gz ? Z.gz(r.ax ? r.c : (r.a0 + r.a1) / 2, r.ax ? (r.a0 + r.a1) / 2 : r.c) : 0 });
      const L = spec.cars * spec.carLen, dir = Math.random() < .5 ? 1 : -1, R = { r, spec, s: { ph: 'lay' }, t: 0, hit: false, done: new Set() }; RAILS.push(R);
      const lay = .5, pass = (r.a1 - r.a0 + L + 2) / v, end = lay + warn + pass + .6;
      C.addFx({ dur: end, upd(f, dt) { R.t = f.t; const t = f.t;
          if (t < lay) R.s = { ph: 'lay', w: t / lay }; else if (t < lay + warn) { if (R.s.ph !== 'warn') LW.snd('horn', { vol: .9 }); R.s = { ph: 'warn', w: (t - lay) / warn, dir }; }
          else if (t < lay + warn + pass) { if (R.s.ph !== 'pass') { LW.snd('train', { vol: 1 }); C.shake(.25); } const d = (t - lay - warn) * v, front = dir > 0 ? r.a0 - 1 + d : r.a1 + 1 - d, back = front - dir * L;
            R.s = { ph: 'pass', w: 1, dir, front, back, lo: Math.min(front, back), hi: Math.max(front, back), n: 0 }; hitRail(R, e, m, Z); }
          else R.s = { ph: 'gone', w: (t - lay - warn - pass) / .6 };
          if (t >= end) { const i = RAILS.indexOf(R); if (i >= 0) RAILS.splice(i, 1); return false; } return true; },
        ground(f, ctx) { drawRail(ctx, Z, R); } }); });
    return .7 + (n - 1) * .35; };   // he moves on right away: the train arrives during his next move
  function hitRail(R, e, m, Z) { const r = R.r, s = R.s, onIt = (x, y, rad) => { const ac = (r.ax ? x : y) - r.c, al = r.ax ? y : x; return Math.abs(ac) < r.hw + rad && al > s.lo - rad && al < s.hi + rad; }, q = P();
    // a big hit when it reaches you, then it keeps running you over every .25 s you stay on the track
    if (q && q.hp > 0 && !q.god && onIt(q.x, q.y, .22) && (!R.hit || R.t - R.tick >= .25)) { const first = !R.hit; R.hit = true; R.tick = R.t;
      C.hitPlayer(q.st.maxLife * (first ? (m.dmg || .6) : (m.tick || .15)), 'phys', { pre: true, src: e }); C.shake(first ? .7 : .3); C.part(q.x, q.y, .8, first ? 18 : 6, ['#ffffff', '#ffd060', '#ff6030'], 3, .5); }
    if (LW.Net && LW.Net.on && !LW.Net.host) return;
    for (const o of LW.G.en) { if (o.dead || o.hide || o === e || o.boss || R.done.has(o) || !onIt(o.x, o.y, o.r * .6)) continue; R.done.add(o); const side = ((r.ax ? o.x : o.y) - r.c) >= 0 ? 1 : -1;
      C.hitEnemy(o, o.mhp * .85, { elem: 'phys', kx: r.ax ? side * 14 : s.dir * 9, ky: r.ax ? s.dir * 9 : side * 14, noLeech: true, noAil: true }); } }
  // the temporary track: rails + sleepers laid out from the middle, then chevrons (> > >) sweeping the way the train will come
  function drawRail(ctx, Z, R) { const r = R.r, s = R.s, scr = LW.ZoneFx.trainScr, t = LW.World.t;
    const fade = s.ph === 'gone' ? 1 - s.w : 1, mid = (r.a0 + r.a1) / 2, reach = s.ph === 'lay' ? (r.a1 - r.a0) / 2 * s.w : 1e9;
    const P2 = (al, ac) => scr(Z, r.ax ? r.c + ac : al, r.ax ? al : r.c + ac, r.zb);
    ctx.globalAlpha = .85 * fade; ctx.fillStyle = '#4a3a2a';
    for (let al = r.a0 + .3; al < r.a1; al += .6) { if (Math.abs(al - mid) > reach) continue; const [x0, y0] = P2(al, -.62), [x1, y1] = P2(al, .62); LW.pline(ctx, x0, y0, x1, y1, '#4a3a2a'); }
    for (const ac of [-.42, .42]) { const lo = Math.max(r.a0, mid - reach), hi = Math.min(r.a1, mid + reach), [x0, y0] = P2(lo, ac), [x1, y1] = P2(hi, ac); LW.pline(ctx, x0, y0, x1, y1, '#b8bec8'); LW.pline(ctx, x0, y0 + 1, x1, y1 + 1, '#5a606a'); }
    if (s.ph === 'warn' || s.ph === 'pass') { const w = s.w, col = w > .6 || s.ph === 'pass' ? '#ff3020' : '#ffb020', ux = r.ax ? -16 : 16, uy = 8, ul = Math.hypot(ux, uy), dx = ux / ul * s.dir, dy = uy / ul * s.dir, nx = -dy, ny = dx;
      ctx.fillStyle = col;
      for (let al = r.a0 + .75; al < r.a1 - .4; al += 1.5) { const ph = ((al - r.a0) * s.dir * -.35 + t * (6 + w * 8)) % 3; if (ph < 0 || ph > 1.6) continue; const [sx, sy] = P2(al, 0);
        ctx.globalAlpha = (.45 + .5 * w) * fade; for (let q = -6; q <= 6; q++) ctx.fillRect(Math.round(sx + nx * q * 1.1 - dx * Math.abs(q) * 1.5), Math.round(sy + ny * q * 1.1 - dy * Math.abs(q) * 1.5), 2, 2); } }
    ctx.globalAlpha = 1; }


  // ---------------------------------------------------------------------------------------------- boomerang (the Harvest Kami)
  M.boomerang = (e, m) => { const n = m.n || 1, gap = m.gap || .14, sp = m.speed || 9, len = m.len || 8, el = m.elem || 'phys', c = COL[m.col || el] || COL.phys, spread = m.spread || .5, turn = m.curve === undefined ? 1.1 : m.curve;
    Bo.pose(e, 'crouch', .4);
    for (let k = 0; k < n; k++) later(e, .35 + k * gap, () => { const a = aimAt(e) + (n > 1 ? (k / (n - 1) - .5) * 2 * spread : 0), side = k % 2 ? -1 : 1, out = len / sp; LW.snd('swing');
      proj(e, e.x, e.y, a, sp, m.mult || 1.4, el, { life: 30, r: .42, pierce: 9, wallPass: true, gfx: { c, size: 5, kind: 'shard', trail: true },
        upd(q, dt) { q.age = (q.age || 0) + dt;
          if (q.age < out) { const r = turn * side * dt, cs = Math.cos(r), sn = Math.sin(r), vx = q.vx; q.vx = vx * cs - q.vy * sn; q.vy = vx * sn + q.vy * cs; return; }
          if (e.dead || q.age > out * 3 + 2) { q.l = 0; return; }
          const b = Math.atan2(e.y - q.y, e.x - q.x), d = Math.hypot(e.x - q.x, e.y - q.y), v = sp * 1.15; q.vx = Math.cos(b) * v; q.vy = Math.sin(b) * v; if (d < .6) q.l = 0; } }); });
    return .5 + (n - 1) * gap + .3; };

  // ---------------------------------------------------------------------------------------------- rewind (the Hour Thief)
  // every boss keeps ~6 s of where it stood and how much life it had
  C.hooks.update.push(dt => { const g = LW.G; if (!g || !g.en) return; for (const e of g.en) { if (!e.boss || e.dead) continue; const h = e._hist || (e._hist = []);
    if (!h.length || g.t - h[h.length - 1].t > .1) { h.push({ t: g.t, x: e.x, y: e.y, hp: e.hp }); if (h.length > 64) h.shift(); } } });
  M.rewind = (e, m) => { const g = LW.G, h = e._hist || [], back = m.back || 3, el = m.elem || 'shadow', c = COL[m.col || el] || COL.shadow, wu = m.windup || .8;
    let o = null; for (const q of h) { if (q.t <= g.t - back) o = q; else break; } if (!o) o = h[0]; if (!o || Math.hypot(o.x - e.x, o.y - e.y) < 1) return .2;
    const ox = o.x, oy = o.y, ohp = o.hp; Bo.pose(e, 'rear', wu); LW.snd('portal');
    // the clock at the old spot, its hand running backwards
    C.addFx({ dur: wu, ground(f, ctx) { const [sx, sy] = LW.World.w2s(ox, oy), k = f.t / f.dur, R = 22 + 6 * k; ctx.globalAlpha = .5 + .4 * k; ctx.strokeStyle = c[1]; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(Math.round(sx), Math.round(sy), R, R / 2, 0, 0, 6.283); ctx.stroke();
        for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; ctx.fillStyle = c[0]; ctx.fillRect(Math.round(sx + Math.cos(a) * R * .85), Math.round(sy + Math.sin(a) * R * .42), 1, 1); }
        const a = -f.t * 14; LW.pline(ctx, sx, sy, sx + Math.cos(a) * R * .8, sy + Math.sin(a) * R * .4, c[0]); ctx.globalAlpha = 1; } });
    later(e, wu, () => { if (e.dead) return; const ring = m.ring || 0, x0 = e.x, y0 = e.y, Z = LW.World.cur;
      if (ring) { const a0 = rnd(6.283); for (let i = 0; i < ring; i++) proj(e, x0, y0, a0 + i / ring * 6.283, m.speed || 4.4, m.mult || .6, el, { gfx: { c, size: 3, kind: 'orb' } }); }
      for (let i = 0; i < 14; i++) C.part(x0, y0, 1, 1, c, 3, .4);
      if (!Z.blocked(ox, oy, e.r * .7)) { e.x = ox; e.y = oy; }
      if (m.heal && ohp > e.hp) e.hp = Math.min(e.mhp, e.hp + Math.min(ohp - e.hp, e.mhp * m.heal));
      C.addFx(C.ringFx(e.x, e.y, 2.2, c[1], .35)); for (let i = 0; i < 14; i++) C.part(e.x, e.y, 1, 1, c, 3, .4); LW.snd('blink');
      if (m.then) e.bs.busy = Math.max(e.bs.busy, Bo.run(e, m.then)); });
    return wu + .4; };

  // ---------------------------------------------------------------------------------------------- bounce (the Screensaver)
  const hue = () => 'hsl(' + Math.floor(Math.random() * 360) + ',100%,' + (52 + Math.floor(Math.random() * 12)) + '%)';
  M.bounce = (e, m) => { const dur = m.dur || 4, sp = m.speed || 7, el = m.elem || 'light', c = COL[m.col || el] || COL.light, wu = m.windup || .5;
    Bo.pose(e, 'crouch', wu); LW.snd('portal');
    later(e, wu, () => { if (e.dead) return; const p = P(), v = sp * .7071;
      C.addFx({ dur, vx: (p.x >= e.x ? 1 : -1) * v, vy: (p.y >= e.y ? 1 : -1) * v, hitT: 0,
        upd(f, dt) { if (e.dead) return false; const Z = LW.World.cur; let bx = false, by = false; const st = Math.max(1, Math.ceil(sp * dt / .2)), h = dt / st;
          for (let k = 0; k < st; k++) { const nx = e.x + f.vx * h; if (Z.blocked(nx, e.y, e.r * .75)) { f.vx = -f.vx; bx = true; } else e.x = nx;
            const ny = e.y + f.vy * h; if (Z.blocked(e.x, ny, e.r * .75)) { f.vy = -f.vy; by = true; } else e.y = ny; }
          e.face = f.vx - f.vy > 0 ? 1 : -1;
          if (bx || by) { e.trCol = hue(); LW.snd('hit'); C.part(e.x, e.y, 1, 6, c, 3, .3); }
          if (bx && by && m.corner) { const a0 = rnd(6.283); for (let i = 0; i < m.corner; i++) proj(e, e.x, e.y, a0 + i / m.corner * 6.283, 4.6, m.cmult || .7, el); C.shake(.3); C.addFx(C.ringFx(e.x, e.y, 2.4, c[1], .3)); LW.snd('boom'); }
          f.hitT -= dt; const q = P(); if (f.hitT <= 0 && q && Math.hypot(q.x - e.x, q.y - e.y) < e.r + .3) { f.hitT = .6; C.hitPlayer(hurt(e, m.mult || 1.6), el, { src: e }); C.shake(.25); }
          if (Math.random() < .5) C.part(e.x, e.y, .8, 1, c, 1.5, .4);
          return f.t < f.dur; } }); });
    return wu + dur + .2; };

  // ---------------------------------------------------------------------------------------------- monster trails (def.trail)
  // def.trail = { cols: [..] | rand: true (one random saturated colour per monster), life: 1, step: .16, size: 2 }: while it moves, the monster leaves a dab every `every` s that fades over `life` s
  const DABS = [];
  // one colour per monster, picked the first time it is needed: random saturated hue (trail.rand) or one of trail.cols. The sprite's def.tint uses it too.
  C.trailCol = e => { if (!e.trCol) { const T = e.def.trail || {}; e.trCol = T.rand || !T.cols ? 'hsl(' + Math.floor(Math.random() * 360) + ',100%,' + (48 + Math.floor(Math.random() * 14)) + '%)' : T.cols[Math.floor(Math.random() * T.cols.length)]; } return e.trCol; };
  let lastZ = null;
  C.hooks.update.push(dt => { const g = LW.G; if (!g || !g.en) return; if (LW.World.cur !== lastZ) { lastZ = LW.World.cur; DABS.length = 0; RAILS.length = 0; }   // new zone: drop old dabs + tracks
    for (let i = DABS.length - 1; i >= 0; i--) if ((DABS[i].t += dt) > DABS[i].life) DABS.splice(i, 1);
    for (const e of g.en) { const T = e.def && e.def.trail; if (!T || e.dead || e.hide || e.spawnT > 0) continue;
      if (e.trX !== undefined && Math.hypot(e.x - e.trX, e.y - e.trY) < (T.step || .18)) continue;
      const c = C.trailCol(e); e.trX = e.x; e.trY = e.y;
      if (DABS.length < 600) DABS.push({ x: e.x + rnd(.08, -.08), y: e.y + rnd(.08, -.08), c, t: 0, life: T.life || 1, s: (T.size || 2) + (Math.random() < .3 ? 1 : 0) }); } });
  C.hooks.ground.push(ctx => { for (const d of DABS) { const [sx, sy] = LW.World.w2s(d.x, d.y); ctx.globalAlpha = .85 * (1 - d.t / d.life); ctx.fillStyle = d.c; ctx.fillRect(Math.round(sx) - d.s, Math.round(sy) - 1, d.s * 2, 2); } ctx.globalAlpha = 1; });
})();
