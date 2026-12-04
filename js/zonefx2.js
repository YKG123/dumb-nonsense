'use strict';
// ============================================================================================================
// LW.ZoneFx, batch 4 kinds (signature areas js/art/themes_sig_{g,h}.js). Same contract as js/zonefx.js (bake / enter / update /
// ground / depth / lights / over / hit). Loaded right after it.
//
//   trains     { kind:'trains', period:[18,26], warn:3.2, speed:22, cars:3, carLen:3.4, hw:.8, H:1.55, dmg:.45, cols:{...}, portal:{...} }
//              TRAINS on every G.rails track (mapdef feature { t:'rail' }, js/terrain.js). Telegraphed: chevrons light up along the
//              track and pulse faster, the signals turn red, a horn sounds; then a train shoots through end to end. It hits whoever
//              stands on the track (player: dmg x max life, once a pass, flung off the rails; monsters too: lure them in). The
//              timetable runs off the wall clock, so everyone online sees the same trains. A rail with carve:false runs between two
//              PORTALS over the void (subspace): spec.portal draws them.
//   reveal     { kind:'reveal', far:18, speed:11, every:.9, fadeOut:.55, stars:.07 }   THE TIME RIFT: the whole zone is invisible (black).
//              Walking sends cascades rippling out over the connected ground (lighting it as they pass, then fading); the ground right
//              at your feet goes dark.
//   starscroll { kind:'starscroll', ramp:'sfield', speed:10, cols:[..] }   pixels of that ramp (top faces) show a star pattern that
//              scrolls left (the rift's star panels). List it BEFORE 'reveal'.
//   strands    { kind:'strands', ramp:'wire', r:44, life:2.6 }   RGB: the wire ramp cycles through the rainbow where you have walked
//              (a fading trail) and faintly everywhere else.
//   keyboard   { kind:'keyboard', landmark:'rgb_keyboard' }   a giant RGB keyboard on that landmark: keys go down under anyone who
//              steps on them (clack + a ripple of light), a rainbow wave runs over the caps.
//   redeyes    { kind:'redeyes', density:.05, size:[3,8] }   SUBSPACE: red eyes in the dark (non-walkable ground near the
//              walkways): some watch you, some look about, some stare, some sleep, some are clusters that open as you come close.
//              Near a train track they are the SIGNALS: they open wide and stare up the line when a train is coming.
//   floormirror{ kind:'floormirror', ramps:['mfloor'], alpha:.42, tint }   mirror floors: everyone standing on them is reflected
//              upside down under their feet.
//   hangmirror { kind:'hangmirror', density:.03 }   framed mirrors hanging on wires from out of view (some turned diagonally, some
//              cracked so the reflection breaks apart, some so shattered they show nothing), reflecting whoever is near.
//   billboards { kind:'billboards', density:.06, set:'vapor' }   VAPORWAVE: Win95 windows, error screens, cursors, prisms, busts with
//              censor bars, katakana, a synth sun, palm silhouettes ... floating over the void beside the walkways.
//   crt        { kind:'crt', alpha:.07 }   scanlines + a slow rolling bar over the whole screen.
//   sunset     { kind:'sunset', ... }   THE CANOPY: the sky glare of the sunset clearings (slanting sunbeams from an off-screen sun, warm light
//              on everything in them) and the rain falling only in the gloomy undergrowth (theme.biome(x, y) > .5 = sunset).
//   clouds     { kind:'clouds', cols:[..], n:14, speed:.4, wind:{ rate, cols, gust } }   SKY: banks of cloud drifting below the
//              platforms (masked to the pit = the open sky), wind streaks, and gusts that lean on you.
//   skychains  { kind:'skychains', up:.05, down:.03, cols:[..] }   chains running straight up out of view from the platforms' edges
//              (the platforms hang from the sky) + chains with hooks / crates dangling below them.
// ============================================================================================================
(function () {
  const LW = window.LW, W = LW.W, VH = LW.VH, clamp = LW.clamp, hash = LW.hash, ZF = LW.ZoneFx;
  const Wd = () => LW.World, G = () => LW.G;
  const PIT = 5, FLOOR = 1, PATH = 2, WALL = 3, VOID = 0, LOW = 4;
  const walk = k => k === FLOOR || k === PATH;
  const w2i = ZF.w2i;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const inView = (sx, sy, m) => sx > -m && sy > -m && sx < W + m && sy < VH + m;
  const rgba = (hex, a) => { const c = LW.hex(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
  const hsl = (h, s, l, a) => 'hsla(' + (((h % 360) + 360) % 360).toFixed(0) + ',' + s + '%,' + l + '%,' + (a === undefined ? 1 : a) + ')';
  const hslHex = (h, s, l) => { h = ((h % 360) + 360) % 360; s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)))).toString(16).padStart(2, '0'); return '#' + f(0) + f(8) + f(4); };
  const NET = () => LW.Net && LW.Net.on ? LW.Net : null;
  const players = () => { const g = G(), out = []; if (g && g.p && g.p.hp > 0 && g.mode !== 'dead') out.push(g.p); return out; };
  // screen point of a world point at absolute height z (the ground is NOT added: trains / keys pass their own base)
  const scr = (Z, x, y, z) => [(x - y) * 16 + Z.OX - LW.cam.x, (x + y) * 8 + Z.OY - LW.cam.y - z * 16];
  const gz = (Z, x, y) => Z.gz ? Z.gz(x, y) : 0;
  const poly = (ctx, pts, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); };
  // a mask canvas (alpha 255 where pick(i) is true) over the bounding box of the picked world-image pixels -> { c, x, y, w, h } or null
  ZF.maskOf = (j, pick) => { const { WW, WH } = j, n = WW * WH; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let i = 0; i < n; i++) if (pick(i)) { const x = i % WW, y = (i / WW) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null; const w = x1 - x0 + 1, h = y1 - y0 + 1, c = LW.mk(w, h), g = c.getContext('2d'), id = g.createImageData(w, h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (pick(y * WW + x)) id.data[((y - y0) * w + x - x0) * 4 + 3] = 255;
    g.putImageData(id, 0, 0); return { c, x: x0, y: y0, w, h }; };
  const ramp = (j, name) => { const r = j.RI && j.RI[0] ? j.RI[0][name] : undefined; return r; };
  let TMP = null, TMP2 = null; const tmp = () => { if (!TMP) TMP = LW.mk(W, VH); return TMP; }, tmp2 = () => { if (!TMP2) TMP2 = LW.mk(W, VH); return TMP2; };
  ZF.tmp = tmp;

  // ============================================================================================== TRAINS
  const T0 = () => Date.now() / 1000;
  const TRAIN_COLS = { body: '#b8bec8', hi: '#e4e8ee', lo: '#7a828e', dark: '#30343c', stripe: '#d02838', stripe2: '#f0c030', win: '#ffe8a0', winLo: '#5a6070', roof: '#8a909a', face: '#9aa2ac', lamp: '#fff8d0', tail: '#ff3020', chev: '#ffb020', chev2: '#ff3020' };
  ZF.reg('trains', {
    bake(j, Z, spec) { const rails = (j.G.rails || []).map((r, i) => {
        const P = spec.period || [18, 26], h = hash(i * 7 + 3, Math.round(r.c) * 5 + 1);
        return Object.assign({}, r, { i, P: P[0] + (P[1] - P[0]) * h, off: hash(i * 13 + 1, Math.round(r.a0) + 9) * 97, hw: spec.hw || .8, hitN: -1 }); });
      return rails.length ? { rails, cur: [], enterT: 0, sig: [] } : null; },
    enter(Z, st, spec) { st.enterT = T0(); st.zb = null; for (const r of st.rails) { r.hitN = -1; r.snd = -1; r.zb = r.carve ? gz(Z, r.ax ? r.c : (r.a0 + r.a1) / 2, r.ax ? (r.a0 + r.a1) / 2 : r.c) : (spec.z || 0); }
      // signal posts every ~9 tiles on the -across side of carved tracks (the side the camera sees past)
      st.sig = []; for (const r of st.rails) if (r.carve && spec.signals !== false) for (let a = r.a0 + 2; a < r.a1 - 1; a += 9) { const o = r.c - r.hw - .55, x = r.ax ? o : a, y = r.ax ? a : o;
        st.sig.push({ r, x, y }); } },
    // where is rail r's train at time T? -> { ph:'idle'|'warn'|'pass', w (0..1 warning), front, back, dir, n }
    state(r, T, spec, st) { const warn = spec.warn || 3.2, v = spec.speed || 22, L = (spec.cars || 3) * (spec.carLen || 3.4), t = T + r.off, n = Math.floor(t / r.P), tp = t - n * r.P;
      const dir = hash(n * 3 + r.i, 77) < .5 ? 1 : -1, len = r.a1 - r.a0 + L + 2;
      if (T - tp < st.enterT - .01) return { ph: 'idle', n };   // its warning began before you arrived: you never saw it, so it doesn't run
      if (tp < warn) return { ph: 'warn', w: tp / warn, n, dir };
      const d = (tp - warn) * v; if (d > len) return { ph: 'idle', n };
      const front = dir > 0 ? r.a0 - 1 + d : r.a1 + 1 - d, back = front - dir * L; return { ph: 'pass', w: 1, n, dir, front, back, lo: Math.min(front, back), hi: Math.max(front, back) }; },
    update(dt, Z, st, spec) { const T = T0(), K = ZF.KINDS.trains, g = G(), p = g && g.p, C = LW.Combat;
      st.rails.forEach((r, k) => { const s = st.cur[k] = K.state(r, T, spec, st);
        const near = p ? Math.abs((r.ax ? p.x : p.y) - r.c) : 99, along = p ? (r.ax ? p.y : p.x) : 0, inSpan = along > r.a0 - 12 && along < r.a1 + 12;
        if (s.ph === 'warn' && r.snd !== s.n * 2 && near < 16 && inSpan) { r.snd = s.n * 2; LW.snd('horn', { vol: clamp(1.2 - near / 16, .25, 1) }); }
        if (s.ph === 'pass' && r.snd !== s.n * 2 + 1 && near < 18 && inSpan) { r.snd = s.n * 2 + 1; LW.snd('train', { vol: clamp(1.2 - near / 18, .2, 1) }); }
        if (s.ph !== 'pass') return;
        const hit = (x, y, rad) => { const ac = (r.ax ? x : y) - r.c, al = r.ax ? y : x; return Math.abs(ac) < r.hw + rad && al > s.lo - rad && al < s.hi + rad; };
        // the player: once per train, a big hit, flung off the rails to the near side
        // the player: a big hit when it reaches you, then it keeps running you over every .25 s you stay on the track
        for (const q of players()) if (hit(q.x, q.y, .22) && !q.god && C) { const first = r.hitN !== s.n, now = Wd().t; if (!first && now - (r.tickT || 0) < .25) continue;
          r.hitN = s.n; r.tickT = now; C.hitPlayer(q.st.maxLife * (first ? (spec.dmg || .45) : (spec.tick || .12)), 'phys', { pre: true }); C.shake(first ? .6 : .3);
          for (let i = 0; i < (first ? 18 : 6); i++) C.part(q.x, q.y, .8, 1, ['#ffffff', '#ffd060', '#ff6030'], 3, .5); }
        // monsters (the host decides online): squashed, flung aside. Bosses only get a scratch.
        if (C && g && (!NET() || NET().host)) for (const e of g.en) { if (e.dead || e.hide || e.trainN === r.i * 100000 + s.n || !hit(e.x, e.y, e.r * .6)) continue; e.trainN = r.i * 100000 + s.n;
          const ac = (r.ax ? e.x : e.y) - r.c, side = ac >= 0 ? 1 : -1, kx = r.ax ? side * 14 : s.dir * 9, ky = r.ax ? s.dir * 9 : side * 14;
          C.hitEnemy(e, e.mhp * (e.boss ? .06 : .85), { elem: 'phys', kx, ky, noLeech: true, noAil: true }); C.part(e.x, e.y, .8, 10, ['#ffffff', '#ffd060'], 3, .4); } }); },
    ground(ctx, Z, st, spec) { const t = Wd().t, cols = Object.assign({}, TRAIN_COLS, spec.cols || {});
      st.rails.forEach((r, k) => { const s = st.cur[k]; if (!s || s.ph === 'idle') return;
        // chevrons along the track pointing the way the train comes; faster + redder as it gets close
        const w = s.ph === 'warn' ? s.w : 1, pulse = .5 + .5 * Math.sin(t * (8 + w * 16)), a = (.4 + .55 * w) * (.5 + .5 * pulse), col = w > .6 || s.ph === 'pass' ? cols.chev2 : cols.chev;
        const ux = r.ax ? -16 : 16, uy = 8, ul = Math.hypot(ux, uy), dx = ux / ul * s.dir, dy = uy / ul * s.dir, nx = -dy, ny = dx;
        ctx.globalAlpha = a; ctx.fillStyle = col;
        for (let al = r.a0 + .75; al < r.a1 - .4; al += 1.5) { const x = r.ax ? r.c : al, y = r.ax ? al : r.c, [sx, sy] = scr(Z, x, y, r.zb); if (!inView(sx, sy, 12)) continue;
          // a sweep: the chevrons light in sequence toward you
          const ph = ((al - r.a0) * s.dir * -.35 + t * 6) % 3; if (ph < 0 || ph > 1.6) continue;
          for (let q = -6; q <= 6; q++) { const tx = sx + nx * q * 1.1 - dx * Math.abs(q) * 1.5, ty = sy + ny * q * 1.1 - dy * Math.abs(q) * 1.5; ctx.fillRect(Math.round(tx), Math.round(ty), 2, 2); } }
        ctx.globalAlpha = 1; }); },
    depth(dl, Z, st, spec) { const cols = Object.assign({}, TRAIN_COLS, spec.cols || {}), t = Wd().t, H = spec.H || 1.55, L = spec.carLen || 3.4, gap = .3;
      // signals
      for (const q of st.sig) { const [sx, sy] = scr(Z, q.x, q.y, q.r.zb); if (!inView(sx, sy, 40)) continue; const k = st.rails.indexOf(q.r), s = st.cur[k] || { ph: 'idle' };
        dl.push({ k: q.x + q.y, wx: q.x, wy: q.y, fn: ctx => { const X = Math.round(sx), Y = Math.round(sy); ctx.fillStyle = cols.dark; ctx.fillRect(X, Y - 22, 1, 22); ctx.fillStyle = '#1a1c22'; ctx.fillRect(X - 2, Y - 30, 5, 9);
          const red = s.ph === 'pass' || (s.ph === 'warn' && (Math.floor(t * (3 + s.w * 6)) & 1)); ctx.fillStyle = red ? '#ff2a20' : '#401010'; ctx.fillRect(X - 1, Y - 29, 3, 3); ctx.fillStyle = s.ph === 'idle' ? '#30ff70' : '#103018'; ctx.fillRect(X - 1, Y - 25, 3, 3); } }); }
      st.rails.forEach((r, k) => { const s = st.cur[k];
        if (spec.portal) for (const end of [0, 1]) portal(dl, Z, r, end, s, spec, t);
        if (!s || s.ph !== 'pass') return;
        const lo = Math.max(s.lo, r.a0), hi = Math.min(s.hi, r.a1); if (hi <= lo) return;
        for (let a = Math.floor(lo); a < hi; a++) { const u0 = Math.max(a, lo), u1 = Math.min(a + 1, hi); if (u1 - u0 < .01) continue;
          const mx = r.ax ? r.c : (u0 + u1) / 2, my = r.ax ? (u0 + u1) / 2 : r.c, [sx, sy] = scr(Z, mx, my, r.zb); if (!inView(sx, sy, 60)) continue;
          dl.push({ k: mx + my + r.hw * .5, fn: ctx => drawSlice(ctx, Z, r, s, u0, u1, H, L, gap, cols, spec, t) }); } }); },
    lights(Z, st, spec) { const cols = Object.assign({}, TRAIN_COLS, spec.cols || {}), t = Wd().t;
      st.rails.forEach((r, k) => { const s = st.cur[k]; if (!s || s.ph === 'idle') return;
        if (s.ph === 'warn') { for (const q of st.sig) if (q.r === r && Math.floor(t * (3 + s.w * 6)) & 1) LW.Light.add(q.x, q.y, 1.8, 26, '#ff3020', .5);
          if (spec.portal) for (const end of [0, 1]) { const a = end ? r.a1 : r.a0, x = r.ax ? r.c : a, y = r.ax ? a : r.c; LW.Light.add(x, y, 1, 50 + 40 * s.w, spec.portal.glow || '#ff2030', .25 + .4 * s.w); } return; }
        const fa = s.front, x = r.ax ? r.c : fa, y = r.ax ? fa : r.c; if (fa > r.a0 - 1 && fa < r.a1 + 1) LW.Light.add(x, y, .8, 90, cols.lamp, .7);
        for (let a = Math.max(s.lo, r.a0) + 1; a < Math.min(s.hi, r.a1); a += 2.5) LW.Light.add(r.ax ? r.c : a, r.ax ? a : r.c, 1, 34, cols.win, .35); }); },
  });
  // ZF.trainDepth(dl, Z, r, s, spec): push the depth-sorted slices of a train in state s on rail r (one-off trains: js/boss_moves_maps.js railway)
  ZF.trainDepth = (dl, Z, r, s, spec) => { const cols = Object.assign({}, TRAIN_COLS, spec.cols || {}), t = Wd().t, H = spec.H || 1.55, L = spec.carLen || 3.4, gap = .3;
    const lo = Math.max(s.lo, r.a0), hi = Math.min(s.hi, r.a1); if (hi <= lo) return;
    for (let a = Math.floor(lo); a < hi; a++) { const u0 = Math.max(a, lo), u1 = Math.min(a + 1, hi); if (u1 - u0 < .01) continue;
      const mx = r.ax ? r.c : (u0 + u1) / 2, my = r.ax ? (u0 + u1) / 2 : r.c, [sx, sy] = scr(Z, mx, my, r.zb); if (!inView(sx, sy, 60)) continue;
      dl.push({ k: mx + my + r.hw * .5, fn: ctx => drawSlice(ctx, Z, r, s, u0, u1, H, L, gap, cols, spec, t) }); } };
  ZF.trainScr = scr;
  // one 1-tile slice of a passing train: the cars' visible +across side, roof, and the +along end faces that fall in it
  function drawSlice(ctx, Z, r, s, u0, u1, H, L, gap, cols, spec, t) {
    const zb = r.zb, hw = r.hw, P = (al, ac, z) => r.ax ? scr(Z, r.c + ac, al, zb + z) : scr(Z, al, r.c + ac, zb + z);
    const sideAc = r.ax ? hw : hw;   // the +across face (+x for a y-rail, +y for an x-rail) is the one the camera sees
    const nCars = spec.cars || 3;
    for (let ci = 0; ci < nCars; ci++) { const c0 = s.lo + ci * L, c1 = c0 + L - gap, a = Math.max(u0, c0), b = Math.min(u1, c1); if (b - a < .005) continue;
      const lead = s.dir > 0 ? ci === nCars - 1 : ci === 0;
      // side
      const quad = (z0, z1, col) => poly(ctx, [P(a, sideAc, z0), P(b, sideAc, z0), P(b, sideAc, z1), P(a, sideAc, z1)], col);
      quad(0, H, cols.body); quad(0, .16, cols.dark); quad(.16, .24, cols.lo); quad(.38, .48, cols.stripe); quad(.48, .52, cols.stripe2); quad(H - .1, H, cols.hi);
      // windows: every .9 along the car, a lit pane (doors: a taller dark pair now and then)
      for (let wq = c0 + .25; wq < c1 - .4; wq += .9) { const wa = Math.max(a, wq), wb = Math.min(b, wq + .58); if (wb - wa < .01) continue; const door = Math.round((wq - c0) / .9) % 4 === 2;
        poly(ctx, [P(wa, sideAc, door ? .22 : .66), P(wb, sideAc, door ? .22 : .66), P(wb, sideAc, 1.22), P(wa, sideAc, 1.22)], door ? cols.winLo : cols.win);
        if (!door) poly(ctx, [P(wa, sideAc, 1.06), P(wb, sideAc, 1.06), P(wb, sideAc, 1.22), P(wa, sideAc, 1.22)], cols.hi); }
      // roof
      poly(ctx, [P(a, -hw, H), P(b, -hw, H), P(b, hw, H), P(a, hw, H)], cols.roof);
      poly(ctx, [P(a, -.12, H + .02), P(b, -.12, H + .02), P(b, .12, H + .02), P(a, .12, H + .02)], cols.lo);
      // the +along end of this car, if it is in this slice: the face the camera sees
      if (c1 >= u0 && c1 <= u1 + .001) { const e = c1; poly(ctx, [P(e, -hw, 0), P(e, hw, 0), P(e, hw, H), P(e, -hw, H)], cols.face);
        poly(ctx, [P(e, -hw * .7, .7), P(e, hw * .7, .7), P(e, hw * .7, 1.25), P(e, -hw * .7, 1.25)], lead && s.dir > 0 ? cols.winLo : cols.dark);
        if (lead && s.dir > 0) for (const ac of [-hw * .55, hw * .55]) { const [lx, ly] = P(e, ac, .35); ctx.fillStyle = cols.lamp; ctx.fillRect(Math.round(lx) - 1, Math.round(ly) - 1, 3, 2); }
        if (!lead && s.dir < 0 && ci === nCars - 1) for (const ac of [-hw * .55, hw * .55]) { const [lx, ly] = P(e, ac, .35); ctx.fillStyle = cols.tail; ctx.fillRect(Math.round(lx) - 1, Math.round(ly) - 1, 2, 2); } }
      // a train leaving through a portal / into a tunnel: the cut end shows the car's section, dark
      if (spec.portal && (a <= r.a0 + .01 || b >= r.a1 - .01)) { const e = b >= r.a1 - .01 ? b : a; poly(ctx, [P(e, -hw, 0), P(e, hw, 0), P(e, hw, H), P(e, -hw, H)], rgba(spec.portal.core || '#000000', .85)); } }
  }
  // subspace: the gap the train comes out of / goes into: an upright tear at each end of the line, open wide while a train is near
  function portal(dl, Z, r, end, s, spec, t) { const a = end ? r.a1 : r.a0, x = r.ax ? r.c : a, y = r.ax ? a : r.c, [sx, sy] = scr(Z, x, y, r.zb); if (!inView(sx, sy, 80)) return;
    const P = spec.portal, open = !s || s.ph === 'idle' ? .25 : s.ph === 'warn' ? .25 + .75 * s.w : 1;
    dl.push({ k: x + y + (end ? .9 : -.9), fn: ctx => { const H = (spec.H || 1.55) * 16 + 10, rx = (5 + 11 * open), cx = sx, cy = sy - H / 2 + 4;
      for (let k = 0; k < 3; k++) { const rr = rx + (2 - k) * 3 + Math.sin(t * 5 + k) * 1.5, ry = H / 2 + (2 - k) * 4; ctx.globalAlpha = k === 2 ? .95 : .35; LW.ell(ctx, cx, cy, Math.max(1, Math.round(rr * .55)), Math.round(ry), k === 2 ? (P.core || '#020002') : (P.rim || '#ff2030')); }
      ctx.globalAlpha = 1; ctx.fillStyle = P.rim || '#ff2030';
      for (let i = 0; i < 24; i++) { const ang = i / 24 * 6.283 + t * 1.5, rr = rx * .55 + 2 + Math.sin(i * 3 + t * 7) * 1.5, ry = H / 2 + 2; ctx.fillRect(Math.round(cx + Math.cos(ang) * rr), Math.round(cy + Math.sin(ang) * ry), 1, 2); } } }); }

  // ============================================================================================== STARSCROLL
  const BK = 64;
  ZF.reg('starscroll', {
    bake(j, Z, spec) { const ri = ramp(j, spec.ramp || 'sfield'); if (ri === undefined) return null; const { WW, WH, MT, FC } = j, n = WW * WH, bits = new Uint8Array((n + 7) >> 3), BW = Math.ceil(WW / BK), BH = Math.ceil(WH / BK), has = new Uint8Array(BW * BH); let any = 0;
      for (let i = 0; i < n; i++) if (MT[i] === ri && !(FC[i] & 3)) { bits[i >> 3] |= 1 << (i & 7); has[(((i / WW) | 0) / BK | 0) * BW + ((i % WW) / BK | 0)] = 1; any = 1; }
      return any ? { bits, has, WW, WH, BW, BH } : null; },
    ground(ctx, Z, st, spec) { const cam = LW.cam, t = Wd().t, sp = spec.speed || 10, cols = spec.cols || ['#fff0b0', '#ffc860', '#ff9a40'], WW = st.WW, bits = st.bits;
      const bx0 = Math.max(0, Math.floor(cam.x / BK)), bx1 = Math.min(st.BW - 1, Math.floor((cam.x + W) / BK)), by0 = Math.max(0, Math.floor(cam.y / BK)), by1 = Math.min(st.BH - 1, Math.floor((cam.y + VH) / BK));
      const off = t * sp;
      for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) { if (!st.has[by * st.BW + bx]) continue;
        for (let y = by * BK; y < by * BK + BK; y += 3) for (let gx = Math.floor((bx * BK + off) / 3); gx * 3 - off < bx * BK + BK; gx++) {
          const h = hash(gx, (y / 3) | 0); if (h < .9) continue; const x = Math.round(gx * 3 - off) + ((hash(gx + 7, y) * 3) | 0), yy = y + ((hash(gx, y + 5) * 3) | 0);
          if (x < 0 || yy < 0 || x >= WW || yy >= st.WH) continue; const i = yy * WW + x; if (!(bits[i >> 3] & (1 << (i & 7)))) continue;
          const big = h > .985, tw = Math.sin(t * 3 + gx) > .7; ctx.fillStyle = cols[big ? 0 : h > .95 ? 1 : 2]; ctx.fillRect(x - cam.x, yy - cam.y, 1, 1);
          if (big || tw) { ctx.globalAlpha = .6; ctx.fillRect(x - cam.x - 1, yy - cam.y, 3, 1); ctx.fillRect(x - cam.x, yy - cam.y - 1, 1, 3); ctx.globalAlpha = 1; } } } },
  });

  // ============================================================================================== REVEAL (the time rift)
  ZF.reg('reveal', {
    bake(j, Z, spec) { const { N, K } = j; return { N, R: new Float32Array(N * N), rip: [], K: Uint8Array.from(K), walked: 0, idle: 0, last: null }; },
    enter(Z, st) { st.R.fill(0); st.rip.length = 0; st.walked = 0; st.idle = 0; st.last = null; },
    // A RIPPLE: a flood out over the connected ground from where you stepped (graph distance, so it follows the platforms and
    // walks), lighting each cell as its front passes, a little jittered, then letting it fade: a cascade rolling away from you.
    // Walking sends one every ~.9 tiles; standing still, a slower, shorter one now and then. The cells right at your feet go dark.
    ripple(st, x, y, far) { const N = st.N, K = st.K, s0 = Math.floor(y) * N + Math.floor(x); if (s0 < 0 || s0 >= N * N || !walk(K[s0])) return;
      const D = new Map([[s0, 0]]), q = [s0], out = [];
      for (let h = 0; h < q.length; h++) { const i = q[h], d = D.get(i); out.push(i, d); if (d >= far) continue; const cx = i % N, cy = (i / N) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = cx + dx, Y = cy + dy; if (X < 0 || Y < 0 || X >= N || Y >= N) continue; const j = Y * N + X; if (D.has(j) || !walk(K[j])) continue; D.set(j, d + 1); q.push(j); } }
      st.rip.push({ cells: out, k: 0, t: 0, far }); },
    update(dt, Z, st, spec) { const N = st.N, R = st.R, K = ZF.KINDS.reveal, fo = spec.fadeOut || .55, sp = spec.speed || 11, p = players()[0];
      for (let i = 0; i < R.length; i++) if (R[i] > 0) R[i] = Math.max(0, R[i] - fo * dt);
      if (p) { const mv = st.last ? Math.hypot(p.x - st.last.x, p.y - st.last.y) : 0; st.last = { x: p.x, y: p.y };
        if (mv > 0 && mv < 2) { st.walked += mv; st.idle = 0; if (st.walked > (spec.every || .9)) { st.walked = 0; K.ripple(st, p.x, p.y, spec.far || 18); } }
        else if ((st.idle -= dt) <= 0) { st.idle = spec.idleEvery || 2.4; K.ripple(st, p.x, p.y, (spec.far || 18) * .55); } }
      for (let k = st.rip.length - 1; k >= 0; k--) { const r = st.rip[k]; r.t += dt; const front = r.t * sp, C = r.cells;
        while (r.k < C.length && C[r.k + 1] + hash(C[r.k], 7) * .9 <= front) { const i = C[r.k], d = C[r.k + 1], v = 1 - .55 * d / r.far; if (v > R[i]) R[i] = v; r.k += 2; }
        if (r.k >= C.length) st.rip.splice(k, 1); }
      // dark at your feet: the cells within ~1.3 tiles fade out fast
      if (p) for (let cy = Math.max(0, Math.floor(p.y - 2)); cy <= Math.min(N - 1, p.y + 2); cy++) for (let cx = Math.max(0, Math.floor(p.x - 2)); cx <= Math.min(N - 1, p.x + 2); cx++) {
        const d = Math.hypot(cx + .5 - p.x, cy + .5 - p.y), i = cy * N + cx; if (d < 1.35) R[i] = Math.max(0, R[i] - dt * 5); else if (d < 2.1) R[i] = Math.min(R[i], .35 + (d - 1.35)); } },
    ground(ctx, Z, st, spec) { const N = st.N, R = st.R, cam = LW.cam, c = tmp(), g = c.getContext('2d'), bg = Z.theme.bg || '#000000';
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = bg; g.fillRect(0, 0, W, VH); g.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < N * N; i++) { const v = R[i]; if (v < .01) continue; const x = i % N, y = (i / N) | 0, z = gz(Z, x + .5, y + .5), [sx, sy] = scr(Z, x, y, z); if (sx < -40 || sx > W + 40 || sy < -40 || sy > VH + 60) continue;
        g.globalAlpha = Math.min(1, v * 1.15); const dn = 20;
        g.beginPath(); g.moveTo(sx, sy - 1); g.lineTo(sx + 17, sy + 8); g.lineTo(sx + 17, sy + 8 + dn); g.lineTo(sx, sy + 17 + dn); g.lineTo(sx - 17, sy + 8 + dn); g.lineTo(sx - 17, sy + 8); g.closePath(); g.fill(); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; ctx.drawImage(c, 0, 0);
      // a few stars on top (the dark between the platforms), world-fixed, twinkling
      const t = Wd().t, s0 = spec.stars === undefined ? .07 : spec.stars, cs = 24; ctx.fillStyle = spec.starCol || '#c8b8ff';
      for (let gy = Math.floor(cam.y / cs); gy * cs < cam.y + VH; gy++) for (let gx = Math.floor(cam.x / cs); gx * cs < cam.x + W; gx++) { const h = hash(gx * 3 + 11, gy * 5 + 3); if (h > s0) continue;
        const X = gx * cs + ((hash(gx, gy) * cs) | 0), Y = gy * cs + ((hash(gy, gx + 9) * cs) | 0), Xw = X - Z.OX, Yw = Y - Z.OY, wx = Math.floor(Xw / 32 + Yw / 16), wy = Math.floor(Yw / 16 - Xw / 32);
        if (wx >= 0 && wy >= 0 && wx < N && wy < N && R[wy * N + wx] > .05) continue; const tw = .45 + .55 * Math.sin(t * (1 + h * 9) + gx);
        ctx.globalAlpha = clamp(tw, .1, 1); ctx.fillRect(X - cam.x, Y - cam.y, 1, 1); if (h < s0 * .12) { ctx.globalAlpha *= .5; ctx.fillRect(X - cam.x - 1, Y - cam.y, 3, 1); ctx.fillRect(X - cam.x, Y - cam.y - 1, 1, 3); } }
      ctx.globalAlpha = 1; },
  });

  // ============================================================================================== STRANDS (rgb)
  ZF.reg('strands', {
    bake(j, Z, spec) { const ri = ramp(j, spec.ramp || 'wire'); if (ri === undefined) return null; const m = ZF.maskOf(j, i => j.MT[i] === ri); return m ? { m, trail: [], acc: 0 } : null; },
    enter(Z, st) { st.trail.length = 0; },
    update(dt, Z, st, spec) { const t = Wd().t, life = spec.life || 2.6; if ((st.acc += dt) > .07) { st.acc = 0; for (const p of players()) { const l = st.trail[st.trail.length - 1]; if (!l || Math.hypot(l.x - p.x, l.y - p.y) > .15) st.trail.push({ x: p.x, y: p.y, t }); } }
      while (st.trail.length && t - st.trail[0].t > life) st.trail.shift(); },
    ground(ctx, Z, st, spec) { const cam = LW.cam, m = st.m, t = Wd().t, life = spec.life || 2.6, r = spec.r || 44;
      const X = m.x - cam.x, Y = m.y - cam.y; if (X > W || Y > VH || X + m.w < 0 || Y + m.h < 0) return;
      const a = tmp(), g = a.getContext('2d'), b = tmp2(), h = b.getContext('2d');
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, VH); g.drawImage(m.c, X, Y);
      g.globalCompositeOperation = 'source-in'; const gr = g.createLinearGradient(0, 0, W, VH * .6), h0 = t * 70;
      for (let k = 0; k <= 6; k++) gr.addColorStop(k / 6, hsl(h0 + k * 60, 100, 62)); g.fillStyle = gr; g.fillRect(0, 0, W, VH);
      // where it lights: a faint glow everywhere, bright along your trail (newest brightest)
      h.globalCompositeOperation = 'source-over'; h.clearRect(0, 0, W, VH); h.fillStyle = 'rgba(0,0,0,' + (spec.ambient === undefined ? .2 : spec.ambient) + ')'; h.fillRect(0, 0, W, VH);
      for (const q of st.trail) { const [sx, sy] = Wd().w2s(q.x, q.y), f = 1 - (t - q.t) / life; if (f <= 0 || !inView(sx, sy, r)) continue;
        const rg = h.createRadialGradient(sx, sy, 0, sx, sy, r * (.6 + .4 * f)); rg.addColorStop(0, 'rgba(0,0,0,' + (.9 * f).toFixed(3) + ')'); rg.addColorStop(1, 'rgba(0,0,0,0)'); h.fillStyle = rg; h.fillRect(sx - r, sy - r, r * 2, r * 2); }
      g.globalCompositeOperation = 'destination-in'; g.drawImage(b, 0, 0); g.globalCompositeOperation = 'source-over';
      ctx.drawImage(a, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .55; ctx.drawImage(a, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; },
  });

  // ============================================================================================== KEYBOARD (rgb)
  // rows from the far edge (number row) to the near one (space bar): [label, width] ; u runs along the board, v away from you
  const KROWS = [
    [['`', 1], ['1', 1], ['2', 1], ['3', 1], ['4', 1], ['5', 1], ['6', 1], ['7', 1], ['8', 1], ['9', 1], ['0', 1], ['-', 1], ['=', 1], ['BKSP', 2]],
    [['TAB', 1.5], ['Q', 1], ['W', 1], ['E', 1], ['R', 1], ['T', 1], ['Y', 1], ['U', 1], ['I', 1], ['O', 1], ['P', 1], ['[', 1], [']', 1], ['/', 1.5]],
    [['CAPS', 1.75], ['A', 1], ['S', 1], ['D', 1], ['F', 1], ['G', 1], ['H', 1], ['J', 1], ['K', 1], ['L', 1], [';', 1], ["'", 1], ['ENTER', 2.25]],
    [['SHIFT', 2.25], ['Z', 1], ['X', 1], ['C', 1], ['V', 1], ['B', 1], ['N', 1], ['M', 1], [',', 1], ['.', 1], ['?', 1], ['SHIFT', 2.75]],
    [['CTRL', 1.25], ['WIN', 1.25], ['ALT', 1.25], ['', 6.25], ['ALT', 1.25], ['FN', 1.25], ['=', 1.25], ['CTRL', 1.25]]];
  ZF.KEYS = (U0, V0) => { const out = []; KROWS.forEach((row, ri) => { let u = U0; const v1 = V0 + (KROWS.length - ri), v0 = v1 - 1; for (const [lab, w] of row) { out.push({ lab, u0: u + .05, u1: u + w - .05, v0: v0 + .05, v1: v1 - .05, row: ri }); u += w; } }); return out; };
  ZF.reg('keyboard', {
    bake() { return { keys: null, L: null, rip: [], snd: 0 }; },
    enter(Z, st, spec) { const L = (Z.landmarks || []).find(q => q.id === (spec.landmark || 'rgb_keyboard')), sp = LW.SETPIECES && LW.SETPIECES[spec.landmark || 'rgb_keyboard']; st.L = null; if (!L || !sp) return;
      st.L = L; st.door = Math.floor(sp.w / 2) + .5; st.keys = ZF.KEYS(sp.ku || 1, sp.kv || 1).map(k => Object.assign(k, { down: 0, glow: 0 })); st.rip.length = 0; },
    update(dt, Z, st) { if (!st.L) return; const L = st.L, door = st.door, toL = (x, y) => [x - L.cx - .5 + door, L.cy - y], t = Wd().t, g = G(); st.snd = Math.max(0, st.snd - dt);
      const ents = players().map(p => ({ e: p, pl: 1 })).concat((g && g.en || []).filter(e => !e.dead && !e.hide).map(e => ({ e, pl: 0 })));
      for (const k of st.keys) { let on = false, pl = 0;
        for (const q of ents) { const [u, v] = toL(q.e.x, q.e.y); if (u > k.u0 - .05 && u < k.u1 + .05 && v > k.v0 - .05 && v < k.v1 + .05) { on = true; pl = pl || q.pl; } }
        if (on && !k.down) { k.down = 1; k.glow = 1; st.rip.push({ u: (k.u0 + k.u1) / 2, v: (k.v0 + k.v1) / 2, t });
          if (pl) LW.snd('key', { rate: .92 + Math.random() * .16 + (k.lab === '' ? -.25 : 0) }); else if (st.snd <= 0) { st.snd = .09; LW.snd('key', { vol: .3, rate: .85 + Math.random() * .1 }); } }
        else if (!on) k.down = 0;
        k.glow = Math.max(0, k.glow - dt * 1.6); }
      while (st.rip.length && t - st.rip[0].t > 2.5) st.rip.shift(); },
    ground(ctx, Z, st) { if (!st.L) return; const L = st.L, door = st.door, t = Wd().t, toW = (u, v) => [L.cx + .5 + (u - door), L.cy - v], zb = gz(Z, L.cx + .5, L.cy - 1);
      const P = (u, v, z) => { const [x, y] = toW(u, v); return scr(Z, x, y, zb + z); };
      const [cx, cy] = P(8, 3, 0); if (!inView(cx, cy, 300)) return;
      // the backlight between the caps first, then each cap back to front (far rows first) so nearer caps overlap farther ones
      const keys = st.keys.slice().sort((a, b) => (b.v0 - a.v0) || (a.u0 - b.u0));
      for (const k of keys) { const hue = (k.u0 * 22 + k.v0 * 30 - t * 120) % 360, [a, b] = [P(k.u0 - .07, k.v0 - .07, .01), P(k.u1 + .07, k.v0 - .07, .01)], c2 = P(k.u1 + .07, k.v1 + .07, .01), d = P(k.u0 - .07, k.v1 + .07, .01);
        ctx.globalAlpha = .6; poly(ctx, [a, b, c2, d], hsl(hue, 100, 55)); }
      ctx.globalAlpha = 1;
      for (const k of keys) { const mu = (k.u0 + k.u1) / 2, mv = (k.v0 + k.v1) / 2; let rip = 0; for (const r of st.rip) { const d = Math.hypot(mu - r.u, mv - r.v), f = (t - r.t) * 7; rip = Math.max(rip, clamp(1 - Math.abs(d - f) / 1.2, 0, 1) * (1 - (t - r.t) / 2.5)); }
        const hue = (k.u0 * 22 + k.v0 * 30 - t * 120) % 360, hz = k.down ? .08 : .3, light = Math.min(1, k.glow + rip * .8);
        const A = P(k.u0, k.v0, hz), B = P(k.u1, k.v0, hz), Cc = P(k.u1, k.v1, hz), D = P(k.u0, k.v1, hz), A0 = P(k.u0, k.v0, 0), B0 = P(k.u1, k.v0, 0), C0 = P(k.u1, k.v1, 0);
        poly(ctx, [A0, B0, B, A], k.down ? '#2a2a34' : '#30303c');   // front (lit) face
        poly(ctx, [B0, C0, Cc, B], '#1c1c24');                      // right face
        poly(ctx, [A, B, Cc, D], light > .02 ? hsl(hue, 90, 14 + 60 * light) : '#24242e');
        // the cap's dished top edge + legend lit in the backlight colour
        ctx.globalAlpha = .55; LW.pline(ctx, A[0], A[1], B[0], B[1], hsl(hue, 100, 70)); ctx.globalAlpha = 1;
        if (k.lab) { const m = P(mu, mv + .1, hz); LW.tx(ctx, k.lab, m[0], m[1] - 3, light > .5 ? '#ffffff' : hsl(hue, 100, 68), 1, 1); } } },
    lights(Z, st) { if (!st.L) return; const L = st.L, door = st.door, toW = (u, v) => [L.cx + .5 + (u - door), L.cy - v], t = Wd().t;
      for (let u = 2; u < 16; u += 3.5) { const [x, y] = toW(u, 3); LW.Light.add(x, y, .3, 60, hslHex(u * 22 - t * 120, 100, 55), .3); }
      for (const k of st.keys) if (k.glow > .2) { const [x, y] = toW((k.u0 + k.u1) / 2, (k.v0 + k.v1) / 2); LW.Light.add(x, y, .3, 30, '#ffffff', .4 * k.glow); } },
  });

  // ============================================================================================== RED EYES (subspace)
  ZF.reg('redeyes', {
    bake(j, Z, spec) { const { N, K, cells } = j, dens = spec.density === undefined ? .05 : spec.density, sz = spec.size || [3, 8], out = [];
      for (let i = 0; i < N * N; i++) { if (walk(K[i])) continue; const c = cells[i]; if (!c || c.dist < 1 || c.dist > (spec.maxDist || 6)) continue; const x = i % N, y = (i / N) | 0;
        const h = hash(x * 17 + 3, y * 23 + 5); if (h > dens * (c.dist <= 2 ? 1.3 : .8)) continue;
        const ty = hash(x + 41, y + 7), type = ty < .36 ? 'watch' : ty < .6 ? 'wander' : ty < .74 ? 'fixed' : ty < .84 ? 'closed' : 'cluster';
        // blink: some eyes never blink; the others each at their own pace (every 2.5 .. 9 s)
        const bl = hash(x * 7 + 1, y * 13 + 2), base = { x: x + .2 + hash(x, y + 2) * .6, y: y + .2 + hash(x + 2, y) * .6, ang: (hash(x * 3, y * 7) - .5) * 1.6, ph: hash(x * 5, y * 3) * 20, type, look: [0, 0], lt: 0, open: type === 'closed' || type === 'cluster' ? 0 : 1, bp: bl < .4 ? 0 : 2.5 + 6.5 * hash(y * 3, x * 11) };
        // a cluster: a loose ring of small eyes, spaced by their size so none overlap, all tilted nearly the same way
        if (type === 'cluster') { const n = 3 + ((hash(x + 9, y + 9) * 3) | 0), r0 = sz[0] * 1.1, ring = n * r0 * 2.6 / 6.283 / 16 + .12, ta = (hash(x * 9, y) - .5) * .8; for (let k = 0; k < n; k++) { const a = k / n * 6.283 + hash(x, y) * 6.283;
            out.push(Object.assign({}, base, { x: base.x + Math.cos(a) * ring, y: base.y + Math.sin(a) * ring, r: r0 * (.85 + hash(k + x, y) * .3), ang: ta + (hash(k * 3, x + y) - .5) * .35, ph: hash(k, x * y) * 20, cl: true, bp: 2 + 4 * hash(k, x + 3) })); } }
        else out.push(Object.assign(base, { r: sz[0] + (sz[1] - sz[0]) * Math.pow(hash(x + 13, y + 1), 1.6) })); }
      // keep only eyes whose whole picture lands on dark (non-walkable) pixels of the image: a pit point is drawn 16 px lower than
      // its ground, so an eye in the pit just behind a walkway would otherwise sit on the walkway
      const { WW, WH, CI } = j, hz = (x, y) => Math.max(-1, Math.min(2.4, j.hgt ? j.hgt(x, y) : 0)), onWalk = (px, py) => { px = Math.round(px); py = Math.round(py); if (px < 0 || py < 0 || px >= WW || py >= WH) return true; const c = CI[py * WW + px]; return c < 0 ? false : walk(K[c]); };
      const keep = out.filter(e => { e.z = hz(e.x, e.y); const [ix, iy] = w2i(Z, e.x, e.y, e.z + .02), R = e.r * 1.7; for (const [dx, dy] of [[0, 0], [-R, 0], [R, 0], [0, -R * .6], [0, R * .6], [-R * .7, -R * .4], [R * .7, R * .4]]) if (onWalk(ix + dx, iy + dy)) return false; return true; });
      return keep.length ? { eyes: keep } : null; },
    enter(Z, st) { },
    update(dt, Z, st, spec) { const p = G() && G().p, t = Wd().t; if (!p) return; const tr = Z.fx && Z.fx.find(f => f.spec.kind === 'trains');
      const sig = []; if (tr) tr.st.rails.forEach((r, k) => { const s = tr.st.cur[k]; if (s && s.ph !== 'idle') sig.push({ r, s }); });
      for (const e of st.eyes) { const d = Math.hypot(e.x - p.x, e.y - p.y); e.sig = null;
        for (const q of sig) { const ac = Math.abs((q.r.ax ? e.x : e.y) - q.r.c), al = q.r.ax ? e.y : e.x; if (ac < 5.5 && al > q.r.a0 - 3 && al < q.r.a1 + 3) { e.sig = q; break; } }
        let tgtOpen = 1; if (e.type === 'closed') tgtOpen = e.sig ? 1 : (Math.sin(t * .3 + e.ph) > .97 ? .35 : 0); else if (e.type === 'cluster') tgtOpen = e.sig || d < 7.5 ? 1 : 0;
        e.open += clamp(tgtOpen - e.open, -dt * 3, dt * (e.type === 'cluster' ? 5 : 3));
        if (e.type === 'wander' && (e.lt -= dt) <= 0) { e.lt = rnd(.6, 2.4); const a = Math.random() * 6.283; e.look = [Math.cos(a), Math.sin(a) * .6]; } } },
    depth(dl, Z, st, spec) { const cam = LW.cam, p = G() && G().p; if (!p) return; const t = Wd().t;
      for (const e of st.eyes) { const [ix, iy] = w2i(Z, e.x, e.y, e.z + .02); const sx = ix - cam.x, sy = iy - cam.y; if (!inView(sx, sy, 20)) continue;
        dl.push({ k: e.x + e.y - .6, fn: ctx => drawRedEye(ctx, sx, sy, e, p, t, Z, spec) }); } },
    lights(Z, st, spec) { const t = Wd().t; for (const e of st.eyes) if (e.sig && e.open > .5 && e.r > 4) LW.Light.add(e.x, e.y, .2, 30, '#ff1020', .25 + .2 * Math.sin(t * 10 + e.ph)); },
  });
  // an almond outline at angle e.ang, a filled red iris that looks at the target (or about, or nowhere); lids close to a slit
  function drawRedEye(ctx, sx, sy, e, p, t, Z, spec) {
    const r = e.r, rx = r * 1.55, ry = r * .72, ca = Math.cos(e.ang), sa = Math.sin(e.ang), col = spec.col || '#d81828', glow = e.sig ? .5 + .5 * Math.sin(t * 12 + e.ph) : 0;
    const bl = e.bp ? (t + e.ph) % e.bp : 9, blink = bl < .16 ? Math.sin(bl / .16 * Math.PI) : 0, open = Math.max(0, e.open * (1 - blink));
    const R = (x, y) => [sx + x * ca - y * sa, sy + x * sa + y * ca];
    // lids: the outline (2 arcs), 1 px dots
    ctx.fillStyle = glow > 0 ? '#ff5a50' : col; const n = Math.max(10, Math.round(rx * 3.2));
    if (open >= .12) for (let i = 0; i <= n; i++) { const u = i / n, x = (u - .5) * 2 * rx, yy = Math.sin(u * Math.PI) * ry * Math.max(.08, open), tail = u < .06 ? (1 - u / .06) * 1.2 : 0;
      const a = R(x - tail * 2, -yy), b = R(x, yy * .85); ctx.fillRect(Math.round(a[0]), Math.round(a[1]), 1, 1); if (open > .08) ctx.fillRect(Math.round(b[0]), Math.round(b[1]), 1, 1); }
    if (open < .12) { // shut: a curved lid hanging down, with lashes, so it reads as a sleeping eye and not a scratch
      ctx.fillStyle = '#7a0c16'; for (let i = 0; i <= n; i++) { const u = i / n, x = (u - .5) * 2 * rx, y = Math.sin(u * Math.PI) * ry * .4, [px, py] = R(x, y); ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
        if (i % Math.max(2, (n / 5) | 0) === 0 && u > .1 && u < .9) { const [lx, ly] = R(x * 1.08, y + 2.2); ctx.fillRect(Math.round(lx), Math.round(ly), 1, 1); } }
      return; }
    // the iris: where to look
    let lx = 0, ly = 0;
    if (e.sig) { const q = e.sig.r, s = e.sig.s, src = s.dir > 0 ? q.a0 : q.a1, tx = q.ax ? q.c : src, ty = q.ax ? src : q.c; const [px, py] = Wd().w2s(tx, ty), dx = px - sx, dy = py - sy, d = Math.hypot(dx, dy) || 1; lx = dx / d; ly = dy / d; }
    else if (e.type === 'watch' || e.type === 'cluster') { const [px, py] = Wd().w2s(p.x, p.y, .9), dx = px - sx, dy = py - sy, d = Math.hypot(dx, dy) || 1; lx = dx / d; ly = dy / d; }
    else if (e.type === 'wander') { lx = e.look[0]; ly = e.look[1]; e.lk = e.lk || [0, 0]; e.lk[0] += (lx - e.lk[0]) * .15; e.lk[1] += (ly - e.lk[1]) * .15; lx = e.lk[0]; ly = e.lk[1]; }
    // into the eye's own frame, clamp inside the almond
    let ex = lx * ca + ly * sa, ey = -lx * sa + ly * ca; ex *= rx * .45; ey *= ry * .35 * open;
    const ir = Math.max(1, Math.round(Math.min(ry * open, r * .62))); const [ix, iy] = R(ex, ey);
    LW.ell(ctx, ix, iy, ir, ir, glow > 0 ? '#ff3a30' : col); if (ir > 2) LW.ell(ctx, ix, iy, Math.max(1, ir - 2), Math.max(1, ir - 2), glow > 0 ? '#ff7060' : '#a00a18');
    if (ir >= 2) { ctx.fillStyle = '#ffb0a0'; ctx.fillRect(Math.round(ix - ir * .45), Math.round(iy - ir * .45), 1, 1); } }

  // ============================================================================================== FLOOR MIRRORS
  // Draws every reflected depth item upside down about its own foot line into a scratch layer, keeps it where the floor is glass.
  function redirectR(g, fn) { const R0 = LW.R; LW.R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }; try { fn(); } finally { LW.R = R0; } }
  ZF.reg('floormirror', {
    bake(j, Z, spec) { const rs = (spec.ramps || ['mfloor']).map(n => ramp(j, n)).filter(v => v !== undefined); if (!rs.length) return null;
      const pick = i => rs.includes(j.MT[i]) && !(j.FC[i] & 3), m = ZF.maskOf(j, pick); if (!m) return null;
      // a coarse map (8 px blocks) of where there is glass: only things standing near glass are reflected
      const BW = Math.ceil(j.WW / 8), BH = Math.ceil(j.WH / 8), blk = new Uint8Array(BW * BH); for (let i = 0; i < j.WW * j.WH; i++) if (pick(i)) blk[(((i / j.WW) | 0) >> 3) * BW + ((i % j.WW) >> 3)] = 1;
      return { m, blk, BW, BH }; },
    depth(dl, Z, st, spec) { const m = st.m, cam = LW.cam, X = m.x - cam.x, Y = m.y - cam.y; if (X > W || Y > VH || X + m.w < 0 || Y + m.h < 0 || LW.REC) return;
      dl.push({ k: -1e9, fn: ctx => { const a = tmp(), g = a.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, VH);
        const near = (d) => { const [fx, fy] = Wd().w2s(d.wx, d.wy), X0 = (fx + LW.cam.x - 14) >> 3, X1 = (fx + LW.cam.x + 14) >> 3, Y0 = (fy + LW.cam.y) >> 3, Y1 = (fy + LW.cam.y + 44) >> 3;
          for (let by = Math.max(0, Y0); by <= Math.min(st.BH - 1, Y1); by++) for (let bx = Math.max(0, X0); bx <= Math.min(st.BW - 1, X1); bx++) if (st.blk[by * st.BW + bx]) return true; return false; };
        const src = dl.filter(d => d.wx !== undefined && d.mirror !== false && !d.noFloorMirror && near(d)); if (!src.length) return;
        redirectR(g, () => { for (const d of src) { const [, fy] = Wd().w2s(d.wx, d.wy); if (fy < -20 || fy > VH + 120) continue;
          g.save(); g.setTransform(1, 0, 0, -1, 0, 2 * fy + 1); try { if (d.fn) d.fn(g); else { g.globalAlpha = d.a !== undefined ? d.a : 1; g.drawImage(d.img, d.x, d.y); } } catch (e) { } g.restore(); } });
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
        // fade with distance from the foot (a reflection dims as it goes down) - a soft vertical falloff per item would be costly; a flat fade is fine
        g.globalCompositeOperation = 'destination-in'; g.drawImage(m.c, X, Y);
        g.globalCompositeOperation = 'source-atop'; g.fillStyle = spec.tint || 'rgba(150,180,230,.25)'; g.fillRect(0, 0, W, VH); g.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = spec.alpha || .42; ctx.drawImage(a, 0, 0); ctx.globalAlpha = 1; } }); },
  });

  // ============================================================================================== HANGING MIRRORS
  ZF.reg('hangmirror', {
    bake(j, Z, spec) { const { N, K, cells } = j, out = [], dens = spec.density === undefined ? .03 : spec.density;
      for (let i = 0; i < N * N; i++) { const c = cells[i], x = i % N, y = (i / N) | 0; if (!c) continue; const wk = walk(K[i]); if (wk ? c.dist < 3 : (c.dist < 1 || c.dist > 2)) continue;
        if (hash(x * 19 + 5, y * 11 + 7) > dens * (wk ? .5 : 1)) continue; if (out.some(q => Math.abs(q.x - x) + Math.abs(q.y - y) < 5)) continue;
        const h = hash(x + 3, y + 17), big = hash(x * 2, y * 3) > .7;
        out.push({ x: x + .5, y: y + .5, z: (wk ? 2.6 : 1.6) + hash(x, y * 5) * 1.2, w: big ? 18 + ((h * 8) | 0) : 11 + ((h * 6) | 0), h: big ? 30 + ((h * 12) | 0) : 18 + ((h * 8) | 0),
          ang: hash(x * 7, y + 1) < .2 ? (hash(y, x) < .5 ? -.75 : .7) : 0, crack: h < .22 ? 2 : h < .4 ? 1 : 0, ph: h * 30, wk }); }
      return out.length ? { m: out } : null; },
    depth(dl, Z, st, spec) { const cam = LW.cam, t = Wd().t;
      for (const q of st.m) { const [ix, iy] = w2i(Z, q.x, q.y, q.z), sx = ix - cam.x, sy = iy - cam.y; if (!inView(sx, sy, 60)) continue;
        dl.push({ k: q.x + q.y + (q.wk ? 0 : -.2), noFloorMirror: !q.wk, fn: ctx => drawHang(ctx, q, sx, sy, t, dl, spec) }); } },
  });
  // a spider-web fracture for a hanging mirror (local frame): impact point, jittered spoke angles, two ring radii
  function spider(q, gx, gy, gw, gh) { const H = k => hash(q.x * 13 + k, q.y * 7 + k * 3), n = 7 + ((H(1) * 3) | 0), A = [];
    for (let k = 0; k < n; k++) A.push((k + (H(10 + k) - .5) * .6) / n * 6.283);
    return { x: gx + gw * (.3 + .4 * H(2)), y: gy + gh * (.25 + .45 * H(3)), A, r1: 2 + H(4) * 2, r2: Math.min(gw, gh) * (.3 + .15 * H(5)), H }; }
  function drawWeb(ctx, w, gx, gy, gw, gh) { ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip(); ctx.fillStyle = '#ffffff';
    const P = (a, r) => [w.x + Math.cos(a) * r, w.y + Math.sin(a) * r];
    w.A.forEach((a, k) => { let x = w.x, y = w.y; for (let r = 1; r < 60; r++) { const aa = a + Math.sin(r * .5 + k) * .05; x = w.x + Math.cos(aa) * r; y = w.y + Math.sin(aa) * r; ctx.globalAlpha = r < 3 ? 1 : .8; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); } });
    for (const [rr, al] of [[w.r1, 1], [w.r2, .7]]) { ctx.globalAlpha = al; w.A.forEach((a, k) => { const b = w.A[(k + 1) % w.A.length] + (k === w.A.length - 1 ? 6.283 : 0), r0 = rr * (.85 + .3 * w.H(40 + k)), r1 = rr * (.85 + .3 * w.H(41 + k)); for (let t = 0; t <= 8; t++) { const f = t / 8, p = P(a + (b - a) * f, r0 + (r1 - r0) * f - Math.sin(f * 3.14) * rr * .12); ctx.fillRect(Math.round(p[0]), Math.round(p[1]), 1, 1); } }); }
    ctx.globalAlpha = 1; ctx.fillRect(Math.round(w.x) - 1, Math.round(w.y) - 1, 3, 3); ctx.restore(); }
  const FRAME = { dk: '#2a2850', md: '#6a68a8', lt: '#a8a6dc', hi: '#e0e0ff', gl: ['#3a4a6a', '#5a6c8e', '#7c8eae', '#9aacc8'] };
  function drawHang(ctx, q, sx, sy, t, dl, spec) {
    const sw = q.ang + Math.sin(t * .9 + q.ph) * .035, w = q.w, h = q.h, cx = Math.round(sx), cy = Math.round(sy) - (h >> 1);
    // wire(s) up: they fade out ~168px above the frame (user: full-height wires covered the screen)
    ctx.fillStyle = '#c8d4f0'; const WL = 168, wire = (x, y1) => { for (let k = 0; k < WL; k += 2) { const y = y1 - k; if (y < -2) break; ctx.globalAlpha = .7 * (1 - k / WL); ctx.fillRect(x, y - 2, 1, 2); } };
    if (!q.ang) wire(cx, cy - (h >> 1) + 1); else { for (const s of [-1, 1]) { const ax = cx + s * Math.cos(sw) * w * .4, ay = cy - Math.abs(Math.sin(sw)) * w * .2 - (h >> 1) * Math.cos(sw); wire(Math.round(ax), Math.round(ay) + 2); } }
    ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(cx, cy); if (sw) ctx.rotate(sw);
    const x0 = -(w >> 1), y0 = -(h >> 1);
    // frame: an octagonal plate with scalloped caps (as in the reference: the lantern mirrors)
    const oct = (x, y, ww, hh, c, cut) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x + cut, y); ctx.lineTo(x + ww - cut, y); ctx.lineTo(x + ww, y + cut); ctx.lineTo(x + ww, y + hh - cut); ctx.lineTo(x + ww - cut, y + hh); ctx.lineTo(x + cut, y + hh); ctx.lineTo(x, y + hh - cut); ctx.lineTo(x, y + cut); ctx.closePath(); ctx.fill(); };
    oct(x0 - 1, y0 - 1, w + 2, h + 2, FRAME.dk, 4); oct(x0, y0, w, h, FRAME.md, 4); oct(x0 + 1, y0 + 1, w - 2, h - 2, FRAME.lt, 3);
    // glass
    const gx = x0 + 2, gy = y0 + 4, gw = w - 4, gh = h - 8;
    if (q.crack === 2) { const web = spider(q, gx, gy, gw, gh);   // shattered: the backing shows where shards fell out, the rest crazed and dull, no reflection
      ctx.fillStyle = '#10101e'; ctx.fillRect(gx, gy, gw, gh); ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip();
      web.A.forEach((a, k) => { const b = web.A[(k + 1) % web.A.length] + (k === web.A.length - 1 ? 6.283 : 0); if (hash(q.x * 5 + k, q.y) < .35) return; ctx.fillStyle = k & 1 ? FRAME.gl[0] : FRAME.gl[1];
        const r0 = hash(k, q.y * 3) < .5 ? web.r1 : 0; ctx.beginPath(); for (let t = 0; t <= 4; t++) { const aa = a + (b - a) * t / 4; ctx.lineTo(web.x + Math.cos(aa) * 80, web.y + Math.sin(aa) * 80); } for (let t = 4; t >= 0; t--) { const aa = a + (b - a) * t / 4; ctx.lineTo(web.x + Math.cos(aa) * r0, web.y + Math.sin(aa) * r0); } ctx.closePath(); ctx.fill(); });
      ctx.restore(); drawWeb(ctx, web, gx, gy, gw, gh); }
    else { const gr = ctx.createLinearGradient(gx, gy, gx + gw, gy + gh); gr.addColorStop(0, FRAME.gl[0]); gr.addColorStop(.5, FRAME.gl[2]); gr.addColorStop(1, FRAME.gl[1]); ctx.fillStyle = gr; ctx.fillRect(gx, gy, gw, gh);
      // the reflection: whoever is near, small and flipped, clipped to the glass (cracked: in pieces, each a little off)
      ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip();
      const near = dl.filter(d => d.wx !== undefined && d.mirror !== false && Math.hypot(d.wx - q.x, d.wy - q.y) < 5.5);
      const web = q.crack ? spider(q, gx, gy, gw, gh) : null, pieces = web ? web.A.map((a, k) => { const b = web.A[(k + 1) % web.A.length] + (k === web.A.length - 1 ? 6.283 : 0), m = (a + b) / 2; return [Math.round(Math.cos(m) * 1.6), Math.round(Math.sin(m) * 1.6), a, b]; }) : [[0, 0, 0, 0]];
      for (const [ox, oy, a0, a1] of pieces) { ctx.save(); if (web) { ctx.beginPath(); ctx.moveTo(web.x, web.y); for (let a = a0; a <= a1 + .001; a += (a1 - a0) / 4) ctx.lineTo(web.x + Math.cos(a) * 80, web.y + Math.sin(a) * 80); ctx.closePath(); ctx.clip(); }
        ctx.globalAlpha = .85; for (const d of near) { const [dx, dy] = Wd().w2s(d.wx, d.wy); ctx.save(); if (sw) ctx.rotate(-sw); ctx.translate(-cx, -cy);
          ctx.translate(cx + (dx - cx) * .3 + ox, cy + gh * .35 + oy); ctx.scale(-.62, .62); ctx.translate(-dx, -dy);
          redirectR(ctx, () => { try { if (d.fn) d.fn(ctx); else ctx.drawImage(d.img, d.x, d.y); } catch (e) { } }); ctx.restore(); }
        ctx.globalAlpha = 1; ctx.restore(); }
      ctx.restore();
      // shine: diagonal light streaks sweeping
      ctx.globalAlpha = .28; ctx.fillStyle = '#ffffff'; for (let k = -2; k < 4; k++) { const o = ((t * 9 + q.ph * 7) % 40) - 20 + k * 9; ctx.beginPath(); ctx.moveTo(gx + o, gy + gh); ctx.lineTo(gx + o + 3, gy + gh); ctx.lineTo(gx + o + 3 + gh * .6, gy); ctx.lineTo(gx + o + gh * .6, gy); ctx.closePath(); ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip(); ctx.fill(); ctx.restore(); }
      ctx.globalAlpha = 1;
      if (web) drawWeb(ctx, web, gx, gy, gw, gh); }
    // caps: scalloped bands top and bottom, a pendant drop
    for (const [yy, s] of [[y0, 1], [y0 + h - 4, -1]]) { ctx.fillStyle = FRAME.md; ctx.fillRect(x0 + 1, yy, w - 2, 4); ctx.fillStyle = FRAME.hi; ctx.fillRect(x0 + 2, yy + (s > 0 ? 0 : 3), w - 4, 1);
      ctx.fillStyle = FRAME.dk; for (let x = x0 + 3; x < x0 + w - 3; x += 4) ctx.fillRect(x, yy + (s > 0 ? 3 : 0), 2, 1); }
    ctx.fillStyle = FRAME.lt; ctx.fillRect(-1, y0 + h, 3, 2); ctx.fillStyle = FRAME.hi; ctx.fillRect(0, y0 + h + 2, 1, 2); ctx.fillRect(-1, y0 - 3, 3, 3);
    ctx.restore(); }

  // ============================================================================================== CRT
  let CRT = null;
  ZF.reg('crt', {
    over(ctx, Z, st, spec) { if (!CRT) { CRT = LW.mk(W, VH); const g = CRT.getContext('2d'); g.fillStyle = '#000000'; for (let y = 0; y < VH; y += 2) g.fillRect(0, y, W, 1); }
      ctx.globalAlpha = spec.alpha || .07; ctx.drawImage(CRT, 0, 0); const t = Wd().t, y = ((t * 22) % (VH + 60)) - 30; ctx.globalAlpha = .035; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, Math.round(y), W, 18); ctx.globalAlpha = 1; },
  });

  // ============================================================================================== CLOUDS + WIND (sky areas)
  ZF.reg('clouds', {
    bake(j, Z, spec) { const { K, CI, MT, WW, WH } = j; const m = ZF.maskOf(j, i => { const c = CI[i]; return c >= 0 && MT[i] !== 255 && K[c] === PIT; });
      const n = spec.n || 16, cl = []; for (let k = 0; k < n; k++) cl.push({ x: Math.random() * WW, y: Math.random() * WH, r: 30 + Math.random() * 60, s: .6 + Math.random() * .8, ph: Math.random() * 9 });
      return { m, cl, WW, WH, streaks: [], gust: 0, gT: 6 + Math.random() * 6, gdir: 1 }; },
    update(dt, Z, st, spec) { const sp = (spec.speed || 8), wd = spec.wind; for (const c of st.cl) { c.x += sp * c.s * dt * (1 + st.gust * 1.5); if (c.x - c.r > st.WW) { c.x = -c.r; c.y = Math.random() * st.WH; } }
      if (!wd) return; st.gT -= dt; if (st.gT <= 0) { st.gust = Math.min(1, st.gust + dt * 1.5); if (st.gT < -(wd.gustLen || 2.2)) { st.gT = (wd.every || 9) * (.6 + Math.random() * .8); } } else st.gust = Math.max(0, st.gust - dt * .8);
      // streaks live in WORLD-image pixels (drawn minus the camera), so they hang in the air as you walk instead of sliding with the screen;
      // each fades in, drifts a short way and fades out where it was born (anywhere in view)
      const cam = LW.cam, rate = (wd.rate || 30) * (1 + st.gust * 2); st.acc = (st.acc || 0) + rate * dt;
      while (st.acc >= 1) { st.acc--; st.streaks.push({ x: cam.x - 20 + Math.random() * (W + 40), y: cam.y + Math.random() * VH, l: 8 + Math.random() * 22, v: 70 + Math.random() * 60 + st.gust * 90, a: .1 + Math.random() * .22, t: 0, life: .7 + Math.random() * .6 }); }
      for (let i = st.streaks.length - 1; i >= 0; i--) { const s = st.streaks[i]; s.t += dt; s.x += s.v * dt; s.y += s.v * .1 * dt; if (s.t > s.life) st.streaks.splice(i, 1); }
      // a gust leans on you (and on everything that walks): a gentle push down-screen-right
      if (st.gust > .3 && wd.push) { const f = wd.push * st.gust * dt; for (const p of players()) { const nx = p.x + f * .7, ny = p.y - f * .7; if (!Z.blocked(nx, ny, .3)) { p.x = nx; p.y = ny; } } } },
    ground(ctx, Z, st, spec) { const m = st.m; if (!m) return; const cam = LW.cam, X = m.x - cam.x, Y = m.y - cam.y; if (X > W || Y > VH || X + m.w < 0 || Y + m.h < 0) return;
      const a = tmp(), g = a.getContext('2d'), cols = spec.cols || ['#ffffff', '#e8eef8', '#c8d0e0'], t = Wd().t;
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, VH);
      for (const c of st.cl) { const sx = c.x - cam.x, sy = c.y - cam.y; if (!inView(sx, sy, c.r * 1.6)) continue;
        for (let k = 0; k < 5; k++) { const ox = Math.cos(k * 1.9 + c.ph) * c.r * .55, oy = Math.sin(k * 2.3 + c.ph) * c.r * .18, rr = c.r * (.45 + .2 * Math.sin(k + c.ph));
          const gr = g.createRadialGradient(sx + ox, sy + oy, 0, sx + ox, sy + oy, rr); gr.addColorStop(0, rgba(cols[k % cols.length], spec.alpha || .55)); gr.addColorStop(1, rgba(cols[k % cols.length], 0)); g.fillStyle = gr; g.fillRect(sx + ox - rr, sy + oy - rr, rr * 2, rr * 2); } }
      g.globalCompositeOperation = 'destination-in'; g.drawImage(m.c, X, Y); g.globalCompositeOperation = 'source-over'; ctx.drawImage(a, 0, 0); },
    over(ctx, Z, st, spec) { if (!spec.wind) return; const cols = spec.wind.cols || ['#ffffff'];
      const cam = LW.cam; for (const s of st.streaks) { const f = Math.min(1, s.t * 5, (s.life - s.t) * 4); ctx.globalAlpha = s.a * f; ctx.fillStyle = cols[(s.l | 0) % cols.length]; ctx.fillRect(Math.round(s.x - cam.x), Math.round(s.y - cam.y), Math.round(s.l), 1); }
      ctx.globalAlpha = 1; },
  });

  // ============================================================================================== SKY CHAINS (the airship)
  ZF.reg('skychains', {
    bake(j, Z, spec) { const { N, K, cells } = j, up = [], down = [];
      for (let i = 0; i < N * N; i++) { const x = i % N, y = (i / N) | 0, c = cells[i]; if (!c) continue;
        // up: from walls / floors at a platform's edge (next to the sky), every few tiles
        if ((K[i] === WALL || walk(K[i])) && (x + 1 < N && K[i + 1] === PIT || y + 1 < N && K[i + N] === PIT) && hash(x * 7 + 2, y * 5 + 9) < (spec.up === undefined ? .05 : spec.up)) up.push({ x: x + .5 + (K[i + 1] === PIT ? .45 : 0), y: y + .5 + (K[i + N] === PIT ? .45 : 0), z: K[i] === WALL ? 2 : 0, th: hash(x, y) < .5 ? 2 : 3 });
        // down: from the underside of a platform edge into the sky: swaying, with a hook / a crate / a weight
        if (K[i] === PIT && (y > 0 && walk(K[i - N]) || x > 0 && walk(K[i - 1])) && hash(x * 3 + 1, y * 13 + 4) < (spec.down === undefined ? .04 : spec.down))
          down.push({ x: x + .15 + hash(x, y + 1) * .7, y: y + .15 + hash(x + 1, y) * .7, len: 30 + hash(x + 5, y) * 70, end: ['hook', 'crate', 'weight', 'hook'][(hash(y, x) * 4) | 0], ph: hash(x * 3, y) * 9 }); }
      return up.length + down.length ? { up, down } : null; },
    depth(dl, Z, st, spec) { const cam = LW.cam, t = Wd().t, cols = spec.cols || ['#141c30', '#2a3a5a', '#4a5e84'];
      for (const q of st.up) { const [ix, iy] = w2i(Z, q.x, q.y, q.z), sx = Math.round(ix - cam.x), sy = Math.round(iy - cam.y); if (sx < -10 || sx > W + 10 || sy < -10) continue;
        dl.push({ k: q.x + q.y + .2, fn: ctx => { for (let y = sy; y > -8; y -= 4) { const o = (((sy - y) >> 2) & 1); ctx.fillStyle = cols[o ? 0 : 1]; if (o) ctx.fillRect(sx, y - 4, 1, 4); else { ctx.fillRect(sx - 1, y - 4, 3, 4); ctx.fillStyle = cols[0]; ctx.fillRect(sx, y - 3, 1, 2); } if (q.th > 2 && !o) { ctx.fillStyle = cols[2]; ctx.fillRect(sx - 1, y - 4, 1, 1); } }
          ctx.fillStyle = cols[1]; ctx.fillRect(sx - 2, sy - 1, 5, 2); } }); }
      for (const q of st.down) { const [ix, iy] = w2i(Z, q.x, q.y, 0), sx = ix - cam.x, sy = iy - cam.y; if (!inView(sx, sy + q.len / 2, q.len)) continue;
        dl.push({ k: q.x + q.y - 1.2, fn: ctx => { const sw = Math.sin(t * 1.1 + q.ph) * 3 + Math.sin(t * 2.3 + q.ph) * 1.2, n = Math.round(q.len / 3);
          for (let k = 0; k < n; k++) { const f = k / n, x = sx + sw * f * f, y = sy + k * 3; ctx.fillStyle = cols[k & 1 ? 0 : 1]; ctx.fillRect(Math.round(x) - (k & 1 ? 0 : 1), Math.round(y), k & 1 ? 1 : 3, 3); }
          const hx = Math.round(sx + sw), hy = Math.round(sy + n * 3);
          if (q.end === 'crate') { ctx.fillStyle = '#3a2414'; ctx.fillRect(hx - 6, hy, 13, 11); ctx.fillStyle = '#6a4424'; ctx.fillRect(hx - 5, hy + 1, 11, 9); ctx.fillStyle = '#3a2414'; for (let i = 0; i < 9; i++) { ctx.fillRect(hx - 5 + i, hy + 1 + i, 1, 1); ctx.fillRect(hx + 5 - i, hy + 1 + i, 1, 1); } }
          else if (q.end === 'weight') { ctx.fillStyle = cols[0]; ctx.fillRect(hx - 4, hy, 9, 6); ctx.fillStyle = '#7a3a30'; ctx.fillRect(hx - 3, hy + 1, 7, 4); }
          else { ctx.fillStyle = cols[2]; ctx.fillRect(hx, hy, 1, 4); ctx.fillRect(hx + 1, hy + 3, 1, 3); ctx.fillRect(hx - 3, hy + 6, 5, 1); ctx.fillRect(hx - 3, hy + 4, 1, 2); } } }); } },
  });

  // ============================================================================================== SUNSET (the canopy)
  // Regions of the zone are SUNSET (theme.biome(x, y) > .5): the sky beyond the platforms is a blinding orange glare and everything
  // standing in it goes dark against it; the rest is wet UNDERGROWTH where the rain only falls. bake: the sun spots (the centres of
  // the biggest sunset pit areas) + an undergrowth cell mask.
  ZF.reg('sunset', {
    bake(j, Z, spec) { const th = j.th, N = j.N, K = j.K, B = new Uint8Array(N * N), suns = [];
      for (let i = 0; i < N * N; i++) { const x = i % N, y = (i / N) | 0; B[i] = th.biome && th.biome(x + .5, y + .5) > .5 ? 1 : 0; }
      for (let y = 4; y < N - 4; y += 6) for (let x = 4; x < N - 4; x += 6) { let s = 0; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const i = (y + dy) * N + x + dx; if (B[i] && K[i] === PIT) s++; }
        if (s > 26 && !suns.some(q => Math.hypot(q.x - x, q.y - y) < 16)) suns.push({ x: x + .5, y: y + .5, s }); }
      return { B, N, suns, drops: [], acc: 0 }; },
    update(dt, Z, st, spec) { const cam = LW.cam, rate = spec.rain || 140; st.acc += rate * dt;
      while (st.acc >= 1) { st.acc--; const sx = Math.random() * (W + 60) - 30, sy = Math.random() * VH * .6 - 40, [wx, wy] = Wd().s2w(sx, sy + 70);
        const ix = Math.floor(wx), iy = Math.floor(wy); if (ix < 0 || iy < 0 || ix >= st.N || iy >= st.N || st.B[iy * st.N + ix]) continue;
        st.drops.push({ x: sx + cam.x, y: sy + cam.y, v: 320 + Math.random() * 120, l: 70 + Math.random() * 40, t: 0 }); }
      for (let i = st.drops.length - 1; i >= 0; i--) { const d = st.drops[i]; d.t += dt; d.y += d.v * dt; d.x -= d.v * .08 * dt; if (d.t * d.v > d.l + 40) st.drops.splice(i, 1); } },
    lights(Z, st, spec) { for (const s of st.suns) LW.Light.add(s.x, s.y, 3, 220, spec.glow || '#ffb050', .4); },   // warm glare off the sunset sky (no sun here: it is in the sky, see over)
    over(ctx, Z, st, spec) { const cam = LW.cam, t = Wd().t;
      // rain (undergrowth only)
      ctx.fillStyle = spec.rainCol || '#8aa0a8'; for (const d of st.drops) { const x = Math.round(d.x - cam.x), y = Math.round(d.y - cam.y); ctx.globalAlpha = .28; ctx.fillRect(x, y, 1, 7); }
      ctx.globalAlpha = 1;
      // SUNBEAMS (2026-12-02: the sun disc + its bloom were dropped, a sun popping in and out read as silly): the sun is off-screen,
      // up and to the right; only its shafts of light come slanting down across the view. They fade in with the share of sunset in
      // view (eased), so they die away under the undergrowth, and each one breathes slowly on its own.
      { let n = 0, sn = 0; const N = st.N; for (let k = 0; k < 40; k++) { const [wx, wy] = Wd().s2w((k % 8 + .5) / 8 * W, ((k >> 3) + .5) / 5 * VH), ix = Math.floor(wx), iy = Math.floor(wy); if (ix < 0 || iy < 0 || ix >= N || iy >= N) continue; n++; if (st.B[iy * N + ix]) sn++; }
        st.sv = (st.sv === undefined ? 0 : st.sv) + ((n ? sn / n : 0) - (st.sv || 0)) * .04; }
      if (st.sv > .18) { const s = Math.min(1, (st.sv - .18) / .55 * 1.4), dx = -.62, dy = 1, L = VH * 1.6, px = cam.x * .02;   // beams run down-left
        ctx.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 6; k++) { const br = .5 + .5 * Math.sin(t * (.21 + .05 * k) + k * 2.1), a = s * (.03 + .05 * br);   // breathing
          if (a < .006) continue; const x0 = W * (.32 + k * .16) - (px % (W * .16)), w0 = 10 + 8 * hash(k, 3), w1 = w0 * 3.2, ex = x0 + dx * L, ey = dy * L;
          const gr = ctx.createLinearGradient(x0, -10, ex, ey); gr.addColorStop(0, 'rgba(255,214,140,1)'); gr.addColorStop(.55, 'rgba(255,170,80,.45)'); gr.addColorStop(1, 'rgba(255,120,40,0)');
          ctx.globalAlpha = a; ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x0 - w0, -10); ctx.lineTo(x0 + w0, -10); ctx.lineTo(ex + w1, ey); ctx.lineTo(ex - w1, ey); ctx.closePath(); ctx.fill(); }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } },
  });
})();
