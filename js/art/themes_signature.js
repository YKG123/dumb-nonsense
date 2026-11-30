// Lanternwitch — MAP-ONLY signature themes (endgame, js/data/maps.js SIGNATURES): esports (the Esports Arena), mahjong (the Mahjong
// Parlour), carpets (the Carpet Emporium). Templates: js/data/mapdefs_bside.js; landmarks: js/art/setpieces_signature.js.
//   LW.Rug.paint(a, b, W, H, style, pal, o)   shared carpet painter: a rug W x H tiles, local (a, b) from its corner; 8 field styles x
//   LW.Rug.PALS colourways. Used for the laid floors + hung walls here and the half-woven carpet on the loom landmark.
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, fr = v => v - Math.floor(v);
  // text in the 3x5 font painted on a face: true where (a, z) is ink. a0/z0 = bottom-left of the text, px = font cell size (tiles)
  const ink = (str, a, z, a0, z0, px) => { const i = Math.floor((a - a0) / (px * 4)); if (a < a0 || i < 0 || i >= str.length) return false;
    const cx = Math.floor((a - a0) / px) - i * 4, cy = 4 - Math.floor((z - z0) / px); if (cx > 2 || cy < 0 || cy > 4) return false; const f = LW.FONT && LW.FONT[str[i]]; return !!(f && f[cy * 3 + cx] === '1'); };
  const textW = (str, px) => str.length * 4 * px - px;
  const DARK = ['#04050a', '#08090f', '#0e1018', '#161a24'];

  // ================================================================================================ CARPETS (shared painter)
  // wools: crimson, indigo, ivory, saffron, teal, walnut, rust
  const WOOL = { wr: ['#2a0606', '#4a0c0c', '#701414', '#962020', '#b83228', '#d4503a'], wb: ['#080a24', '#10163e', '#1a2460', '#283682', '#3a4ca2', '#5a6cc0'],
    wi: ['#6a5a40', '#9a8660', '#c4b08a', '#e2d2ae', '#f6ead0'], wg: ['#4a2e08', '#7a4c10', '#a8701c', '#d09a32', '#ecc458'], wt: ['#062420', '#0c3a32', '#145248', '#1e6c5e', '#2e8876', '#48a890'],
    wk: ['#120a08', '#1e1410', '#2a1c16', '#38261e', '#4a3428'], wo: ['#3a1406', '#622410', '#8e3a1a', '#b85a2a', '#d87e44'] };
  // colourways: [field, border, motif, accent, guard]
  const PALS = [['wr', 'wb', 'wi', 'wg', 'wk'], ['wb', 'wr', 'wi', 'wg', 'wk'], ['wi', 'wr', 'wb', 'wt', 'wk'], ['wt', 'wg', 'wi', 'wr', 'wk'],
    ['wo', 'wk', 'wi', 'wb', 'wk'], ['wk', 'wr', 'wg', 'wi', 'wr'], ['wr', 'wi', 'wk', 'wb', 'wk'], ['wg', 'wb', 'wr', 'wi', 'wk']];
  const set = (o, m, s) => { o.m = m; o.s = s; };
  // the field (inside the borders). X, Y = from the rug's centre, Lw / Lh = half-sizes of the field, long = which axis is long
  const FIELD = [
    // 0 MEDALLION (Persian): a stepped lozenge medallion with pendants, quarter-medallion spandrels in the corners, scattered blossoms
    (X, Y, Lw, Lh, P, o) => { const q = Math.abs(X) / (Lw * .62) + Math.abs(Y) / (Lh * .62), pend = Math.abs(X) / (Lw * .16) + Math.abs(Math.abs(Y) - Lh * .78) / (Lh * .13);
      if (q < .22) return set(o, P[3], .75); if (q < .42) return set(o, P[2], .7 - (fr(q * 9) < .3 ? .15 : 0)); if (q < .5) return set(o, P[4], .4); if (q < .9) return set(o, P[1], .5 + (fr(X * 3) < .2 && fr(Y * 3) < .2 ? .25 : 0)); if (q < 1) return set(o, P[3], .62);
      if (Lh > Lw ? pend < 1 : false) return set(o, P[2], .62);
      const cx = Lw - Math.abs(X), cy = Lh - Math.abs(Y); if (cx + cy < Math.min(Lw, Lh) * .7) return set(o, (cx + cy) > Math.min(Lw, Lh) * .6 ? P[3] : P[1], .55);
      const bx = fr(X * 1.6 + .5) - .5, by = fr(Y * 1.6 + .5) - .5; if (Math.hypot(bx, by) < .1) return set(o, P[2], .65); set(o, P[0], .5); },
    // 1 GUL (Turkmen): rows of quartered octagon guls, small diamond minor guls between
    (X, Y, Lw, Lh, P, o) => { const g = 1.15, U = fr(X / g + .5) - .5, V = fr(Y / g + .5) - .5, m = Math.max(Math.abs(U), Math.abs(V), (Math.abs(U) + Math.abs(V)) * .72);
      if (m < .17) return set(o, (U > 0) !== (V > 0) ? P[2] : P[3], .62); if (m < .21) return set(o, P[4], .4); if (m < .32) return set(o, (U > 0) !== (V > 0) ? P[1] : P[3], .5); if (m < .35) return set(o, P[4], .35);
      const du = Math.abs(fr(X / g) - .5), dv = Math.abs(fr(Y / g) - .5); if (du + dv < .12) return set(o, P[2], .6); set(o, P[0], .48); },
    // 2 KILIM: flat-woven bands of stepped diamonds, the colours cycling outward
    (X, Y, Lw, Lh, P, o) => { const al = Lw >= Lh, A = al ? X : Y, C = al ? Y : X, band = Math.floor(A / 1.1 + 100), u = fr(A / 1.1) - .5, v = C / ((al ? Lh : Lw) || 1);
      const d = Math.floor((Math.abs(u) * 2 + Math.abs(v) * .9) * 5); if (fr(A / 1.1) < .05) return set(o, P[4], .4);
      const cyc = [P[2], P[3], P[1], P[0], P[3]]; set(o, d < 5 ? cyc[(d + band) % 5] : P[(band & 1) ? 0 : 1], d < 5 ? .55 + (d & 1) * .12 : .48); },
    // 3 PRAYER RUG: a pointed mihrab arch at one end, a hanging lamp in it, a row of little columns below
    (X, Y, Lw, Lh, P, o) => { const al = Lw >= Lh, A = (al ? X : Y), C = al ? Y : X, L = al ? Lw : Lh, Wc = al ? Lh : Lw, t = (A + L) / (2 * L);
      const top = .7, inArch = (t < top && Math.abs(C) < Wc * .72) || (t >= top && Math.abs(C) < Wc * .72 * (1 - (t - top) / (1 - top) * 1.1) && t < .97);
      if (t < .16) { return set(o, fr(C * 2.2) < .25 ? P[3] : P[1], .5); }
      if (inArch) { const lamp = Math.abs(C) / (Wc * .14) + Math.abs(t - .62) / .08; if (lamp < 1) return set(o, P[3], .78); if (Math.abs(C) < .03 && t > .62 && t < .78) return set(o, P[3], .6); set(o, P[0], .48 + .06 * vn(A * 2, C * 2)); return; }
      set(o, P[1], .5); if (fr(A * 2.5) < .25 && fr(C * 2.5) < .25) set(o, P[2], .62); },
    // 4 HERATI LATTICE: an allover diamond trellis with a rosette in every diamond
    (X, Y, Lw, Lh, P, o) => { const p = (X + Y) / .9, q = (X - Y) / .9, u = fr(p) - .5, v = fr(q) - .5;
      if (Math.abs(u) > .43 || Math.abs(v) > .43) return set(o, P[3], .55); const r = Math.hypot(u, v), pet = r < .26 + .06 * Math.cos(Math.atan2(v, u) * 6);
      if (r < .08) return set(o, P[1], .5); if (pet && r > .1) return set(o, P[2], .65); set(o, P[0], .48); },
    // 5 BOTEH: rows of teardrop paisleys, every other row turned
    (X, Y, Lw, Lh, P, o) => { const row = Math.floor(Y / .75 + 100), u = fr(X / .95 + (row & 1) * .5) - .5, v = fr(Y / .75) - .5, sg = row & 1 ? -1 : 1;
      const body = Math.hypot(u, v + .06) < .19, tail = sg * u > 0 && v < -.05 && Math.hypot(u - sg * .12, v + .22) < .09;
      if (body || tail) return set(o, Math.hypot(u, v + .06) < .08 ? P[3] : P[2], body && Math.hypot(u, v + .06) > .15 ? .45 : .65); set(o, P[0], .48); },
    // 6 GARDEN (chahar bagh): compartments split by water channels, a cypress or a flower bed in each
    (X, Y, Lw, Lh, P, o) => { const g = 1.3, ix = Math.floor(X / g + 50), iy = Math.floor(Y / g + 50), u = fr(X / g), v = fr(Y / g);
      if (u < .12 || v < .12) return set(o, 'wt', u < .04 || v < .04 ? .7 : .5 + .1 * Math.sin((X + Y) * 9)); const cu = u - .56, cv = v - .56;
      if (hash(ix, iy) < .5) { if (Math.abs(cu) < .2 * (1 - (cv + .3) / .6) && cv > -.3 && cv < .3) return set(o, 'wt', .3); } else if (Math.hypot(cu, cv) < .16) return set(o, P[2], .6 + (Math.hypot(cu, cv) < .06 ? .2 : 0));
      set(o, P[0], .5); },
    // 7 KAZAK (Caucasian tribal): two or three big stepped star medallions down the long axis, hooked outlines
    (X, Y, Lw, Lh, P, o) => { const al = Lw >= Lh, A = al ? X : Y, C = al ? Y : X, L = al ? Lw : Lh, Wc = al ? Lh : Lw, n = L > Wc * 1.6 ? 3 : 2, seg = 2 * L / n;
      const k = Math.min(n - 1, Math.floor((A + L) / seg)), u = (A + L - (k + .5) * seg) / (seg * .5), v = C / Wc;
      const d = Math.max(Math.abs(u) * .9, Math.abs(v), (Math.abs(u) + Math.abs(v)) * .66), st = Math.floor(d * 6);
      if (d < .82) return set(o, [P[3], P[2], P[1], P[2], P[4]][Math.min(4, st)], .6 - (st & 1) * .1); if (d < .9) return set(o, P[4], .38); set(o, P[0], .5); } ];
  // a whole rug: fringe on the short ends, guard stripes, the main border with its repeating motif, the field
  const paintRug = (a, b, W, H, sty, P, o) => {
    const longA = W >= H, ea = Math.min(a, W - a) - (longA ? .12 : 0), eb = Math.min(b, H - b) - (longA ? 0 : .12), e = Math.min(ea, eb);
    if (e < 0) { if ((longA ? eb : ea) < .04) return false; set(o, 'wi', fr((longA ? b : a) * 7) < .5 ? .72 : .5); return true; }   // fringe threads
    if (e < .06) { set(o, P[4], .32); return true; }
    if (e < .1) { set(o, P[3], .62); return true; }
    const BW = Math.min(.42, Math.min(W, H) * .13), side = ea < eb, t = side ? b : a;
    if (e < .1 + BW) { const m = fr(t * 2.3), d = (e - .1) / BW, q = Math.abs(m - .5) * 2 + Math.abs(d - .5) * 2.2;   // the main border: a running rosette / diamond
      if (q < .55) set(o, P[2], .7); else if (q < .85) set(o, P[3], .55); else set(o, P[1], .48 + .05 * vn(t * 3, d)); return true; }
    if (e < .17 + BW) { set(o, P[4], fr(t * 6) < .5 ? .6 : .38); return true; }     // the inner reciprocal guard
    const ins = .17 + BW, Lw = W / 2 - ins - (longA ? .12 : 0), Lh = H / 2 - ins - (longA ? 0 : .12);
    FIELD[sty % FIELD.length](a - W / 2, b - H / 2, Math.max(.3, Lw), Math.max(.3, Lh), P, o);
    o.s += .05 * (vn(b * .7 + sty, a * .2) - .5) + (o.hp - .5) * .05;   // abrash: the slow colour drift of hand-dyed wool
    return true; };
  LW.Rug = { paint: paintRug, PALS, WOOL, styles: FIELD.length };
  // laid floors: two loose grids of rugs (a top layer of smaller ones overlapping the big ones), parquet showing in the gaps
  const LAYERS = [{ cw: 4.6, ch: 3.4, ox: 2.3, oy: 1.7, pres: .32, s: [.62, .78], k: 11 }, { cw: 6.2, ch: 4.8, ox: 0, oy: 0, pres: 1, s: [.76, .9], k: 3 }];
  const floorRug = (x, y, o) => { for (const Ly of LAYERS) { const ix = Math.floor((x + Ly.ox) / Ly.cw), iy = Math.floor((y + Ly.oy) / Ly.ch), h = hash(ix * 7 + Ly.k, iy * 13 + Ly.k);
      if (h > Ly.pres) continue; const h2 = hash(ix + 31, iy * 3 + Ly.k), h3 = hash(iy + 17, ix * 5 + Ly.k), runner = Ly.pres === 1 && h3 < .14, tall = !runner && h2 < .3;
      let W = Ly.cw * (Ly.s[0] + (Ly.s[1] - Ly.s[0]) * h2), H = Ly.ch * (Ly.s[0] + (Ly.s[1] - Ly.s[0]) * h3); if (runner) { W = Ly.cw * .94; H = 1.5; } if (tall) { const t = Math.min(W, Ly.ch * .9); H = Math.min(Ly.ch * .92, W); W = t * .72; }
      const lx = x + Ly.ox - ix * Ly.cw - (Ly.cw - W) * (.3 + .4 * h), ly = y + Ly.oy - iy * Ly.ch - (Ly.ch - H) * (.3 + .4 * h2);
      if (lx < 0 || ly < 0 || lx > W || ly > H) continue;
      if (paintRug(lx, ly, W, H, runner ? (h3 < .07 ? 5 : 2) : Math.floor(hash(ix * 3, iy * 7 + Ly.k) * 8), PALS[Math.floor(hash(ix * 11 + Ly.k, iy) * PALS.length)], o)) return true; }
    return false; };
  const herringbone = (x, y, o, m) => { const u = x + y, v = x - y, k = Math.floor(u / .5), w = fr(v / 1.2 + (k & 1) * .5); o.m = m; o.s = .45 + .2 * hash(k, Math.floor(v / 1.2 + (k & 1) * .5)) + (o.hp - .5) * .05; if (fr(u / .5) < .1 || w < .06) o.s *= .6; };

  LW.Themes.reg('carpets', { portal: '#ecc458',
    ramps: Object.assign({}, WOOL, {
      wood: ['#1e1008', '#2e1a0e', '#422616', '#58341e', '#704628', '#8a5a34'],
      plaster: ['#4a3a28', '#6a543a', '#8a7050', '#a88c68', '#c4a882', '#dcc49e'],
      brass: ['#3a2406', '#6a4410', '#9a6a1c', '#c8942c', '#f0c860'],
      pool: ['#04121a', '#0a2230', '#123646', '#1c4e5e', '#2a6c78', '#4a9498', '#86c4bc'],   // the courtyard fountain
      dark: DARK }),
    ambient: '#f0dcc0', bg: '#06040a', fogCol: '#2a1a10', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2.4, void: () => 2.4, low: (x, y, c) => .55 + .12 * Math.abs(Math.sin((x + y) * 9.4)), pit: () => -.3, rock: (x, y, c) => Math.hypot(x - c.ix - .5, y - c.iy - .5) < .34 ? .5 : 0 },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'path': if (!floorRug(x, y, o)) { herringbone(x, y, o, 'wood'); o.s += .1; } break;
        case 'floor': herringbone(x, y, o, 'wood'); o.s += .14; break;
        case 'wall': if (c.dist <= 1) { o.m = 'wood'; o.s = .55 + (fr((x + y) * 2) < .15 ? -.15 : 0); } else { o.m = 'dark'; o.s = .4; } break;   // the rail beams
        case 'low': { const k = Math.floor((x + y) * 1.5), P = PALS[Math.floor(hash(k, c.ix) * PALS.length)]; o.m = P[Math.floor(fr((x - y) * .7) * 3)]; o.s = .4 + .35 * Math.abs(Math.sin((x + y) * 9.4)); break; }   // rolled rugs from above
        case 'rock': o.m = 'brass'; o.s = .55 + .3 * (1 - Math.hypot(x - c.ix - .5, y - c.iy - .5) / .34); break;   // round brass tea tables
        case 'pit': { Pat.water(x, y, o, 'pool'); const r = Math.hypot(fr(x / 2) * 2 - 1, fr(y / 2) * 2 - 1); if (Math.abs(r - .5) < .05) o.s += .25; if (vn(x * 4 + 9, y * 4) > .84) { o.m = 'brass'; o.s = .4 + .4 * o.hp; } break; }   // a sunken tiled fountain: ripple rings, marigolds floating
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { const P = PALS[Math.floor(hash(Math.floor(u * 1.5), c.iy + c.ix) * PALS.length)], r = Math.hypot(fr(u * 1.5) - .5, (z % .33) / .33 - .5);
        o.m = r < .15 ? P[3] : P[r < .3 ? 1 : 0]; o.s = .45 + .25 * Math.sin(r * 18) * .5; return; }   // roll ends: spirals of wool
      if (kind === 'rock') { o.m = 'wood'; o.s = .45; if (z > o.hh - .08) { o.m = 'brass'; o.s = .7; } return; }
      if (kind === 'pit') { if (z > -.06) { o.m = 'brass'; o.s = .7; return; } const P = PALS[Math.floor(hash(Math.floor(u * 3), 7) * PALS.length)]; o.m = P[Math.floor(fr(u * 3) * 3)]; o.s = .35 + .2 * Math.abs(Math.sin(u * 9.4)) - (z < -.18 ? .15 : 0); return; }   // a brass lip, a band of zellige tiles
      // walls + display rails: a carpet hung every 2.4 tiles from a brass rail, plaster between
      const top = o.hh - .32, PW = 2.4, k = Math.floor(u / PW), a = fr(u / PW) * PW - .2, b = top - z;
      o.m = 'plaster'; o.s = .55 + .08 * vn(u * 2, z * 3); if (z < .14) { o.m = 'wood'; o.s = .4; }
      if (z > top && z < top + .09) { o.m = 'brass'; o.s = .65 + (fr(u * 4) < .2 ? .2 : 0); return; }
      if (a >= 0 && a <= 2 && b >= 0 && b <= top - .2) { const sd = hash(k * 5 + o.f, c.ix * 3 + c.iy); if (paintRug(a, b, 2, top - .2, Math.floor(sd * 8), PALS[Math.floor(hash(k, c.iy * 7 + c.ix + o.f) * PALS.length)], o)) { o.s *= .92; return; } }
      if (Math.abs(a - 1) < .05 && b < 0 && b > -.2) { o.m = 'brass'; o.s = .8; }
    },
    beams: { col: '#fff0d0', chance: .5, reach: 2.4, alpha: .1 },
    props: [
      { spr: ['prop_rug_roll', 'prop_rug_stand', 'prop_rug_pile'], on: 'floor', near: 'wall', density: .045, r: .4 },
      { spr: 'prop_rug_pile', on: 'path', near: 'wall', density: .012, r: .4 },
      { spr: 'prop_lantern_brass', on: ['floor', 'path'], near: 'wall', density: .014, light: ['#ffc060', 34, .5] },
      { spr: ['prop_samovar', 'prop_cushions'], on: 'path', density: .006, r: .3 },
    ],
    weather: { kind: 'mote', cols: ['#f0d8a8', '#c8a878'], rate: 3 },
    mini: { floor: '#58341e', path: '#962020', wall: '#a88c68', pit: '#120a08' },
  });

  // ================================================================================================ ESPORTS ARENA
  // finals night: a dark polished floor with LED seams, a lit runway, walls of LED ribbon boards and jumbotrons, team-coloured
  // seating, rows of PC desks in the practice booths
  const SCR = { scrG: ['#04120c', '#0c2a18', '#1a4a24', '#2e6e34', '#5aa048', '#a8d870'], scrP: ['#10042a', '#2a0c5a', '#4a1a8a', '#7a3ac0', '#b878f0', '#f0c8ff'] };
  // a jumbotron image at screen-local (a, b) 0..1, kind k
  const jumbo = (a, b, k, o) => {
    if (k === 0) { const lane = Math.min(Math.abs(a - b), Math.abs(a - (1 - b)), Math.abs(b - .5) * 2 * (Math.abs(a - .5) < .45 ? 1 : 9));   // a MOBA minimap: lanes, the two bases
      if (Math.hypot(a - .1, b - .88) < .1) return set(o, 'ledR', .75); if (Math.hypot(a - .9, b - .12) < .1) return set(o, 'ledB', .75);
      if (lane < .035) return set(o, 'scrG', .85); if (Math.abs(a + b - 1) < .05 && fr(a * 6) < .5) return set(o, 'ledB', .55); return set(o, 'scrG', .25 + .15 * vn(a * 6, b * 6)); }
    if (k === 1) { const s = 'RED 2:1 BLU', px = .07, w = textW(s, px); if (ink(s, a, b, .5 - w / 2, .4, px)) return set(o, a < .45 ? 'ledR' : a > .6 ? 'ledB' : 'scrP', .95);   // the series score
      return set(o, 'scrP', .18 + (b > .8 ? .2 : 0)); }
    if (k === 2) { const hd = Math.hypot(a - .5, b - .6) < .17, sh = Math.hypot((a - .5) * .8, b + .05) < .32; if (hd || sh) return set(o, 'scrP', hd ? .55 : .45);   // the player cam
      return set(o, 'scrP', .15 + .25 * b); }
    const s = 'GG', px = .14, w = textW(s, px); if (ink(s, a, b, .5 - w / 2, .2, px)) return set(o, 'ledG', .95); set(o, 'scrG', .12 + .1 * fr((a + b) * 8)); };
  LW.Jumbo = jumbo;
  LW.Themes.reg('esports', { portal: '#40e8f0',
    ramps: Object.assign({
      floor: ['#07080e', '#0c0e18', '#121624', '#1a2032', '#242c44', '#323c58'],
      metal: ['#14161c', '#22262e', '#363c48', '#525a68', '#7a8494', '#b0bac8'],
      run: ['#3a4050', '#5a6274', '#808a9c', '#aab4c4', '#d4dce8', '#f4f8ff'],
      ledB: ['#061a3a', '#0e3c8a', '#1e6ae0', '#58a8ff', '#a8d8ff', '#e8f6ff'], ledR: ['#3a0610', '#8a1024', '#e0203a', '#ff6078', '#ffb0bc', '#fff0f2'],
      ledG: ['#0a2a10', '#1a6a2a', '#30c050', '#80f090', '#d8ffd8'], neon: ['#20083a', '#5a1a9a', '#a040f0', '#d890ff', '#f8e0ff'],
      seatR: ['#24060c', '#440c16', '#6a1420', '#902030', '#b83040'], seatB: ['#060e24', '#0c1a44', '#16306a', '#224890', '#3460b8'],
      dark: DARK }, SCR),
    emissive: ['ledB', 'ledR', 'ledG', 'neon', 'scrG', 'scrP'],
    ambient: '#7c7ca8', bg: '#030308', fogCol: '#0a0a1c', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2.4, void: () => 2.4, low: (x, y, c) => { const v = fr(y + x * .0001); return .32 + (Math.abs(fr((x + y) * .5) - .5) < .12 ? .26 : 0); }, pit: () => -.3,
      rock: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5; if (Math.abs(u) > .44 || Math.abs(v) > .36) return 0; return v < -.22 && Math.abs(u) < .36 ? .98 : .55; } },   // a PC desk: monitor at the back
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.tiles(x, y, o, 'floor', null, 2); o.s = .38 + .14 * hash(Math.floor(x / 2), Math.floor(y / 2)) + (o.hp - .5) * .04;
          if (fr(x / 4) < .025 || fr(y / 4) < .025) set(o, fr((x + y) / 16) < .5 ? 'ledB' : 'neon', .45); break;   // LED seams every 4 tiles
        case 'path': { const fx = x - c.ix, fy = y - c.iy, s = c.same, e = .1;   // the runway: polished light panels, LED edges, chevrons
          const edge = (fx < e && !(s & 1)) || (fy < e && !(s & 2)) || (fx > 1 - e && !(s & 4)) || (fy > 1 - e && !(s & 8));
          if (edge) { set(o, fr((x + y) * 2) < .5 ? 'ledB' : 'ledR', .75); break; } set(o, 'run', .62 + .1 * vn(x * 2, y * 2)); if (Math.abs(fr(y * .8) - .5 - Math.abs(fx - .5) * .6) < .06) o.s = .9; break; }
        case 'wall': if (c.dist <= 1) set(o, 'metal', .45); else { set(o, 'dark', .5); if (fr(x / 3) < .06 && fr(y / 3) < .5) set(o, 'metal', .35); } break;   // ceiling truss
        case 'low': { const team = Math.floor((c.ix + c.iy) / 5) & 1, back = Math.abs(fr((x + y) * .5) - .5) < .12; set(o, team ? 'seatB' : 'seatR', back ? .7 : .5); if (fr((x - y) * 1.4) < .1) o.s *= .6; break; }   // stadium seats
        case 'rock': { const u = x - c.ix - .5, v = y - c.iy - .5; if (v < -.22) { set(o, 'dark', .6); break; } set(o, 'metal', .5); if (Math.abs(v - .08) < .07 && Math.abs(u) < .3) set(o, fr(u * 4 + c.ix) < .5 ? 'neon' : 'ledB', .7); break; }   // desk, RGB keyboard
        case 'pit': set(o, 'floor', .15 + .25 * vn(x * 2, y * 2)); if (fr(x * 2) < .05 || fr(y * 2) < .05) set(o, (Math.floor(x * 2) + Math.floor(y * 2)) & 1 ? 'ledB' : 'neon', .45 + .15 * vn(x, y)); else if (vn(x * 3 + 5, y * 3) > .8) set(o, 'metal', .3); break;   // the sunken LED stage pit, cable runs
        default: set(o, 'dark', .3);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { set(o, 'metal', .3 + (fr(u * 2) < .1 ? .2 : 0) + .1 * vn(u * 3, z * 6)); if (z > -.06) set(o, 'ledB', .7); return; }   // truss walls, an LED edge strip
      if (kind === 'low') { set(o, Math.floor((c.ix + c.iy) / 5) & 1 ? 'seatB' : 'seatR', .32 + z * .4); return; }
      if (kind === 'rock') { if (z > .58 && o.f === 1) { const a = fr(u + .5), b = (z - .58) / .38; if (a > .16 && a < .84 && b > .1 && b < .9) { jumbo((a - .16) / .68, b, (hash(c.ix, c.iy) * 4) | 0, o); o.raw = 1; return; } }   // the monitor
        set(o, 'metal', .35 + (z > .48 && z < .55 ? .3 : 0)); if (z < .5 && Math.abs(z - .25) < .03) set(o, 'neon', .7); return; }
      const PW = 8, k = Math.floor(u / PW), pu = fr(u / PW) * PW, team = (k + c.ix + c.iy) & 1, hh = o.hh;
      set(o, 'metal', .3 + .05 * vn(u * 2, z * 4)); if (fr(u / 1.6) < .04) o.s = .2;   // padded acoustic panels
      if (z > .5 && z < .74) { const s = team ? 'BLUE SIDE' : 'RED SIDE', px = .045, w = textW(s, px), a0 = fr(u / 4) * 4;
        set(o, 'dark', .4); if (ink(s, a0, z, 2 - w / 2, .55, px)) set(o, team ? 'ledB' : 'ledR', .9); else if (Math.abs(z - .52) < .02 || Math.abs(z - .72) < .02) set(o, team ? 'ledB' : 'ledR', .55); return; }   // the LED ribbon board
      if (o.f === 1 && pu > 1 && pu < 7 && z > 1 && z < hh - .25) { const a = (pu - 1) / 6, b = (z - 1) / (hh - 1.25);
        if (a < .02 || a > .98 || b < .03 || b > .97) { set(o, 'metal', .7); return; } jumbo(a, b, (hash(k, c.iy * 3 + c.ix) * 4) | 0, o); o.raw = 1; return; }   // a jumbotron
      if (z > hh - .14) set(o, 'neon', .55);
    },
    lights: { path: ['#58a8ff', 30, .22, .25] },
    props: [
      { spr: ['prop_es_bannerR', 'prop_es_bannerB'], on: 'floor', near: 'wall', density: .02, r: .3 },
      { spr: 'prop_es_light', on: 'floor', near: 'wall', density: .012, light: ['#d0e0ff', 44, .42] },
      { spr: 'prop_es_camera', on: 'floor', density: .004, r: .35 },
      { spr: 'prop_es_fridge', on: 'floor', near: 'wall', density: .008, r: .35, light: ['#40e8f0', 30, .45] },
      { spr: 'prop_es_merch', on: 'floor', near: 'wall', density: .006, r: .45 },
    ],
    weather: { kind: 'mote', cols: ['#a040f0', '#58a8ff', '#ff6078'], rate: 3 },
    mini: { floor: '#1a2032', path: '#d4dce8', wall: '#363c48', pit: '#07080e' },
  });

  // ================================================================================================ MAHJONG PARLOUR
  // an all-night autotable cafe: red carpet with a gold cloud lattice, black-lacquer wainscot, walls of giant tiles, glowing shoji,
  // neon signs; every table a green-felt autotable with its four walls of tiles and four chairs
  const bigTile = (a, b, suit, n, o) => {   // a giant tile face (a, b 0..1): pin = dots, sou = bamboo sticks, man = red character blocks
    if (a < .07 || a > .93 || b < .05 || b > .95) return set(o, 'tback', .6); if (a < .12 || b < .1) return set(o, 'ivory', .95);
    if (suit === 0) { const cols = n > 4 ? 3 : 2, rows = n > 4 ? 3 : 2, u = fr(a * cols) - .5, v = fr(b * rows) - .5, r = Math.hypot(u * 1.4, v * 1.1);
      if (r < .32 && r > .18) return set(o, (Math.floor(a * cols) + Math.floor(b * rows)) & 1 ? 'inkR' : 'inkB', .6); if (r < .1) return set(o, 'inkG', .6); }
    else if (suit === 1) { const u = fr(a * 3) - .5; if (Math.abs(u) < .1 && fr(b * 2.4) > .12) return set(o, 'inkG', .55 + (fr(b * 2.4) < .2 ? .2 : 0)); }
    else { if (b > .5 && b < .58 && a > .25 && a < .75) return set(o, 'inkB', .4); if (b < .45 && b > .14 && (Math.abs(a - .5) < .06 || (b > .2 && b < .26) || (b > .32 && b < .38)) && a > .22 && a < .78) return set(o, 'inkR', .6); }
    set(o, 'ivory', .82 - b * .1); };
  LW.Themes.reg('mahjong', { portal: '#ff4880',
    ramps: {
      carp: ['#1c0406', '#30080c', '#480c12', '#64141a', '#801e22', '#9c2c2a'],
      wood: ['#1a0e06', '#2a160a', '#3e2210', '#563218', '#704420', '#8c582c'],
      felt: ['#03160a', '#072a12', '#0e401e', '#17582a', '#227238', '#348c4a'],
      ivory: ['#6a6250', '#9a9078', '#c4baa0', '#e2d8c0', '#f4eedc', '#fffcf0'],
      tback: ['#062c18', '#0e4824', '#186434', '#268448', '#3aa460'],
      inkR: ['#4a0606', '#8a0e0e', '#d01c1c', '#ff5040'], inkG: ['#063a10', '#0e6420', '#1a9030', '#40c058'], inkB: ['#0a1650', '#1a2c8a', '#2c48c8', '#6080f0'],
      lacq: ['#080406', '#120a0c', '#1e1214', '#2c1c1e', '#3e2a2a'],
      red: ['#2a0406', '#500a0c', '#801014', '#b01c1c', '#d83a2c'],
      gold: ['#3a2406', '#6a4410', '#9a6a1c', '#c8942c', '#f0c860', '#fff0a8'],
      paper: ['#5a3c18', '#9a7438', '#d0a860', '#f0d498', '#fff0c8'],
      neon: ['#3a0614', '#8a1038', '#e0206a', '#ff6aa0', '#ffd0e4'], neonC: ['#063a40', '#0e7a8a', '#20c8e0', '#80f0ff', '#e0fcff'],
      dark: DARK },
    emissive: ['paper', 'neon', 'neonC'],
    ambient: '#c09080', bg: '#060306', fogCol: '#1c0a0c', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2.3, void: () => 2.3, low: () => .5, pit: () => -.3,
      // an AUTOTABLE in one cell: the square table, its raised walls of tiles, four chairs at the sides
      rock: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5, au = Math.abs(u), av = Math.abs(v), m = Math.max(au, av);
        if (m < .34) return m > .21 && m < .28 ? .64 : .54; if ((au < .12 && av > .37 && av < .48) || (av < .12 && au > .37 && au < .48)) return .32; return 0; } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { const u = fr((x + y) / 2), v = fr((x - y) / 2), lat = Math.abs(u - .5) < .03 || Math.abs(v - .5) < .03, cl = Math.hypot(fr(x / 2) - .5, fr(y / 2) - .5);   // red carpet, gold lattice + cloud roundels
          set(o, 'carp', .5 + .06 * vn(x * 3, y * 3) + (o.hp - .5) * .05); if (lat) set(o, 'gold', .35); else if (cl < .14 && cl > .09) set(o, 'gold', .42); break; }
        case 'path': Pat.planks(x * 1.3, y * 1.3, o, 'wood'); o.s += .12; { const fx = x - c.ix, fy = y - c.iy, s = c.same; if ((fx < .08 && !(s & 1)) || (fy < .08 && !(s & 2)) || (fx > .92 && !(s & 4)) || (fy > .92 && !(s & 8))) set(o, 'gold', .5); } break;
        case 'wall': if (c.dist <= 1) set(o, 'red', .5); else { set(o, 'lacq', .45); if (Math.hypot(fr(x / 3) - .5, fr(y / 3) - .5) < .12) set(o, 'paper', .7); } break;   // ceiling lanterns
        case 'low': set(o, 'lacq', .6); { const fx = x - c.ix, fy = y - c.iy; if (fx < .08 || fy < .08 || fx > .92 || fy > .92) set(o, 'gold', .6); } break;   // bar counters
        case 'rock': { const u = x - c.ix - .5, v = y - c.iy - .5, m = Math.max(Math.abs(u), Math.abs(v));
          if (m >= .34) { set(o, 'red', .6); break; }   // chairs
          if (m > .28) { set(o, m > .31 ? 'gold' : 'lacq', m > .31 ? .6 : .5); break; }   // the rim
          if (m > .21) { const along = Math.abs(u) > Math.abs(v) ? v : u; set(o, fr(along * 16) < .3 ? 'tback' : 'ivory', .8); break; }   // the four walls of tiles
          if (m < .06) { set(o, 'gold', .8); break; } set(o, 'felt', .72 + .06 * vn(x * 5, y * 5)); break; }   // the felt + the dice well
        case 'pit': Pat.water(x, y, o, 'tback'); o.s *= .7; { const kx = Math.floor(x * 1.3), ky = Math.floor(y * 1.3), h = hash(kx, ky), fx = fr(x * 1.3) - .5, fy = fr(y * 1.3) - .5;   // koi pond: jade water, koi gliding
            if (h > .78 && Math.abs(fx * .6 + fy * .8) < .07 && Math.abs(fx * .8 - fy * .6) < .2) set(o, h > .9 ? 'gold' : 'red', .55 + .3 * (Math.abs(fx * .8 - fy * .6) < .08 ? 1 : 0)); } break;
        default: set(o, 'dark', .3);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { set(o, 'lacq', .45); if (z > o.hh - .07) set(o, 'gold', .7); if (Math.abs(z - .25) < .03) set(o, 'red', .6); return; }
      if (kind === 'pit') { set(o, 'lacq', .4 + (fr(u * 2) < .08 ? -.15 : 0)); if (z > -.06) set(o, 'gold', .65); return; }   // lacquered pond rim
      if (kind === 'rock') { if (z > .54) { set(o, fr(u * 16) < .3 ? 'tback' : 'ivory', .85); return; } if (z > .3) { set(o, 'lacq', .5); if (z > .5) set(o, 'gold', .65); return; } set(o, (c.ix + c.iy) & 1 ? 'red' : 'lacq', .4); return; }
      const hh = o.hh, PW = 5.5, k = Math.floor(u / PW), pu = fr(u / PW) * PW, kind2 = (hash(k, c.iy * 5 + c.ix) * 6) | 0;
      if (z < .72) { set(o, 'lacq', .4 + .05 * vn(u * 3, z * 3)); if (fr(u / 1.1) < .05) o.s = .25; if (z > .66) set(o, 'gold', .65); return; }   // black-lacquer wainscot, gold rail
      if (z > hh - .22) { set(o, 'red', .5); if (Math.abs(z - (hh - .11)) < .03 && fr(u * 2) < .3) set(o, 'gold', .7); return; }   // the red eave
      set(o, 'red', .32 + .04 * vn(u * 2, z * 2));
      if (pu > 5.1) { set(o, 'red', .55 + .2 * -(fr(u * 4) - .5)); return; }   // lacquer pillar
      if (kind2 === 0) {   // a neon sign
        const s = ['MAHJONG', 'RIICHI!', '24H', 'TSUMO', 'RON!', 'YAKUMAN'][(hash(k + 3, c.ix) * 6) | 0], px = .08, w = textW(s, px);
        if (pu > .3 && pu < 4.8 && z > 1 && z < 1.75) { set(o, 'dark', .3); if (ink(s, pu, z, 2.55 - w / 2, 1.18, px)) { set(o, k & 1 ? 'neonC' : 'neon', .9); o.raw = 1; } else if (pu < .36 || pu > 4.74 || z < 1.04 || z > 1.71) set(o, k & 1 ? 'neonC' : 'neon', .55); }
        return; }
      if (kind2 < 4) {   // a band of giant tiles
        const tw = .62, i = Math.floor((pu - .3) / (tw + .08)), tu = (pu - .3) - i * (tw + .08); if (i >= 0 && i < 6 && tu < tw && z > .95 && z < 1.85) { bigTile(tu / tw, 1 - (z - .95) / .9, (k + i) % 3, 1 + ((k * 7 + i * 3) % 9), o); return; }
        return; }
      // glowing shoji: a paper screen in a dark lattice
      if (pu > .3 && pu < 4.8 && z > .85 && z < hh - .34) { const lu = fr((pu - .3) / .45), lz = fr((z - .85) / .3); set(o, 'paper', .7 + .1 * vn(u * 2, z)); if (lu < .1 || lz < .1) set(o, 'lacq', .35); else o.raw = 1; }
    },
    props: [
      { spr: 'prop_mj_lantern', on: 'floor', near: 'wall', density: .018, light: ['#ff7040', 36, .5] },
      { spr: ['prop_mj_cat', 'prop_mj_bamboo'], on: 'floor', near: 'wall', density: .014, r: .25 },
      { spr: ['prop_mj_board', 'prop_mj_vend'], on: 'floor', near: 'wall', density: .008, r: .35 },
    ],
    weather: { kind: 'mote', cols: ['#ffd0a0', '#ff8060'], rate: 2 },
    mini: { floor: '#64141a', path: '#704420', wall: '#b01c1c', pit: '#080406' },
  });
})();
