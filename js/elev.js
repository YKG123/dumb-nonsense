'use strict';
// ============================================================================================================
// LW.Elev — terrain ELEVATION: raised ground levels, ramps + stairs, cliffs, waterfalls, ledge occlusion.
// ============================================================================================================
// The renderer is a heightfield raymarch, so height is real: a terrace is ground whose base sits 1, 2 ... levels up. Its cliff
// faces, the cast shadows, stair risers and the light on slopes all fall out of the bake. What this file adds:
//
// LAYOUT SIDE (pure, node-safe; js/terrain.js mapdefs paint it, any generator may). A generator opts in by filling
//   G.EL   Float32Array N*N   ground LEVEL per cell (0 = the usual ground; 1, 2 ... terraces; integers. Negative = sunken, shifted up)
//   G.RAMP Uint8Array  N*N   1 = smooth ramp, 2 = stairs (on walkable cells). +4 / +8: rise along the x / y axis if possible
//   G.LH   world units per level (default 1 = 16 px; walls are ~2)
// LW.Layouts.build then calls Elev.solve(G):
//   - every ramp cell rises along one axis between the walkable cells at both ends of its RUN of ramp cells
//     (2 ramp cells between level 0 and level 1 = a gentle slope over 2 tiles; 1 cell = a steep flight)
//   - every walkable cell must be reachable: where a terrace is cut off, stairs are dug into the cliff between it and the reached
//     ground (2 tiles per level when there is room, as wide as the straight stretch of cliff allows). Last resort: the pocket is
//     flattened to its neighbour's level. So ANY painting is playable; ramps you place just decide where the way up is.
//   - blockers (walls, rocks, void) take the level of their nearest walkable ground (or their painted level, if higher), so a
//     terrace's rim stands ON the terrace; pits keep their painted level (a pond on a terrace is up there with it)
//   -> G.B0 base height at the cell's low edge (units)  G.BS rise across the cell  G.BD 0 flat / 1 x axis / 2 y axis
//      G.BT 0 / 1 ramp / 2 stairs   G.LV level per cell   G.elevTop   G.elevFix {stairs, flattened}
// Collision: two neighbouring quarter-tiles whose ground differs by more than .55 level block walking on the LOWER one (the
// cliff foot); projectiles fly into cliffs that rise above them and sail off ledges. Width rule of thumb: raised walkways >= 2.
//
// RUNTIME SIDE (browser; world.js / render.js call these):
//   fns(G) -> { gz(x,y) smooth ground (feet, camera, collision), bh(x,y) rendered ground (stairs stepped) }
//   extras(j, Z)       after the bake: LEDGES (terrain that hides whatever stands lower behind it; per-cell alpha masks the
//                      renderer subtracts from those sprites) + WATERFALLS (pit faces over a drop, animated)
//   masks(Z, ex, ey, eg, x0, y0, x1, y1, out) -> ledges covering an entity at (ex,ey) with feet at height eg
//   drawFalls(ctx, Z)  animated falling water (after the terrain, before sprites)   drawMist(ctx, Z, dt) foam + spray (after light)
// ============================================================================================================
(function () {
  const LW = window.LW, hash = LW.hash;
  const VOID = 0, FLOOR = 1, PATH = 2, WALL = 3, LOW = 4, PIT = 5, ROCK = 6;
  const walk = k => k === FLOOR || k === PATH;
  const E = LW.Elev = { STEP: .55 };
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];   // side 0 +x, 1 -x, 2 +y, 3 -y  (opposite = side ^ 1)

  E.ensure = G => { if (!G.EL) { G.EL = new Float32Array(G.N * G.N); G.RAMP = new Uint8Array(G.N * G.N); } return G; };

  // ---------------------------------------------------------------------------------------------- solve (layout time)
  E.solve = G => {
    const N = G.N, K = G.K, NN = N * N; if (!G.EL) return false;
    const EL = G.EL, R = G.RAMP || (G.RAMP = new Uint8Array(NN)), LH = G.LH || 1, rng = G.rng || Math.random;
    let lo = 1e9, hi = -1e9, anyR = false;
    for (let i = 0; i < NN; i++) { if (!(EL[i] === EL[i])) EL[i] = 0; if (walk(K[i]) || K[i] === PIT) { if (EL[i] < lo) lo = EL[i]; if (EL[i] > hi) hi = EL[i]; } if (R[i]) { if (walk(K[i])) anyR = true; else R[i] = 0; } }
    if (lo === 1e9 || (hi - lo < .01 && !anyR)) { G.EL = G.RAMP = null; return false; }
    for (let i = 0; i < NN; i++) EL[i] = Math.max(0, EL[i] - lo);   // lowest playable ground = level 0
    const inb = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
    // despeckle: a lone walkable cell on another level than 3+ of its walkable neighbours (which agree) joins them (noisy edges)
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < NN; i++) { if (!walk(K[i]) || R[i]) continue; const x = i % N, y = (i / N) | 0, cnt = {}; let tot = 0;
      for (const [dx, dy] of DIRS) { if (!inb(x + dx, y + dy)) continue; const j = (y + dy) * N + x + dx; if (!walk(K[j])) continue; tot++; cnt[EL[j]] = (cnt[EL[j]] || 0) + 1; }
      for (const l in cnt) if (+l !== EL[i] && cnt[l] >= 3 && cnt[l] >= tot - 0) { EL[i] = +l; break; } }
    const B0 = new Float32Array(NN), BS = new Float32Array(NN), BD = new Uint8Array(NN);
    const isR = j => R[j] && walk(K[j]);
    function solveRamps() {
      for (let i = 0; i < NN; i++) { B0[i] = EL[i]; BS[i] = 0; BD[i] = 0; }
      for (let i = 0; i < NN; i++) { if (!isR(i)) continue; const x = i % N, y = (i / N) | 0; let best = null, bs = -1e9;
        for (const ax of [1, 2]) { const dx = ax === 1 ? 1 : 0, dy = ax === 2 ? 1 : 0; let a = 0, b = 0;
          while (inb(x - (a + 1) * dx, y - (a + 1) * dy) && isR((y - (a + 1) * dy) * N + x - (a + 1) * dx)) a++;
          while (inb(x + (b + 1) * dx, y + (b + 1) * dy) && isR((y + (b + 1) * dy) * N + x + (b + 1) * dx)) b++;
          const xa = x - (a + 1) * dx, ya = y - (a + 1) * dy, xb = x + (b + 1) * dx, yb = y + (b + 1) * dy;
          if (!inb(xa, ya) || !inb(xb, yb)) continue; const ea = ya * N + xa, eb = yb * N + xb;
          if (!walk(K[ea]) || !walk(K[eb]) || Math.abs(EL[eb] - EL[ea]) < .01) continue;   // a run joins two walkable ends on different levels
          const n = a + b + 1, pref = (R[i] & 4 && ax === 1) || (R[i] & 8 && ax === 2), sc = (pref ? 100 : 0) - Math.abs(EL[eb] - EL[ea]) / n;
          if (sc > bs) { bs = sc; best = [ax, EL[ea], EL[eb], a, n]; } }
        if (!best) continue; const [ax, la, lb, a, n] = best; B0[i] = la + (lb - la) * a / n; BS[i] = (lb - la) / n; BD[i] = ax; } }
    // height of cell i's ground along its edge `side` at t (0..1 along the edge; the same t on both sides of an edge)
    const edgeH = (i, side, t) => { const d = BD[i]; if (!d) return B0[i]; if (d === 1) return B0[i] + BS[i] * (side === 0 ? 1 : side === 1 ? 0 : t); return B0[i] + BS[i] * (side === 2 ? 1 : side === 3 ? 0 : t); };
    const pass = (i, j, s) => { for (let k = 0; k <= 2; k++) { const t = k / 2; if (Math.abs(edgeH(i, s, t) - edgeH(j, s ^ 1, t)) > E.STEP) return false; } return true; };
    const reach = new Uint8Array(NN), q = new Int32Array(NN);
    const flood = s0 => { reach.fill(0); let h = 0, t = 0; q[t++] = s0; reach[s0] = 1;
      while (h < t) { const i = q[h++], x = i % N, y = (i / N) | 0; for (let s = 0; s < 4; s++) { const nx = x + DIRS[s][0], ny = y + DIRS[s][1]; if (!inb(nx, ny)) continue; const j = ny * N + nx; if (reach[j] || !walk(K[j]) || !pass(i, j, s)) continue; reach[j] = 1; q[t++] = j; } } return t; };
    let e0 = G.entry ? Math.floor(G.entry.y) * N + Math.floor(G.entry.x) : -1; if (e0 < 0 || !walk(K[e0])) { e0 = -1; for (let i = 0; i < NN; i++) if (walk(K[i])) { e0 = i; break; } } if (e0 < 0) { G.EL = G.RAMP = null; return false; }
    let nWalk = 0; for (let i = 0; i < NN; i++) if (walk(K[i])) nWalk++;
    const DB = G.DB, style = G.rampStyle || 2, fix = { stairs: 0, flattened: 0 };
    // stairs between reached cell r and unreached cell u (4-neighbours): m ramp cells in a straight run on the low or the high side,
    // + a landing cell; everything on that run flat, walkable, not a ramp, on its side's level. -> best candidate
    const cand = (r, u, s) => { const dl = EL[u] - EL[r]; if (Math.abs(dl) < .01 || Math.abs(dl) > 6) return null;
      const low = dl > 0 ? r : u, high = dl > 0 ? u : r, D = dl > 0 ? DIRS[s] : DIRS[s ^ 1]; let best = null;
      for (const m of [Math.round(Math.abs(dl) * 2), Math.ceil(Math.abs(dl))]) for (const onLow of [true, false]) {
        const st = onLow ? low : high, sx = st % N, sy = (st / N) | 0, dx = onLow ? -D[0] : D[0], dy = onLow ? -D[1] : D[1], lv = EL[st], cells = []; let ok = true, sc = 0;
        for (let k = 0; k <= m; k++) { const x = sx + dx * k, y = sy + dy * k; if (!inb(x, y)) { ok = false; break; } const c = y * N + x; if (!walk(K[c]) || R[c] || Math.abs(EL[c] - lv) > .01) { ok = false; break; } if (k < m) { cells.push(c); sc += Math.min(3, DB ? DB[c] : 2); } }
        if (!ok) continue;
        sc += (m >= Math.abs(dl) * 2 - .01 ? 4 : 0) + (D[0] < 0 || D[1] < 0 ? 2 : 0) + rng() * 1.5;   // gentle, rising away from the camera (risers face it)
        if (!best || sc > best.sc) best = { sc, cells, st, dx, dy, m, onLow, other: onLow ? high : low, ax: D[0] ? 4 : 8 }; }
      return best; };
    const place = c => { const ax = c.ax; for (const i of c.cells) R[i] = style | ax;
      // widen sideways while the same run fits (and the cell across the cliff is walkable on the other level)
      const px = c.dy ? 1 : 0, py = c.dx ? 1 : 0, sx = c.st % N, sy = (c.st / N) | 0, ox = c.other % N, oy = (c.other / N) | 0; let wide = 1;
      for (const sg of [1, -1]) for (let w = 1; w <= 3 && wide < 5; w++) { const cells = []; let ok = true;
        for (let k = 0; k <= c.m; k++) { const x = sx + c.dx * k + px * w * sg, y = sy + c.dy * k + py * w * sg; if (!inb(x, y)) { ok = false; break; } const i = y * N + x; if (!walk(K[i]) || R[i] || Math.abs(EL[i] - EL[c.st]) > .01) { ok = false; break; } if (k < c.m) cells.push(i); }
        const xo = ox + px * w * sg, yo = oy + py * w * sg; if (ok && (!inb(xo, yo) || !walk(K[yo * N + xo]) || Math.abs(EL[yo * N + xo] - EL[c.other]) > .01)) ok = false;
        if (!ok) break; for (const i of cells) R[i] = style | ax; wide++; }
      if (G.prot) G.prot.push({ x: sx + .5 + c.dx * c.m / 2, y: sy + .5 + c.dy * c.m / 2, r: c.m / 2 + 1.5 }); fix.stairs++; };
    // phase 1: dig stairs into the cliffs that cut levels off (best spot first, one per round)
    for (let it = 0; it < 70; it++) {
      solveRamps(); if (flood(e0) >= nWalk) break;
      let best = null;
      for (let u = 0; u < NN; u++) { if (!walk(K[u]) || reach[u] || R[u]) continue; const x = u % N, y = (u / N) | 0;
        for (let s = 0; s < 4; s++) { const nx = x + DIRS[s ^ 1][0], ny = y + DIRS[s ^ 1][1]; if (!inb(nx, ny)) continue; const r = ny * N + nx; if (!reach[r] || !walk(K[r]) || R[r]) continue;
          const c = cand(r, u, s); if (c && (!best || c.sc > best.sc)) best = c; } }
      if (!best) break; place(best); }
    // phase 2: whatever is still cut off (no room for stairs) is flattened to the level of flat reached ground it touches
    const seenF = new Uint8Array(NN), tried = new Set();
    for (let it = 0; it < 2000; it++) {
      solveRamps(); if (flood(e0) >= nWalk) break;
      let done = false;
      for (let u = 0; u < NN && !done; u++) { if (!walk(K[u]) || reach[u]) continue; const x = u % N, y = (u / N) | 0;
        for (let d = 0; d < 4; d++) { const dx = DIRS[d][0], dy = DIRS[d][1]; if (!inb(x + dx, y + dy)) continue; const r = (y + dy) * N + x + dx; if (!reach[r] || !walk(K[r])) continue;
          const lv = BD[r] ? edgeH(r, d ^ 1, .5) : EL[r], st = [u], again = tried.has(u); tried.add(u); seenF.fill(0); seenF[u] = 1;   // beside a ramp: its height where they touch
          // flattening did not join it (it only touches the side of a steep ramp): a pocket that small becomes rock (packs come later)
          while (st.length) { const i = st.pop(); if (again) { K[i] = WALL; if (G.fE) G.fE.seen[i] = 0; nWalk--; } else { EL[i] = lv; R[i] = 0; } const ix = i % N, iy = (i / N) | 0; for (const [ex, ey] of DIRS) { if (!inb(ix + ex, iy + ey)) continue; const j = (iy + ey) * N + ix + ex; if (!seenF[j] && walk(K[j]) && !reach[j]) { seenF[j] = 1; st.push(j); } } }
          fix.flattened++; done = true; break; } }
      if (!done) break; }
    solveRamps();
    // blockers take the level of their nearest walkable ground (ties: the higher), or their painted level if that is higher
    const NL = new Float32Array(NN).fill(-1), order = [];
    for (let i = 0; i < NN; i++) if (walk(K[i])) order.push(i);
    order.sort((a, b) => Math.max(B0[b], B0[b] + BS[b]) - Math.max(B0[a], B0[a] + BS[a]));
    let h = 0, t = 0; for (const i of order) { NL[i] = Math.ceil(Math.max(B0[i], B0[i] + BS[i]) - .001); q[t++] = i; }
    while (h < t) { const i = q[h++], x = i % N, y = (i / N) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy || !inb(x + dx, y + dy)) continue; const j = (y + dy) * N + x + dx; if (NL[j] >= 0) continue; NL[j] = NL[i]; q[t++] = j; } }
    const LV = new Float32Array(NN), BT = new Uint8Array(NN); let top = 0;
    for (let i = 0; i < NN; i++) {
      if (walk(K[i])) { LV[i] = EL[i]; BT[i] = BD[i] ? (R[i] & 3) || 2 : 0; }
      else { LV[i] = K[i] === PIT ? EL[i] : Math.max(EL[i], NL[i] < 0 ? 0 : NL[i]); B0[i] = LV[i]; BS[i] = 0; BD[i] = 0; }
      B0[i] *= LH; BS[i] *= LH; top = Math.max(top, B0[i], B0[i] + BS[i]); }
    Object.assign(G, { B0, BS, BD, BT, LV, LH, elevTop: top, elevFix: fix, RAMP: R });
    return true;
  };

  // ---------------------------------------------------------------------------------------------- height functions
  E.fns = G => { const N = G.N, B0 = G.B0, BS = G.BS, BD = G.BD, BT = G.BT, LH = G.LH || 1;
    const gz = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y); if (ix < 0 || iy < 0 || ix >= N || iy >= N) return 0; const i = iy * N + ix, d = BD[i]; return d ? B0[i] + BS[i] * (d === 1 ? x - ix : y - iy) : B0[i]; };
    const bh = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y); if (ix < 0 || iy < 0 || ix >= N || iy >= N) return 0; const i = iy * N + ix, d = BD[i]; if (!d) return B0[i];
      let t = d === 1 ? x - ix : y - iy; if (BT[i] === 2) { const n = Math.max(1, Math.round(Math.abs(BS[i]) / LH * 4)); t = Math.floor(t * n + .5) / n; } return B0[i] + BS[i] * t; };
    return { gz, bh }; };

  // ---------------------------------------------------------------------------------------------- bake extras (browser)
  // j = the world.js load job (pixel buffers still alive), Z = the finished zone. Builds Z.ledges / Z.ledgeB and Z.falls.
  E.extras = (j, Z) => {
    const G = j.G; if (!G.B0) return; const { N, K, WW, WH, CI, FC, MT } = j, B0 = G.B0, BS = G.BS, BD = G.BD, n = WW * WH;
    const top = i => BD[i] ? Math.max(B0[i], B0[i] + BS[i]) : B0[i], low = i => BD[i] ? Math.min(B0[i], B0[i] + BS[i]) : B0[i];
    let zmin = 1e9; for (let i = 0; i < N * N; i++) if (walk(K[i])) zmin = Math.min(zmin, low(i));
    // ---- ledges: cells standing higher than walkable ground BEHIND them (smaller x / y), close enough to overlap a sprite there
    const isL = new Uint8Array(N * N);
    for (let i = 0; i < N * N; i++) { const t = top(i); if (t < zmin + .3 || j.FADE[i] <= 0) continue; const cx = i % N, cy = (i / N) | 0, Rr = Math.min(16, Math.ceil(2 * (t - zmin) + 4));
      out: for (let dy = 0; dy <= Rr; dy++) for (let dx = 0; dx <= Rr - dy; dx++) { if (!dx && !dy) continue; const bx = cx - dx, by = cy - dy; if (bx < 0 || by < 0) continue; const b = by * N + bx; if (!walk(K[b])) continue; const lb = low(b); if (lb < t - .3 && dx + dy <= 2 * (t - lb) + 4) { isL[i] = 1; break out; } } }
    const box = new Map(), fbox = new Map();
    for (let p = 0; p < n; p++) { const c = CI[p]; if (c < 0) continue; const x = p % WW, y = (p / WW) | 0;
      if (isL[c]) { let b = box.get(c); if (!b) box.set(c, b = [x, y, x, y]); else { if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; if (y < b[1]) b[1] = y; if (y > b[3]) b[3] = y; } }
      if (FC[p] & 64) { let b = fbox.get(c); if (!b) fbox.set(c, b = [x, y, x, y]); else { if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; if (y < b[1]) b[1] = y; if (y > b[3]) b[3] = y; } } }
    const maskOf = (b, test) => { const w = b[2] - b[0] + 1, h = b[3] - b[1] + 1, c = LW.mk(w, h), g = c.getContext('2d'), d = g.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = (b[1] + y) * WW + b[0] + x; if (!test(p)) continue; const q = (y * w + x) * 4; d.data[q] = d.data[q + 1] = d.data[q + 2] = d.data[q + 3] = 255; }
      g.putImageData(d, 0, 0); return c; };
    const L = Z.ledges = [], B = Z.ledgeB = new Map();
    box.forEach((b, c) => { const rec = { ix: c % N, iy: (c / N) | 0, top: top(c), x: b[0], y: b[1], w: b[2] - b[0] + 1, h: b[3] - b[1] + 1, img: maskOf(b, p => CI[p] === c), _q: 0 }, k = L.length; L.push(rec);
      for (let by = b[1] >> 6; by <= b[3] >> 6; by++) for (let bx = b[0] >> 6; bx <= b[2] >> 6; bx++) { const key = bx + by * 4096; let a = B.get(key); if (!a) B.set(key, a = []); a.push(k); } });
    // ---- waterfalls: per pit cell, the pixels of its faces over a drop (renderRows tags them FC 64)
    const F = Z.falls = [];
    fbox.forEach((b, c) => { const w = b[2] - b[0] + 1, h = b[3] - b[1] + 1, tp = new Int16Array(w).fill(32767), bt = new Int16Array(w).fill(-1); let cols = null, f1 = 0, f2 = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = (b[1] + y) * WW + b[0] + x; if (!(FC[p] & 64) || CI[p] !== c) continue; if (y < tp[x]) tp[x] = y; if (y > bt[x]) bt[x] = y; if ((FC[p] & 3) === 1) f1++; else f2++; if (!cols && MT[p] !== 255) cols = j.RGB[MT[p]]; }
      const base = cols || [[60, 110, 160], [150, 200, 230], [230, 245, 255]], top = base[base.length - 1], mixW = k => '#' + top.map(c => Math.round(c + (255 - c) * k).toString(16).padStart(2, '0')).join('');
      const fw = j.th && j.th.fallWhite !== undefined ? j.th.fallWhite / .7 : 1, pal = [mixW(.15 * fw), mixW(.4 * fw), mixW(.7 * fw)];   // falling water is whiter than the pool it comes from (theme.fallWhite: sand stays sand)
      const ix = c % N, iy = (c / N) | 0, f = f1 >= f2 ? 1 : 2, bx = f === 2 ? ix + 1.15 : ix + .5, by = f === 1 ? iy + 1.15 : iy + .5;
      F.push({ x: b[0], y: b[1], w, h, top: tp, bot: bt, img: maskOf(b, p => (FC[p] & 64) && CI[p] === c), hi: pal[pal.length - 1], mid: pal[Math.max(0, pal.length - 2)], lo: pal[Math.max(0, pal.length - 3)], ph: hash(ix, iy) * 9, wx: bx, wy: by });
      if (hash(ix * 3 + 7, iy * 5 + 1) < .5) Z.lights.push({ x: bx, y: by, z: .2, col: pal[pal.length - 1], r: 26, a: .22, flick: 0 }); });
    Z.mist = [];
  };

  // ---------------------------------------------------------------------------------------------- runtime: ledge masks
  let QS = 1;
  // ledge masks (world-image px boxes) that cover an entity at (ex,ey) whose feet are at ground height eg, within the box x0..y1
  E.masks = (Z, ex, ey, eg, x0, y0, x1, y1, out) => { const L = Z.ledges; out.length = 0; if (!L || !L.length) return out; const B = Z.ledgeB, q = ++QS;
    for (let by = Math.floor(y0) >> 6; by <= Math.floor(y1) >> 6; by++) for (let bx = Math.floor(x0) >> 6; bx <= Math.floor(x1) >> 6; bx++) { const a = B.get(bx + by * 4096); if (!a) continue;
      for (const k of a) { const m = L[k]; if (m._q === q) continue; m._q = q;
        if (eg > m.top - .3 || m.x > x1 || m.y > y1 || m.x + m.w < x0 || m.y + m.h < y0) continue;
        if (!(ex < m.ix + 1 && ey < m.iy + 1) || (ex >= m.ix && ey >= m.iy)) continue;   // only terrain IN FRONT (iso order) of the feet
        out.push(m); } }
    return out; };

  // ---------------------------------------------------------------------------------------------- runtime: waterfalls
  let scr = null;
  E.drawFalls = (ctx, Z) => { const F = Z.falls; if (!F || !F.length) return; const cx = LW.cam.x, cy = LW.cam.y, t = LW.World.t, W = LW.W, VH = LW.VH;
    for (const r of F) { const sx = r.x - cx, sy = r.y - cy; if (sx > W || sy > VH || sx + r.w < 0 || sy + r.h < 0) continue;
      if (!scr || scr.width < r.w || scr.height < r.h) scr = LW.mk(Math.max(r.w, scr ? scr.width : 0, 64), Math.max(r.h, scr ? scr.height : 0, 96));
      const g = scr.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, r.w, r.h);
      for (let c = 0; c < r.w; c++) { const tp = r.top[c], bt = r.bot[c]; if (bt < tp) continue; const H = bt - tp + 1, hc = hash(c + r.x, 17);
        const sp = 34 + 26 * hash(c + r.x, 3), ph = hash(c + r.x, 5) * 40 + r.ph;
        for (let k = 0; k < 2; k++) { if (k && hc < .45) continue; const yy = tp + ((t * sp + ph + k * (H + 8) * .5) % (H + 8)) - 4, len = 2 + ((hash(c * 3 + k, r.y) * 5) | 0);
          g.globalAlpha = k ? .5 : .7; g.fillStyle = (c + k) % 3 ? r.hi : r.mid; g.fillRect(c, Math.round(yy), 1, len); }
        if (H > 3 && hc > .8) { g.globalAlpha = .35; g.fillStyle = r.lo; g.fillRect(c, tp, 1, H); } }
      g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(r.img, 0, 0); g.globalCompositeOperation = 'source-over';
      ctx.drawImage(scr, 0, 0, r.w, r.h, sx, sy, r.w, r.h); } };
  // foam at the foot + spray drifting up (drawn after the lighting pass so it glows a little)
  E.drawMist = (ctx, Z, dt) => { const F = Z.falls; if (!F || !F.length) return; const cx = LW.cam.x, cy = LW.cam.y, t = LW.World.t, W = LW.W, VH = LW.VH, M = Z.mist;
    for (const r of F) { const sx = r.x - cx, sy = r.y - cy; if (sx > W + 20 || sy > VH + 20 || sx + r.w < -20 || sy + r.h < -20) continue;
      for (let c = 0; c < r.w; c += 2) { const bt = r.bot[c]; if (bt < 0) continue; const f = Math.sin(t * 9 + c * 1.7 + r.ph);
        ctx.globalAlpha = .45 + .3 * f; ctx.fillStyle = f > .3 ? '#ffffff' : r.hi; ctx.fillRect(sx + c, sy + bt - 1 + (f > .6 ? -1 : 0), 2, 1); }
      for (let c = 0; c < r.w; c++) { const tp = r.top[c], bt = r.bot[c]; if (bt - tp < 2 || hash(c + r.x, 29) < .55) continue; const H = bt - tp + 1, yy = tp + ((t * (50 + 30 * hash(c, 31)) + hash(c, r.y) * 50) % H);   // glints on the falling sheet
        ctx.globalAlpha = .4; ctx.fillStyle = '#ffffff'; ctx.fillRect(sx + c, sy + Math.round(yy), 1, Math.min(2, bt - yy + 1)); }
      if (M.length < 160 && Math.random() < dt * r.w * .5) { const c = (Math.random() * r.w) | 0; if (r.bot[c] >= 0) M.push({ x: r.x + c, y: r.y + r.bot[c], vx: (Math.random() - .5) * 8, vy: -6 - Math.random() * 10, l: 0, L: .7 + Math.random() * .9, col: Math.random() < .5 ? '#ffffff' : r.hi }); } }
    for (let i = M.length - 1; i >= 0; i--) { const p = M[i]; p.l += dt; if (p.l > p.L) { M[i] = M[M.length - 1]; M.pop(); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy *= .97;
      const a = Math.min(1, p.l * 4, (p.L - p.l) * 2) * .5, X = Math.round(p.x - cx), Y = Math.round(p.y - cy); if (X < 0 || Y < 0 || X >= W || Y >= VH) continue; ctx.globalAlpha = a; ctx.fillStyle = p.col; ctx.fillRect(X, Y, p.l < .3 ? 2 : 1, 1); }
    ctx.globalAlpha = 1; };
})();
