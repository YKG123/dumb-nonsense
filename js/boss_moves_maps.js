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
//   conveyor (the Lost Luggage)  baggage belts roll out across the floor around you: standing on one carries you along it, and suitcases
//            ride the belts end to end. He keeps fighting while they run.  {n (belts), w (belt width), gap, len, windup, dur, str (push), speed, every, mult}
//   dice     (the House)        he throws dice that tumble through the air and land on marked spots; each die bursts into (its face x per)
//            bolts, so a 6 is a lot worse than a 1.  {n, t (flight), per, mult (landing), smult, speed, elem, col}
//   waltz    (Madame Minuet)    she dances circles around you, close, firing a bolt in at you every beat.  {dur, r, spin, speed, every, fan, mult, bspeed}
//   tongue   (the Toad Prince)  a sticky tongue lashes out along a line: if it catches you, it reels you in to him, and he follows up with
//            m.then (a belly slam).  {windup, len, speed, mult, then}
//   fireworks (the Grand Finale) rockets climb off him and burst over marked spots in random colours (+ a ring of sparks each with m.sparks).
//            {n, gap, t, r, mult, sparks, speed, smult}
//   wake     (the Ferry Grandmother)  she rows straight across the floor at you, a V of bolts peeling off behind her.  {windup, len, speed, every, bspeed, bmult, blife, mult}
//   drift    (the Puffball, the Anaesthetist)  clouds puff out and creep after you, slower than you walk; inside one you take a tick of
//            damage every m.every s (a DoT: it doesn't stagger or cost Souls).  {n, r, life, speed, every, mult, col}
//   ricochet (the Club Pro, the Enforcer)  he lines up a shot (an aim line), then a ball / puck flies and bounces off the walls.  {n, windup, speed, bounces, gap, mult, col}
//   yarn     (Nana)   a ball of yarn rolls after you on a thread from her hands: the ball AND the thread hurt.  {n, dur, speed, mult, col}
//   orbit    (the Spin Cycle)   a ring of shots circles him, spiralling slowly outward as it spins.  {n, dur, r0, grow, spin, size, mult}
//   skate    (the Skater)       she skates a figure-eight through where you stood; ice erupts along her line a moment after.  {dur, r, speed, move, every, delay, rr, mult}
//   cage     (the Middle Manager, the Head Count)  bars drop in a square round you: walking through them hurts (a tick every .4 s).  {size, windup, dur, mult}
//   bearhug  (the Mascot)       he lunges along a line; if he reaches you he holds you (squeezing, DoT ticks) and then throws you.  {windup, speed, len, hold, mult, tick, fling}
//   harvest  (the Combine)      the red lane it will sweep shows first; then a bar of spinning blades rolls down it. Go round the ends.  {windup, len, speed, w (half width), mult}
//   sprinkler (the HOA President)  sprinkler heads pop up around you and spray turning jets.  {n, windup, dur, rate, spin, jets, speed, life, mult}
//   sundial  (the Sun Disk)     the ground round him burns, all but a wedge of shadow that turns like a sundial's: stay in the shadow.
//            DoT ticks.  {windup, dur, r, wedge (radians), spin, every, mult}
//   susan    (the Head Chef)    a lazy susan of dishes spins round you and closes in; there's a gap in it to step out of.  {n, gap, r0, r1, dur, spin, mult}
//   snake    (the Red Squiggle, the Drain King)  a head homes on you with a long body following exactly where the head went; the body hurts
//            too, so it walls you in as it coils.  {n (segments), gap (trail steps between segments), speed, turn, wiggle, life, mult, col, elem}
//   censer   (the Thurible)     a huge censer on a chain swings back and forth across the nave in a wide arc, smoke pouring off it.  {windup, r (chain length),
//            arc (half swing, radians), swings, period, mult, elem, col}
//   dottodot (the Astronomer Royal)  numbered stars appear round you, faintly joined; then they are joined for real, one line after another.
//            {n, r, windup, step (seconds per line), mult, elem, col}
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
  if (!COL.luggage) COL.luggage = ['#f0d8a0', '#a86830', '#4a2810'];
  if (!COL.ivory) COL.ivory = ['#fffaf0', '#e8dcc0', '#8a7a60'];
  if (!COL.tongue) COL.tongue = ['#ffc0c8', '#e05070', '#801830'];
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

  // ---------------------------------------------------------------------------------------------- conveyor (the Lost Luggage)
  M.conveyor = (e, m) => { const n = m.n || 3, w = m.w || 1.4, gap = m.gap || 2.6, L = m.len || 18, wu = m.windup || 1, dur = m.dur || 4.5, str = m.str || 3, sp = m.speed || 5,
      el = m.elem || 'phys', c = COL[m.col || 'luggage'] || COL.luggage, p = P(), ax = Math.random() < .5, cx = p.x, cy = p.y, o = rnd(gap * .4, -gap * .4), belts = [];
    Bo.pose(e, 'rear', .5); LW.snd('warn');
    // ax true: belts run along world y; b.c = the belt's centre line across, b.dir = which way it rolls
    for (let i = 0; i < n; i++) belts.push({ c: (ax ? cx : cy) + (i - (n - 1) / 2) * gap + o, dir: i % 2 ? 1 : -1 });
    const mid = ax ? cy : cx, onBelt = (x, y, b) => Math.abs((ax ? x : y) - b.c) < w / 2 && Math.abs((ax ? y : x) - mid) < L / 2;
    C.addFx({ dur: wu + dur, sp: 0, upd(f, dt) { if (e.dead) return false;
        if (f.t >= wu) { const q = P(); if (q && q.hp > 0 && LW.G.mode === 'play') for (const b of belts) if (onBelt(q.x, q.y, b)) { LW.Game.movePlayer(ax ? 0 : b.dir * str * dt, ax ? b.dir * str * dt : 0); break; }
          // a suitcase rides a belt from one end to the other
          if ((f.sp -= dt) <= 0 && f.t < f.dur - .5) { f.sp = m.every || .5; const b = belts[(Math.random() * n) | 0], s0 = mid - b.dir * L / 2, a = ax ? (b.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (b.dir > 0 ? 0 : Math.PI);
            proj(e, ax ? b.c : s0, ax ? s0 : b.c, a, sp + str, m.mult || 1, el, { life: L / (sp + str), r: .45, wallPass: true, gfx: { c, size: 6, kind: 'shard' } }); } }
        return f.t < f.dur; },
      ground(f, ctx) { const on = f.t >= wu, fade = Math.min(1, (f.dur - f.t) / .3), W2 = LW.World.w2s, lo = mid - L / 2, hi = mid + L / 2;
        if (!on && ((f.t * 12) | 0) % 3 === 2) return;
        ctx.globalAlpha = (on ? .7 : .25 + .35 * f.t / wu) * fade;
        for (const b of belts) { const P2 = (al, ac) => W2(ax ? b.c + ac : al, ax ? al : b.c + ac);
          // the belt: a dark rubber band with a metal rim
          const q = [P2(lo, -w / 2), P2(hi, -w / 2), P2(hi, w / 2), P2(lo, w / 2)]; ctx.fillStyle = '#1c1a20'; ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); for (let i = 1; i < 4; i++) ctx.lineTo(q[i][0], q[i][1]); ctx.closePath(); ctx.fill();
          for (const ac of [-w / 2, w / 2]) { const [x0, y0] = P2(lo, ac), [x1, y1] = P2(hi, ac); LW.pline(ctx, x0, y0, x1, y1, '#a0a4ac'); }
          // slats sliding the way the belt runs, with a chevron every few so you can see which way
          const sh = (((on ? LW.World.t : 0) * str * b.dir) % 1 + 1) % 1;
          for (let al = lo + sh, i = 0; al < hi; al += 1, i++) { const [x0, y0] = P2(al, -w / 2 + .12), [x1, y1] = P2(al, w / 2 - .12); LW.pline(ctx, x0, y0, x1, y1, on ? '#5a5e68' : '#3a3c44');
            if (on && i % 3 === 0) { const [ax, ay] = P2(al + b.dir * .35, 0), [l0, l1] = P2(al - b.dir * .1, -w / 2 + .25), [r0, r1] = P2(al - b.dir * .1, w / 2 - .25); LW.pline(ctx, l0, l1, ax, ay, c[0]); LW.pline(ctx, r0, r1, ax, ay, c[0]); } } }
        ctx.globalAlpha = 1; } });
    return .9; };   // he carries on while the belts run

  // ---------------------------------------------------------------------------------------------- dice (the House)
  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  const drawDie = (ctx, X, Y, face) => { LW.R(X - 5, Y - 11, 11, 11, '#2a1418'); LW.R(X - 4, Y - 10, 9, 9, '#fff6e4'); LW.R(X - 4, Y - 2, 9, 1, '#c8b49a'); LW.R(X + 4, Y - 10, 1, 9, '#d8c8b0');
    for (const [a, b] of PIPS[face]) LW.R(X + a * 3, Y - 6 + b * 3, 1, 1, face === 1 || face === 6 ? '#d01828' : '#1a1010'); };
  M.dice = (e, m) => { const n = m.n || 2, el = m.elem || 'phys', c = COL[m.col || 'ivory'] || COL.ivory, t = m.t || 1;
    Bo.pose(e, 'rear', .5); LW.snd('swing');
    for (let k = 0; k < n; k++) later(e, .3 + k * .2, () => { const p = P(), tx = p.x + rnd(2.2, -2.2), ty = p.y + rnd(2.2, -2.2), face = 1 + ((Math.random() * 6) | 0), sx = e.x, sy = e.y;
      if (LW.World.cur.blocked(tx, ty, .2)) return;
      C.telegraph({ x: tx, y: ty, r: 1, t, col: c[1] });
      const land = () => { C.enemyAoe(tx, ty, 1, hurt(e, m.mult || 1.2), el, e); LW.snd('hit'); C.shake(.2); C.part(tx, ty, .3, 8, c, 2, .3);
        C.text(tx, ty, String(face), face === 6 ? '#ff4040' : '#fff0d0', true);
        C.addFx({ dur: .7, over(f, ctx) { const [X, Y] = LW.World.w2s(tx, ty); ctx.globalAlpha = Math.min(1, (f.dur - f.t) / .2); drawDie(ctx, Math.round(X), Math.round(Y), face); ctx.globalAlpha = 1; } });
        // then it bursts: face x per bolts
        later(e, .5, () => { const ring = face * (m.per || 2), a0 = rnd(6.283); for (let i = 0; i < ring; i++) proj(e, tx, ty, a0 + i / ring * 6.283, m.speed || 4.2, m.smult || .6, el, { gfx: { c, size: 3, kind: 'orb' } });
          C.part(tx, ty, .4, 10, c, 2.5, .4); LW.snd('pick'); }); };
      C.addFx({ dur: t, upd(f) { if (f.t >= f.dur) { land(); return false; } return true; },
        ground(f, ctx) { const u = f.t / f.dur, [X, Y] = LW.World.w2s(sx + (tx - sx) * u, sy + (ty - sy) * u); LW.ell(ctx, X, Y, 3, 1, 'rgba(4,6,14,.4)'); },
        over(f, ctx) { const u = f.t / f.dur, [X, Y] = LW.World.w2s(sx + (tx - sx) * u, sy + (ty - sy) * u, 12 * u * (1 - u) + .3); drawDie(ctx, Math.round(X), Math.round(Y), 1 + (((f.t * 14) | 0) % 6)); } }); });
    return .5 + n * .2 + .3; };

  // ---------------------------------------------------------------------------------------------- waltz (Madame Minuet)
  M.waltz = (e, m) => { const dur = m.dur || 3.5, R = m.r || 3.6, w = m.spin || 1.7, el = m.elem || e.def.elem, c = COL[m.col || el] || COL.phys, fan = m.fan || 1;
    Bo.pose(e, 'spin', dur); LW.snd('portal'); const p0 = P(); let ang = Math.atan2(e.y - p0.y, e.x - p0.x); const dir = Math.random() < .5 ? 1 : -1;
    C.addFx({ dur, shot: .3, upd(f, dt) { if (e.dead) return false; const q = P(), Z = LW.World.cur; ang += dir * w * dt;
        const rr = R * (1 - .22 * Math.sin(f.t * 2.4)), tx = q.x + Math.cos(ang) * rr, ty = q.y + Math.sin(ang) * rr, dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy), mv = Math.min(d, (m.speed || 9) * dt);
        if (d > .01) { const nx = e.x + dx / d * mv, ny = e.y + dy / d * mv; if (!Z.blocked(nx, e.y, e.r * .7)) e.x = nx; if (!Z.blocked(e.x, ny, e.r * .7)) e.y = ny; }
        e.face = (q.x - q.y) - (e.x - e.y) > 0 ? 1 : -1;
        // a bolt in at you on every beat
        if ((f.shot -= dt) <= 0) { f.shot = m.every || .42; const a = Math.atan2(q.y - e.y, q.x - e.x); LW.snd('swing', { vol: .35 });
          for (let i = 0; i < fan; i++) proj(e, e.x, e.y, a + (i - (fan - 1) / 2) * .24, m.bspeed || 6, m.mult || .7, el, { gfx: { c, size: 3, kind: 'bolt' } }); }
        if (Math.random() < .6) C.part(e.x, e.y, .3, 1, c, 1.5, .5);
        return f.t < f.dur; } });
    return dur + .3; };

  // ---------------------------------------------------------------------------------------------- tongue (the Toad Prince)
  M.tongue = (e, m) => { const wu = m.windup || .6, len = m.len || 8, sp = m.speed || 20, el = m.elem || 'phys', c = COL[m.col || 'tongue'] || COL.tongue, a = aimAt(e), dx = Math.cos(a), dy = Math.sin(a), out = len / sp;
    Bo.pose(e, 'crouch', wu); LW.snd('slurp');
    // a faint aim line while he winds up
    C.addFx({ dur: wu, over(f, ctx) { const [x0, y0] = LW.World.w2s(e.x, e.y, .6), [x1, y1] = LW.World.w2s(e.x + dx * len, e.y + dy * len, .6); ctx.globalAlpha = .25 + .4 * f.t / f.dur; LW.pline(ctx, x0, y0, x1, y1, c[1]); ctx.globalAlpha = 1; } });
    let caught = false;
    later(e, wu, () => { if (e.dead) return; LW.snd('swing');
      C.addFx({ dur: out * 2 + .1, tip: 0, upd(f, dt) { if (e.dead) return false; const q = P();
          f.tip = f.t < out ? len * f.t / out : (f.reach || len) * Math.max(0, 1 - (f.t - out) / out);
          if (!caught && f.t < out && q && q.hp > 0) { const px = q.x - e.x, py = q.y - e.y, al = px * dx + py * dy, pe = Math.abs(px * dy - py * dx);
            if (al > 0 && al < f.tip + .3 && pe < .6) { caught = true; f.reach = Math.max(al, 1); f.t = out; C.hitPlayer(hurt(e, m.mult || 1), el, { src: e }); LW.snd('slurp'); C.shake(.25); } }
          // reeled in: you ride the tip of the tongue back to his mouth
          if (caught && f.t >= out && q && LW.G.mode === 'play') { const k = Math.max(e.r + .6, f.tip), tx = e.x + dx * k, ty = e.y + dy * k; LW.Game.movePlayer((tx - q.x) * Math.min(1, dt * 14), (ty - q.y) * Math.min(1, dt * 14)); }
          return f.t < f.dur; },
        over(f, ctx) { const [x0, y0] = LW.World.w2s(e.x, e.y, .6), [x1, y1] = LW.World.w2s(e.x + dx * f.tip, e.y + dy * f.tip, .6);
          LW.pline(ctx, x0, y0, x1, y1, c[1]); LW.pline(ctx, x0, y0 + 1, x1, y1 + 1, c[2]); LW.disc(ctx, Math.round(x1), Math.round(y1), 2, c[0]); } });
      later(e, out * 2 + .15, () => { if (caught && !e.dead && m.then) e.bs.busy = Math.max(e.bs.busy || 0, Bo.run(e, m.then)); }); });
    return wu + out * 2 + .35; };

  // ---------------------------------------------------------------------------------------------- fireworks (the Grand Finale)
  const SHELLS = [['#ffe0e8', '#ff4070', '#a01040'], ['#e0f0ff', '#40a0ff', '#1040a0'], ['#e8ffe0', '#50f070', '#10803a'], ['#fff8d0', '#ffd040', '#c07010'],
    ['#f4e0ff', '#c060ff', '#6020a0'], ['#e0fff8', '#40f0e0', '#108080'], ['#ffe8d0', '#ff8030', '#a03010']];
  M.fireworks = (e, m) => { const n = m.n || 4, el = m.elem || 'fire', t = m.t || 1.1, R = m.r || 1.6;
    Bo.pose(e, 'rear', .5); LW.snd('swing');
    for (let k = 0; k < n; k++) later(e, .25 + k * (m.gap || .18), () => { const p = P(), tx = p.x + (k ? rnd(3, -3) : 0), ty = p.y + (k ? rnd(3, -3) : 0), sx = e.x, sy = e.y, H = 9,
        col = SHELLS[(Math.random() * SHELLS.length) | 0];   // hex: the light code parses these
      if (LW.World.cur.blocked(tx, ty, .2)) return;
      C.telegraph({ x: tx, y: ty, r: R, t, col: col[1] }); LW.snd('swing', { vol: .3 });
      const pop = () => { C.enemyAoe(tx, ty, R, hurt(e, m.mult || 1.4), el, e); LW.snd('boom', { vol: .5 }); C.part(tx, ty, H * .6, 26, col, 5, .9, 3); C.addFx(C.ringFx(tx, ty, R, col[1], .35));
        const s = m.sparks || 0, a0 = rnd(6.283); for (let i = 0; i < s; i++) proj(e, tx, ty, a0 + i / s * 6.283, m.speed || 4, m.smult || .5, el, { gfx: { c: col, size: 2, kind: 'orb' } }); };
      // the rocket climbs from him to high over the mark, with a short sparkling tail
      C.addFx({ dur: t, upd(f) { if (f.t >= f.dur) { pop(); return false; } return true; },
        over(f, ctx) { const at = u => LW.World.w2s(sx + (tx - sx) * u, sy + (ty - sy) * u, 1 + H * Math.sqrt(u)), u = f.t / f.dur;
          for (let i = 4; i >= 0; i--) { const v = Math.max(0, u - i * .035), [X, Y] = at(v); ctx.globalAlpha = 1 - i / 5; ctx.fillStyle = i ? col[1] : col[0]; ctx.fillRect(Math.round(X) - (i ? 0 : 1), Math.round(Y) - (i ? 0 : 1), i ? 1 : 2, i ? 1 : 2); }
          ctx.globalAlpha = 1; } }); });
    return .4 + n * (m.gap || .18); };

  // ---------------------------------------------------------------------------------------------- wake (the Ferry Grandmother)
  const aimLine = (e, a, len, wu, col) => C.addFx({ dur: wu, over(f, ctx) { if (e.dead) return; const [x0, y0] = LW.World.w2s(e.x, e.y, .4), [x1, y1] = LW.World.w2s(e.x + Math.cos(a) * len, e.y + Math.sin(a) * len, .4);
    ctx.globalAlpha = ((f.t * 16) | 0) & 1 ? .7 : .35; LW.pline(ctx, x0, y0, x1, y1, col); ctx.globalAlpha = 1; } });
  M.wake = (e, m) => { const wu = m.windup || .6, len = m.len || 10, sp = m.speed || 10, el = m.elem || 'cold', c = COL[m.col || el] || COL.cold, a = aimAt(e), dx = Math.cos(a), dy = Math.sin(a);
    Bo.pose(e, 'crouch', wu); LW.snd('steam'); aimLine(e, a, len, wu, c[1]);
    later(e, wu, () => { if (e.dead) return;
      C.addFx({ dur: len / sp, acc: 0, hit: false, upd(f, dt) { if (e.dead) return false; const Z = LW.World.cur, nx = e.x + dx * sp * dt, ny = e.y + dy * sp * dt;
          if (Z.blocked(nx, ny, e.r * .7)) return false; e.x = nx; e.y = ny; e.face = dx - dy > 0 ? 1 : -1;
          // the wake: a bolt off each side, angled back
          if ((f.acc -= dt) <= 0) { f.acc = m.every || .16; for (const sd of [-1, 1]) proj(e, e.x, e.y, a + sd * (Math.PI / 2 + .35), m.bspeed || 3.6, m.bmult || .5, el, { life: m.blife || 1.5, gfx: { c, size: 3, kind: 'orb' } }); C.part(e.x, e.y, .1, 5, c, 2, .4); }
          const q = P(); if (!f.hit && q && Math.hypot(q.x - e.x, q.y - e.y) < e.r + .35) { f.hit = true; C.hitPlayer(hurt(e, m.mult || 1.6), el, { src: e }); C.shake(.3); }
          return f.t < f.dur; } }); });
    return wu + len / sp + .3; };

  // ---------------------------------------------------------------------------------------------- drift (the Puffball, the Anaesthetist)
  M.drift = (e, m) => { const n = m.n || 3, R = m.r || 1.4, life = m.life || 6, sp = m.speed || 1.1, el = m.elem || 'phys', c = COL[m.col || 'green'] || COL.green;
    Bo.pose(e, 'inflate', .6); LW.snd('steam');
    for (let i = 0; i < n; i++) later(e, .4 + i * .15, () => { const a = rnd(6.283), d0 = rnd(1.6, .8), cl = { x: e.x + Math.cos(a) * d0, y: e.y + Math.sin(a) * d0, tick: .3, a };
      C.addFx({ dur: life, upd(f, dt) { const q = P();
          if (q) { const dx = q.x - cl.x, dy = q.y - cl.y, d = Math.hypot(dx, dy) || 1, v = f.t < .6 ? sp * 3 : sp, ux = f.t < .6 ? Math.cos(cl.a) : dx / d, uy = f.t < .6 ? Math.sin(cl.a) : dy / d;
            cl.x += ux * v * dt; cl.y += uy * v * dt;
            if ((cl.tick -= dt) <= 0 && d < R && q.hp > 0) { cl.tick = m.every || .5; C.hitPlayer(hurt(e, m.mult || .35), el, { src: e, dot: true }); } }
          if (Math.random() < .5) C.part(cl.x + rnd(R, -R) * .7, cl.y + rnd(R, -R) * .7, .4, 1, c, .6, .8);
          return f.t < f.dur; },
        ground(f, ctx) { const [sx, sy] = LW.World.w2s(cl.x, cl.y), k = Math.min(1, f.t / .4) * Math.min(1, (f.dur - f.t) / .8), w = Math.sin(f.t * 3 + cl.a) * 1.5;
          ctx.globalAlpha = .3 * k; LW.ell(ctx, sx, sy, R * 16 + w, R * 8, c[2]); ctx.globalAlpha = .3 * k; LW.ell(ctx, sx, sy - 2, R * 12 - w, R * 6, c[1]); ctx.globalAlpha = .25 * k; LW.ell(ctx, sx - 3, sy - 4, R * 6, R * 3, c[0]); ctx.globalAlpha = 1; } }); });
    return .6 + n * .15; };

  // ---------------------------------------------------------------------------------------------- ricochet (the Club Pro, the Enforcer)
  M.ricochet = (e, m) => { const n = m.n || 1, wu = m.windup || .7, sp = m.speed || 12, bn = m.bounces || 4, el = m.elem || 'phys', c = COL[m.col || 'ivory'] || COL.ivory, a0 = aimAt(e);
    Bo.pose(e, 'crouch', wu); LW.snd('warn'); aimLine(e, a0, 6, wu, c[1]);
    for (let k = 0; k < n; k++) later(e, wu + k * (m.gap || .25), () => { if (e.dead) return; const a = k ? aimAt(e) + rnd(.3, -.3) : a0; LW.snd('hit');
      proj(e, e.x, e.y, a, sp, m.mult || 1.3, el, { life: 10, r: .3, wallPass: true, gfx: { c, size: 4, kind: 'orb', trail: true },
        // bounce off walls (checked before the move, so it never sinks in)
        upd(q, dt) { const Z = LW.World.cur; q.b = q.b || 0; let hit = false;
          if (Z.blocked(q.x + q.vx * dt, q.y, .15)) { q.vx = -q.vx; hit = true; } if (Z.blocked(q.x, q.y + q.vy * dt, .15)) { q.vy = -q.vy; hit = true; }
          if (hit) { q.b++; C.part(q.x, q.y, .3, 4, c, 2, .3); LW.snd('hit', { vol: .4 }); if (q.b > bn) q.l = 0; } } }); });
    return wu + (n - 1) * (m.gap || .25) + .3; };

  // ---------------------------------------------------------------------------------------------- yarn (Nana)
  M.yarn = (e, m) => { const dur = m.dur || 4, sp = m.speed || 3.4, el = m.elem || 'phys', c = COL[m.col || 'pink'] || COL.pink, n = m.n || 1;
    Bo.pose(e, 'rear', .5); LW.snd('swing');
    for (let k = 0; k < n; k++) { const a = aimAt(e) + (k - (n - 1) / 2) * .9, b = { x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, hitT: 0, tT: 0 };
      C.addFx({ dur, upd(f, dt) { if (e.dead) return false; const Z = LW.World.cur, q = P();
          // the ball steers after you a little and bounces off walls
          if (q) { const t = Math.atan2(q.y - b.y, q.x - b.x), cur = Math.atan2(b.vy, b.vx); let d = t - cur; d = Math.atan2(Math.sin(d), Math.cos(d)); const na = cur + Math.max(-1.3 * dt, Math.min(1.3 * dt, d)); b.vx = Math.cos(na) * sp; b.vy = Math.sin(na) * sp; }
          const nx = b.x + b.vx * dt, ny = b.y + b.vy * dt; if (Z.blocked(nx, b.y, .2)) b.vx = -b.vx; else b.x = nx; if (Z.blocked(b.x, ny, .2)) b.vy = -b.vy; else b.y = ny;
          if (q && q.hp > 0) { if ((b.hitT -= dt) <= 0 && Math.hypot(q.x - b.x, q.y - b.y) < .55) { b.hitT = .6; C.hitPlayer(hurt(e, m.mult || .9), el, { src: e }); }
            // the thread, from her hands to the ball
            const ax = b.x - e.x, ay = b.y - e.y, L = Math.hypot(ax, ay) || 1, px = q.x - e.x, py = q.y - e.y, al = (px * ax + py * ay) / L, pe = Math.abs(px * ay - py * ax) / L;
            if ((b.tT -= dt) <= 0 && al > .8 && al < L - .3 && pe < .3) { b.tT = .5; C.hitPlayer(hurt(e, (m.mult || .9) * .5), el, { src: e }); } }
          return f.t < f.dur; },
        over(f, ctx) { if (e.dead) return; const [x0, y0] = LW.World.w2s(e.x, e.y, .7), [x1, y1] = LW.World.w2s(b.x, b.y, .3), X = Math.round(x1), Y = Math.round(y1) - 3, r = (f.t * 8) | 0;
          LW.pline(ctx, x0, y0, X, Y, c[1]); LW.disc(ctx, X, Y, 4, c[2]); LW.disc(ctx, X, Y, 3, c[1]); LW.pline(ctx, X - 2, Y - 2 + (r & 1), X + 2, Y + 1 - (r & 1), c[0]); LW.pline(ctx, X - 2, Y + 1, X + 1, Y - 2, c[0]); } }); }
    return .7; };   // she keeps knitting while it rolls

  // ---------------------------------------------------------------------------------------------- orbit (the Spin Cycle)
  M.orbit = (e, m) => { const n = m.n || 8, dur = m.dur || 4, r0 = m.r0 || 1.2, gr = m.grow || 1.4, w = m.spin || 2.2, el = m.elem || e.def.elem, c = COL[m.col || el] || COL.phys, dir = Math.random() < .5 ? 1 : -1, a0 = rnd(6.283);
    Bo.pose(e, 'spin', .8); LW.snd('portal');
    for (let i = 0; i < n; i++) { const off = a0 + i / n * 6.283;
      proj(e, e.x + Math.cos(off) * r0, e.y + Math.sin(off) * r0, off, .01, m.mult || .8, el, { life: dur, r: .35, wallPass: true, gfx: { c, size: m.size || 4, kind: 'orb' },
        upd(q, dt) { q.age = (q.age || 0) + dt; if (e.dead) { q.l = 0; return; } const r = r0 + gr * q.age, a = off + dir * w * q.age; q.x = e.x + Math.cos(a) * r; q.y = e.y + Math.sin(a) * r; q.vx = 0; q.vy = 0; } }); }
    return .9; };

  // ---------------------------------------------------------------------------------------------- skate (the Skater)
  M.skate = (e, m) => { const dur = m.dur || 3.6, R = m.r || 3.5, el = m.elem || 'cold', c = COL[m.col || el] || COL.cold, p0 = P(), cx = p0.x, cy = p0.y, w = m.speed || 1.7;
    Bo.pose(e, 'spin', dur); LW.snd('swing');
    C.addFx({ dur, acc: .1, upd(f, dt) { if (e.dead) return false; const Z = LW.World.cur, t = f.t * w + 1.2, tx = cx + R * Math.sin(t), ty = cy + R * Math.sin(t) * Math.cos(t), dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy), mv = Math.min(d, (m.move || 11) * dt);
        if (d > .01) { const nx = e.x + dx / d * mv, ny = e.y + dy / d * mv; if (!Z.blocked(nx, e.y, e.r * .7)) e.x = nx; if (!Z.blocked(e.x, ny, e.r * .7)) e.y = ny; e.face = dx - dy > 0 ? 1 : -1; }
        // her line: ice erupts along it a moment later
        if ((f.acc -= dt) <= 0) { f.acc = m.every || .2; const x = e.x, y = e.y, rr = m.rr || .9;
          C.telegraph({ x, y, r: rr, t: m.delay || 1.1, col: c[1], fire: () => { C.enemyAoe(x, y, rr, hurt(e, m.mult || 1.2), el, e); C.part(x, y, .2, 6, c, 2.5, .4); } }); }
        if (Math.random() < .7) C.part(e.x, e.y, .1, 1, c, 1, .5);
        return f.t < f.dur; } });
    return dur + .3; };

  // ---------------------------------------------------------------------------------------------- cage (the Middle Manager, the Head Count)
  M.cage = (e, m) => { const S = (m.size || 5) / 2, wu = m.windup || .9, dur = m.dur || 4, el = m.elem || e.def.elem, c = COL[m.col || el] || COL.phys, p = P(), cx = p.x, cy = p.y;
    Bo.pose(e, 'rear', .5); LW.snd('warn');
    const edges = [[cx - S, cy - S, cx + S, cy - S], [cx + S, cy - S, cx + S, cy + S], [cx + S, cy + S, cx - S, cy + S], [cx - S, cy + S, cx - S, cy - S]];
    C.addFx({ dur: wu + dur, tick: 0, upd(f, dt) { if (e.dead) return false; const q = P();
        if (f.t >= wu && q && q.hp > 0 && (f.tick -= dt) <= 0) { const ax = Math.abs(q.x - cx), ay = Math.abs(q.y - cy);
          if ((Math.abs(ax - S) < .4 && ay < S + .4) || (Math.abs(ay - S) < .4 && ax < S + .4)) { f.tick = .4; C.hitPlayer(hurt(e, m.mult || .8), el, { src: e }); C.part(q.x, q.y, .4, 5, c, 2, .3); LW.snd('zap', { vol: .4 }); } }
        if (f.t >= wu && f.t - dt < wu) { LW.snd('slam'); C.shake(.2); }
        return f.t < f.dur; },
      ground(f, ctx) { const on = f.t >= wu, fade = Math.min(1, (f.dur - f.t) / .3); if (!on && ((f.t * 12) | 0) % 3 === 2) return; ctx.globalAlpha = (on ? .9 : .3 + .4 * f.t / wu) * fade;
        for (const [x0, y0, x1, y1] of edges) { const [a, b] = LW.World.w2s(x0, y0), [q, r] = LW.World.w2s(x1, y1); LW.pline(ctx, a, b, q, r, on ? c[0] : c[2]); if (on) LW.pline(ctx, a, b + 1, q, r + 1, c[2]); }
        ctx.globalAlpha = 1; },
      over(f, ctx) { if (f.t < wu) return; const fade = Math.min(1, (f.dur - f.t) / .3), h = Math.min(14, (f.t - wu) * 90); ctx.globalAlpha = .75 * fade;
        for (const [x0, y0, x1, y1] of edges) for (let k = 0; k < 7; k++) { const [sx, sy] = LW.World.w2s(x0 + (x1 - x0) * k / 7, y0 + (y1 - y0) * k / 7); ctx.fillStyle = c[1]; ctx.fillRect(Math.round(sx), Math.round(sy - h), 1, Math.round(h)); ctx.fillStyle = c[0]; ctx.fillRect(Math.round(sx), Math.round(sy - h), 1, 1); }
        ctx.globalAlpha = 1; } });
    return .8; };   // he carries on while you're boxed in

  // ---------------------------------------------------------------------------------------------- bearhug (the Mascot)
  M.bearhug = (e, m) => { const wu = m.windup || .7, sp = m.speed || 12, len = m.len || 8, hold = m.hold || 1.3, el = m.elem || 'phys', a = aimAt(e), dx = Math.cos(a), dy = Math.sin(a);
    Bo.pose(e, 'crouch', wu); LW.snd('warn'); aimLine(e, a, len, wu, '#ff6060');
    later(e, wu, () => { if (e.dead) return; LW.snd('swing');
      C.addFx({ dur: len / sp + hold + .2, ph: 0, tick: 0, t0: 0, upd(f, dt) { if (e.dead) return false; const Z = LW.World.cur, q = P();
          if (f.ph === 0) { if (f.t > len / sp) return false; const nx = e.x + dx * sp * dt, ny = e.y + dy * sp * dt; if (Z.blocked(nx, ny, e.r * .7)) return false; e.x = nx; e.y = ny; e.face = dx - dy > 0 ? 1 : -1;
            if (q && q.hp > 0 && Math.hypot(q.x - e.x, q.y - e.y) < e.r + .45) { f.ph = 1; f.t0 = f.t; e.bs.busy = Math.max(e.bs.busy || 0, hold + .6); C.hitPlayer(hurt(e, m.mult || 1.2), el, { src: e }); LW.snd('slurp'); C.shake(.3); }
            return true; }
          // held: squeezed against him, a tick every .3 s
          if (q && LW.G.mode === 'play') { const tx = e.x + dx * (e.r + .15), ty = e.y + dy * (e.r + .15); LW.Game.movePlayer((tx - q.x) * Math.min(1, dt * 20), (ty - q.y) * Math.min(1, dt * 20));
            if ((f.tick -= dt) <= 0) { f.tick = .3; C.hitPlayer(hurt(e, m.tick || .3), el, { src: e, dot: true }); C.part(q.x, q.y, .7, 3, e.def.blood || COL.phys, 2, .3); } }
          if (f.t - f.t0 >= hold) { const fd = m.fling || 4; C.addFx({ dur: .35, upd(g2, dt2) { if (LW.G.mode === 'play') LW.Game.movePlayer(dx * fd / .35 * dt2, dy * fd / .35 * dt2); return g2.t < g2.dur; } }); C.shake(.4); LW.snd('boom'); return false; }
          return true; } }); });
    return wu + len / sp + .4; };

  // ---------------------------------------------------------------------------------------------- harvest (the Combine)
  const quad = (ctx, pts, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); };
  M.harvest = (e, m) => { const wu = m.windup || .9, L = m.len || 12, sp = m.speed || 5, hw = m.w || 3, el = m.elem || 'phys', c = COL[m.col || 'iron'] || COL.iron, a = aimAt(e), dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, x0 = e.x, y0 = e.y;
    Bo.pose(e, 'crouch', wu); LW.snd('warn');
    const at = f => { const d = (f.t - wu) * sp + .8; return [x0 + dx * d, y0 + dy * d]; };
    C.addFx({ dur: wu + L / sp, hit: false, upd(f) { if (f.t < wu) return true; const [cx, cy] = at(f), q = P();
        if (f.t - .02 < wu) LW.snd('steam');
        if (!f.hit && q && q.hp > 0) { const px = q.x - cx, py = q.y - cy, al = px * dx + py * dy, pe = px * nx + py * ny; if (Math.abs(al) < .5 && Math.abs(pe) < hw) { f.hit = true; C.hitPlayer(hurt(e, m.mult || 1.8), el, { src: e }); C.shake(.3); } }
        if (Math.random() < .6) { const k = rnd(hw, -hw); C.part(cx + nx * k, cy + ny * k, .3, 1, c, 2, .3); }
        return f.t < f.dur; },
      ground(f, ctx) { const W2 = LW.World.w2s;
        if (f.t < wu) { ctx.globalAlpha = .15 + .2 * f.t / wu; quad(ctx, [W2(x0 + nx * hw, y0 + ny * hw), W2(x0 - nx * hw, y0 - ny * hw), W2(x0 - nx * hw + dx * L, y0 - ny * hw + dy * L), W2(x0 + nx * hw + dx * L, y0 + ny * hw + dy * L)], '#ff4030'); ctx.globalAlpha = 1; return; }
        const [cx, cy] = at(f), [a0, b0] = W2(cx + nx * hw, cy + ny * hw), [a1, b1] = W2(cx - nx * hw, cy - ny * hw); LW.pline(ctx, a0, b0 + 1, a1, b1 + 1, '#1a1a20'); },
      over(f, ctx) { if (f.t < wu) return; const [cx, cy] = at(f), W2 = LW.World.w2s, [a0, b0] = W2(cx + nx * hw, cy + ny * hw, .5), [a1, b1] = W2(cx - nx * hw, cy - ny * hw, .5), sp2 = ((f.t * 24) | 0) % 3;
        LW.pline(ctx, a0, b0, a1, b1, c[2]);
        // spinning blades along the bar
        for (let k = -hw, i = 0; k <= hw; k += .5, i++) { const [X, Y] = W2(cx + nx * k, cy + ny * k, .5), o = (i + sp2) % 3; ctx.fillStyle = c[0]; ctx.fillRect(Math.round(X) - 1, Math.round(Y) - 4 + o * 2, 3, 1); ctx.fillStyle = c[1]; ctx.fillRect(Math.round(X), Math.round(Y) - 5, 1, 6); } } });
    return wu + .6; };   // it rolls on while he does something else

  // ---------------------------------------------------------------------------------------------- sprinkler (the HOA President)
  M.sprinkler = (e, m) => { const n = m.n || 3, dur = m.dur || 4, wu = m.windup || .8, el = m.elem || 'cold', c = COL[m.col || el] || COL.cold, p = P(), jets = m.jets || 2;
    Bo.pose(e, 'rear', .5); LW.snd('warn');
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(.5), r = rnd(3.2, 1.8), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (LW.World.cur.blocked(x, y, .3)) continue; const dir = Math.random() < .5 ? 1 : -1, ph = rnd(6.283);
      C.addFx({ dur: wu + dur, acc: 0, upd(f, dt) { if (e.dead) return false; if (f.t < wu) return true;
          if ((f.acc -= dt) <= 0) { f.acc = 1 / (m.rate || 7); const ang = ph + dir * (m.spin || 2.4) * (f.t - wu); for (let j = 0; j < jets; j++) proj(e, x, y, ang + j * 6.283 / jets, m.speed || 4.4, m.mult || .45, el, { life: m.life || 1.1, r: .25, gfx: { c, size: 2, kind: 'orb' } }); }
          return f.t < f.dur; },
        ground(f, ctx) { const [sx, sy] = LW.World.w2s(x, y), X = Math.round(sx), Y = Math.round(sy); if (f.t < wu) { ctx.globalAlpha = .55; LW.ell(ctx, X, Y, 6, 3, c[1]); ctx.globalAlpha = 1; return; }
          LW.ell(ctx, X, Y, 3, 1.5, '#3a3e48'); LW.R(X - 1, Y - 5, 3, 5, '#8a909a'); LW.R(X - 1, Y - 6, 3, 1, c[0]); } }); }
    return .9; };

  // ---------------------------------------------------------------------------------------------- sundial (the Sun Disk)
  M.sundial = (e, m) => { const dur = m.dur || 5, R = m.r || 7, half = (m.wedge || 1) / 2, w = m.spin || .7, wu = m.windup || 1.2, el = m.elem || 'fire', c = COL[m.col || 'gold'] || COL.gold, dir = Math.random() < .5 ? 1 : -1, a0 = aimAt(e), cx = e.x, cy = e.y, r0 = e.r;
    Bo.pose(e, 'rear', wu); LW.snd('warn');
    C.addFx({ dur: wu + dur, tick: 0, a: a0, upd(f, dt) { if (e.dead) return false; f.a = a0 + dir * w * Math.max(0, f.t - wu); const q = P();
        if (f.t >= wu && q && q.hp > 0 && (f.tick -= dt) <= 0) { const dx = q.x - cx, dy = q.y - cy, d = Math.hypot(dx, dy); let da = Math.atan2(dy, dx) - f.a; da = Math.atan2(Math.sin(da), Math.cos(da));
          if (d < R && Math.abs(da) > half) { f.tick = m.every || .5; C.hitPlayer(hurt(e, m.mult || .5), el, { src: e, dot: true }); C.part(q.x, q.y, .3, 3, c, 1.5, .4); } }
        return f.t < f.dur; },
      ground(f, ctx) { const on = f.t >= wu, fade = Math.min(1, (f.dur - f.t) / .4, f.t / .3), W2 = LW.World.w2s;
        // the lit dial is rays everywhere but the shadow; the shadow is dark
        for (let k = 0; k < 90; k++) { const t = k / 90 * 6.283; let da = t - f.a; da = Math.atan2(Math.sin(da), Math.cos(da)); const sh = Math.abs(da) <= half, [x1, y1] = W2(cx + Math.cos(t) * R, cy + Math.sin(t) * R), [x0, y0] = W2(cx + Math.cos(t) * r0, cy + Math.sin(t) * r0);
          ctx.globalAlpha = (sh ? .4 : on ? .28 : .1) * fade; LW.pline(ctx, x0, y0, x1, y1, sh ? '#0c0614' : c[1]); }
        ctx.globalAlpha = .7 * fade; ctx.fillStyle = c[0]; for (let k = 0; k < 60; k++) { const t = k / 60 * 6.283, [x, y] = W2(cx + Math.cos(t) * R, cy + Math.sin(t) * R); ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
        ctx.globalAlpha = 1; },
      light(f) { if (f.t >= wu && LW.Light) LW.Light.add(cx, cy, 1, 80, '#ffd060', .35); } });
    return wu + .5; };

  // ---------------------------------------------------------------------------------------------- susan (the Head Chef)
  M.susan = (e, m) => { const n = m.n || 16, r0 = m.r0 || 5, r1 = m.r1 || 1.2, dur = m.dur || 3.5, w = m.spin || 1.2, el = m.elem || 'fire', c = COL[m.col || 'gold'] || COL.gold, p = P(), cx = p.x, cy = p.y, gap = m.gap || 3, a0 = rnd(6.283), dir = Math.random() < .5 ? 1 : -1;
    Bo.pose(e, 'rear', .5); LW.snd('swing');
    for (let i = gap; i < n; i++) { const off = a0 + i / n * 6.283;
      proj(e, cx + Math.cos(off) * r0, cy + Math.sin(off) * r0, off, .01, m.mult || .8, el, { life: dur, r: .35, wallPass: true, gfx: { c, size: m.size || 4, kind: 'orb' },
        upd(q, dt) { q.age = (q.age || 0) + dt; const u = Math.min(1, q.age / dur), r = r0 + (r1 - r0) * u * u, a = off + dir * w * q.age; q.x = cx + Math.cos(a) * r; q.y = cy + Math.sin(a) * r; q.vx = 0; q.vy = 0; } }); }
    return .8; };

  // ---------------------------------------------------------------------------------------------- snake (the Red Squiggle, the Drain King)
  // a fx, not projectiles: a projectile always dies on its first hit, and the point is that it keeps coiling. Head and body hit once per .6 s.
  M.snake = (e, m) => { const n = m.n || 10, gap = m.gap || 4, sp = m.speed || 4, turn = m.turn || 2, life = m.life || 5, el = m.elem || e.def.elem, c = COL[m.col || el] || COL.phys, wig = m.wiggle == null ? 1.2 : m.wiggle, sz = m.size || 5;
    Bo.pose(e, 'rear', .5); LW.snd('swing');
    const pos = (f, k) => { const tr = f.tr, i = Math.max(0, tr.length - 1 - k * gap); return tr[i]; };
    C.addFx({ dur: life, a: aimAt(e), x: e.x, y: e.y, tr: [[e.x, e.y]], cd: 0, upd(f, dt) { if (e.dead) return false; const q = P(); f.cd -= dt;
        if (q) { let d = Math.atan2(q.y - f.y, q.x - f.x) - f.a; d = Math.atan2(Math.sin(d), Math.cos(d)); f.a += LW.clamp(d, -turn * dt, turn * dt) + Math.sin(f.t * 7) * wig * dt; }
        const nx = f.x + Math.cos(f.a) * sp * dt, ny = f.y + Math.sin(f.a) * sp * dt; if (LW.World.cur.kindAt(nx, ny) !== 'void') { f.x = nx; f.y = ny; } else f.a += 2;
        f.tr.push([f.x, f.y]); if (f.tr.length > n * gap + 4) f.tr.shift();
        if (q && q.hp > 0 && f.cd <= 0) for (let k = 0; k <= n; k++) { const [x, y] = pos(f, k); if (Math.hypot(q.x - x, q.y - y) < (k ? .45 : .55) + .2) { f.cd = .6; C.hitPlayer(hurt(e, (m.mult || 1.1) * (k ? .7 : 1)), el, { src: e }); break; } }
        return f.t < f.dur; },
      ground(f, ctx) { ctx.globalAlpha = .3 * Math.min(1, (f.dur - f.t) / .3); for (let k = 0; k <= n; k++) { const [x, y] = pos(f, k), [X, Y] = LW.World.w2s(x, y); LW.ell(ctx, Math.round(X), Math.round(Y), sz - 1, (sz - 1) / 2, '#000'); } ctx.globalAlpha = 1; },
      over(f, ctx) { const out = Math.min(1, (f.dur - f.t) / .3); ctx.globalAlpha = out;
        for (let k = n; k >= 0; k--) { const [x, y] = pos(f, k), [X0, Y0] = LW.World.w2s(x, y, .55), X = Math.round(X0), Y = Math.round(Y0), r = k ? Math.max(2, sz - 1 - (k > n * .7 ? 1 : 0)) : sz;
          LW.disc(ctx, X, Y, r + 1, c[2]); LW.disc(ctx, X, Y, r, c[1]); ctx.fillStyle = c[0]; ctx.fillRect(X - 1, Y - r + 1, 2, 2); }
        const [hx, hy] = LW.World.w2s(f.x, f.y, .55), X = Math.round(hx), Y = Math.round(hy), ex = Math.round(Math.cos(f.a) * 2); ctx.fillStyle = '#fff'; ctx.fillRect(X + ex - 2, Y - 2, 2, 2); ctx.fillRect(X + ex + 1, Y - 2, 2, 2); ctx.fillStyle = '#000'; ctx.fillRect(X + ex - 1 + (ex > 0 ? 1 : 0), Y - 2, 1, 1); ctx.fillRect(X + ex + 1 + (ex > 0 ? 1 : 0), Y - 2, 1, 1);
        ctx.globalAlpha = 1; } });
    return .8; };

  // ---------------------------------------------------------------------------------------------- censer (the Thurible)
  M.censer = (e, m) => { const wu = m.windup || 1, R = m.r || 6, A = m.arc || 1.3, sw = m.swings || 3, per = m.period || 1.6, el = m.elem || 'fire', c = COL[m.col || 'gold'] || COL.gold, a0 = aimAt(e);
    Bo.pose(e, 'rear', wu); LW.snd('warn');
    const ang = f => a0 + A * Math.sin(Math.max(0, f.t - wu) / per * 3.1416 - 1.5708);
    C.addFx({ dur: wu + sw * per, cd: 0, upd(f, dt) { if (e.dead) return false; const a = ang(f), bx = e.x + Math.cos(a) * R, by = e.y + Math.sin(a) * R, q = P(); f.cd -= dt;
        if (f.t > wu) { if (q && q.hp > 0 && f.cd <= 0 && Math.hypot(q.x - bx, q.y - by) < 1.3) { f.cd = .6; C.hitPlayer(hurt(e, m.mult || 1.6), el, { src: e }); C.shake(.25); }
          if (Math.random() < .9) C.part(bx + rnd(.4, -.4), by + rnd(.4, -.4), 1, 2, ['#e8e0d8', '#aaa49c', '#6a665e'], 1.5, 1.1); }
        return f.t < f.dur; },
      ground(f, ctx) { const W2 = LW.World.w2s, pre = f.t < wu; ctx.globalAlpha = pre ? .18 + .3 * f.t / wu : .16;
        for (let k = 0; k <= 36; k++) { const t = a0 - A + 2 * A * k / 36, [x, y] = W2(e.x + Math.cos(t) * R, e.y + Math.sin(t) * R); LW.ell(ctx, Math.round(x), Math.round(y), 9, 4.5, '#ff4030'); }
        ctx.globalAlpha = 1; if (pre) return;
        const a = ang(f), [x, y] = W2(e.x + Math.cos(a) * R, e.y + Math.sin(a) * R); ctx.globalAlpha = .45; LW.ell(ctx, Math.round(x), Math.round(y), 11, 5, '#000'); ctx.globalAlpha = 1; },
      over(f, ctx) { const W2 = LW.World.w2s, a = ang(f), [x0, y0] = W2(e.x, e.y, 1.6), [x1, y1] = W2(e.x + Math.cos(a) * R, e.y + Math.sin(a) * R, 1), X = Math.round(x1), Y = Math.round(y1);
        // the chain sags: links alternate light/dark, two pixels thick
        for (let k = 0; k < 40; k++) { const u = k / 40, px = Math.round(x0 + (x1 - x0) * u), py = Math.round(y0 + (y1 - y0) * u - Math.sin(u * 3.14) * 6); ctx.fillStyle = (k >> 1) & 1 ? '#4a4a52' : '#c8c8d0'; ctx.fillRect(px, py, 2, 2); }
        // the censer: a gold pot with a pierced lid and a glowing coal band
        LW.disc(ctx, X, Y + 2, 10, '#2a1808'); LW.disc(ctx, X, Y + 2, 9, c[2]); LW.disc(ctx, X, Y + 1, 8, c[1]); ctx.fillStyle = c[0]; ctx.fillRect(X - 5, Y - 5, 3, 4);
        ctx.fillStyle = '#ff9030'; for (let k = -6; k <= 6; k += 3) ctx.fillRect(X + k, Y + 2, 2, 2); ctx.fillStyle = '#ffe070'; ctx.fillRect(X - 1, Y + 2, 2, 2);
        ctx.fillStyle = c[1]; ctx.fillRect(X - 3, Y - 10, 6, 3); ctx.fillRect(X - 1, Y - 13, 2, 3); ctx.fillStyle = c[0]; ctx.fillRect(X - 3, Y - 10, 6, 1); },
      light(f) { const a = ang(f); LW.Light.add(e.x + Math.cos(a) * R, e.y + Math.sin(a) * R, .7, 40, '#ffa040', .5); } });
    return wu + .6; };

  // ---------------------------------------------------------------------------------------------- dottodot (the Astronomer Royal)
  M.dottodot = (e, m) => { const n = m.n || 6, R = m.r || 3.5, wu = m.windup || 1.2, step = m.step || .32, el = m.elem || 'light', c = COL[m.col || 'cold'] || COL.cold, p = P(), pts = [];
    for (let i = 0; i < n; i++) { const a = rnd(6.283), r = rnd(R, R * .3); pts.push([p.x + Math.cos(a) * r, p.y + Math.sin(a) * r]); }
    Bo.pose(e, 'rear', .6); LW.snd('portal');
    const seg = (i, q) => { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, u = LW.clamp(((q.x - ax) * dx + (q.y - ay) * dy) / L2, 0, 1); return Math.hypot(q.x - ax - dx * u, q.y - ay - dy * u); };
    C.addFx({ dur: wu + (n - 1) * step + .6, lit: 0, upd(f) { if (e.dead) return false; const k = Math.floor((f.t - wu) / step);
        while (f.t >= wu && f.lit <= k && f.lit < n - 1) { const i = f.lit++, q = P(); LW.snd('zap'); C.part(pts[i + 1][0], pts[i + 1][1], .3, 8, c, 2, .4); if (q && q.hp > 0 && seg(i, q) < .55) C.hitPlayer(hurt(e, m.mult || 1.3), el, { src: e }); }
        return f.t < f.dur; },
      ground(f, ctx) { const W2 = LW.World.w2s, S = pts.map(([x, y]) => W2(x, y)), fade = Math.min(1, (f.dur - f.t) / .4);
        for (let i = 0; i < n - 1; i++) { const lit = i < f.lit, [x0, y0] = S[i], [x1, y1] = S[i + 1];
          if (lit) { const age = f.t - wu - (i + 1) * step; ctx.globalAlpha = fade * Math.max(.35, 1 - age * 2); for (let o = -1; o <= 1; o++) LW.pline(ctx, x0, y0 + o, x1, y1 + o, o ? c[1] : c[0]); }
          else { ctx.globalAlpha = .45 * fade; const L = Math.hypot(x1 - x0, y1 - y0); ctx.fillStyle = '#ff5040'; for (let d = 0; d < L; d += 4) ctx.fillRect(Math.round(x0 + (x1 - x0) * d / L), Math.round(y0 + (y1 - y0) * d / L), 2, 1); } }
        ctx.globalAlpha = fade; S.forEach(([x, y], i) => { const X = Math.round(x), Y = Math.round(y), on = i <= f.lit && f.t >= wu; ctx.fillStyle = on ? '#ffffff' : c[1]; ctx.fillRect(X - 2, Y, 5, 1); ctx.fillRect(X, Y - 2, 1, 5); ctx.fillStyle = c[0]; ctx.fillRect(X - 1, Y - 1, 3, 3);
          LW.tx(ctx, String(i + 1), X + 3, Y - 7, '#ffffff'); });
        ctx.globalAlpha = 1; } });
    return .9; };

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
