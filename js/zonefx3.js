'use strict';
// ============================================================================================================
// LW.ZoneFx, batch 5 kinds (signature areas js/art/themes_sig_i.js). Same contract as js/zonefx.js (bake / enter / update /
// ground / depth / lights / over / hit). Loaded after js/zonefx2.js + js/zonefx_vapor.js.
//
//   sandfall { kind:'sandfall', cols:[light, mid, dark], density:.05, top:2.1 }   THE FERAL TOWER: thin streams of sand pouring off the
//            tops of the walls onto the floor, grains running down them, a little puff of dust where they land.
//   screens  { kind:'screens', density:.5, minLen:4 }   THE GEOSPHERE: huge alarm screens on long straight walls (the faces you look
//            at). Each plays one of: EMERGENCY (chevron bands rolling, the word blinking), BREACH (a hex grid going red cell by cell,
//            sector boxes, green spare-wall labels, WARNING flashing), TERMINAL (a gate sign: NO ENTRY), STATUS (three bar columns
//            failing one by one). Painted live into a small canvas, then sheared onto the wall face; they light the floor in front.
//   swarm    { kind:'swarm', clouds:5, flies:70, crawl:260, beetles:14, cols:[..], wing }   THE SWARMSPIRE: the place is crawling.
//            Locust clouds hang in the air (world-anchored, churning in place, drifting slowly - nothing slides with the screen, so
//            no motion sickness), little bodies crawl over every pixel of the stalk, beetles scurry on the slabs and scatter from
//            your feet.
//   birds    { kind:'birds', flocks:3, perched:.02, cols:[body, wing, sheen] }   THE CASCADES: flocks gliding and flapping over the
//            gorge (shadows on the ground under them), birds perched on the ledges that take off when you come close.
// ============================================================================================================
(function () {
  const LW = window.LW, W = LW.W, VH = LW.VH, clamp = LW.clamp, hash = LW.hash, ZF = LW.ZoneFx;
  const Wd = () => LW.World, G = () => LW.G;
  const FLOOR = 1, PATH = 2, WALL = 3, PIT = 5;
  const walk = k => k === FLOOR || k === PATH;
  const w2i = ZF.w2i;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const inView = (sx, sy, m) => sx > -m && sy > -m && sx < W + m && sy < VH + m;
  const players = () => { const g = G(), out = []; if (g && g.p && g.p.hp > 0 && g.mode !== 'dead') out.push(g.p); if (LW.Net && LW.Net.on && LW.Net.peers) for (const q of Object.values(LW.Net.peers)) if (q && q.x !== undefined) out.push(q); return out; };
  const mkc = (w, h) => { const c = LW.mk(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
  // walls with walkable ground in front: face 1 (looking +y) or 2 (looking +x), back walls only (front walls are cut down)
  const faceCells = (j, f) => { const { N, K, cells } = j, out = []; for (let i = 0; i < N * N; i++) { if (K[i] !== WALL) continue; const c = cells[i]; if (!c || c.dist !== 1 || c.front) continue;
    const x = i % N, y = (i / N) | 0; if (f === 1 ? y + 1 < N && walk(K[i + N]) : x + 1 < N && walk(K[i + 1])) out.push(i); } return out; };

  // ============================================================================================== SANDFALL
  ZF.reg('sandfall', {
    bake(j, Z, spec) { const N = j.N, out = [], dens = spec.density === undefined ? .05 : spec.density;
      for (const f of [1, 2]) for (const i of faceCells(j, f)) { const x = i % N, y = (i / N) | 0; if (hash(x * 19 + 3, y * 23 + f) > dens) continue;
        const o = .2 + hash(x + 3, y + 1) * .6; out.push({ x: f === 1 ? x + o : x + 1.02, y: f === 1 ? y + 1.02 : y + o, top: (spec.top || 2.1) - hash(x, y + 7) * .25, k: x + y + 1.06, ph: hash(x * 3, y * 7) * 9, w: hash(x + 9, y) < .4 ? 2 : 1 }); }
      return out.length ? { s: out } : null; },
    depth(dl, Z, st, spec) { const cam = LW.cam, t = Wd().t, cols = spec.cols || ['#ccb070', '#a4874c', '#8e703e'];
      for (const q of st.s) { const [ix, iy] = w2i(Z, q.x, q.y, 0), sx = Math.round(ix - cam.x), sy = Math.round(iy - cam.y), H = Math.round(q.top * 16); if (!inView(sx, sy - H / 2, H)) continue;
        dl.push({ k: q.k, fn: ctx => { const top = sy - H;
          ctx.globalAlpha = .55; ctx.fillStyle = cols[1]; ctx.fillRect(sx, top, q.w, H);   // the stream
          ctx.globalAlpha = .9; for (let k = 0; k < 6; k++) { const yy = top + ((t * 46 + q.ph * 20 + k * H / 6) % H); ctx.fillStyle = cols[k % 3 === 0 ? 0 : 2]; ctx.fillRect(sx + (k & 1 ? 0 : q.w - 1), Math.round(yy), 1, 2); }   // grains
          const pf = Math.sin(t * 7 + q.ph) * .5 + .5; ctx.globalAlpha = .35 + .2 * pf; ctx.fillStyle = cols[0]; ctx.fillRect(sx - 2, sy - 1, 4 + q.w, 1); ctx.fillRect(sx - 1 - Math.round(pf), sy - 2, 2 + q.w + Math.round(pf * 2), 1);   // the puff
          ctx.globalAlpha = 1; } }); } },
  });

  // ============================================================================================== SCREENS
  const RED = '#e0202a', RED2 = '#7a0c12', ORG = '#ff9a28', ORG2 = '#b85a10', GRN = '#50f080', YEL = '#ffe040', BLK = '#08060a';
  const hexAt = (cx, cy, r) => { const p = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * .9]); } return p; };
  const polyF = (g, p, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.closePath(); g.fill(); };
  const polyS = (g, p, col) => { g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.moveTo(p[0][0] + .5, p[0][1] + .5); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0] + .5, p[i][1] + .5); g.closePath(); g.stroke(); };
  const box = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, 1); g.fillRect(x, y + h - 1, w, 1); g.fillRect(x, y, 1, h); g.fillRect(x + w - 1, y, 1, h); };
  const PAINT = {
    emergency(g, w, h, t, q) { g.fillStyle = BLK; g.fillRect(0, 0, w, h); const off = (t * 6) % 16;
      for (const yy of [1, h - 6]) for (let x = -16; x < w + 16; x += 16) polyF(g, [[x + off, yy], [x + off + 9, yy], [x + off + 12, yy + 5], [x + off + 3, yy + 5]], RED);
      const on = (t * 1.6 + q.ph) % 1 > .18, s = w >= 80 && h >= 22 ? 2 : 1; if (on) LW.tx(g, 'EMERGENCY', w / 2, h / 2 - 2.5 * s, ORG, s, 1);
      g.fillStyle = RED; g.fillRect(2, Math.round(h / 2 + 3 * s), w - 4, 1); },
    breach(g, w, h, t, q) { g.fillStyle = BLK; g.fillRect(0, 0, w, h); const r = 3, cyc = 14, k = ((t + q.ph * 3) % cyc) / cyc;
      for (let row = 0, y = 2; y < h + 3; y += r * 1.6, row++) for (let col = 0, x = (row & 1) * r * .87; x < w + 3; x += r * 1.74, col++) { const p = hexAt(x, y, r), d = Math.hypot(x - q.sx * w, y - q.sy * h) / Math.max(w, h) + hash(col, row) * .25;
        if (d < k * 1.3) polyF(g, p, d > k * 1.3 - .08 ? '#ff4040' : RED); else polyS(g, p, '#2a2028'); }
      for (let c = 0; c < Math.floor(w / 26); c++) { const x = 3 + c * 26, gr = c % 3 === 1;   // sector boxes / spare-wall labels
        for (let b = 0, y = 2; y + 9 < h; y += 11, b++) { if (gr) { LW.tx(g, 'S-0' + (25 + b), x + 2, y + 2, GRN); continue; } g.fillStyle = BLK; g.fillRect(x, y, 22, 9); box(g, x, y, 22, 9, ORG); LW.tx(g, (c + 3) + '-' + 'NPQ'[b % 3] + (4 + b), x + 3, y + 2, ORG); } }
      if ((t * 2.2 + q.ph) % 1 < .6) { const x = Math.round(w * .55), y = Math.round(h / 2 - 4); g.fillStyle = BLK; g.fillRect(x - 1, y - 1, 32, 9); box(g, x - 1, y - 1, 32, 9, YEL); LW.tx(g, 'WARNING', x + 1, y + 1, YEL); } },
    terminal(g, w, h, t, q) { g.fillStyle = '#2a0608'; g.fillRect(0, 0, w, h); box(g, 0, 0, w, h, '#5a1010');
      LW.tx(g, 'TERMINAL NO.80' + (1 + (q.n % 9)) + 'A', 3, 3, ORG); LW.tx(g, 'GATE C' + (q.n % 2 ? '01-C13' : '14-C26'), 3, 10, ORG); if ((t * 1.3 + q.ph) % 1 < .7) LW.tx(g, 'EMERGENCY', 3, h - 7, ORG2);
      const cx = w - 10, cy = h / 2, rr = Math.min(8, h / 2 - 2); g.fillStyle = ORG; g.beginPath(); g.arc(cx, cy, rr, 0, 6.283); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(Math.round(cx - rr * .7), Math.round(cy - 1), Math.round(rr * 1.4), 3); },
    status(g, w, h, t, q) { g.fillStyle = BLK; g.fillRect(0, 0, w, h); const cols = 3, cw = Math.floor((w - 4) / cols), ph = (t * .5 + q.ph) % 6;
      for (let c = 0; c < cols; c++) { const x = 2 + c * cw, dead = ph > 1.5 + c * 1.4; box(g, x, 1, cw - 2, h - 2, dead ? RED : GRN); LW.tx(g, ['CORE-A', 'CORE-B', 'CORE-C'][c].slice(0, Math.floor((cw - 6) / 4)), x + 3, 3, dead ? RED : GRN);
        for (let b = 0; b < 5; b++) { const bw = Math.round((cw - 8) * (dead ? .15 : .4 + .5 * Math.abs(Math.sin(t * 2 + b + c * 3)))); g.fillStyle = dead ? RED2 : '#1a8a40'; if (10 + b * 3 < h - 3) g.fillRect(x + 3, 10 + b * 3, bw, 2); }
        if (dead && (t * 3) % 1 < .5 && h > 20) LW.tx(g, 'DENIED', x + cw / 2 - 1, h - 8, RED, 1, 1); } },
  };
  ZF.reg('screens', {
    bake(j, Z, spec) { const { N, K } = j, out = [], minL = spec.minLen || 4, dens = spec.density === undefined ? .5 : spec.density, used = new Uint8Array(N * N);
      for (const f of [1, 2]) { const ok = new Uint8Array(N * N); for (const i of faceCells(j, f)) ok[i] = 1;
        for (let i = 0; i < N * N; i++) { if (!ok[i] || used[i]) continue; const x = i % N, y = (i / N) | 0, step = f === 1 ? 1 : N; if (f === 1 ? x > 0 && ok[i - 1] : y > 0 && ok[i - N]) continue;   // a run's start
          let L = 0; while ((f === 1 ? x + L < N : y + L < N) && ok[i + L * step]) L++; for (let k = 0; k < L; k++) used[i + k * step] = 1;
          if (L < minL || hash(x * 7 + f, y * 11 + 3) > dens) continue;
          const len = Math.min(L - 1, 7), s0 = (L - len) / 2, a0 = (f === 1 ? x : y) + s0, types = Object.keys(PAINT), ty = types[(hash(x + 5, y * 3 + f) * types.length) | 0];
          const q = { f, line: f === 1 ? y + 1.02 : x + 1.02, a0, len, z0: .3, z1: 1.85, type: ty, ph: hash(x, y) * 7, n: (hash(x + 1, y + 2) * 99) | 0, sx: hash(x + 4, y), sy: hash(y + 4, x), k: (f === 1 ? x + s0 + y + 1 : x + 1 + y + s0) + .02 };
          const [c] = mkc(Math.round(len * 16), Math.round((q.z1 - q.z0) * 16)); q.c = c; out.push(q); } }
      return out.length ? { s: out } : null; },
    depth(dl, Z, st) { const cam = LW.cam, t = Wd().t;
      for (const q of st.s) { const a1 = q.a0 + q.len, P0 = q.f === 1 ? [q.a0, q.line] : [q.line, a1], [ix, iy] = w2i(Z, P0[0], P0[1], q.z1), sx = ix - cam.x, sy = iy - cam.y;
        if (sx > W + 10 || sx + q.len * 16 < -10 || sy > VH + 10 || sy + q.len * 8 + (q.z1 - q.z0) * 16 < -10 && q.f === 1 || sy - q.len * 8 > VH + 10) continue;
        // one depth item per wall tile the screen covers, keyed just above that tile's occluder (ix + iy + 1), so the wall pieces never
        // cover it and anyone standing in front still does
        const w = q.c.width, h = q.c.height, sc = q.len / w * 16;
        for (let k = 0; k < Math.ceil(q.len); k++) { const c0 = Math.round(k * 16 / sc), c1 = Math.min(w, Math.round((k + 1) * 16 / sc)); if (c1 <= c0) continue;
          const mid = q.f === 1 ? q.a0 + k + .5 : a1 - k - .5, key = q.f === 1 ? Math.floor(mid) + Math.floor(q.line - 1) + 1.06 : Math.floor(q.line - 1) + Math.floor(mid) + 1.06;
          dl.push({ k: key, fn: ctx => { if (q.pt !== t) { q.pt = t; const g = q.c.getContext('2d'); PAINT[q.type](g, w, h, t, q); if (Math.random() < .05) { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, (Math.random() * h) | 0, w, 1); } }   // paint once a frame; a flicker line now and then
            ctx.save(); ctx.imageSmoothingEnabled = false; ctx.transform(sc, q.f === 1 ? sc * .5 : -sc * .5, 0, (q.z1 - q.z0) * 16 / h, Math.round(sx), Math.round(sy));
            ctx.fillStyle = '#0c1a16'; ctx.fillRect(c0 - (k ? 0 : 1), -1, c1 - c0 + (k ? 0 : 1) + (c1 === w ? 1 : 0), h + 2); ctx.drawImage(q.c, c0, 0, c1 - c0, h, c0, 0, c1 - c0, h); ctx.restore(); } }); } } },
    lights(Z, st) { const t = Wd().t; for (const q of st.s) { const m = q.a0 + q.len / 2, x = q.f === 1 ? m : q.line + .6, y = q.f === 1 ? q.line + .6 : m;
      LW.Light.add(x, y, 1, 40 + q.len * 6, q.type === 'status' ? '#50f080' : q.type === 'terminal' ? '#ff9a28' : '#ff3020', .28 + .06 * Math.sin(t * 4 + q.ph)); } },
  });

  // ============================================================================================== SWARM
  // crawlers live in WORLD-IMAGE pixels on the stalk ramp's top pixels (a bit mask + bucketed samples, like the liquids)
  const BK = 64;
  ZF.reg('swarm', {
    bake(j, Z, spec) { const { WW, WH, MT, FC, CI, K, N } = j, n = WW * WH, ri = j.RI[0][spec.ramp || 'stalk'], bits = new Uint8Array((n + 7) >> 3), BW = Math.ceil(WW / BK), buckets = new Map();
      if (ri !== undefined) for (let i = 0; i < n; i++) { if (MT[i] !== ri || (FC[i] & 3) || CI[i] < 0) continue; bits[i >> 3] |= 1 << (i & 7); if (hash(i % 911, (i / 911) | 0) > .15) continue;
        const px = i % WW, py = (i / WW) | 0, b = ((py / BK) | 0) * BW + ((px / BK) | 0); let a = buckets.get(b); if (!a) buckets.set(b, a = []); a.push(i); }
      const B = new Map(); buckets.forEach((a, b) => B.set(b, Int32Array.from(a)));
      // swarm clouds: anchored over the playfield (walkable or sky near it), drifting about their home
      const cl = [], tries = []; for (let i = 0; i < N * N; i++) if (walk(K[i]) && hash(i % 97, (i / 97) | 0) < .2) tries.push(i);   // (spread: clouds = spec.clouds, more on big maps)
      for (let k = 0; k < (spec.clouds || 5) && tries.length; k++) { const i = tries[(hash(k * 13 + 1, 7) * tries.length) | 0]; cl.push({ hx: i % N + .5, hy: ((i / N) | 0) + .5, r: 2 + hash(k, 3) * 2.2, z: 1.6 + hash(k, 5) * 1.6, ph: hash(k, 9) * 50 }); }
      const walkCells = []; for (let i = 0; i < N * N; i++) if (K[i] === FLOOR) walkCells.push(i);
      return { bits, WW, WH, BW, B, cl, flies: null, crawl: [], beet: [], walkCells, N }; },
    enter(Z, st, spec) { st.crawl.length = 0; st.beet.length = 0;
      st.flies = st.cl.map(c => { const a = []; for (let i = 0; i < (spec.flies || 70); i++) a.push({ a: Math.random() * 6.283, b: Math.random() * 6.283, w1: rnd(.8, 1.7) * (Math.random() < .5 ? -1 : 1), w2: rnd(1.1, 2.3), rr: Math.sqrt(Math.random()), dz: rnd(-.6, .6), f: Math.random() }); return a; }); },
    update(dt, Z, st, spec) { const cam = LW.cam, t = Wd().t;
      for (const c of st.cl) { c.x = c.hx + Math.sin(t * .07 + c.ph) * 3 + Math.sin(t * .17 + c.ph * 2) * 1.2; c.y = c.hy + Math.cos(t * .06 + c.ph) * 3 + Math.sin(t * .13 + c.ph) * 1.2; }
      // crawlers: keep ~spec.crawl in view, each walking the stalk mask, turning where it ends
      const C = st.crawl, want = spec.crawl || 260;
      for (let i = C.length - 1; i >= 0; i--) { const q = C[i]; q.t += dt; q.a += (Math.random() - .5) * 4 * dt; const nx = q.x + Math.cos(q.a) * q.v * dt, ny = q.y + Math.sin(q.a) * q.v * dt * .6, pi = (ny | 0) * st.WW + (nx | 0);
        if (nx < 0 || ny < 0 || nx >= st.WW || ny >= st.WH || !(st.bits[pi >> 3] & (1 << (pi & 7)))) q.a += Math.PI * (.6 + Math.random() * .8); else { q.x = nx; q.y = ny; }
        if (q.t > q.l || !inView(q.x - cam.x, q.y - cam.y, 40)) { C[i] = C[C.length - 1]; C.pop(); } }
      const bx0 = Math.max(0, Math.floor(cam.x / BK)), bx1 = Math.floor((cam.x + W) / BK), by0 = Math.max(0, Math.floor(cam.y / BK)), by1 = Math.floor((cam.y + VH) / BK), vis = []; let cnt = 0;
      for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1 && bx < st.BW; bx++) { const a = st.B.get(by * st.BW + bx); if (a) { vis.push(a); cnt += a.length; } }
      let spawn = Math.min(want - C.length, 12); while (spawn-- > 0 && cnt) { let r = (Math.random() * cnt) | 0, pi = -1; for (const a of vis) { if (r < a.length) { pi = a[r]; break; } r -= a.length; } if (pi < 0) break;
        C.push({ x: pi % st.WW + .5, y: ((pi / st.WW) | 0) + .5, a: Math.random() * 6.283, v: rnd(4, 11), t: 0, l: rnd(4, 12), c: (Math.random() * 3) | 0, big: Math.random() < .15 }); }
      // beetles on the slabs: wander, scatter from players
      const Bt = st.beet, ps = players();
      for (let i = Bt.length - 1; i >= 0; i--) { const q = Bt[i]; q.t += dt; let fx = 0, fy = 0, fl = 0;
        for (const p of ps) { const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); if (d < 2.4 && d > .01) { fx += dx / d; fy += dy / d; fl = 1; } }
        if (fl) q.a = Math.atan2(fy, fx) + (Math.random() - .5) * .6; else if (Math.random() < dt * .8) q.a += (Math.random() - .5) * 2;
        const sp = fl ? 3.2 : q.walk && Math.sin(q.t * 2 + q.ph) > -.2 ? .5 : 0, nx = q.x + Math.cos(q.a) * sp * dt, ny = q.y + Math.sin(q.a) * sp * dt;
        const kk = Z.kindAt(nx, ny); if (kk === 'floor' || kk === 'path') { q.x = nx; q.y = ny; } else q.a += Math.PI * .8;
        const [ix, iy] = w2i(Z, q.x, q.y, 0); if (q.t > 40 || !inView(ix - cam.x, iy - cam.y, 80)) { Bt[i] = Bt[Bt.length - 1]; Bt.pop(); } }
      if (Bt.length < (spec.beetles || 14) && st.walkCells.length && Math.random() < dt * 4) { const i = st.walkCells[(Math.random() * st.walkCells.length) | 0], x = i % st.N + Math.random(), y = ((i / st.N) | 0) + Math.random(), [ix, iy] = w2i(Z, x, y, 0);
        if (inView(ix - cam.x, iy - cam.y, 30)) Bt.push({ x, y, a: Math.random() * 6.283, t: 0, ph: Math.random() * 9, walk: Math.random() < .7, big: Math.random() < .3 }); } },
    ground(ctx, Z, st, spec) { const cam = LW.cam, cols = spec.cols || ['#0a0a06', '#1c1a0a', '#2c2810'], t = Wd().t;
      for (const q of st.crawl) { const sx = Math.round(q.x - cam.x), sy = Math.round(q.y - cam.y); ctx.fillStyle = cols[q.c % cols.length]; ctx.fillRect(sx, sy, q.big ? 2 : 1, 1);
        if (q.big && Math.sin(t * 20 + q.x) > 0) { ctx.fillRect(sx - 1 + (Math.cos(q.a) > 0 ? 3 : 0), sy, 1, 1); } }   // legs flicker
      for (const q of st.beet) { const [ix, iy] = w2i(Z, q.x, q.y, 0), sx = Math.round(ix - cam.x), sy = Math.round(iy - cam.y), dx = Math.cos(q.a) - Math.sin(q.a), lr = dx > 0 ? 1 : -1;
        ctx.fillStyle = '#020202'; ctx.fillRect(sx - 1, sy, q.big ? 4 : 3, 2); ctx.fillStyle = '#3a4a1a'; ctx.fillRect(sx, sy, 1, 1); ctx.fillStyle = '#020202'; ctx.fillRect(sx + (lr > 0 ? (q.big ? 3 : 2) : -2), sy, 1, 1);
        if (Math.sin(t * 30 + q.ph) > 0) { ctx.fillRect(sx - 2, sy + 1, 1, 1); ctx.fillRect(sx + (q.big ? 3 : 2), sy + 1, 1, 1); } } },
    over(ctx, Z, st, spec) { if (!st.flies) return; const cam = LW.cam, t = Wd().t, body = spec.body || ['#16140a', '#2a2610', '#3c3616'], wing = spec.wing || '#d8d4b0';
      st.cl.forEach((c, ci) => { if (c.x === undefined) return; const [ix, iy] = w2i(Z, c.x, c.y, c.z), cx = ix - cam.x, cy = iy - cam.y, R = c.r * 16; if (!inView(cx, cy, R + 10)) return;
        for (const f of st.flies[ci]) { const a = f.a + t * f.w1, b = f.b + t * f.w2, rx = Math.cos(a) * R * f.rr + Math.sin(b) * 4, ry = (Math.sin(a) * R * f.rr * .45) + Math.cos(b * 1.3) * 3 + f.dz * 14,
          x = Math.round(cx + rx), y = Math.round(cy + ry), flap = Math.sin(t * 38 + f.f * 20) > 0;
          ctx.globalAlpha = .9; ctx.fillStyle = body[(f.f * 3) | 0]; ctx.fillRect(x, y, 2, 1);   // a locust: dark body, pale wings beating
          ctx.globalAlpha = .55; ctx.fillStyle = wing; if (flap) ctx.fillRect(x, y - 1, 2, 1); else ctx.fillRect(x - 1, y, 1, 1); }
        ctx.globalAlpha = 1; });
      // stragglers: single flies tracing slow loops anywhere on screen, pinned to the WORLD so they stay put as you walk
      const per = Math.max(1, Math.round((spec.strays || 26) / 9)), gx0 = Math.floor(cam.x / 160) - 1, gy0 = Math.floor(cam.y / 120) - 1;   // a few per 160 x 120 block of the world image
      for (let gy = gy0; gy <= gy0 + 3; gy++) for (let gx = gx0; gx <= gx0 + 4; gx++) for (let i = 0; i < per; i++) { const h1 = hash(gx * 7 + i, gy * 13 + 1), h2 = hash(gx * 3 + 5, gy * 11 + i), wx = gx * 160 + h1 * 160, wy = gy * 120 + h2 * 120;
        const a = t * (.7 + h1) + h2 * 9, x = Math.round(wx + Math.cos(a) * 18 + Math.sin(a * 2.3) * 6 - cam.x), y = Math.round(wy + Math.sin(a * 1.3) * 10 - cam.y); if (!inView(x, y, 2)) continue;
        ctx.globalAlpha = .85; ctx.fillStyle = body[i % 3]; ctx.fillRect(x, y, 2, 1); ctx.globalAlpha = .5; ctx.fillStyle = wing; ctx.fillRect(x + (Math.sin(t * 40 + i + gx) > 0 ? 0 : 1), y - 1, 1, 1); }
      ctx.globalAlpha = 1; },
  });

  // ============================================================================================== BIRDS
  // a bird at screen (x, y): body + head, wings by flap phase (0 up .. 1 down), facing dir (+1 right / -1 left)
  const drawBird = (ctx, x, y, ph, dir, cols, s = 1) => { x = Math.round(x); y = Math.round(y); const up = Math.round((Math.sin(ph) * 2.2) * s);
    ctx.fillStyle = cols[0]; ctx.fillRect(x - 2 * s, y, 5 * s, s); ctx.fillRect(x + (dir > 0 ? 3 : -3) * s, y - (s > 1 ? 1 : 0), s, s);   // body, head
    ctx.fillRect(x + (dir > 0 ? -3 : 3) * s, y + s, s, s);   // tail
    for (let i = 1; i <= 4; i++) { const yy = y - Math.round(up * i / 4) - (i === 4 && up < 0 ? 0 : 0); ctx.fillStyle = i === 4 ? cols[1] : cols[0]; ctx.fillRect(x - i * s, yy, s, s); ctx.fillRect(x + i * s, yy, s, s); }
    if (cols[2]) { ctx.fillStyle = cols[2]; ctx.fillRect(x - 3 * s, y - Math.round(up * .75), 2 * s, 1); } };
  ZF.reg('birds', {
    bake(j, Z, spec) { const { N, K, cells } = j, perch = [], walkC = []; for (let i = 0; i < N * N; i++) if (walk(K[i])) { walkC.push(i); const c = cells[i]; if (c && c.dist <= 2 && hash(i % 131, (i / 131) | 0) < (spec.perched || .02)) perch.push({ hx: i % N + .5, hy: ((i / N) | 0) + .5 }); }
      if (!walkC.length) return null; let sx = 0, sy = 0; for (const i of walkC) { sx += i % N; sy += (i / N) | 0; } return { perch, cx: sx / walkC.length, cy: sy / walkC.length, N, flocks: [], fly: [] }; },
    enter(Z, st, spec) { st.flocks = []; for (let k = 0; k < (spec.flocks || 3); k++) { const n = 4 + ((Math.random() * 6) | 0), b = []; for (let i = 0; i < n; i++) b.push({ ox: (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .7 + rnd(-.2, .2), oy: Math.ceil(i / 2) * .7 + rnd(-.2, .2), ph: Math.random() * 6.283, glide: Math.random() * 9 });
        st.flocks.push({ ang: Math.random() * 6.283, R: st.N * (.18 + Math.random() * .25), w: (Math.random() < .5 ? 1 : -1) * rnd(.035, .07), z: rnd(5, 8), b, wob: Math.random() * 9 }); }
      st.fly = []; for (const p of st.perch) { p.state = 0; p.t = 0; p.x = p.hx; p.y = p.hy; p.z = 0; p.ph = Math.random() * 9; } },
    update(dt, Z, st) { const t = Wd().t, ps = players();
      for (const f of st.flocks) { f.ang += f.w * dt; f.x = st.cx + Math.cos(f.ang) * f.R + Math.sin(t * .1 + f.wob) * 4; f.y = st.cy + Math.sin(f.ang) * f.R * .8; f.dir = Math.cos(f.ang + Math.PI / 2) * f.w - Math.sin(f.ang + Math.PI / 2) * f.w * .8 > 0 ? 1 : -1; }
      for (const p of st.perch) { p.t += dt;
        if (p.state === 0) { for (const q of ps) if (Math.hypot(q.x - p.x, q.y - p.y) < 3.2) { p.state = 1; p.t = 0; const a = Math.atan2(p.y - q.y, p.x - q.x) + rnd(-.5, .5); p.vx = Math.cos(a) * 4.5; p.vy = Math.sin(a) * 4.5; break; } }
        else if (p.state === 1) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += (1.5 + p.t * 3) * dt; if (p.t > 4) { p.state = 2; p.t = 0; } }
        else if (p.t > 25 && !ps.some(q => Math.hypot(q.x - p.hx, q.y - p.hy) < 9)) { p.state = 0; p.x = p.hx; p.y = p.hy; p.z = 0; } } },
    ground(ctx, Z, st) { const cam = LW.cam; ctx.fillStyle = 'rgba(10,12,8,.22)';   // flock shadows
      for (const f of st.flocks) for (const b of f.b) { const [ix, iy] = w2i(Z, f.x + b.ox, f.y + b.oy, 0), sx = ix - cam.x, sy = iy - cam.y; if (inView(sx, sy, 10)) ctx.fillRect(Math.round(sx - 2), Math.round(sy), 4, 1); } },
    depth(dl, Z, st, spec) { const cam = LW.cam, t = Wd().t, cols = spec.cols || ['#121418', '#262a32', '#5a6a8a'];
      for (const p of st.perch) { if (p.state !== 0) continue; const [ix, iy] = w2i(Z, p.x, p.y, 0), sx = ix - cam.x, sy = iy - cam.y; if (!inView(sx, sy, 10)) continue;
        dl.push({ k: p.x + p.y, wx: p.x, wy: p.y, fn: ctx => { const peck = Math.sin(t * 2 + p.ph) > .85 ? 1 : 0, d = hash(p.hx, p.hy) < .5 ? 1 : -1, x = Math.round(sx), y = Math.round(sy);
          ctx.fillStyle = cols[0]; ctx.fillRect(x - 2, y - 3, 4, 2); ctx.fillRect(x + (d > 0 ? 2 : -3), y - 4 + peck * 2, 1, 1); ctx.fillRect(x + (d > 0 ? -3 : 2), y - 2, 1, 1); ctx.fillStyle = cols[2]; ctx.fillRect(x - 1, y - 3, 2, 1); ctx.fillStyle = cols[1]; ctx.fillRect(x - 1, y - 1, 1, 1); ctx.fillRect(x + 1, y - 1, 1, 1); } }); } },
    over(ctx, Z, st, spec) { const cam = LW.cam, t = Wd().t, cols = spec.cols || ['#121418', '#262a32', '#5a6a8a'];
      for (const f of st.flocks) for (const b of f.b) { const [ix, iy] = w2i(Z, f.x + b.ox, f.y + b.oy, f.z + Math.sin(t + b.ph) * .2), sx = ix - cam.x, sy = iy - cam.y; if (!inView(sx, sy, 12)) continue;
        const gl = Math.sin(t * .5 + b.glide) > .2; drawBird(ctx, sx, sy, gl ? .6 : t * 9 + b.ph, f.dir, cols, 1); }
      for (const p of st.perch) if (p.state === 1) { const [ix, iy] = w2i(Z, p.x, p.y, p.z), sx = ix - cam.x, sy = iy - cam.y; if (inView(sx, sy, 12)) drawBird(ctx, sx, sy, t * 14 + p.ph, p.vx - p.vy > 0 ? 1 : -1, cols, 1); } },
  });
})();
