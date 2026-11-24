// ============================================================ ACT 8 — PANDEMONIUM sprites
// Sprites are composed from shaded primitives on a char grid (light from the upper-left), layer by layer,
// each layer getting its own 1px dark outline, then emitted as ordinary row strings for LW.Sprites.reg.
// No DOM needed until LW.Sprites.reg, so this file is node-loadable with a stub.
(function () {
  const LW = window.LW;
  // ---------------------------------------------------------- tiny char-grid painter
  function G(w, h) { const a = []; for (let y = 0; y < h; y++) a.push(new Array(w).fill('.')); return { w, h, a }; }
  const P = (g, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < g.w && y < g.h) g.a[y][x] = c; };
  const at = (g, x, y) => (x >= 0 && y >= 0 && x < g.w && y < g.h) ? g.a[y][x] : '.';
  function R(g, x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(g, x + i, y + j, c); }
  // ellipse; c = one char (flat) or a ramp string dark->light (sphere-shaded, light upper-left)
  function E(g, cx, cy, rx, ry, c) {
    const n = c.length;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry, d = dx * dx + dy * dy; if (d > 1) continue;
      if (n === 1) { P(g, x, y, c); continue; }
      const l = -dx * .5 - dy * .6 + Math.sqrt(1 - d) * .45; let i = Math.floor((l + .72) / 1.55 * n); i = i < 0 ? 0 : i >= n ? n - 1 : i; P(g, x, y, c[i]);
    }
  }
  function L(g, x0, y0, x1, y1, c, th) {
    th = th || 1; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2, o = Math.floor((th - 1) / 2);
    for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); if (th === 1) P(g, x, y, c); else R(g, x - o, y - o, th, th, c); }
  }
  function poly(g, pts, c) {
    let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) { const xs = [];
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort((p, q) => p - q); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) P(g, x, y, c); }
  }
  function S(g, x, y, rows) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.' && r[i] !== ' ') P(g, x + i, y + j, r[i]); }); }
  // edge shading for flat shapes: top/left edge pixels of `mid` -> hi, bottom/right -> lo
  function rim(g, mid, hi, lo) { const s = g.a.map(r => r.slice());
    const q = (x, y) => (x >= 0 && y >= 0 && x < g.w && y < g.h) ? s[y][x] : '.';
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (s[y][x] === mid) {
      if (hi && (q(x - 1, y) === '.' || q(x, y - 1) === '.')) g.a[y][x] = hi; else if (lo && (q(x + 1, y) === '.' || q(x, y + 1) === '.')) g.a[y][x] = lo; } }
  function outline(g, k) { const s = g.a.map(r => r.slice());
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (s[y][x] === '.') {
      if ((x > 0 && s[y][x - 1] !== '.') || (x < g.w - 1 && s[y][x + 1] !== '.') || (y > 0 && s[y - 1][x] !== '.') || (y < g.h - 1 && s[y + 1][x] !== '.')) g.a[y][x] = k; } }
  // draw a part on its own layer, outline it, composite over g
  function layer(g, fn, k) { const t = G(g.w, g.h); fn(t); if (k !== 0) outline(t, k || 'k'); for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (t.a[y][x] !== '.') g.a[y][x] = t.a[y][x]; }
  function mirror(g) { for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w >> 1; x++) g.a[y][g.w - 1 - x] = g.a[y][x]; }
  const rows = g => g.a.map(r => r.join(''));
  const A = { G, P, at, R, E, L, poly, S, rim, outline, layer, mirror, rows };
  // reg(id, w, h, pal, draw(g,f,A), nFrames, extra)
  function reg(id, w, h, pal, draw, nf, extra) { const frames = []; for (let f = 0; f < (nf || 2); f++) { const g = G(w, h); draw(g, f); frames.push(rows(g)); } LW.Sprites.reg(id, Object.assign({ frames, pal }, extra || {})); }

  // ---------------------------------------------------------- master palettes
  const FLESH = { k: '#2a0a1c', a: '#5c1836', b: '#932a4a', c: '#cc4c64', d: '#f08488', e: '#ffc4b4', w: '#f4e8cc', W: '#b09c84', p: '#4e2f70', q: '#8658a8', m: '#3c0818', y: '#ffe060', o: '#ff8a40', O: '#c84a20', g: '#c4e04c' };
  const CYBER = { k: '#0e121a', a: '#263040', b: '#465468', c: '#78899a', d: '#b4c4cc', e: '#eef8f6', n: '#40f0e0', N: '#d0fff8', g: '#7af040', G: '#2e8a30', r: '#8a2038', R: '#d04858', y: '#f8ec70', Y: '#fffbd0', x: '#1a2230', f: '#8fd8f8' };
  const GARDEN = { k: '#1e0e30', m: '#ff3ea8', M: '#a81878', n: '#ff9ad0', l: '#b8f030', L: '#4e9a20', j: '#256028', o: '#ff9a30', O: '#c8501c', c: '#30e8e0', C: '#1888a8', y: '#fff060', v: '#b88ae8', V: '#6a3ab0', w: '#ffffff', W: '#d8c8e8', s: '#8c78b0', x: '#120818', r: '#ff5040' };
  const VOID = { k: '#07050f', a: '#15102a', b: '#2a2050', c: '#4a3a80', d: '#8068c0', v: '#b88ae8', V: '#e8d0ff', r: '#e02838', R: '#ff7060', w: '#f0e8f8', W: '#a898c0', s: '#8fd8f8' };

  // ============================================================ FLESH PITS
  // skinless hound — charger, phys (bone ribs + teeth)
  reg('hound', 27, 17, FLESH, (g, f) => {
    L(g, 9, 10, 8 + f, 15, 'a', 2); L(g, 20, 10, 21 - f, 15, 'a', 2); outline(g, 'k');
    layer(g, t => { E(t, 14, 8, 7, 3.6, 'abcd'); E(t, 20, 7.5, 3.6, 3.8, 'abcd'); L(t, 23, 6, 25, 3 + f, 'c'); for (let i = 0; i < 3; i++) { L(t, 11 + i * 2, 6, 11 + i * 2, 10, 'w'); P(t, 11 + i * 2, 10, 'W'); } E(t, 20, 7, 1.2, 1.2, 'q'); });
    layer(g, t => { L(t, 11, 10, 9 - f * 2, 14, 'c', 2); L(t, 9 - f * 2, 15, 8 - f * 2, 15, 'w'); L(t, 22, 10, 23 + f, 14, 'c', 2); P(t, 23 + f, 15, 'w'); });
    layer(g, t => { E(t, 6.5, 6.5, 3.6, 3, 'abcd'); R(t, 1, 7, 5, 2, 'c'); R(t, 1, 7, 4, 1, 'd'); L(t, 8, 3, 9, 1, 'b'); P(t, 8, 4, 'c'); });
    P(g, 1, 9, 'w'); P(g, 3, 9, 'w'); P(g, 5, 9, 'w'); P(g, 6, 6, 'y'); P(g, 5, 6, 'k');
  });
  // stitched brute — meat golem, melee heavy, phys
  reg('brute', 28, 29, FLESH, (g, f) => {
    layer(g, t => { R(t, 9, 20, 4, 7, 'b'); R(t, 16, 20, 4, 7, 'a'); R(t, 8, 26, 5, 2, 'c'); R(t, 16, 26, 5, 2, 'b'); rim(t, 'b', 'c', 'a'); });
    layer(g, t => { L(t, 22, 10, 24, 19 + f, 'b', 4); E(t, 24.5, 21 + f, 2.6, 2.6, 'abc'); });
    layer(g, t => { E(t, 14, 12, 9, 8.5, 'aabcdd'); E(t, 18, 8, 3.5, 3, 'pq'); E(t, 11, 16, 3, 2.5, 'bcd');
      L(t, 14, 6, 15, 19, 'k'); for (let i = 0; i < 4; i++) { L(t, 13, 8 + i * 3, 16, 8 + i * 3, 'w'); } });
    layer(g, t => { E(t, 10, 5 + f, 3.8, 3.4, 'abcd'); R(t, 7, 6 + f, 4, 1, 'm'); P(t, 7, 6 + f, 'w'); P(t, 9, 6 + f, 'w'); P(t, 8, 4 + f, 'y'); P(t, 11, 4 + f, 'k'); L(t, 12, 2 + f, 13, 5 + f, 'w'); });
    layer(g, t => { L(t, 6, 10, 4, 19 - f, 'c', 5); E(t, 4.5, 21.5 - f, 3.6, 3.4, 'abcde'); rim(t, 'c', 'd', 'b'); L(t, 3, 14, 7, 14, 'w'); L(t, 5, 13, 5, 15, 'k'); P(t, 2, 23 - f, 'w'); P(t, 4, 24 - f, 'w'); });
  }, 2, { oy: 1 });
  // tooth-maw crawler — leaper, phys
  reg('maw', 22, 15, FLESH, (g, f) => {
    for (let i = 0; i < 4; i++) { const x = 5 + i * 4, d = ((i + f) & 1); L(g, x, 10, x - 1 + d * 2, 13, 'a', 1); P(g, x - 1 + d * 2, 13, 'w'); } outline(g, 'k');
    layer(g, t => { E(t, 12, 7, 8.5, 5.4, 'abcdd'); E(t, 17, 5, 2, 1.6, 'pq'); });
    layer(g, t => { E(t, 7.5, 7.5 + f * .4, 5, 3.6 + f * .6, 'm'); }, 'a');
    for (let i = 0; i < 5; i++) { P(g, 3 + i * 2, 5 + (i === 0 || i === 4 ? 1 : 0) - (f && i > 0 && i < 4 ? 1 : 0), 'w'); P(g, 4 + i * 2, 10 - (i === 0 || i === 4 ? 1 : 0) + (f && i < 4 ? 1 : 0), 'w'); }
    P(g, 7, 8, 'b'); P(g, 8, 8, 'c'); P(g, 9, 8, 'b'); P(g, 15, 3, 'y'); P(g, 18, 6, 'y');
  });
  // pustule — exploder, fire (caustic bile: orange/yellow boils)
  reg('pustule', 16, 16, FLESH, (g, f) => {
    P(g, 5, 14, 'a'); P(g, 10, 14, 'a'); P(g, 4 + f, 14, 'b'); P(g, 11 - f, 14, 'b'); outline(g, 'k');
    layer(g, t => { E(t, 7.5, 7.5 - f * .5, 5.6 + f * .5, 5.6, 'abcde'); E(t, 9.5, 9, 2.6, 2.6, 'Ooy'); E(t, 5, 5.5, 1.6, 1.6, 'oy'); E(t, 11, 4.5, 1.2, 1.2, 'oy'); P(t, 4, 10, 'o'); P(t, 9, 8, 'e'); });
    P(g, 6, 8, 'k'); P(g, 4, 8, 'k');
  });

  // ============================================================ IRON CHOIR
  // chrome imp drone — flyer, ranged, cold (cryo-laser, cyan eye)
  reg('impdrone', 22, 17, CYBER, (g, f) => {
    layer(g, t => { const wy = f ? 9 : 2; poly(t, [[12, 7], [20, wy], [21, wy + 2], [17, 8], [14, 9]], 'b'); L(t, 12, 7, 20, wy, 'd'); poly(t, [[8, 7], [3, wy + 1], [2, wy + 3], [5, 8]], 'a'); L(t, 8, 7, 3, wy + 1, 'c'); });
    layer(g, t => { E(t, 10, 8, 4.6, 4.6, 'abcde'); L(t, 8, 3, 7, 1, 'R'); L(t, 12, 3, 13, 1, 'r'); R(t, 9, 13, 2, 1, 'b'); });
    E(g, 8, 8, 2, 2, 'n'); P(g, 7, 7, 'N'); P(g, 8, 8, 'k'); P(g, 9, 14 + f, 'f'); P(g, 10, 14, 'n'); P(g, 10, 15 + f, 'N');
  }, 2, { fly: 9 });
  // cyber-demon trooper — melee, phys (steel plates, green visor)
  reg('trooper', 22, 26, CYBER, (g, f) => {
    layer(g, t => { R(t, 7, 18, 3, 6 - f, 'b'); R(t, 13, 18, 3, 5 + f, 'a'); R(t, 5, 23 - f, 5, 2, 'c'); R(t, 12, 23 + f - 1, 5, 2, 'b'); rim(t, 'b', 'c', 'a'); });
    layer(g, t => { L(t, 17, 11, 19, 17, 'b', 3); R(t, 18, 17, 2, 2, 'R'); });
    layer(g, t => { poly(t, [[6, 10], [16, 10], [17, 18], [6, 19]], 'c'); rim(t, 'c', 'd', 'b'); R(t, 8, 12, 5, 3, 'b'); R(t, 9, 13, 3, 1, 'g'); L(t, 7, 17, 15, 17, 'a'); P(t, 14, 12, 'g'); });
    layer(g, t => { E(t, 15.5, 10, 3.2, 2.6, 'abcd'); E(t, 6.5, 10, 3.4, 2.8, 'bcde'); });
    layer(g, t => { E(t, 10, 5.5, 3.6, 3.6, 'abcde'); R(t, 7, 5, 5, 2, 'x'); R(t, 7, 5, 4, 1, 'g'); L(t, 8, 2, 6, 0, 'R'); L(t, 13, 2, 15, 0, 'r'); P(t, 9, 8, 'R'); P(t, 10, 8, 'r'); });
    layer(g, t => { L(t, 5, 12, 3, 17 + f, 'c', 3); L(t, 3, 18 + f, 1, 8 + f * 2, 'e'); L(t, 4, 18 + f, 2, 9 + f * 2, 'c'); P(t, 3, 19 + f, 'R'); });
  });
  // turret node — turret, lightning (yellow lens)
  reg('turretnode', 18, 20, CYBER, (g, f) => {
    layer(g, t => { L(t, 8, 12, 3, 18, 'b', 2); L(t, 10, 12, 15, 18, 'a', 2); R(t, 8, 11, 3, 8, 'c'); rim(t, 'c', 'd', 'b'); R(t, 2, 18, 4, 1, 'c'); R(t, 13, 18, 4, 1, 'b'); P(t, 9, 14, f ? 'g' : 'G'); P(t, 9, 16, f ? 'G' : 'g'); });
    layer(g, t => { E(t, 9, 6.5, 6, 5, 'abcde'); R(t, 1, 6, 4, 2, 'b'); R(t, 1, 6, 4, 1, 'd'); L(t, 13, 2, 15, 0, 'c'); P(t, 15, 0, f ? 'R' : 'r'); });
    E(g, 6.5, 6.5, 2.2, 2.2, 'y'); P(g, 6, 6, 'Y'); P(g, 5, 6, 'Y'); P(g, 7, 7, 'k'); P(g, 0, 6 + f, 'y');
  });
  // servitor repair-priest — healer, phys (green mending lamp)
  reg('servitor', 20, 26, CYBER, (g, f) => {
    layer(g, t => { L(t, 15, 12, 18, 9 - f, 'b'); L(t, 15, 14, 19, 15 + f, 'b'); P(t, 18, 8 - f, 'n'); P(t, 19, 16 + f, 'n'); });
    layer(g, t => { poly(t, [[7, 9], [14, 9], [17, 24], [4, 24]], 'b'); rim(t, 'b', 'c', 'a'); L(t, 10, 11, 10, 23, 'G'); L(t, 10, 14, 13, 17, 'G'); L(t, 10, 18, 7, 21, 'G'); P(t, 13, 17, 'g'); P(t, 7, 21, 'g'); for (let x = 5; x < 17; x += 2) P(t, x + f, 24, 'b'); });
    layer(g, t => { E(t, 10, 6, 4.4, 4.4, 'abcc'); E(t, 8.5, 6.8, 2.4, 2.6, 'xxa'); P(t, 8, 6, 'g'); P(t, 7, 6, 'g'); P(t, 8, 8, 'x'); L(t, 9, 9, 8, 11, 'c'); });
    layer(g, t => { L(t, 7, 13, 4, 15, 'c', 2); L(t, 3, 4 + f, 3, 23, 'c'); E(t, 3, 3 + f, 2, 2, 'Gg'); P(t, 3, 3 + f, 'Y'); });
  });

  // ============================================================ GARDEN OF GAZES
  // eye-gazer — signature flyer, ranged beams. Two colour variants via palette swap.
  const gazer = (g, f) => {
    for (let i = 0; i < 4; i++) { const x = 8 + i * 3, s = ((i + f) & 1) ? 1 : -1; L(g, x, 14, x + s, 18, 'M'); L(g, x + s, 18, x - s, 22 - (i & 1) * 2, 'm'); P(g, x - s, 23 - (i & 1) * 2, 'n'); } outline(g, 'k');
    layer(g, t => { E(t, 11.5, 8.5, 7.6, 7.6, 'sWWww'); L(t, 17, 6, 15, 8, 'r'); L(t, 18, 10, 16, 11, 'r'); L(t, 13, 14, 12, 13, 'r');
      poly(t, [[4, 6 - f], [7, 2 - f * 0], [12, 0], [17, 2], [19, 6 - f], [16, 4], [12, 3], [7, 4]], 'M'); L(t, 7, 2, 12, 1, 'm'); });
    layer(g, t => { E(t, 7.5, 9, 4, 4.2, 'Vvv'); E(t, 7, 9, 2.6, 3, 'V'); E(t, 6.4, 9, 1.4, 2.2, 'x'); P(t, 8, 7, 'w'); P(t, 9, 7, 'w'); P(t, 5, 11, 'y'); }, 'x');
  };
  reg('gazer', 23, 25, GARDEN, gazer, 2, { fly: 10 });                                                                       // shadow (violet iris)
  reg('gazer2', 23, 25, Object.assign({}, GARDEN, { v: '#ff9a30', V: '#c8501c', m: '#30e8e0', M: '#1888a8', n: '#b8fff0', y: '#fff060' }), gazer, 2, { fly: 10 });   // fire (ember iris, teal lids)
  // spore-fairy swarm — swarm flyer, lightning (yellow glow)
  reg('sporefairy', 18, 14, GARDEN, (g, f) => {
    const fairy = (x, y, c, C) => { layer(g, t => { L(t, x - 1, y, x - 3, y - 3 + f, c); P(t, x - 2, y - 2 + f, 'w'); L(t, x + 1, y, x + 3, y - 3 + f, C); P(t, x - 2, y + 1 - f, c); P(t, x + 2, y + 1 - f, C); P(t, x, y - 1, 'w'); P(t, x, y, 'y'); P(t, x, y + 1, 'y'); P(t, x, y + 2, 'o'); }); };
    fairy(4, 4 + f, 'n', 'm'); fairy(13, 5 - f, 'c', 'C'); fairy(8, 10 + f, 'l', 'L'); P(g, 15, 9 - f, 'y'); P(g, 1, 10 + f, 'y');
  }, 2, { fly: 8 });
  // carnivorous flower — turret, phys (thorn volley; bone teeth)
  reg('snapflower', 22, 25, GARDEN, (g, f) => {
    layer(g, t => { L(t, 12, 12, 13, 18, 'L', 2); L(t, 13, 18, 11, 23, 'L', 2); L(t, 12, 12, 12, 22, 'l'); poly(t, [[13, 19], [19, 15], [21, 17], [17, 21]], 'L'); L(t, 14, 19, 19, 16, 'l'); poly(t, [[10, 21], [4, 19], [2, 21], [7, 23]], 'j'); L(t, 9, 21, 4, 20, 'L'); P(t, 14, 15, 'w'); P(t, 10, 17, 'w'); });
    layer(g, t => { const o = f ? 1 : 0; poly(t, [[9, 6], [5, 0 - 0], [12, 3]], 'M'); poly(t, [[13, 4], [18, 0], [17, 7]], 'M'); poly(t, [[16, 8], [21, 9], [16, 12]], 'M'); L(t, 9, 5, 6, 1, 'm'); L(t, 14, 4, 17, 1, 'm');
      E(t, 11, 6.5 - o, 6.5, 3.6, 'MMmnn'); E(t, 11, 11.5 + o, 6, 3, 'MMmm'); });
    layer(g, t => { E(t, 7.5, 9, 4.4, 1.3 + f, 'x'); }, 0);
    for (let i = 0; i < 4; i++) { P(g, 4 + i * 2, 8 - f, 'w'); P(g, 5 + i * 2, 10 + f, 'w'); } P(g, 13, 5 - f, 'y'); P(g, 15, 6 - f, 'y'); P(g, 8, 9, 'r'); P(g, 9, 9, 'r');
  });
  // petal mantis — fast melee, phys (white scythe edges)
  reg('mantis', 24, 24, GARDEN, (g, f) => {
    layer(g, t => { L(t, 13, 14, 10 - f, 22, 'j'); L(t, 15, 14, 18 + f, 22, 'j'); L(t, 17, 13, 21, 22 - f, 'j'); P(t, 9 - f, 22, 'L'); P(t, 19 + f, 22, 'L'); });
    layer(g, t => { poly(t, [[14, 9], [22, 5], [23, 8], [18, 13]], 'M'); L(t, 14, 9, 22, 5, 'n'); L(t, 15, 10, 21, 8, 'm'); });
    layer(g, t => { E(t, 15.5, 13, 5, 2.6, 'jLLl'); L(t, 11, 12, 9, 7, 'L', 2); L(t, 10, 12, 8, 7, 'l'); });
    layer(g, t => { poly(t, [[5, 5], [11, 4], [9, 8]], 'L'); L(t, 5, 5, 11, 4, 'l'); P(t, 6, 5, 'y'); P(t, 10, 5, 'y'); L(t, 8, 3, 6, 0, 'L'); L(t, 10, 3, 12, 0, 'j'); });
    layer(g, t => { const a = f ? 3 : 0; L(t, 10, 9, 5, 7 + a, 'L'); poly(t, [[5, 7 + a], [1, 9 + a], [0, 15 + a], [3, 11 + a]], 'm'); L(t, 4, 8 + a, 0, 15 + a, 'w'); L(t, 11, 10, 7, 12 + a, 'j'); poly(t, [[7, 12 + a], [4, 15 + a], [4, 20], [7, 15 + a]], 'M'); L(t, 6, 13 + a, 4, 19, 'n'); });
  });

  // ============================================================ SHATTERED DREAM
  // dream-shade — phaser, shadow (violet eyes; a hole in the world shaped like a mourner)
  reg('dreamshade', 20, 26, VOID, (g, f) => {
    layer(g, t => { poly(t, [[6, 6], [13, 6], [17, 15], [16, 24 - f], [13, 21], [11, 24], [8, 21 + f], [5, 24 - f], [3, 16]], 'a'); E(t, 9.5, 6, 4.6, 5, 'abbc'); rim(t, 'a', 'c', 0);
      L(t, 5, 12, 1, 16 + f, 'b', 2); L(t, 1, 17 + f, 0, 20 + f, 'c'); L(t, 2, 18 + f, 2, 20 + f, 'c');
      P(t, 10, 13, 'V'); P(t, 13, 17, 'd'); P(t, 7, 18, 'V'); P(t, 12, 11, 'd'); P(t, 9, 20 - f, 'd'); }, 'c');
    layer(g, t => { poly(t, [[5, 4], [10, 3], [11, 8], [8, 11], [5, 9]], 'w'); rim(t, 'w', 0, 'W'); }, 'k');
    P(g, 6, 6, 'v'); P(g, 9, 6, 'v'); P(g, 6, 7, 'k'); P(g, 9, 7, 'k'); L(g, 7, 9, 8, 9, 'k');
  }, 2, { fly: 2 });
  // mirror-witch — caster, shadow: Wren's own silhouette (legacy WF rows) in negative, mirrored
  const WF = ["........................", ".........rr....rr.......", "........rorr..rror......", "........rRorkkroRr......", ".........rRkrrkRr.......", ".........kkhrrhkk.......", "........khhhkkhhhk......", ".......khHhhhhhhhhk.....", ".....kkhHhhhhhhhhhhkk...", "...kkhhHhhhhhhhhhhhhhkk.", "..khhhhhhhhhhhhhhhhhhhhk", "..kkhhhhhhhhhhhhhhhhhkk.", "....kkkgyggsssgggykkk...", ".....kgygssssssgygk.....", ".....kggseSsseSggGk.....", ".....kGgssssssssgGk.....", "....kGgkwSssssSwkgGk....", "....kGkwwrrrrrrwwkGk....", "....kkwwWwrbbrwWwwkk....", "...kwwwWkrrrrrrkWwwwk...", "...kwwWkkwrRRrwkkWwwk...", "...kkWkkwwwrrwwwkkWkk...", ".....kkwwwwwwwwwwkk.....", ".....kwwwWwwwwWwwwk.....", "....kwwwWwwwwwwWwwwk....", "....krrrrrrrrrrrrrrk....", "....kRrRrrRrrRrrRrRk....", ".....kkkkkkkkkkkkkk.....", "......kk......kk........", "........................"];
  const WF2 = WF.slice(); WF2[24] = "...kwwwWwwwwwwwWwwwwk..."; WF2[25] = "...krrrrrrrrrrrrrrrrk..."; WF2[26] = "...kRrRrrRrrRrrRrRrRk..."; WF2[27] = "....kkkkkkkkkkkkkkkk...."; WF2[28] = "........kk......kk......";
  LW.Sprites.reg('mirrorwitch', { frames: [WF, WF2], pal: { k: '#07050f', h: '#d8d0f0', H: '#ffffff', r: '#7a4ad0', R: '#4a2a90', o: '#b88ae8', g: '#c8c0d8', G: '#8a80a8', y: '#f0e8f8', s: '#5a5078', S: '#3a3058', w: '#1c1638', W: '#120e28', e: '#e8d0ff', b: '#b88ae8' } });

  // ============================================================ MINIBOSSES
  // the Amalgam — a heap of bodies that learned to walk
  reg('amalgam', 46, 42, FLESH, (g, f) => {
    layer(g, t => { L(t, 33, 12, 40, 6 + f, 'b', 3); E(t, 41, 5 + f, 2.5, 2.5, 'abc'); P(t, 42, 2 + f, 'w'); P(t, 44, 4 + f, 'w'); L(t, 36, 24, 42, 29 - f, 'a', 3); E(t, 43, 30 - f, 2.4, 2.4, 'ab'); });
    layer(g, t => { R(t, 12, 36, 7, 4, 'b'); R(t, 27, 36, 7, 4, 'a'); rim(t, 'b', 'c', 'a'); P(t, 12, 40, 'w'); P(t, 15, 40, 'w'); P(t, 28, 40, 'w'); P(t, 31, 40, 'w'); });
    layer(g, t => { poly(t, [[19, 9], [21, 1], [24, 9]], 'W'); L(t, 20, 8, 21, 2, 'w'); poly(t, [[29, 8], [34, 1], [33, 10]], 'W'); L(t, 30, 7, 33, 2, 'w'); poly(t, [[8, 12], [5, 4], [12, 10]], 'W'); L(t, 8, 11, 6, 5, 'w'); });
    layer(g, t => { E(t, 23, 25, 16, 12.5, 'aabccdd'); E(t, 30, 14, 8.5, 7.5, 'aabcd'); E(t, 15, 15.5 + f * .5, 9.5, 8.5, 'abccde');
      E(t, 33, 22, 4.5, 3.4, 'ppq'); E(t, 26, 33, 4, 2.4, 'pq'); E(t, 10, 13, 2.4, 2, 'pq');
      L(t, 22, 9, 25, 22, 'm'); for (let i = 0; i < 4; i++) L(t, 21 + i, 11 + i * 3, 25 + i, 10 + i * 3, 'w'); L(t, 30, 27, 38, 30, 'm'); for (let i = 0; i < 3; i++) L(t, 31 + i * 3, 26 + i, 30 + i * 3, 30 + i, 'w');
      S(t, 28, 11, [".www.", "wmwmw", "wwwww", ".wmw."]); S(t, 31, 31, [".WWW.", "WmWmW", ".WWW."]); });
    layer(g, t => { E(t, 14.5, 26 + f * .5, 5.5, 7.5 + f * .5, 'm'); E(t, 14.5, 27, 2.5, 4, 'a'); P(t, 14, 26, 'b'); P(t, 15, 28, 'b'); }, 'a');
    for (let i = 0; i < 5; i++) { const yy = 20 + i * 3; P(g, 10 + (i === 0 || i === 4 ? 2 : i === 2 ? 0 : 1), yy, 'w'); P(g, 19 - (i === 0 || i === 4 ? 2 : i === 2 ? 0 : 1), yy + 1, 'w'); } P(g, 14, 19, 'w'); P(g, 15, 34, 'w');
    layer(g, t => { E(t, 15, 12, 2.6, 2.4, 'wwy'); P(t, 14, 12, 'k'); }, 'm'); P(g, 21, 16, 'y'); P(g, 33, 17, 'y'); P(g, 34, 17, 'm'); P(g, 28, 22, 'y'); P(g, 8, 20, 'y');
    layer(g, t => { L(t, 8, 22, 4, 31 - f * 2, 'c', 4); E(t, 4.5, 34 - f * 2, 3.6, 3.2, 'abcde'); rim(t, 'c', 'd', 'b'); P(t, 2, 37 - f * 2, 'w'); P(t, 4, 38 - f * 2, 'w'); P(t, 6, 37 - f * 2, 'w'); });
    layer(g, t => { L(t, 9, 11, 4, 5 - f, 'c', 3); rim(t, 'c', 'd', 'b'); L(t, 3, 3 - f, 1, 0, 'd'); L(t, 4, 3 - f, 4, 0, 'd'); L(t, 5, 3 - f, 7, 0, 'c'); });
  }, 2, { oy: 1 });
  // Overseer Null — demon-machine foreman of the Iron Choir
  reg('overseer', 44, 46, CYBER, (g, f) => {
    const s = f ? 1 : 0;
    layer(g, t => { L(t, 30, 31, 38, 35, 'a', 2); L(t, 38, 35, 40 + s, 44, 'b', 2); L(t, 26, 33, 30 - s, 44, 'a', 2); L(t, 22, 12, 34, 24, 'G'); L(t, 30, 10, 36, 28, 'G'); });
    layer(g, t => { E(t, 22, 31, 11, 5, 'abccd'); for (let x = 14; x < 31; x += 3) P(t, x, 32, (x / 3 + f) & 1 ? 'g' : 'G'); L(t, 13, 34, 30, 34, 'a'); });
    layer(g, t => { L(t, 14, 31, 6, 35, 'c', 2); L(t, 6, 35, 4 - s, 44, 'c', 2); L(t, 18, 33, 14 + s, 44, 'b', 2); L(t, 6, 35, 5, 35, 'e'); P(t, 3 - s, 44, 'e'); P(t, 13 + s, 44, 'd'); });
    layer(g, t => { L(t, 34, 16, 38, 25 + s, 'b', 3); L(t, 38, 27 + s, 41, 30 + s, 'd'); L(t, 37, 27 + s, 36, 31 + s, 'd'); });
    layer(g, t => { poly(t, [[12, 14], [32, 14], [30, 29], [14, 29]], 'c'); rim(t, 'c', 'd', 'b'); poly(t, [[26, 15], [31, 15], [29, 28], [26, 28]], 'b'); L(t, 13, 26, 30, 26, 'a'); P(t, 15, 16, 'e'); P(t, 29, 16, 'a'); P(t, 15, 27, 'd'); P(t, 28, 27, 'a');
      E(t, 21, 21, 5, 5, 'x'); E(t, 21, 21, 3.6, 3.6, 'Gnn'); E(t, 20, 20.5, 1.6, 1.6, 'N'); P(t, 20 - s, 21, 'k'); P(t, 20 - s, 22, 'k'); });
    layer(g, t => { E(t, 33, 14, 5, 4, 'abccd'); R(t, 32, 8, 3, 4, 'b'); R(t, 31, 6, 5, 2, 'c'); P(t, 33, 5, f ? 'R' : 'r'); });
    layer(g, t => { E(t, 10.5, 14, 5.5, 4.4, 'bccde'); R(t, 2, 8, 10, 4, 'b'); R(t, 2, 8, 10, 1, 'd'); R(t, 2, 11, 10, 1, 'a'); R(t, 1, 9, 2, 2, 'n'); P(t, 1, 9, 'N'); R(t, 8, 12, 3, 2, 'c'); });
    layer(g, t => { L(t, 18, 5, 13, 2, 'R', 2); L(t, 13, 2, 12, 0, 'R'); L(t, 26, 5, 31, 2, 'r', 2); L(t, 31, 2, 32, 0, 'r'); P(t, 14, 2, 'e'); });
    layer(g, t => { E(t, 22, 8.5, 5.5, 5.5, 'abccde'); R(t, 17, 8, 8, 2, 'x'); P(t, 18, 8, 'g'); P(t, 19, 8, 'g'); P(t, 22, 8, 'g'); P(t, 23, 8, 'g'); for (let x = 19; x < 25; x += 2) L(t, x, 11, x, 13, 'x'); });
    layer(g, t => { L(t, 9, 17, 5, 26 - s, 'c', 3); rim(t, 'c', 'd', 'b'); L(t, 4, 28 - s, 1, 32 - s, 'e'); L(t, 6, 28 - s, 7, 33 - s, 'd'); P(t, 5, 28 - s, 'n'); });
  });
  // the Beholding Bloom — giant eye-flower tyrant
  reg('bloom', 46, 46, GARDEN, (g, f) => {
    const s = f ? 1 : 0, cx = 23, cy = 17;
    layer(g, t => { L(t, 23, 28, 22, 43, 'j', 5); L(t, 21, 28, 20, 43, 'L', 2); L(t, 21, 30, 20, 40, 'l'); L(t, 22, 43, 12, 45, 'j', 2); L(t, 24, 43, 34, 45, 'j', 2); L(t, 22, 44, 17, 45, 'L'); for (let y = 31; y < 42; y += 4) { P(t, 18, y, 'w'); P(t, 26, y + 2, 'w'); } });
    layer(g, t => { poly(t, [[20, 35], [7, 29 - s], [2, 32 - s], [4, 36 - s], [14, 40]], 'L'); L(t, 19, 35, 5, 32 - s, 'l'); L(t, 2, 32 - s, 0, 28 - s, 'm'); poly(t, [[25, 37], [38, 30 + s], [44, 33 + s], [41, 38 + s], [31, 41]], 'j'); L(t, 26, 37, 41, 33 + s, 'L'); L(t, 44, 33 + s, 45, 29 + s, 'M'); });
    const ramps = ['MMmnn', 'CCccw', 'OOooy', 'LLlly'];
    for (const i of [6, 4, 7, 5, 2, 0, 3, 1]) { const a = i * Math.PI / 4 + Math.PI / 8 + s * .06, px = cx + Math.cos(a) * 12, py = cy + Math.sin(a) * 11;
      layer(g, t => { E(t, px, py, 6.4, 6.2, ramps[i % 4]); L(t, cx + Math.cos(a) * 8, cy + Math.sin(a) * 7, cx + Math.cos(a) * 15, cy + Math.sin(a) * 14, ramps[i % 4][0]);
        if (i % 2 === 0) { P(t, px, py - 1, 'w'); P(t, px + 1, py - 1, 'x'); P(t, px, py, 'x'); } }); }
    layer(g, t => { E(t, cx, cy, 9, 9, 'ssWWww'); L(t, 30, 13, 27, 15, 'r'); L(t, 31, 19, 28, 19, 'r'); L(t, 25, 25, 24, 22, 'r'); L(t, 16, 23, 17, 21, 'r'); L(t, 27, 10, 25, 12, 'r'); }, 'x');
    layer(g, t => { E(t, 20.5 - s, 18, 5, 5.2, 'OOoyy'); E(t, 20 - s, 18, 3, 3.6, 'O'); E(t, 19.6 - s, 18, 1.2, 3.4, 'x'); P(t, 22 - s, 15, 'w'); P(t, 23 - s, 15, 'w'); P(t, 22 - s, 16, 'w'); }, 'x');
    poly(g, [[14, 12], [18, 8], [23, 7], [28, 8], [32, 12], [28, 10 + s], [23, 9 + s], [18, 10 + s]], 'V'); L(g, 18, 8, 23, 7, 'v'); L(g, 23, 7, 28, 8, 'v');
  });

  // ============================================================ AZGOROTH, THE DREAMING KING (72x72)
  const AZ = { k: '#0a0614', a: '#1a1036', b: '#32205c', c: '#553692', d: '#8660c4', e: '#bc98ec', w: '#f4e8cc', W: '#b8a488', X: '#6c5860', y: '#ffe060', o: '#ff8a40', r: '#e02838', t: '#1c1220', T: '#3c2a38', u: '#6a4c54', g: '#e8b848', G: '#9a6a28', s: '#f0e4ff', v: '#b88ae8', m: '#300818' };
  reg('boss_azgoroth', 72, 72, AZ, (g, f) => {
    const cast = f === 2, br = f === 1 ? 1 : 0, M = (x, m) => m ? 71 - x : x;
    // eye: open 0 closed, 1 drowsy, 2 wide
    const eye = (t, x, y, w, open, m) => { const x0 = Math.round(x - w / 2);
      if (open === 0) { R(t, x0, y - 1, w, 1, 'd'); R(t, x0, y, w, 1, 'a'); P(t, x0 - 1, y - 1, 'a'); P(t, x0 + w, y - 1, 'a'); return; }
      R(t, x0, y - 1, w, 1, 'e'); if (open === 1) R(t, x0, y - 2, w, 1, 'd'); R(t, x0, y, w, open === 2 ? 3 : 1, 's'); if (open === 2) { R(t, x0, y + 3, w, 1, 'a'); R(t, x0 + (w >> 1) - 1, y, 3, 3, cast ? 'o' : 'y'); P(t, x0 + (w >> 1), y + 1, 'k'); P(t, x0 + (w >> 1) - 1, y, 's'); }
      else { R(t, x0 + (w >> 1) - 1, y, 3, 1, 'y'); P(t, x0 + (w >> 1) - (m ? 0 : 1) + (m ? 1 : 0) * 0, y, 'k'); R(t, x0, y + 1, w, 1, 'a'); } };
    // throne
    layer(g, t => { poly(t, [[16, 70], [14, 14], [20, 4], [24, 12], [30, 2], [36, 8], [42, 2], [48, 12], [52, 4], [58, 14], [56, 70]], 't'); rim(t, 't', 'u', 0); for (let x = 20; x < 54; x += 6) L(t, x, 14, x, 40, 'T'); P(t, 20, 6, 'r'); P(t, 52, 6, 'r'); P(t, 30, 4, 'r'); P(t, 42, 4, 'r'); });
    layer(g, t => { R(t, 2, 50, 12, 20, 't'); R(t, 58, 50, 12, 20, 't'); R(t, 2, 50, 12, 2, 'u'); R(t, 58, 50, 12, 2, 'T'); R(t, 2, 52, 2, 18, 'T'); E(t, 5, 49, 3, 3, 'TTu'); E(t, 66, 49, 3, 3, 'tTT'); });
    // robe / lap
    layer(g, t => { poly(t, [[16, 52], [56, 52], [62, 70], [10, 70]], 'a'); rim(t, 'a', 'b', 0); L(t, 28, 56, 24, 70, 'k'); L(t, 44, 56, 48, 70, 'k'); L(t, 36, 58, 36, 70, 'k'); L(t, 20, 58, 16, 69, 'b'); L(t, 31, 60, 29, 69, 'b');
      for (const [x, y] of [[22, 62], [33, 66], [41, 60], [51, 65], [27, 58], [46, 68], [15, 67]]) P(t, x, y, (x + f) % 3 ? 's' : 'v'); L(t, 11, 70, 61, 70, 'g'); });
    // torso
    layer(g, t => { E(t, 36, 41 - br, 23, 12.5, 'aabbcd'); E(t, 36, 51, 16, 9, 'aabbc'); L(t, 36, 34, 36, 56, 'a');
      eye(t, 27, 43 - br, 7, cast ? 2 : f ? 0 : 1, 0); eye(t, 45, 43 - br, 7, cast ? 2 : f ? 1 : 0, 1); eye(t, 36, 49, 9, cast ? 2 : 1, 0); eye(t, 30, 54, 5, cast ? 2 : 0, 0); eye(t, 42, 54, 5, cast ? 2 : f ? 1 : 0, 1); });
    // shoulders + horns on them
    for (const m of [1, 0]) layer(g, t => { E(t, M(14, m), 34 - br, 8, 6.5, m ? 'aabbc' : 'abcde'); eye(t, M(13, m), 33 - br, 7, cast ? 2 : (f ^ m) ? 1 : 0, m); L(t, M(10, m), 29 - br, M(6, m), 23 - br, 'W', 2); P(t, M(6, m), 22 - br, 'w'); L(t, M(16, m), 28 - br, M(15, m), 24 - br, 'W', 2); });
    // big horns
    for (const m of [1, 0]) layer(g, t => { L(t, M(28, m), 17, M(19, m), 14, 'W', 5); L(t, M(19, m), 14, M(12, m), 8, 'W', 4); L(t, M(12, m), 8, M(10, m), 1, 'W', 3); L(t, M(10, m), 1, M(11, m), 0, 'W'); rim(t, 'W', m ? 0 : 'w', 'X'); if (m) rim(t, 'W', 0, 'X');
      for (let i = 0; i < 4; i++) L(t, M(24 - i * 4, m), 13 - i * 2, M(23 - i * 4, m), 17 - i * 2.4, 'X');
      L(t, M(30, m), 12, M(26, m), 5, 'W', 3); L(t, M(26, m), 5, M(27, m), 1, 'W', 2); rim(t, 'W', m ? 0 : 'w', 'X'); });
    // head
    layer(g, t => { E(t, 36, 22, 10.5, 11, 'abbccde'); poly(t, [[28, 26], [44, 26], [41, 35], [36, 37], [31, 35]], 'b'); rim(t, 'b', 'c', 'a');
      R(t, 30, 11, 13, 2, 'g'); R(t, 30, 12, 13, 1, 'G'); for (let x = 30; x < 43; x += 3) P(t, x, 10, 'g'); P(t, 36, 9, 'r'); P(t, 36, 10, 'r');
      eye(t, 31, 21, 7, cast ? 2 : 1, 0); eye(t, 41, 21, 7, cast ? 2 : f ? 0 : 1, 1); eye(t, 36, 15, 5, cast ? 2 : f ? 1 : 0, 0); eye(t, 29, 26, 3, cast ? 1 : 0, 0); eye(t, 43, 26, 3, cast ? 1 : f ? 1 : 0, 1);
      L(t, 35, 24, 35, 27, 'a'); P(t, 34, 28, 'a'); P(t, 37, 28, 'a');
      if (cast) { E(t, 36, 32, 4, 2.4, 'm'); R(t, 34, 32, 5, 1, 'r'); P(t, 36, 32, 'o'); for (let x = 33; x < 40; x += 2) { P(t, x, 30, 'w'); P(t, x, 34, 'w'); } }
      else { L(t, 32, 31, 40, 31, 'a'); P(t, 31, 30, 'a'); P(t, 41, 30, 'a'); } L(t, 32, 31, 32, 34 + (cast ? 1 : 0), 'w'); L(t, 40, 31, 40, 34 + (cast ? 1 : 0), 'w'); });
    // arms: right (screen) rests; left rests or raises an orb when casting
    layer(g, t => { L(t, 59, 38 - br, 63, 50, 'b', 6); rim(t, 'b', 'c', 'a'); E(t, 63, 53, 5, 3.6, 'aabc'); for (let i = 0; i < 4; i++) L(t, 60 + i * 2, 55, 60 + i * 2, 58, 'W'); });
    if (!cast) layer(g, t => { L(t, 12, 38 - br, 8, 50, 'c', 6); rim(t, 'c', 'd', 'b'); E(t, 8, 53, 5, 3.6, 'bcde'); for (let i = 0; i < 4; i++) { L(t, 5 + i * 2, 55, 5 + i * 2, 58, 'w'); } });
    else { layer(g, t => { L(t, 12, 36, 7, 24, 'c', 6); rim(t, 'c', 'd', 'b'); E(t, 7, 21, 4.5, 3.6, 'bcde'); L(t, 3, 19, 2, 15, 'w'); L(t, 6, 18, 6, 14, 'w'); L(t, 9, 18, 10, 14, 'w'); L(t, 11, 20, 13, 17, 'W'); });
      layer(g, t => { E(t, 6, 8, 5, 5, 'rroys'); P(t, 6, 8, 'k'); P(t, 6, 9, 'k'); P(t, 6, 7, 'k'); }, 'r'); P(g, 0, 3, 'y'); P(g, 12, 2, 'o'); P(g, 1, 13, 'o'); }
  }, 3);

  // ============================================================ MORCANT ASCENDANT (64x72)
  const MO = { k: '#14060e', a: '#200c1c', b: '#3e1430', c: '#681c38', r: '#d02c3c', R: '#8c1a2c', o: '#ff7050', y: '#ffe890', s: '#f2e8e4', S: '#b8a2b0', h: '#2a1c30', H: '#5a4868', u: '#3a0a18', v: '#6a1024', V: '#a41c30', x: '#2c1a2a', X: '#5c3a48', g: '#e8b848', G: '#9a6a28', e: '#0a0408' };
  reg('boss_morcant2', 64, 72, MO, (g, f) => {
    const cast = f === 2, b = f === 1 ? 1 : 0, M = (x, m) => m ? 63 - x : x, wu = cast ? -6 : b;
    // eclipse halo
    layer(g, t => { E(t, 32, 16, 16, 16, 'R'); E(t, 32, 16, 15, 15, 'r'); E(t, 32, 16, 14, 14, 'o'); E(t, 32, 16, 12.6, 12.6, 'e'); P(t, 14, 16, 'o'); P(t, 50, 16, 'o'); P(t, 32, 0, 'o'); P(t, 19, 7 + b, 'o'); P(t, 45, 7 - b, 'o'); P(t, 21, 22, 'o'); P(t, 43, 22, 'o'); if (cast) { E(t, 32, 16, 16, 16, 'r'); E(t, 32, 16, 15.2, 15.2, 'o'); E(t, 32, 16, 14, 14, 'y'); E(t, 32, 16, 12.6, 12.6, 'e'); } }, cast ? 'r' : 'R');
    // wings
    for (const m of [1, 0]) layer(g, t => { const W = (pts) => pts.map(p => [M(p[0], m), p[1]]), mem = m ? 'u' : 'v';
      poly(t, W([[26, 30], [14, 14 + wu], [3, 8 + wu], [1, 20 + wu], [5, 22 + wu], [2, 34 + wu * .5], [8, 33 + wu * .5], [7, 45], [13, 41], [15, 52], [20, 44], [25, 50]]), mem);
      rim(t, mem, m ? 'v' : 'V', 0);
      L(t, M(26, m), 30, M(14, m), 14 + wu, 'x', 2); L(t, M(14, m), 14 + wu, M(3, m), 8 + wu, 'x'); L(t, M(14, m), 14 + wu, M(3, m), 33 + wu * .5, m ? 'x' : 'X'); L(t, M(14, m), 14 + wu, M(8, m), 44, 'x'); L(t, M(15, m), 16 + wu, M(15, m), 50, m ? 'x' : 'X');
      P(t, M(14, m), 13 + wu, 's'); P(t, M(3, m), 7 + wu, 's'); P(t, M(9, m), 26 + wu, 'k'); P(t, M(10, m), 27 + wu, 'k'); P(t, M(18, m), 36, 'k'); P(t, M(11, m), 36, 'k'); });
    // cloak body
    layer(g, t => { poly(t, [[23, 28], [41, 28], [45, 50], [48, 66 - b], [44, 64], [41, 69], [37, 65], [33, 70], [29, 65], [25, 69], [21, 64], [16, 66 - b], [19, 50]], 'a'); rim(t, 'a', 'b', 0);
      poly(t, [[29, 30], [35, 30], [38, 64], [33, 69], [28, 64]], 'R'); L(t, 29, 31, 28, 63, 'r'); L(t, 32, 44, 32, 66, 'u'); L(t, 35, 46, 36, 62, 'u');
      L(t, 23, 40, 20, 62, 'k'); L(t, 42, 40, 45, 62, 'k'); R(t, 27, 46, 11, 2, 'g'); R(t, 27, 47, 11, 1, 'G'); P(t, 32, 46, 'r');
      // heart wound
      L(t, 32, 37, 27, 32, 'r'); L(t, 32, 37, 37, 33, 'r'); L(t, 32, 37, 29, 43, 'r'); L(t, 32, 37, 36, 42, 'r'); L(t, 32, 37, 25, 38, 'R'); L(t, 32, 37, 39, 38, 'R'); E(t, 32, 37, cast ? 3.4 : 2.4 + b * .6, cast ? 3.4 : 2.4 + b * .6, 'roy'); P(t, 32, 37, 'y'); });
    // collar
    for (const m of [1, 0]) layer(g, t => { poly(t, [[M(23, m), 30], [M(21, m), 15], [M(26, m), 20], [M(30, m), 29]], m ? 'b' : 'c'); L(t, M(22, m), 17, M(29, m), 28, 'r'); L(t, M(21, m), 15, M(23, m), 29, m ? 'a' : 'b'); });
    // horns + crown
    for (const m of [1, 0]) layer(g, t => { L(t, M(28, m), 13, M(23, m), 10, 'X', 3); L(t, M(23, m), 10, M(20, m), 5, 'X', 2); L(t, M(20, m), 5, M(21, m), 1, 'X'); if (!m) { L(t, 27, 11, 22, 9, 'S'); L(t, 20, 8, 19, 5, 'S'); } else L(t, M(27, m), 14, M(22, m), 11, 'x'); P(t, M(21, m), 0, 'o'); P(t, M(21, m), 1, 'r'); });
    // head
    layer(g, t => { E(t, 32, 18.5, 4.6, 6, 'SSsss'); poly(t, [[27, 16], [28, 11], [32, 10], [36, 11], [37, 16], [35, 14], [32, 16], [29, 14]], 'h'); L(t, 28, 12, 32, 11, 'H'); L(t, 27, 16, 27, 21, 'h'); L(t, 37, 16, 37, 21, 'h');
      R(t, 28, 10, 9, 1, 'g'); P(t, 28, 9, 'g'); P(t, 30, 8, 'g'); P(t, 32, 7, 'g'); P(t, 32, 8, 'g'); P(t, 34, 8, 'g'); P(t, 36, 9, 'g'); P(t, 32, 9, 'r'); P(t, 30, 9, 'G'); P(t, 34, 9, 'G');
      P(t, 30, 18, 'r'); P(t, 34, 18, 'r'); P(t, 29, 18, cast ? 'o' : 'u'); P(t, 33, 18, cast ? 'o' : 'u'); L(t, 29, 17, 30, 17, 'h'); L(t, 33, 17, 34, 17, 'h'); P(t, 32, 20, 'S');
      if (cast) { R(t, 31, 22, 3, 2, 'u'); P(t, 31, 22, 's'); P(t, 33, 22, 's'); } else { L(t, 31, 22, 33, 22, 'R'); P(t, 34, 21, 'R'); } });
    // arms
    layer(g, t => { L(t, 41, 31, 46, 42 + b, 'a', 4); rim(t, 'a', 'b', 0); E(t, 47, 45 + b, 2.4, 2.2, 'Ss'); L(t, 46, 47 + b, 45, 50 + b, 's'); L(t, 48, 47 + b, 48, 50 + b, 's'); L(t, 49, 46 + b, 51, 49 + b, 'S'); });
    if (!cast) layer(g, t => { L(t, 23, 31, 18, 42 - b, 'b', 4); rim(t, 'b', 'c', 'a'); E(t, 17, 45 - b, 2.4, 2.2, 'Ss'); L(t, 15, 47 - b, 14, 50 - b, 's'); L(t, 17, 47 - b, 17, 51 - b, 's'); L(t, 19, 47 - b, 20, 50 - b, 'S'); });
    else { layer(g, t => { L(t, 23, 31, 15, 25, 'b', 4); L(t, 15, 25, 12, 16, 'b', 3); rim(t, 'b', 'c', 'a'); E(t, 12, 13, 2.4, 2.2, 'Ss'); L(t, 10, 11, 8, 8, 's'); L(t, 12, 10, 12, 7, 's'); L(t, 14, 11, 16, 8, 's'); });
      layer(g, t => { E(t, 12, 3.5, 3.6, 3.6, 'Rroy'); }, 'R'); P(g, 6, 2, 'r'); P(g, 18, 5, 'r'); P(g, 12, 9, 'o'); }
  }, 3, { fly: 3 });

  // ============================================================ PROPS
  const STONE = { k: '#120e1c', a: '#2a2438', b: '#4a4260', c: '#74688c', d: '#a89cb8', e: '#d8d0e0', r: '#e02838', R: '#8c1a2c', o: '#ff7050', y: '#ffe890', g: '#e8b848', G: '#9a6a28', l: '#6a9a50', s: '#f0e4ff', v: '#b88ae8', t: '#1c1220', T: '#3c2a38', u: '#6a4c54', n: '#8fd8f8' };
  reg('prop_ribs', 28, 22, FLESH, g => {
    layer(g, t => { L(t, 3, 19, 25, 17, 'W', 2); L(t, 3, 18, 25, 16, 'w'); for (let x = 5; x < 25; x += 4) P(t, x, 19, 'a'); E(t, 14, 20, 12, 1.4, 'b'); });
    for (let i = 3; i >= 0; i--) layer(g, t => { const x = 5 + i * 6, h = 15 - Math.abs(i - 1.5) * 2; L(t, x, 18, x - 2, 18 - h * .6, 'W', 2); L(t, x - 2, 18 - h * .6, x + 1, 18 - h, 'W', 2); L(t, x + 1, 18 - h, x + 5, 18 - h + 2, 'W', 2); rim(t, 'W', 'w', 0); P(t, x + 6, 18 - h + 4, 'w'); P(t, x - 1, 15, 'c'); });
  }, 1);
  reg('prop_toothspire', 16, 28, FLESH, g => {
    layer(g, t => { poly(t, [[4, 23], [6, 8], [9, 1], [11, 9], [12, 23]], 'w'); rim(t, 'w', 0, 'W'); L(t, 10, 6, 11, 22, 'W'); L(t, 7, 12, 7, 20, 'e'); L(t, 9, 14, 8, 18, 'W'); });
    layer(g, t => { E(t, 8, 24, 6.5, 2.8, 'abcd'); E(t, 4, 23, 2, 1.6, 'cd'); P(t, 12, 25, 'p'); });
  }, 1);
  reg('prop_bonespur', 14, 13, FLESH, g => {
    layer(g, t => { poly(t, [[2, 11], [4, 2], [7, 10]], 'w'); rim(t, 'w', 0, 'W'); poly(t, [[7, 11], [11, 4], [12, 11]], 'W'); L(t, 8, 10, 11, 5, 'w'); E(t, 7, 11, 5.6, 1.2, 'bc'); });
  }, 1);
  reg('prop_eyestalk', 14, 26, FLESH, (g, f) => {
    layer(g, t => { L(t, 7, 12, 8, 18, 'b', 3); L(t, 8, 18, 6, 24, 'b', 3); rim(t, 'b', 'c', 'a'); E(t, 6.5, 24, 4.5, 1.4, 'ab'); P(t, 9, 15, 'p'); P(t, 6, 20, 'd'); });
    layer(g, t => { E(t, 6.5, 6.5, 5.4, 5.4, f ? 'abccd' : 'WWwww'); if (!f) { E(t, 5, 7, 2.4, 2.6, 'oy'); E(t, 4.6, 7, 1, 1.8, 'k'); P(t, 6, 5, 'w'); L(t, 10, 5, 9, 7, 'c'); L(t, 9, 10, 8, 9, 'c'); poly(t, [[1, 4], [4, 1], [9, 1], [12, 4], [9, 2], [4, 2]], 'c'); } else { L(t, 2, 8, 10, 8, 'a'); P(t, 1, 7, 'a'); P(t, 11, 7, 'a'); } });
  }, 2);
  reg('prop_server', 18, 30, CYBER, (g, f) => {
    layer(g, t => { R(t, 2, 3, 13, 25, 'b'); R(t, 2, 3, 13, 1, 'd'); R(t, 2, 3, 1, 25, 'c'); R(t, 12, 4, 3, 24, 'a'); R(t, 1, 1, 15, 2, 'c'); R(t, 1, 1, 15, 1, 'e'); R(t, 1, 27, 15, 2, 'a');
      for (let j = 0; j < 5; j++) { const y = 6 + j * 4; R(t, 4, y, 7, 2, 'x'); for (let i = 0; i < 3; i++) P(t, 5 + i * 2, y, ((i + j + f) % 3) ? ((j & 1) ? 'g' : 'n') : 'x'); P(t, 13, y, (j + f) & 1 ? 'R' : 'r'); }
      P(t, 3, 4, 'e'); P(t, 3, 26, 'c'); });
  }, 2);
  reg('prop_cable', 26, 12, CYBER, g => {
    layer(g, t => { E(t, 9, 7, 7, 3.4, 'b'); E(t, 9, 6.5, 4.4, 1.8, 'x'); L(t, 15, 8, 20, 5, 'b', 2); L(t, 20, 5, 24, 9, 'b', 2); rim(t, 'b', 'c', 'a'); E(t, 13, 8, 5, 2.4, 'G'); E(t, 13, 7.6, 3, 1.2, 'x'); rim(t, 'G', 'g', 0); R(t, 23, 9, 2, 2, 'd'); P(t, 25, 9, 'n'); P(t, 25, 7, 'N'); });
  }, 1);
  const flower = (id, ramp, n, eye) => reg(id, 14, 18, GARDEN, g => {
    layer(g, t => { L(t, 7, 9, 6, 16, 'L'); L(t, 6, 13, 3, 11, 'l'); L(t, 7, 14, 10, 12, 'j'); P(t, 2, 11, 'l'); P(t, 11, 12, 'L'); });
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 - 1.2; layer(g, t => E(t, 6.5 + Math.cos(a) * 3.6, 5.5 + Math.sin(a) * 3.4, 2.4, 2.4, ramp)); }
    layer(g, t => { E(t, 6.5, 5.5, 2.2, 2.2, eye ? 'Ww' : 'oy'); if (eye) { P(t, 6, 6, 'x'); P(t, 6, 5, 'V'); } }, 'x');
  }, 1);
  flower('prop_flower1', 'Mmn', 5, true); flower('prop_flower2', 'Ccw', 6, false); flower('prop_flower3', 'Ooy', 5, true); flower('prop_flower4', 'Lly', 7, false);
  reg('prop_bigshroom', 28, 30, GARDEN, g => {
    layer(g, t => { poly(t, [[11, 12], [17, 12], [18, 27], [9, 27]], 'W'); rim(t, 'W', 'w', 's'); L(t, 16, 14, 17, 26, 's'); for (let x = 9; x < 19; x += 2) P(t, x, 14, 's'); E(t, 13.5, 27.5, 6, 1.2, 'Ll'); });
    layer(g, t => { E(t, 13.5, 8.5, 12.5, 7.5, 'VVMmmn'); R(t, 1, 12, 26, 5, '.'); E(t, 13.5, 11.5, 12.5, 2.2, 'M'); E(t, 13.5, 11.5, 10, 1.2, 'V');
      E(t, 8, 5, 2.2, 1.6, 'cw'); E(t, 15, 3.4, 1.6, 1.2, 'cw'); E(t, 20, 7, 2, 1.5, 'Cc'); E(t, 12, 8.4, 1.4, 1, 'cw'); P(t, 4, 9, 'c'); P(t, 23, 10, 'C'); });
  }, 1);
  reg('prop_ruinarch', 34, 38, STONE, g => {
    layer(g, t => { R(t, 3, 12, 7, 24, 'c'); R(t, 24, 16, 7, 20, 'b'); rim(t, 'c', 'd', 'b'); rim(t, 'b', 'c', 'a'); for (let y = 16; y < 36; y += 5) { L(t, 3, y, 9, y, 'a'); L(t, 24, y + 2, 30, y + 2, 'a'); } R(t, 2, 34, 9, 3, 'c'); R(t, 23, 34, 9, 3, 'b'); R(t, 2, 34, 9, 1, 'd');
      poly(t, [[3, 13], [4, 6], [9, 2], [16, 1], [20, 3], [18, 7], [13, 6], [10, 9], [10, 13]], 'c'); rim(t, 'c', 'e', 'b'); L(t, 7, 4, 9, 9, 'a'); L(t, 13, 2, 13, 6, 'a'); poly(t, [[31, 17], [30, 11], [27, 8], [25, 11], [24, 17]], 'b'); L(t, 27, 9, 25, 12, 'c');
      P(t, 5, 20, 'l'); P(t, 5, 21, 'l'); P(t, 6, 22, 'l'); P(t, 22, 5, 'c'); P(t, 23, 7, 'b'); P(t, 21, 9, 'c'); });
  }, 1);
  reg('prop_floatrock', 24, 22, STONE, g => {
    layer(g, t => { poly(t, [[2, 6], [21, 6], [18, 13], [13, 20], [10, 16], [5, 12]], 'b'); rim(t, 'b', 0, 'a'); L(t, 8, 8, 10, 15, 'a'); L(t, 15, 8, 14, 17, 'a'); L(t, 4, 8, 7, 12, 'c'); E(t, 11.5, 5, 10, 2.6, 'ccdde'); R(t, 6, 4, 3, 1, 'e'); R(t, 12, 5, 4, 1, 'b'); P(t, 18, 4, 'l'); P(t, 19, 5, 'l'); });
    P(g, 6, 18, 'c'); P(g, 17, 18, 'b'); P(g, 12, 21, 'v');
  }, 1, { fly: 4 });
  reg('prop_demonthrone', 46, 54, AZ, g => {
    layer(g, t => { poly(t, [[6, 52], [4, 14], [10, 4], [14, 12], [19, 2], [23, 8], [27, 2], [32, 12], [36, 4], [42, 14], [40, 52]], 't'); rim(t, 't', 'u', 0); for (let x = 10; x < 38; x += 5) L(t, x, 15, x, 34, 'T'); P(t, 10, 6, 'r'); P(t, 36, 6, 'r'); P(t, 19, 4, 'r'); P(t, 27, 4, 'r'); E(t, 23, 20, 4, 4, 'bcd'); R(t, 20, 20, 7, 1, 'a'); R(t, 22, 20, 3, 1, 'y'); });
    layer(g, t => { R(t, 8, 36, 30, 6, 'T'); R(t, 8, 36, 30, 1, 'u'); R(t, 8, 42, 30, 10, 't'); R(t, 10, 37, 26, 3, 'r'); R(t, 10, 37, 26, 1, 'o'); });
    layer(g, t => { R(t, 1, 30, 8, 22, 't'); R(t, 1, 30, 8, 2, 'u'); R(t, 1, 32, 2, 20, 'T'); R(t, 37, 30, 8, 22, 't'); R(t, 37, 30, 8, 2, 'T'); E(t, 5, 29, 3.4, 3, 'WWw'); E(t, 41, 29, 3.4, 3, 'XWW'); P(t, 4, 29, 'k'); P(t, 6, 29, 'k'); P(t, 40, 29, 'k'); P(t, 42, 29, 'k'); });
  }, 1);
  reg('prop_eclipse_brazier', 16, 26, STONE, (g, f) => {
    layer(g, t => { L(t, 7, 14, 4, 24, 'a', 2); L(t, 8, 14, 11, 24, 't', 2); L(t, 7, 14, 7, 23, 'b'); poly(t, [[2, 10], [13, 10], [11, 15], [4, 15]], 'a'); rim(t, 'a', 'c', 't'); R(t, 1, 9, 14, 2, 'b'); R(t, 1, 9, 14, 1, 'c'); P(t, 4, 12, 'r'); P(t, 7, 13, 'r'); P(t, 10, 12, 'R'); });
    layer(g, t => { poly(t, [[3, 9], [5 - f, 4], [7, 6], [8 + f, 0], [10, 5], [12, 3 + f], [12, 9]], 'R'); poly(t, [[5, 9], [6, 6], [8, 3 + f], [10, 7], [10, 9]], 'r'); poly(t, [[6, 9], [8, 6 + f], [9, 9]], 'o'); P(t, 8, 8, 'y'); }, 'k');
  }, 2);
  reg('prop_wickcandles', 14, 14, STONE, (g, f) => {
    layer(g, t => { R(t, 2, 6, 3, 6, 'e'); R(t, 6, 3, 3, 9, 'e'); R(t, 10, 8, 2, 4, 'd'); R(t, 4, 7, 1, 5, 'c'); R(t, 8, 4, 1, 8, 'c'); E(t, 6.5, 12, 6, 1, 'cd'); });
    P(g, 3, 4 - f, 'o'); P(g, 3, 5, 'y'); P(g, 7, 1 + f, 'o'); P(g, 7, 2, 'y'); P(g, 10, 6 - f, 'o'); P(g, 10, 7, 'y');
  }, 2);
  reg('prop_starshard', 12, 16, VOID, g => { layer(g, t => { poly(t, [[5, 1], [9, 6], [7, 14], [3, 9]], 'c'); rim(t, 'c', 'V', 'b'); L(t, 5, 2, 6, 12, 'd'); P(t, 4, 6, 'w'); }, 'a'); }, 1, { fly: 3 });

  // ==MORE==
})();
