'use strict';
// ============================================================================================================
// LW.ZoneFx — live zone effects declared by a THEME: things the baked heightfield image cannot do on its own.
// ============================================================================================================
// A theme lists them in  fx: [ { kind:'liquid', ... }, { kind:'bell', ... }, ... ]. Each kind is a small module registered with
// ZF.reg(kind, impl). The engine calls (all optional on the impl):
//   bake(j, Z, spec) -> state      once per zone build (js/world.js finish), with the render buffers of the bake (j: N, K, cells, WW, WH,
//                                  MT (ramp index per image pixel, 255 = none), FC (face bits: &3 0 top / 1 +y face / 2 +x face), CI (cell
//                                  per pixel), RI (ramp name -> index per theme), TH (themes incl. skins), SK (skin per cell), G (layout)).
//                                  The state lives on the zone (Z.fx), so cached zones keep it.
//   enter(Z, st, spec)             every time the zone becomes the current one (reset runtime state)
//   update(dt, Z, st, spec)        each play frame
//   ground(ctx, Z, st, spec)       drawn right after the zone image (under every sprite): animated liquids
//   depth(dl, Z, st, spec)         push depth-sorted items {k, fn(ctx), wx, wy} into the frame's depth list (bells, doors, eyes ...)
//   lights(Z, st, spec)            add LW.Light glows
//   over(ctx, Z, st, spec)         drawn after lighting (self-lit bits)
//   hit(Z, st, spec, x, y, r, amt) -> true when something here was struck (a spell / shot at (x, y), radius r; amt = damage as a
//                                  fraction of a monster's life at the area level, ~0.1 a weak hit, 1+ a huge one). Called from
//                                  LW.Game.hitProp, so every projectile / area spell that can break urns also reaches these.
//
// KINDS
//   liquid  { kind:'liquid', emit:[ { p:'bubble'|'fizz'|'crest'|'streak'|'glint'|'gas'|'ember'|'drip', rate, cols, r:[lo,hi], life, speed } ],
//             colAt(x, y) -> index into cols (optional, per spot: blood vs water), dir: 'flow' (streaks follow the pool's long axis) }
//           Particles are spawned on visible pit-surface pixels near the camera and clipped to the liquid (a bit mask of the image).
//           rate = particles per second per 1000 visible liquid pixels.
//   bell    { kind:'bell', landmark:'<setpiece id>', u, v, z, size }   a great bell hanging at that spot of a landmark; hit it with
//           anything and it swings and tolls, harder hits deeper + louder (LW.snd 'bell' {rate, vol}), small bell props nearby jingle.
//   doors   { kind:'doors', col:'#..', lock:'#..' }   AUTO DOORS on every 'D' cell of a mapdef structure (js/terrain.js): shut (solid)
//           until a player comes near (or a monster presses against them), then they slide into the wall; they shut again behind you.
//   eyes    { kind:'eyes', density, size:[lo,hi], big:[{ landmark, u, v, z, r }] }   eyeballs set into the visible wall faces that
//           follow the player and blink (+ big ones on landmarks)
//   chains  { kind:'chains', density, cols:[dark, mid, light], hook:true, top:3.2, len:[1.4, 2.2] }   chains hanging from out of view,
//           swaying, a hook on the end, near walls
//   refract { kind:'refract', ramp:'crys', alpha:.75, facets:3, range:5.5, tint }   CRYSTALS: every pixel of that ramp becomes a lens that
//           shows whoever stands near it UPSIDE DOWN inside it (feet at the top, hanging down), ice-tinted, swaying, behind facet
//           lines and a sweeping glint (like the gym's live mirrors, but uncanny).
// ============================================================================================================
(function () {
  const LW = window.LW, W = LW.W, VH = LW.VH, clamp = LW.clamp, hash = LW.hash;
  const ZF = LW.ZoneFx = { KINDS: {} };
  ZF.reg = (kind, impl) => { ZF.KINDS[kind] = impl; return impl; };
  const Wd = () => LW.World, G = () => LW.G;
  const each = (Z, fn) => { if (!Z || !Z.fx) return; for (const f of Z.fx) { const K = ZF.KINDS[f.spec.kind]; if (K) fn(K, f); } };
  const PIT = 5, FLOOR = 1, PATH = 2, WALL = 3;
  const walk = k => k === FLOOR || k === PATH;

  // ---------------------------------------------------------------------------------------------- engine entry points
  // world.js finish(): build every fx of the theme for this zone
  ZF.bake = (j, Z) => { const list = j.th && j.th.fx; Z.fx = null; if (!list || !list.length) return;
    Z.fx = []; for (const spec of list) { const K = ZF.KINDS[spec.kind]; if (!K) { console.warn('LW.ZoneFx: unknown kind ' + spec.kind); continue; }
      let st = null; try { st = K.bake ? K.bake(j, Z, spec) : {}; } catch (e) { console.warn('LW.ZoneFx bake ' + spec.kind, e); st = null; }
      if (st) Z.fx.push({ spec, st }); } };
  ZF.enter = Z => each(Z, (K, f) => K.enter && K.enter(Z, f.st, f.spec));
  ZF.update = dt => { const Z = Wd().cur; each(Z, (K, f) => K.update && K.update(dt, Z, f.st, f.spec)); };
  ZF.ground = ctx => { const Z = Wd().cur; each(Z, (K, f) => K.ground && K.ground(ctx, Z, f.st, f.spec)); };
  ZF.depth = dl => { const Z = Wd().cur; each(Z, (K, f) => K.depth && K.depth(dl, Z, f.st, f.spec)); };
  ZF.lights = () => { const Z = Wd().cur; each(Z, (K, f) => K.lights && K.lights(Z, f.st, f.spec)); };
  ZF.over = ctx => { const Z = Wd().cur; each(Z, (K, f) => K.over && K.over(ctx, Z, f.st, f.spec)); };
  // hit: (x, y, r) in tiles; hitInfo = a Bal.skillHit result or a plain number; mult = the hit's multiplier. Returns true if struck.
  ZF.hit = (x, y, r, hitInfo, mult) => { const Z = Wd().cur; if (!Z || !Z.fx) return false; let any = false, amt = null;
    const amount = () => { if (amt !== null) return amt; let d = 0;
      try { d = typeof hitInfo === 'number' ? hitInfo : hitInfo ? LW.Bal.roll(hitInfo).dmg : 0; } catch (e) { d = 0; }
      const L = LW.Game && G() && G().zone ? LW.Game.zoneLvl(G().zone) : 1, ref = LW.Bal.mLife ? LW.Bal.mLife(L) : 100;
      return (amt = d > 0 ? d * (mult || 1) / Math.max(1, ref) : .15); };
    each(Z, (K, f) => { if (K.hit && K.hit(Z, f.st, f.spec, x, y, r, amount)) any = true; }); return any; };

  // ---------------------------------------------------------------------------------------------- helpers
  // world-image pixel of a world point (z above the ground under it)
  const w2i = (Z, x, y, z) => [(x - y) * 16 + Z.OX, (x + y) * 8 + Z.OY - (z + (Z.gz ? Z.gz(x, y) : 0)) * 16];
  ZF.w2i = w2i;
  // a landmark placement of set piece `id` -> world point of its local (u, v), or null
  ZF.landmark = (Z, id, u, v) => { const L = (Z.landmarks || []).find(q => q.id === id), sp = LW.SETPIECES && LW.SETPIECES[id]; if (!L || !sp) return null;
    const door = Math.floor(sp.w / 2) + .5; return { x: L.cx + .5 + ((u === undefined ? sp.w / 2 : u) - door), y: L.cy - (v === undefined ? sp.d / 2 : v), sp }; };
  const rgba = (hex, a) => { const c = LW.hex(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pickA = (a, i) => Array.isArray(a) ? a[i === undefined ? (Math.random() * a.length) | 0 : i % a.length] : a;
  const inView = (sx, sy, m) => sx > -m && sy > -m && sx < W + m && sy < VH + m;

  // ============================================================================================== LIQUID
  // bake: a bit mask of the visible liquid surface (pit tops) over the whole zone image + sample spots bucketed by 64 px squares
  const BK = 64;
  ZF.reg('liquid', {
    bake(j, Z, spec) { const { WW, WH, MT, FC, CI, K, N } = j, n = WW * WH, bits = new Uint8Array((n + 7) >> 3), BW = Math.ceil(WW / BK), BH = Math.ceil(WH / BK);
      const buckets = new Map(); let total = 0;
      // flow axis per pit cell: the long axis of the pit ground around it (rivers run along it), signed to run down-screen
      const flow = new Float32Array(N * N * 2);
      if (spec.dir === 'flow') for (let i = 0; i < N * N; i++) { if (K[i] !== PIT) continue; const x = i % N, y = (i / N) | 0; let sxx = 0, syy = 0, sxy = 0, m = 0;
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= N || Y >= N || K[Y * N + X] !== PIT) continue; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; m++; }
        const a = .5 * Math.atan2(2 * sxy, sxx - syy); let fx = Math.cos(a), fy = Math.sin(a); if (fx + fy < 0) { fx = -fx; fy = -fy; } flow[i * 2] = fx; flow[i * 2 + 1] = fy; }
      for (let i = 0; i < n; i++) { const ci = CI[i]; if (ci < 0 || MT[i] === 255 || (FC[i] & 3) || K[ci] !== PIT) continue; bits[i >> 3] |= 1 << (i & 7);
        if (hash(i % 977, (i / 977) | 0) > .2) continue; const px = i % WW, py = (i / WW) | 0, b = ((py / BK) | 0) * BW + ((px / BK) | 0);
        let a = buckets.get(b); if (!a) buckets.set(b, a = []); a.push(i, ci); total++; }
      if (!total) return null;
      const B = new Map(); buckets.forEach((a, b) => B.set(b, Int32Array.from(a)));
      return { bits, WW, WH, BW, BH, B, flow, N, parts: [], acc: [] }; },
    enter(Z, st) { st.parts.length = 0; st.acc = []; },
    update(dt, Z, st, spec) { const cam = LW.cam, P = st.parts, em = spec.emit || [];
      // visible buckets
      const bx0 = Math.max(0, Math.floor((cam.x - 16) / BK)), bx1 = Math.min(st.BW - 1, Math.floor((cam.x + W + 16) / BK)), by0 = Math.max(0, Math.floor((cam.y - 16) / BK)), by1 = Math.min(st.BH - 1, Math.floor((cam.y + VH + 16) / BK));
      const vis = []; let cnt = 0; for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) { const a = st.B.get(by * st.BW + bx); if (a) { vis.push(a); cnt += a.length >> 1; } }
      if (cnt) em.forEach((E, ei) => { st.acc[ei] = (st.acc[ei] || 0) + (E.rate || 4) * cnt * 5 / 1000 * dt;   /* samples are 1 in 5 pixels */
        while (st.acc[ei] >= 1 && P.length < (spec.max || 500)) { st.acc[ei]--;
          let r = (Math.random() * cnt) | 0, a = null; for (const v of vis) { const m = v.length >> 1; if (r < m) { a = v; break; } r -= m; }
          if (!a) break; const pi = a[r * 2], ci = a[r * 2 + 1], px = pi % st.WW, py = (pi / st.WW) | 0;
          const ccol = spec.colAt ? spec.colAt((ci % st.N) + .5, ((ci / st.N) | 0) + .5) : 0, cols = E.sets ? E.sets[ccol] || E.sets[0] : E.cols || ['#ffffff'];
          const fx = st.flow[ci * 2], fy = st.flow[ci * 2 + 1], sdx = (fx - fy) * 16, sdy = (fx + fy) * 8, sl = Math.hypot(sdx, sdy) || 1;
          P.push({ p: E.p, x: px, y: py, t: 0, l: (E.life || 1) * rnd(.7, 1.3), r: rnd(...(E.r || [1, 2])), c: pickA(cols), c2: cols[cols.length - 1], sp: E.speed || 1,
            dx: spec.dir === 'flow' ? sdx / sl : rnd(-1, 1), dy: spec.dir === 'flow' ? sdy / sl : 0, ph: Math.random() * 6.283 }); }
        st.acc[ei] = Math.min(st.acc[ei], 2); });
      for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; q.t += dt; if (q.t >= q.l) { P[i] = P[P.length - 1]; P.pop(); } } },
    ground(ctx, Z, st) { const cam = LW.cam, bits = st.bits, WW = st.WW, WH = st.WH;
      const on = (x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= WW || y >= WH) return false; const i = y * WW + x; return !!(bits[i >> 3] & (1 << (i & 7))); };
      const dot = (x, y, w, h, c, a) => { if (!on(x, y)) return; ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(Math.round(x - cam.x), Math.round(y - cam.y), w, h); };
      for (const q of st.parts) { const sx = q.x - cam.x, sy = q.y - cam.y; if (!inView(sx, sy, 12)) continue; const u = q.t / q.l, fade = Math.min(1, q.t * 6, (q.l - q.t) * 5);
        switch (q.p) {
          case 'bubble': {   // swells, rises a little, pops into a ring + droplets
            const rise = u * 5 * q.sp, cy = q.y - rise;
            if (u < .82) { const r = Math.max(1, Math.round(q.r * Math.min(1, u * 2.2))); if (!on(q.x, cy)) break; ctx.globalAlpha = .85 * fade;
              ctx.fillStyle = q.c; ctx.fillRect(Math.round(sx - r), Math.round(cy - cam.y - r + 1), r * 2 + 1, Math.max(1, r * 2 - 1)); ctx.fillRect(Math.round(sx - r + 1), Math.round(cy - cam.y - r), Math.max(1, r * 2 - 1), r * 2 + 1);
              ctx.fillStyle = q.c2; ctx.fillRect(Math.round(sx - r + 1), Math.round(cy - cam.y - r + 1), 1, 1); }
            else { const k = (u - .82) / .18, R = q.r + 1 + k * 3; ctx.globalAlpha = .7 * (1 - k); ctx.fillStyle = q.c2;
              for (let a = 0; a < 6; a++) { const ang = a * 1.047 + q.ph, X = q.x + Math.cos(ang) * R, Y = cy + Math.sin(ang) * R * .55; if (on(X, Y)) ctx.fillRect(Math.round(X - cam.x), Math.round(Y - cam.y), 1, 1); } }
            break; }
          case 'fizz': dot(q.x + Math.sin(q.t * 9 + q.ph) * .8, q.y - u * 6 * q.sp, 1, 1, q.c, fade * .9); break;
          case 'crest': {   // a short sloshing wave crest: slides sideways and back
            const off = Math.sin(q.t * 5 * q.sp + q.ph) * 3 * q.r, w = Math.max(2, Math.round(q.r * 2 + 1)), X = q.x + off, Y = q.y + Math.cos(q.t * 4 + q.ph) * 1.2;
            if (on(X, Y) && on(X + w, Y)) { ctx.globalAlpha = fade * .8; ctx.fillStyle = q.c; ctx.fillRect(Math.round(X - cam.x), Math.round(Y - cam.y), w, 1); ctx.fillStyle = q.c2; ctx.fillRect(Math.round(X - cam.x + 1), Math.round(Y - cam.y - 1), Math.max(1, w - 2), 1); }
            break; }
          case 'streak': {   // a flow line drifting along the current
            const d = u * 14 * q.sp, L = Math.round(3 + q.r * 2); ctx.globalAlpha = fade * .75; ctx.fillStyle = q.c;
            for (let s = 0; s < L; s++) { const X = q.x + q.dx * (d + s), Y = q.y + q.dy * (d + s); if (on(X, Y)) ctx.fillRect(Math.round(X - cam.x), Math.round(Y - cam.y), 1, 1); }
            break; }
          case 'glint': {   // a four-point star twinkle
            if (!on(q.x, q.y)) break; const a = Math.sin(u * Math.PI), R = Math.round(q.r * a); ctx.globalAlpha = a; ctx.fillStyle = q.c; ctx.fillRect(Math.round(sx), Math.round(sy), 1, 1);
            if (R > 0) { ctx.globalAlpha = a * .7; ctx.fillStyle = q.c2; ctx.fillRect(Math.round(sx - R), Math.round(sy), R * 2 + 1, 1); ctx.fillRect(Math.round(sx), Math.round(sy - R), 1, R * 2 + 1); }
            break; }
          case 'gas': {   // a slow soft puff (bog gas)
            const R = q.r * (.5 + u), Y = q.y - u * 8 * q.sp; ctx.globalAlpha = .22 * Math.sin(u * Math.PI); LW.ell(ctx, sx, Y - cam.y, Math.round(R * 1.6), Math.max(1, Math.round(R * .8)), q.c); break; }
          case 'ember': { const Y = q.y - u * 22 * q.sp, X = q.x + Math.sin(q.t * 5 + q.ph) * 2; ctx.globalAlpha = fade; ctx.fillStyle = u < .5 ? q.c2 : q.c; ctx.fillRect(Math.round(X - cam.x), Math.round(Y - cam.y), 1, 1); break; }
          case 'drip': { const k = u * u; dot(q.x, q.y - 3 + k * 3, 1, 1, q.c, fade); if (u > .85) dot(q.x + 1, q.y, 1, 1, q.c2, (1 - u) * 6); break; }
        } }
      ctx.globalAlpha = 1; },
  });

  // ============================================================================================== BELL
  // The great bell: drawn by hand (yoke, headstock, the bronze bell, its clapper), swinging on its axle. st.amp = swing energy.
  ZF.reg('bell', {
    bake(j, Z, spec) { return { spec, ready: false, amp: 0, ph: 0, cd: 0, ring: [], small: null, glow: 0 }; },
    enter(Z, st, spec) { st.amp = 0; st.ph = 0; st.cd = 0; st.ring.length = 0; st.glow = 0;
      const p = ZF.landmark(Z, spec.landmark, spec.u, spec.v); st.at = p ? { x: p.x, y: p.y } : null; if (!st.at) return;
      st.beam = spec.beam ? spec.beam.map(u => ZF.landmark(Z, spec.landmark, u, spec.v)) : null;   // the yoke rests on the pillar tops
      st.small = Z.props.filter(q => q.S && /_smallbell/.test(q.S.id || q.spr || '') && Math.hypot(q.x - st.at.x, q.y - st.at.y) < 40); },
    update(dt, Z, st) { if (!st.at) return; st.cd -= dt; st.ph += dt * 2.6; st.amp *= Math.pow(.55, dt); if (st.amp < .002) st.amp = 0; st.glow = Math.max(0, st.glow - dt * 1.5);
      for (let i = st.ring.length - 1; i >= 0; i--) { st.ring[i].t += dt; if (st.ring[i].t > st.ring[i].l) st.ring.splice(i, 1); }
      for (const q of st.small || []) { if (q.jt > 0) { q.jt -= dt; q.frame = Math.floor(q.jt * 14 + q.ph) & 1; } else q.frame = 0; } },
    hit(Z, st, spec, x, y, r, amount) { if (!st.at) return false; const z = spec.z || 2.4;
      if (Math.hypot(x - st.at.x, y - st.at.y) > r + (spec.size || 1.3)) return false;
      if (st.cd > 0) return true; st.cd = .14; const I = clamp(Math.log10(1 + amount() * 9) / 1.3, .08, 1);   // 0.1 -> ~.1, 1 -> .77, 3 -> 1
      st.amp = Math.min(.95, st.amp + .25 + .6 * I); if (Math.abs(Math.sin(st.ph)) > .9) st.ph += .4;
      // the toll: at most ~3 a second (a gatling of darts must not become a doorbell), unless this blow is clearly harder
      const now = Wd().t; if (now - (st.sndT || -9) > .34 || I > (st.sndI || 0) + .25) { st.sndT = now; st.sndI = I;
        LW.snd('bell', { vol: .35 + .65 * I, rate: 1.12 - .4 * I }); if (I > .55) LW.snd('slam', { vol: .4 * I, rate: .7 }); }
      st.glow = Math.min(1, st.glow + .4 + I * .6); st.ring.push({ t: 0, l: .6 + I * 1.1, I });
      if (LW.Combat) { LW.Combat.shake(.04 + .22 * I * I); LW.Combat.part(st.at.x, st.at.y, z - .6, Math.round(4 + 18 * I), ['#ffe070', '#d0a030', '#fff6c0'], 1.5 + 2.5 * I, .5 + .5 * I, 3); }
      for (const q of st.small || []) q.jt = Math.max(q.jt || 0, .4 + 1.6 * I * clamp(1 - Math.hypot(q.x - st.at.x, q.y - st.at.y) / 30, .2, 1));
      return true; },
    depth(dl, Z, st, spec) { if (!st.at) return; const z = spec.z || 2.4, [ix, iy] = w2i(Z, st.at.x, st.at.y, z), cam = LW.cam;
      if (!inView(ix - cam.x, iy - cam.y, 80)) return; const S = spec.size || 1.3;
      const yk = st.beam ? st.beam.map(q => { const r = w2i(Z, q.x, q.y, z); return [r[0] - cam.x, r[1] - cam.y]; }) : null;
      // (no wx / wy: the elevation ledge masks in render.js would treat the bell's own raised dais as terrain in front of it and cut it away)
      dl.push({ k: st.at.x + st.at.y + .6, fn: ctx => drawBell(ctx, ix - cam.x, iy - cam.y, S, Math.sin(st.ph) * st.amp, st.glow, yk) }); },
    ground(ctx, Z, st) { if (!st.at) return; for (const R of st.ring) { const [sx, sy] = Wd().w2s(st.at.x, st.at.y), k = R.t / R.l, rad = 10 + k * (60 + 90 * R.I);
      ctx.globalAlpha = (1 - k) * .55 * (.4 + R.I); LW.ering(ctx, sx, sy, Math.round(rad), Math.round(rad / 2), '#ffe070', 3); ctx.globalAlpha = 1; } },
    lights(Z, st, spec) { if (!st.at) return; LW.Light.add(st.at.x, st.at.y, (spec.z || 2.4) - .4, 46 + 60 * st.glow, '#ffd070', .3 + .5 * st.glow); },
  });
  // the bell itself, pivot (headstock axle) at (px, py), swung by angle a (radians)
  function drawBell(ctx, px, py, S, a, glow, yk) { const s = S * 16, c = Math.cos(a), sn = Math.sin(a); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    const P = (u, v) => [px + u * c - v * sn, py + u * sn + v * c];
    const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach((q, i) => { const [x, y] = P(q[0], q[1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fill(); };
    // the yoke beam (does not swing): between the pillar tops (yk, screen points) or a plain bar; + the bearings
    const ya = yk ? yk[0] : [px - s * 1.25, py], yb = yk ? yk[1] : [px + s * 1.25, py];
    ctx.lineCap = 'butt'; ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(ya[0], ya[1] - 1); ctx.lineTo(yb[0], yb[1] - 1); ctx.stroke();
    ctx.strokeStyle = '#7a4c22'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ya[0], ya[1] - 3); ctx.lineTo(yb[0], yb[1] - 3); ctx.stroke();
    ctx.fillStyle = '#4a4e5a'; ctx.fillRect(Math.round(px - 7), Math.round(py - 4), 3, 5); ctx.fillRect(Math.round(px + 4), Math.round(py - 4), 3, 5);
    // profile of a church bell: crown, shoulder, waist, flaring lip
    const prof = [[-.18, .1], [-.32, .18], [-.38, .4], [-.42, .75], [-.5, 1.02], [-.62, 1.16], [.62, 1.16], [.5, 1.02], [.42, .75], [.38, .4], [.32, .18], [.18, .1]].map(q => [q[0] * s, q[1] * s]);
    poly([[-s * .22, -2], [s * .22, -2], [s * .2, s * .12], [-s * .2, s * .12]], '#3a2410');   // headstock
    poly(prof, '#7a4a14');
    poly(prof.map(q => [q[0] * .78 - s * .08, q[1]]), '#b07a22');   // lit flank (light from the upper left)
    poly([[-s * .3, s * .2], [-s * .16, s * .16], [-s * .2, s * .9], [-s * .34, s * .95]], '#f0c860');   // highlight streak
    poly([[-s * .6, s * 1.04], [s * .6, s * 1.04], [s * .62, s * 1.16], [-s * .62, s * 1.16]], '#5a3008');   // sound bow band
    poly([[-s * .42, s * .62], [s * .42, s * .62], [s * .43, s * .68], [-s * .43, s * .68]], '#d8a040');   // inscription band
    // the clapper hangs straight down while the bell swings around it
    const [cx, cy] = P(0, s * .3); const lag = -a * .6, kx = cx + Math.sin(lag) * s * .75, ky = cy + Math.cos(lag) * s * .75;
    ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(kx, ky); ctx.stroke(); ctx.fillStyle = '#3a3a44'; ctx.fillRect(Math.round(kx - 2), Math.round(ky - 1), 4, 4);
    if (glow > .02) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = glow * .45; poly(prof, '#ffd060'); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } }

  // ============================================================================================== DOORS
  // 'D' cells (js/terrain.js stamp -> G.doors): a door panel across the cell, colour from the house it belongs to (the skin theme of
  // the wall beside it: theme.doorCol, else spec.col). Shut = the cell is solid on the collision grid; open = as baked (floor).
  ZF.reg('doors', {
    bake(j, Z, spec) { const G0 = j.G, N = j.N, K = j.K, list = G0.doors || []; if (!list.length) return null; const doors = [];
      for (const ci of list) { if (!walk(K[ci])) continue; const x = ci % N, y = (ci / N) | 0, wl = (X, Y) => X >= 0 && Y >= 0 && X < N && Y < N && K[Y * N + X] === WALL;
        const ax = wl(x - 1, y) && wl(x + 1, y) ? 0 : wl(x, y - 1) && wl(x, y + 1) ? 1 : -1; if (ax < 0) continue;   // not in a wall line any more
        const nb = ax === 0 ? (y * N + x - 1) : ((y - 1) * N + x), sk = j.SK ? j.SK[nb] : 0, T = j.TH[sk] || j.th;
        doors.push({ x, y, ax, col: T.doorCol || spec.col || '#8a4a20', lock: T.lockCol || spec.lock || '#f0c040', open: 0, want: 0, ph: hash(x, y) * 6, snd: 0 }); }
      return doors.length ? { doors, stamped: false } : null; },
    enter(Z, st) { for (const d of st.doors) { d.open = 0; d.want = 0; } st.stamped = false; },
    update(dt, Z, st, spec) { const g = G(), p = g && g.p; if (!p || !Z.COL) return; const CG = Z.N * 4, R = spec.reach || 2.6;
      const N0 = LW.Net, others = N0 && N0.open && N0.peers ? Object.values(N0.peers).filter(q => q && q.in && q.av && q.zk === N0.zk).map(q => q.av) : [];   /* co-op: other players open doors too */
      for (const d of st.doors) { const cx = d.x + .5, cy = d.y + .5; let near = Math.hypot(p.x - cx, p.y - cy) < R;
        if (!near) for (const o of others) if (o && Math.hypot(o.x - cx, o.y - cy) < R) { near = true; break; }
        if (!near) for (const e of g.en) if (!e.dead && !e.asleep && Math.abs(e.x - cx) < 1.4 && Math.abs(e.y - cy) < 1.4) { near = true; break; }
        d.want = near ? 1 : 0; const was = d.open; d.open = clamp(d.open + (d.want ? 3.2 : -2.4) * dt, 0, 1);
        if (was < .05 && d.open >= .05 && Math.hypot(p.x - cx, p.y - cy) < 6) LW.snd('pick', { vol: .5, rate: .6 });
        const shut = d.open < .55, v = shut ? 2 : 0;
        if (shut || shut !== d.shut || !st.stamped) {   /* re-stamped every frame while shut: breaking an urn nearby clears the grid around it */ d.shut = shut; for (let gy = d.y * 4; gy < d.y * 4 + 4; gy++) for (let gx = d.x * 4; gx < d.x * 4 + 4; gx++) {
            // keep a sliver of the cell open on the inside so nobody gets stuck IN a shutting door
            if (shut && Math.hypot((gx + .5) / 4 - p.x, (gy + .5) / 4 - p.y) < .45) continue; Z.COL[gy * CG + gx] = v; } } }
      st.stamped = true; },
    depth(dl, Z, st) { const cam = LW.cam; for (const d of st.doors) { const [ix, iy] = w2i(Z, d.x + .5, d.y + .5, 0); if (!inView(ix - cam.x, iy - cam.y, 50)) continue;
        dl.push({ k: d.x + d.y + 1.02, fn: ctx => drawDoor(ctx, Z, d) }); } },
    // a gold padlock floats over every locked door (the doors themselves sit deep in their walls): it springs open and fades as
    // the door unlocks, so you can read the whole street's locks at a glance
    over(ctx, Z, st) { const cam = LW.cam, t = Wd().t;
      for (const d of st.doors) { if (d.open > .97) continue; const q = w2i(Z, d.x + .5, d.y + .5, 2.9), x = Math.round(q[0] - cam.x), y = Math.round(q[1] - cam.y + Math.sin(t * 2 + d.ph) * 1.5);
        if (!inView(x, y, 20)) continue; const u = d.open, L = LW.hex(d.lock), g = f => 'rgb(' + L.map(v => Math.min(255, Math.round(v * f))).join(',') + ')';
        ctx.globalAlpha = 1 - u; ctx.fillStyle = '#1a1008'; ctx.fillRect(x - 5, y - 4, 11, 10); ctx.fillStyle = g(1); ctx.fillRect(x - 4, y - 3, 9, 8); ctx.fillStyle = g(1.3); ctx.fillRect(x - 4, y - 3, 9, 1);
        const lift = Math.round(u * 6); ctx.fillStyle = g(.8); ctx.fillRect(x - 3, y - 9 - lift, 2, 6); ctx.fillRect(x + 2, y - 9 - (lift ? 0 : 0), 2, 6 - Math.min(5, lift)); ctx.fillRect(x - 3, y - 10 - lift, 7, 2);
        ctx.fillStyle = '#1a1008'; ctx.fillRect(x, y - 1, 1, 2); ctx.fillRect(x - 1, y + 1, 3, 2); }
      ctx.globalAlpha = 1; },
  });
  function drawDoor(ctx, Z, d) { const cam = LW.cam, H = 1.6, o = 1 - d.open; if (o < .02) return;
    // panel from a to a + o * (b - a) across the cell, in the middle of the wall line: it slides away into the wall as it opens
    const a = d.ax === 0 ? [d.x, d.y + .5] : [d.x + .5, d.y], b = d.ax === 0 ? [d.x + 1, d.y + .5] : [d.x + .5, d.y + 1], e = [a[0] + (b[0] - a[0]) * o, a[1] + (b[1] - a[1]) * o];
    const s = (x, y, z) => { const q = w2i(Z, x, y, z); return [q[0] - cam.x, q[1] - cam.y]; };
    const at = (t, z) => s(a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t, z);
    const quad = (t0, t1, z0, z1, col) => { const A = at(t0, z0), B = at(t1, z0), C = at(t1, z1), D = at(t0, z1);
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(C[0], C[1]); ctx.lineTo(D[0], D[1]); ctx.closePath(); ctx.fill(); };
    const c = LW.hex(d.col), sh = f => 'rgb(' + c.map(v => Math.min(255, Math.round(v * f))).join(',') + ')', lit = d.ax === 0 ? 1 : .75, L = LW.hex(d.lock), gold = f => 'rgb(' + L.map(v => Math.min(255, Math.round(v * f))).join(',') + ')';
    ctx.globalAlpha = 1; quad(0, 1, 0, H, sh(.3 * lit)); quad(.06, .94, .06, H - .06, sh(.62 * lit));   // the frame + the panel (dark, in the house colour)
    for (let k = 1; k < 4; k++) quad(k / 4 - .015, k / 4 + .015, .1, H - .1, sh(.42 * lit));             // planks
    for (const z of [.32, 1.2]) quad(0, 1, z, z + .07, gold(.75 * lit));                                  // gold bands
    // the padlock on the free edge: a shackle, the body, a keyhole
    const m = at(Math.max(.18, 1 - .24 / Math.max(.3, o)), .74), mx = Math.round(m[0]), my = Math.round(m[1]);
    ctx.fillStyle = '#2a1c08'; ctx.fillRect(mx - 4, my - 4, 9, 9); ctx.fillStyle = gold(1); ctx.fillRect(mx - 3, my - 3, 7, 7); ctx.fillStyle = gold(1.25); ctx.fillRect(mx - 3, my - 3, 7, 1);
    ctx.fillStyle = gold(.7); ctx.fillRect(mx - 3, my - 8, 1, 5); ctx.fillRect(mx + 3, my - 8, 1, 5); ctx.fillRect(mx - 2, my - 9, 5, 1);
    ctx.fillStyle = '#1a1008'; ctx.fillRect(mx, my - 1, 1, 2); ctx.fillRect(mx - 1, my + 1, 3, 2); }

  // ============================================================================================== EYES
  ZF.reg('eyes', {
    bake(j, Z, spec) { const { N, K, cells } = j, out = [], dens = spec.density === undefined ? .12 : spec.density, sz = spec.size || [2.5, 5];
      for (let i = 0; i < N * N; i++) { if (K[i] !== WALL) continue; const c = cells[i]; if (c.dist !== 1) continue; const x = i % N, y = (i / N) | 0;
        const fy = y + 1 < N && walk(K[i + N]), fx = x + 1 < N && walk(K[i + 1]); if (!fy && !fx) continue; if (hash(x * 13 + 7, y * 17 + 3) > dens) continue;
        const f = fy && (!fx || hash(x, y) < .5) ? 1 : 2, r = sz[0] + (sz[1] - sz[0]) * hash(x + 3, y + 9);
        out.push({ x: f === 1 ? x + .3 + hash(x, y + 1) * .4 : x + 1.02, y: f === 1 ? y + 1.02 : y + .3 + hash(x + 1, y) * .4, z: .7 + hash(x + 7, y + 7) * .9, r, k: x + y + 1.05, ph: hash(x * 3, y * 5) * 20, iris: spec.iris || '#3ae070' }); }
      // spec.edge: eyes in the visible cliffs of islands too (a pit cell in front of walkable ground: its face hangs below the edge)
      if (spec.edge) for (let i = 0; i < N * N; i++) { if (K[i] !== PIT) continue; const x = i % N, y = (i / N) | 0; if (hash(x * 11 + 2, y * 7 + 9) > spec.edge) continue;
        const fy = y > 0 && walk(K[i - N]), fx = x > 0 && walk(K[i - 1]); if (!fy && !fx) continue; const f = fy && (!fx || hash(x, y) < .5) ? 1 : 2, r = sz[0] + (sz[1] - sz[0]) * hash(x + 4, y + 2) * .7;
        out.push({ x: f === 1 ? x + .3 + hash(x, y + 3) * .4 : x + .02, y: f === 1 ? y + .02 : y + .3 + hash(x + 3, y) * .4, z: -.35 - hash(x + 1, y + 5) * .3, r, k: x + y + .05, ph: hash(x * 5, y * 3) * 20, iris: spec.iris || '#3ae070' }); }
      return { eyes: out, big: [] }; },
    enter(Z, st, spec) { st.big = []; for (const b of spec.big || []) { const p = ZF.landmark(Z, b.landmark, b.u, b.v); if (p) st.big.push({ x: p.x, y: p.y, z: b.z || 1.5, r: b.r || 10, k: p.x + p.y + (b.dk || .5), ph: Math.random() * 20, iris: b.iris || spec.iris || '#3ae070' }); } },
    depth(dl, Z, st) { const cam = LW.cam, g = G(), p = g && g.p; if (!p) return;
      for (const e of st.eyes.concat(st.big)) { const [ix, iy] = w2i(Z, e.x, e.y, e.z); if (!inView(ix - cam.x, iy - cam.y, 30)) continue;
        dl.push({ k: e.k, fn: ctx => drawEye(ctx, ix - cam.x, iy - cam.y, e, p) }); } },
  });
  function drawEye(ctx, sx, sy, e, p) { const t = Wd().t, r = e.r, rx = Math.round(r * 1.3), ry = Math.max(1, Math.round(r * .8));
    const bl = ((t * .23 + e.ph) % 4.5); const blink = bl < .16 ? Math.sin(bl / .16 * Math.PI) : 0, open = 1 - blink;
    const [px, py] = Wd().w2s(p.x, p.y, .9), dx = px - sx, dy = py - sy, d = Math.hypot(dx, dy) || 1, lx = dx / d * Math.min(rx * .45, d * .05 + 1), ly = dy / d * Math.min(ry * .45, d * .05 + 1);
    LW.ell(ctx, sx, sy, rx + 1, ry + 1, '#1a0a10');
    if (open < .15) { ctx.fillStyle = '#5a2030'; ctx.fillRect(Math.round(sx - rx), Math.round(sy), rx * 2 + 1, 1); return; }
    const ry2 = Math.max(1, Math.round(ry * open)); LW.ell(ctx, sx, sy, rx, ry2, '#e8e0c8'); LW.ell(ctx, sx - 1, sy - 1, Math.max(1, rx - 2), Math.max(1, ry2 - 1), '#fffaf0');
    ctx.fillStyle = '#c04050'; ctx.fillRect(Math.round(sx + rx * .4), Math.round(sy - 1), Math.max(1, Math.round(r * .4)), 1);   // a red vein
    const ir = Math.max(1, Math.round(r * .55)); LW.ell(ctx, sx + lx, sy + ly, ir, Math.min(ir, ry2), e.iris); LW.ell(ctx, sx + lx, sy + ly, Math.max(1, ir >> 1), Math.max(1, Math.min(ir, ry2) >> 1), '#06080a');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(sx + lx - ir * .4), Math.round(sy + ly - ir * .5), 1, 1); }

  // ============================================================================================== CHAINS
  ZF.reg('chains', {
    bake(j, Z, spec) { const { N, K, cells } = j, out = [], dens = spec.density === undefined ? .02 : spec.density;
      for (let i = 0; i < N * N; i++) { if (!walk(K[i]) || cells[i].dist > (spec.maxDist || 2)) continue; const x = i % N, y = (i / N) | 0; if (hash(x * 31 + 5, y * 29 + 11) > dens) continue;
        const ln = spec.len || [1.3, 2.3]; out.push({ x: x + .5, y: y + .5, top: spec.top || 3.4, len: ln[0] + (ln[1] - ln[0]) * hash(x + 5, y + 2), ph: hash(x, y * 3) * 6.28, hook: spec.hook !== false && hash(x + 2, y) < .75 }); }
      return out.length ? { chains: out } : null; },
    depth(dl, Z, st, spec) { const cam = LW.cam, t = Wd().t, cols = spec.cols || ['#2a2c34', '#5a5e6a', '#9a9eaa'];
      for (const q of st.chains) { const [ix, iy] = w2i(Z, q.x, q.y, q.top); if (!inView(ix - cam.x, iy - cam.y + 40, 60)) continue;
        dl.push({ k: q.x + q.y + .1, fn: ctx => { const sw = Math.sin(t * 1.3 + q.ph) * 3 + Math.sin(t * 2.9 + q.ph * 2) * 1, n = Math.round(q.len * 16 / 3), X0 = ix - cam.x, Y0 = iy - cam.y;
          for (let k = 0; k < n; k++) { const f = k / n, x = X0 + sw * f * f, y = Y0 + k * 3; ctx.globalAlpha = Math.min(1, f * 4 + .15); ctx.fillStyle = cols[k & 1 ? 0 : 1]; ctx.fillRect(Math.round(x) - (k & 1 ? 0 : 1), Math.round(y), k & 1 ? 1 : 3, k & 1 ? 3 : 2); ctx.fillStyle = cols[2]; if (!(k & 1)) ctx.fillRect(Math.round(x) - 1, Math.round(y), 1, 1); }
          ctx.globalAlpha = 1; const hx = X0 + sw, hy = Y0 + n * 3;
          if (q.hook) { ctx.fillStyle = cols[1]; ctx.fillRect(Math.round(hx) - 1, Math.round(hy), 2, 4); ctx.fillRect(Math.round(hx) + 1, Math.round(hy) + 3, 1, 3); ctx.fillRect(Math.round(hx) - 2, Math.round(hy) + 5, 4, 1); ctx.fillRect(Math.round(hx) - 3, Math.round(hy) + 3, 1, 2); ctx.fillStyle = cols[2]; ctx.fillRect(Math.round(hx) - 1, Math.round(hy), 1, 2); if (spec.blood) { ctx.fillStyle = spec.blood; ctx.fillRect(Math.round(hx) - 3, Math.round(hy) + 4, 1, 1); ctx.fillRect(Math.round(hx) + 1, Math.round(hy) + 5, 1, 2); } }
          else { ctx.fillStyle = cols[0]; ctx.fillRect(Math.round(hx) - 2, Math.round(hy), 5, 5); ctx.fillStyle = cols[1]; ctx.fillRect(Math.round(hx) - 1, Math.round(hy) + 1, 3, 3); } } }); } },
  });

  // ============================================================================================== REFRACT
  // bake: every connected blob of crystal pixels (the spec.ramp, any face) becomes one lens with its own alpha mask
  ZF.reg('refract', {
    bake(j, Z, spec) { const { WW, WH, MT, CI, N } = j, n = WW * WH, nm = spec.ramp || 'crys';
      // that ramp in the zone theme AND in every skin (set pieces / landmarks reuse the theme's ramps under their own indices)
      const RS = new Set(j.RI.map(r => r[nm]).filter(v => v !== undefined)); if (!RS.size) return null;
      const byCell = new Map(); for (let i = 0; i < n; i++) { if (!RS.has(MT[i])) continue; const ci = CI[i]; if (ci < 0) continue; let a = byCell.get(ci); if (!a) byCell.set(ci, a = []); a.push(i); }
      if (!byCell.size) return null;
      // group touching cells (8-neighbourhood) into crystals
      const lab = new Map(); let nl = 0; for (const ci of byCell.keys()) { if (lab.has(ci)) continue; nl++; const q = [ci]; lab.set(ci, nl);
        while (q.length) { const c = q.pop(), x = c % N, y = (c / N) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const d = (y + dy) * N + x + dx; if (byCell.has(d) && !lab.has(d)) { lab.set(d, nl); q.push(d); } } } }
      const groups = new Map(); lab.forEach((l, ci) => { let g = groups.get(l); if (!g) groups.set(l, g = { px: [], k: -1e9, cx: 0, cy: 0, nc: 0 }); for (const i of byCell.get(ci)) g.px.push(i); const x = ci % N, y = (ci / N) | 0; g.k = Math.max(g.k, x + y + 1.02); g.cx += x + .5; g.cy += y + .5; g.nc++; });
      const lens = []; groups.forEach(g => { if (g.px.length < 60) return; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (const i of g.px) { const x = i % WW, y = (i / WW) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        const w = x1 - x0 + 1, h = y1 - y0 + 1, mask = LW.mk(w, h), mg = mask.getContext('2d'), id = mg.createImageData(w, h);
        for (const i of g.px) id.data[((((i / WW) | 0) - y0) * w + i % WW - x0) * 4 + 3] = 255; mg.putImageData(id, 0, 0);
        // the reflection's anchor: the mask's mean column, and the top of the crystal in that column (wide groups have gaps)
        let sx = 0; for (const i of g.px) sx += i % WW; const mc = Math.round(sx / g.px.length) - x0; let mt = 0; for (let y = 0; y < h; y++) if (id.data[(y * w + mc) * 4 + 3]) { mt = y; break; }
        lens.push({ x: x0, y: y0, w, h, mask, k: g.k, wx: g.cx / g.nc, wy: g.cy / g.nc, ph: hash(x0, y0) * 6.28, mc, mt }); });
      return lens.length ? { lens } : null; },
    // the crystal shows whoever stands near it UPSIDE DOWN inside it (feet at the top, head hanging down), slightly squashed and
    // swaying, tinted ice blue, behind a few facet lines and a sweeping glint. Taken from this frame's depth list (sprites with a
    // world anchor), so the player, monsters, minions and npcs all show; nothing near = just the glint.
    depth(dl, Z, st, spec) { const cam = LW.cam; if (LW.REC) return; const RG = spec.range || 5.5;
      const src = dl.filter(d => d.wx !== undefined && (d.img || d.fn) && !d.noReflect);
      const g = G(), p = g && g.p, ps = p ? Wd().w2s(p.x, p.y, .8) : null, pk = p ? p.x + p.y : -1e9;
      for (const L of st.lens) { if (L.x - cam.x > W || L.y - cam.y > VH || L.x + L.w - cam.x < 0 || L.y + L.h - cam.y < 0) continue;
        const its = src.filter(d => Math.hypot(d.wx - L.wx, d.wy - L.wy) < RG);
        // the player behind a crystal shows through its occluder's see-through hole: the lens goes faint over her so she stays readable
        const behind = ps && pk < L.k && ps[0] > L.x - cam.x - 12 && ps[0] < L.x - cam.x + L.w + 12 && ps[1] > L.y - cam.y - 8 && ps[1] < L.y - cam.y + L.h + 30;
        dl.push({ k: L.k, fn: ctx => crystal(ctx, Z, L, spec, its, behind ? .3 : 1) }); } },
  });
  let rB = null;
  const buf = (c, w, h) => { if (!c || c.width < w || c.height < h) c = LW.mk(Math.max(w, c ? c.width : 0, 64), Math.max(h, c ? c.height : 0, 64)); return c; };
  function crystal(ctx, Z, L, spec, its, fade) { const cam = LW.cam, X = L.x - cam.x, Y = L.y - cam.y, w = L.w, h = L.h, t = Wd().t, R0 = LW.R;
    rB = buf(rB, w, h); const gb = rB.getContext('2d'); gb.setTransform(1, 0, 0, 1, 0, 0); gb.globalCompositeOperation = 'source-over'; gb.globalAlpha = 1; gb.clearRect(0, 0, rB.width, rB.height);
    // reflections: each sprite flipped about its own axis so its FEET land a fifth of the way down the crystal, its body hanging below;
    // pulled toward the crystal's middle (a third of its real offset), squashed a little, swaying slowly
    const pl = G() && G().p, topY = pl ? pl.topY : 0;   // (drawing the witch sets p.topY, which the HUD reads)
    const lcx = X + L.mc, top = Y + L.mt + Math.min(14, (h - L.mt) * .18); LW.R = (x, y, ww, hh, c) => { gb.fillStyle = c; gb.fillRect(Math.round(x), Math.round(y), ww, hh); };
    try { for (const d of its.sort((a, b) => b.wy + b.wx - a.wy - a.wx)) { const [sx, sy] = Wd().w2s(d.wx, d.wy), sq = .82, sw = Math.sin(t * 1.3 + L.ph + d.wx) * 1.5;
        const dx = lcx + (sx - lcx) * .15 - sx + sw;
        gb.save(); gb.setTransform(1, 0, 0, -sq, dx - X, top + sy * sq - Y);   // y' = top - (y - sy) * sq: the feet at `top`, the head below
        try { if (d.fn) d.fn(gb); else { gb.globalAlpha = d.a !== undefined ? d.a : 1; gb.drawImage(d.img, d.x, d.y); } } catch (e) { /* left out of the crystal */ }
        gb.restore(); } }
    finally { LW.R = R0; gb.setTransform(1, 0, 0, 1, 0, 0); gb.globalAlpha = 1; if (pl) pl.topY = topY; }
    // ice tint over the reflections, facet lines, the glint, then cut to the crystal's own pixels
    gb.globalCompositeOperation = 'source-atop'; gb.fillStyle = spec.tint || 'rgba(140,210,255,.35)'; gb.fillRect(0, 0, w, h); gb.globalCompositeOperation = 'source-over';
    const nf = spec.facets || 3; gb.strokeStyle = 'rgba(235,252,255,.45)'; gb.lineWidth = 1; for (let f = 1; f < nf; f++) { const a = f / nf, sk = (hash(f, L.x) - .5) * w * .4; gb.beginPath(); gb.moveTo(w * a + sk, 0); gb.lineTo(w * a - sk, h); gb.stroke(); }
    const gx = ((t * 18 + L.ph * 30) % (w + h * 2)) - h; gb.fillStyle = 'rgba(255,255,255,.3)'; gb.beginPath(); gb.moveTo(gx, 0); gb.lineTo(gx + 4, 0); gb.lineTo(gx + 4 + h * .6, h); gb.lineTo(gx + h * .6, h); gb.closePath(); gb.fill();
    gb.globalCompositeOperation = 'destination-in'; gb.drawImage(L.mask, 0, 0); gb.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = (spec.alpha || .75) * (fade === undefined ? 1 : fade); ctx.drawImage(rB, 0, 0, w, h, X, Y, w, h); ctx.globalAlpha = 1; }
})();
