// Lanternwitch — MAP-ONLY signature themes, batch 3d (js/data/maps.js AREA_DEFS; templates js/data/mapdefs_signature3.js,
// props js/art/sprites_signature3.js):
//   amberfall      THE AMBERFALL BLUFFS    cracked pale sandstone knolls under golden grass, wind-bent grey trees in gold leaf, deep blue water
//   brassworks     THE BRASSWORKS          verdigris pipes riveted in rows, copper filigree knotwork, black-teal channels, chains, anchors
//   confectionery  THE CONFECTIONERY       layer cakes dripping frosting, chocolate-bar floors, candy-cane poles, rivers of melted chocolate
//   celestial      THE CELESTIAL TEMPLE    a gothic temple half in gold (the sun's side) and half in violet (the moon's), spires, a starry abyss
//   circuit        THE CIRCUIT BOARD       green board etched with traces and pads, black chips, grey riveted blocks, live current below
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, clamp = LW.clamp, fr = v => v - Math.floor(v);
  const set = (o, m, s) => { o.m = m; o.s = s; };
  const DARK = ['#04050a', '#08090f', '#0e1018', '#161a24'];
  // voronoi plates: nearest + second-nearest feature point -> V.e (distance to the plate's edge), V.id, V.dx/dy (offset from its centre)
  const V = { e: 0, id: 0, dx: 0, dy: 0, d: 0 };
  // (2x2: the 4 feature points round the quadrant the point is in - with jitter <= .9 that is nearly always the true nearest pair,
  //  and it is ~2x cheaper than 3x3; these run once per pixel of an 8-megapixel bake)
  const vor = (x, y, jit = .8) => { const ix = Math.floor(x), iy = Math.floor(y), ox = x - ix < .5 ? -1 : 0, oy = y - iy < .5 ? -1 : 0; let d1 = 9, d2 = 9;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const X = ix + ox + i, Y = iy + oy + j, cx = X + .5 + (hash(X, Y) - .5) * jit, cy = Y + .5 + (hash(X + 17, Y + 31) - .5) * jit, d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      if (d < d1) { d2 = d1; d1 = d; V.id = hash(X + 5, Y + 3); V.dx = x - cx; V.dy = y - cy; } else if (d < d2) d2 = d; }
    V.d = Math.sqrt(d1); V.e = Math.sqrt(d2) - V.d; return V; };
  // a 5-pointed star of radius R at offset (dx, dy) from its centre
  const star = (dx, dy, R) => { const r = Math.hypot(dx, dy); if (r > R) return false; const a = Math.atan2(dy, dx) + 1.5708; return r < R * (.42 + .58 * Math.pow(Math.abs(Math.cos(a * 2.5)), 4)); };

  // ================================================================================================ THE AMBERFALL BLUFFS
  // sandstone: big irregular plates with dark seams, each lit from the upper left (the knolls of the old picture)
  const sandPlates = (x, y, o, sc, base) => { vor(x * sc, y * sc, .9); set(o, 'sand', base + .22 * V.id - V.dx * .35 - V.dy * .1 + (o.hp - .5) * .05);
    if (V.e < .07) o.s = .12; else if (V.e < .15) o.s -= .16; };
  // fallen leaves: little gold flecks in the grass
  const leafAt = (x, y, dens) => { const X = x * 5, Y = y * 5, ix = Math.floor(X), iy = Math.floor(Y); if (hash(ix * 3 + 1, iy * 5 + 2) > dens) return 0; const dx = X - ix - .5, dy = Y - iy - .5; return dx * dx + dy * dy * 2 < .1 ? 1 + (dx + dy < 0 ? 1 : 0) : 0; };
  LW.Themes.reg('amberfall', { portal: '#ffc040',
    ramps: {
      sand: ['#3a2410', '#5e3e18', '#86622a', '#aa8638', '#ccaa52', '#e4cc78', '#f6e6a4', '#fff6cc'],
      gold: ['#4a2004', '#7a3e06', '#b06a10', '#e09a1c', '#f6c23a', '#ffe27a'],
      grass: ['#5a2a04', '#8a4a08', '#b8700e', '#dc9618', '#f0b628', '#fcd450'],
      water: ['#0a1244', '#121e6a', '#1c2e98', '#2a44c4', '#4062e4', '#7a96f4'],
      stone: ['#24242a', '#3c3c46', '#5a5a66', '#7c7c8a', '#a0a0ae', '#c4c4d0'],
      dark: DARK },
    ambient: '#f2e2cc', bg: '#05040a', fogCol: '#2a1a08', blend: .6, frontScale: .45, smooth: { rock: true }, elevTint: .05,
    hgt: { wall: (x, y, c) => (1.75 + .45 * vn(x * .45 + 3, y * .45 + 1) + .08 * Math.min(3, c.dist)) * (.4 + .6 * Pat.edge(x, y, c, .5)), void: (x, y) => 1.9 + .45 * vn(x * .45 + 3, y * .45 + 1),
      low: (x, y, c) => { const u = fr(x * 1.5), v = fr(y * 1.5); return .62 + (u < .06 || v < .06 ? -.08 : 0); }, pit: () => -.45,
      rock: (x, y, c) => { const u = x - c.ix - .5 - (c.h2 - .5) * .1, v = y - c.iy - .5, d = Math.hypot(u, v), R = .36 + .06 * c.h; return d < R ? 1.5 * Math.pow(1 - d / R, .75) * (.85 + .3 * c.h3) : 0; } },   // a flame-shaped golden shrub
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { Pat.grass(x * 1.5, y * 1.5, o, 'grass'); o.s = .22 + .45 * o.s;   // a meadow of golden grass, leaf litter; bare sandstone in patches
          if (vn(x * .6 + 4, y * .6 + 1) > .64) sandPlates(x, y, o, 1.2, .42); const l = leafAt(x, y, .14 + (c.dist <= 1 ? .2 : 0)); if (l) set(o, 'gold', l > 1 ? .9 : .6); break; }
        case 'path': sandPlates(x, y, o, 1.3, .55); if (leafAt(x, y, .06)) set(o, 'gold', .7); break;
        case 'wall': case 'void': { const sl = Pat.slope(x, y);   // the bluffs: golden grass on the crowns, pale cracked sandstone where they fall away steeply
          if (sl > .95 || (sl > .8 && vn(x * 2, y * 2) > .45)) { Pat.grass(x * 2, y * 2, o, 'grass'); o.s = .35 + .35 * o.s + .3 * (sl - .9); const l = leafAt(x, y, .2); if (l) set(o, 'gold', .75); }
          else sandPlates(x, y, o, 1, .3 + .35 * sl); if (kind === 'void') o.s *= .7; break; }
        case 'low': { const u = fr(x * 1.5), v = fr(y * 1.5); set(o, 'stone', .55 + .2 * hash(Math.floor(x * 1.5), Math.floor(y * 1.5)) + (o.hp - .5) * .08); if (u < .06 || v < .06) o.s = .3; Pat.cracks(x, y, o, .6); break; }
        case 'rock': { set(o, 'gold', clamp(.15 + .6 * Pat.slope(x, y) * .7, 0, 1)); const X = x * 6, Y = y * 6; if (hash(Math.floor(X), Math.floor(Y)) > .82) o.s += .2; break; }   // leaf clusters catching the light
        case 'pit': Pat.water(x, y, o, 'water'); if (o.hp > .985) set(o, 'water', 1); break;
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { sandPlates(u, z * 1.4, o, 1.3, .3); if (z > -.1) set(o, 'water', .6); return; }
      if (kind === 'low') { const r = Math.floor(z * 1.6), fu = fr(u * .8 + (r & 1) * .5); set(o, 'stone', .5 + .2 * hash(Math.floor(u * .8 + (r & 1) * .5), r)); if (fu < .05 || fr(z * 1.6) < .08) o.s = .28; return; }
      if (kind === 'rock') { set(o, 'gold', .4 + .4 * (.5 - Pat.lat(c, o))); return; }
      // the bluffs: cracked sandstone; a lip of golden grass hangs over the top in ragged tufts
      sandPlates(u, z * 1.3, o, 1.1, .4); o.s += .1 * (.5 - Pat.lat(c, o));
      const lip = .12 + .22 * vn(u * 3.1 + c.ix, 7) + (hash(Math.floor(u * 9), 3) > .7 ? .12 : 0);
      if (z > o.hh - lip) { Pat.grass(u * 2, z * 2, o, 'grass'); o.s = .45 + .3 * o.s; if (z > o.hh - .05) set(o, 'gold', .75); } else if (z < .1) o.s *= .7;
    },
    props: [
      { spr: 'prop_af_tree', on: 'floor', near: 'wall', density: .014, r: .35 },
      { spr: 'prop_af_tree', on: 'wall', density: .035, bake: true, minDist: 1, maxDist: 4 },
      { spr: 'prop_af_bush', on: 'floor', near: 'wall', density: .02, r: .25 },
      { spr: 'prop_af_bush', on: 'wall', density: .04, bake: true, minDist: 1, maxDist: 5 },
      { spr: 'prop_af_steel', on: 'floor', near: 'wall', density: .005, r: .35 },
      { spr: 'prop_af_tower', on: 'wall', density: .004, bake: true, minDist: 2, maxDist: 4 },
      { spr: 'prop_af_boat', on: 'pit', density: .006, bake: true },
    ],
    railing: { over: ['pit'], style: 'rail', cols: ['#36363c', '#7c7c8a', '#b0b0bc'] },   // the old chain-link fence along the water
    sparkle: { ramp: 'water', col: '#c0d0ff', density: .01 },
    weather: { kind: 'leaf', cols: ['#f6c23a', '#e09a1c', '#ffe27a', '#b06a10'], rate: 5 },
    mini: { floor: '#966018', path: '#ccaa52', wall: '#e4cc78', pit: '#2a44c4' },
  });

  // ================================================================================================ THE BRASSWORKS
  // copper knotwork: two crossing wave families -> raised ridges with dark gaps (the filigree panels of the old picture)
  const knot = (x, y) => Math.abs(Math.sin((x + y) * 3.1416) + Math.sin((x - y) * 3.1416 + 1.2) * .9);
  const filigree = (x, y, o) => { const k = knot(x, y); if (k < .3) set(o, 'copper', .62 - k); else if (k < .55) set(o, 'copper', .28); else set(o, 'verd', .14 + .08 * vn(x * 3, y * 3)); };
  LW.Themes.reg('brassworks', { portal: '#6ad0a0',
    ramps: {
      verd: ['#0a1c18', '#14302a', '#1e463c', '#2c5e50', '#3e7866', '#56967e', '#78b49a', '#a6d4bc'],
      copper: ['#200a02', '#441806', '#6e2c0c', '#9a4418', '#c26228', '#e08a44', '#f4b878'],
      water: ['#010808', '#03100f', '#061a1a', '#0c2828', '#143838', '#1e4a48'],
      dark: DARK },
    ambient: '#c8dcd0', bg: '#030807', fogCol: '#0a1a16', blend: .2, frontScale: .4, smooth: {},
    hgt: { wall: (x, y, c) => 2.1 * (.6 + .4 * Math.sqrt(Pat.edge(x, y, c, .55))), void: () => 2.2,
      low: (x, y, c) => .85 * (.35 + .65 * Math.sqrt(Pat.edge(x, y, c, .5))), pit: () => -.4,
      rock: (x, y, c) => Pat.pillar(x, y, c, .3, 2.2, .4) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { const fx = fr(x), fy = fr(y); set(o, 'verd', .5 + .12 * hash(Math.floor(x), Math.floor(y)) + (o.hp - .5) * .05);   // riveted plates, hatched
          if (fr((x + y) * 3) < .5) o.s -= .08; if (fx < .05 || fy < .05) o.s = .22; else if (fx < .1 || fy < .1) o.s += .12;
          const rx = Math.min(fx, 1 - fx), ry = Math.min(fy, 1 - fy); if (rx < .16 && ry < .16 && (rx - .1) ** 2 + (ry - .1) ** 2 < .0016) o.s = .9; break; }
        case 'path': { const a = Math.abs(fr((x + y) * 1.6) - .5), b = Math.abs(fr((x - y) * 1.6) - .5);   // a copper grating over the dark
          if (a < .09 || b < .09) set(o, 'copper', .55 + (a < .04 || b < .04 ? .2 : 0)); else set(o, 'verd', .3 + .06 * vn(x * 3, y * 3)); break; }
        case 'wall': if (c.dist <= 1) { set(o, 'verd', clamp(.18 + .55 * Pat.slope(x, y) * .75, .05, 1)); if (hash(Math.floor(x * 4), Math.floor(y * 4)) > .9) o.s += .25; }   // the pipe run along the rim
          else filigree(x * 1.2, y * 1.2, o); break;
        case 'void': filigree(x * 1.2, y * 1.2, o); o.s *= .6; break;
        case 'low': set(o, 'verd', clamp(.2 + .55 * Pat.slope(x, y) * .75, .05, 1)); break;
        case 'rock': { const d = Math.hypot(x - c.ix - .5, y - c.iy - .5); set(o, d < .3 ? 'copper' : 'verd', d < .12 ? .8 : .55); break; }
        case 'pit': Pat.water(x, y, o, 'water'); o.s *= .85; break;
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) {
      const hh = o.hh;
      if (kind === 'pit') { set(o, 'verd', .28 + .1 * vn(u * 2, z * 4)); if (fr(u * 1.5) < .06) o.s = .15; return; }
      if (kind === 'low') { const b = Math.sin(Math.PI * clamp(z / Math.max(.1, hh), 0, 1)); set(o, 'verd', .25 + .5 * b); if (fr(u * .9) < .07) set(o, 'verd', .7 + .2 * b); return; }   // a big pipe, collars every metre
      if (kind === 'rock') { Pat.column(u, z, c, o, 'verd', .3, { base: .4, baseM: 'copper', cap: .3, capM: 'copper' }); if (fr(z * 1.5) < .08 && z > .4) set(o, 'copper', .65); return; }
      // the walls: two great verdigris pipes stacked, rivet rows along them, copper filigree between; a coupling every 6 tiles
      const pu = fr(u / 6) * 6; if (pu < .55) { const b = Math.cos((pu / .55 - .5) * Math.PI); set(o, 'verd', .25 + .5 * b); if (fr(z * 2) < .06) set(o, 'verd', .9); return; }
      for (const zc of [.5, 1.45]) { const d = (z - zc) / .36; if (Math.abs(d) < 1) { set(o, 'verd', .22 + .55 * Math.sqrt(1 - d * d) - d * .12); if (Math.abs(d + .45) < .1 && fr(u * 3) < .3) set(o, 'verd', .95); return; } }
      if (z > hh - .22) { set(o, 'verd', .6 - (hh - z) * .8); return; }
      filigree(u * 1.6, z * 1.6, o); o.s *= .9;
    },
    props: [
      { spr: 'prop_bs_wheel', on: 'floor', near: 'wall', density: .006, r: .4 },
      { spr: 'prop_bs_anchor', on: 'floor', near: 'wall', density: .005, r: .35 },
      { spr: 'prop_bs_valve', on: 'floor', near: 'wall', density: .012, r: .25 },
      { spr: 'prop_bs_gears', on: 'floor', density: .007, r: .3 },
    ],
    fx: [{ kind: 'liquid', max: 260, emit: [{ p: 'glint', rate: 6, cols: ['#78b49a', '#a6d4bc'], r: [1, 2.5], life: .9 }, { p: 'bubble', rate: 2, cols: ['#1e4a48', '#3e7866'], r: [1, 2], life: .8 }] },
      { kind: 'chains', density: .016, cols: ['#441806', '#9a4418', '#e08a44'], top: 3.6, len: [1.4, 2.4] }],
    railing: { over: ['pit'], style: 'rail', cols: ['#1e463c', '#56967e', '#a6d4bc'] },
    weather: { kind: 'mote', cols: ['#78b49a', '#3e7866'], rate: 2 },
    mini: { floor: '#3e7866', path: '#9a4418', wall: '#56967e', pit: '#0c2828' },
  });

  // ================================================================================================ THE CONFECTIONERY
  const sprinkle = (x, y, o, dens) => { const X = x * 7, Y = y * 7, ix = Math.floor(X), iy = Math.floor(Y), h = hash(ix * 5 + 3, iy * 3 + 1); if (h > dens) return;
    const dx = X - ix - .5, dy = Y - iy - .5, k = hash(ix + 9, iy + 4), al = k < .5; if ((al ? Math.abs(dy) < .14 && Math.abs(dx) < .36 : Math.abs(dx) < .14 && Math.abs(dy) < .36)) set(o, k < .3 ? 'candy' : k < .6 ? 'cream' : k < .8 ? 'mint' : 'lemon', .75); };
  const chocBar = (x, y, o, base) => { const fx = fr(x * 2), fy = fr(y * 2); set(o, 'choc', base); if (fx < .1 || fy < .1) o.s = base + .22; else if (fx > .9 || fy > .9) o.s = base - .2; else o.s += (o.hp - .5) * .04; };
  LW.Themes.reg('confectionery', { portal: '#ff90a0',
    ramps: {
      frost: ['#5a2a2a', '#8a4a46', '#b46e66', '#d8968a', '#f0bcae', '#ffdcd0', '#fff4ee'],
      choc: ['#1e0a04', '#341408', '#4e200e', '#6a3016', '#88441e', '#a65e2e', '#c47e48'],
      sponge: ['#6a3a1c', '#8e5428', '#b07438', '#cc944e', '#e4b46a', '#f4d08c'],
      candy: ['#5a0a0e', '#9a141a', '#d42828', '#f04a40', '#ff8070'],
      cream: ['#c8a898', '#e8d0c4', '#fff0e8', '#ffffff'],
      mint: ['#4a8a6a', '#7ac8a0', '#b0f0d0'], lemon: ['#c89a30', '#f8d860', '#fff4a0'],
      dark: ['#0c0403', '#160806', '#200c08', '#2a120c'] },
    ambient: '#ffe8e0', bg: '#0a0302', fogCol: '#2a100a', blend: .4, frontScale: .4, smooth: {},
    hgt: { wall: (x, y, c) => 1.85 + .1 * c.h + (c.dist <= 1 ? .1 * Math.max(0, Math.sin(x * 9) * Math.sin(y * 9)) : 0), void: () => 2,
      low: (x, y) => { const fx = fr(x * 2), fy = fr(y * 2); return .55 + (fx < .1 || fy < .1 || fx > .9 || fy > .9 ? -.05 : 0); }, pit: () => -.35,
      rock: (x, y, c) => Pat.pillar(x, y, c, .2, 2.3, 0) },   // a candy-cane pole
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': set(o, 'frost', .58 + .1 * vn(x * 1.4, y * 1.4) + .05 * Math.sin((x * .7 + vn(x, y) * 2) * 6) + (o.hp - .5) * .04); sprinkle(x, y, o, .2); break;   // pink frosting + sprinkles
        case 'path': chocBar(x, y, o, .5); break;
        case 'wall': case 'void': set(o, 'cream', .45 + .12 * vn(x * 2, y * 2)); if (c.dist <= 1 && Math.sin(x * 9) * Math.sin(y * 9) > .3) set(o, 'frost', .85);   // piped rosettes along the rim
          else { const X = x * 2.2, Y = y * 2.2, dx = fr(X) - .5, dy = fr(Y) - .5; if (hash(Math.floor(X), Math.floor(Y)) > .975 && dx * dx + dy * dy < .08) set(o, 'candy', .55 + .35 * (dy < -dx ? 1 : 0)); else sprinkle(x, y, o, .1); } if (kind === 'void') o.s *= .85; break;   // the odd strawberry
        case 'low': chocBar(x, y, o, .42); break;
        case 'rock': set(o, fr(Math.atan2(y - c.iy - .5, x - c.ix - .5) * .64) < .5 ? 'candy' : 'cream', .7); break;
        case 'pit': Pat.lava(x * .7, y * .7, o, 'choc'); o.s = .25 + o.s * .55; if (o.hp > .99) set(o, 'choc', .95); break;   // melted chocolate, slow folds and a shine
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) {
      const hh = o.hh;
      if (kind === 'pit') { set(o, 'sponge', .3 + .1 * vn(u * 4, z * 4)); if (z > -.1) set(o, 'choc', .5); return; }
      if (kind === 'low') { set(o, 'choc', .38); if (fr(u * 2) < .1) o.s = .55; if (z > hh - .05) o.s = .6; return; }
      if (kind === 'rock') { const a = Math.atan2(o.y - c.iy - .5, o.x - c.ix - .5) / 6.283; set(o, fr(z * 1.3 + a * 2) < .45 ? 'candy' : 'cream', .45 + .5 * (.5 - Pat.lat(c, o))); return; }   // the stripe winds up the pole
      // the cake: chocolate foot, sponge layers with cream filling between them, frosting on top running down in drips
      const drip = .22 + .3 * vn(u * 2.7 + c.ix, 3) + (hash(Math.floor(u * 5), 7) > .7 ? .25 * (1 - Math.abs(fr(u * 5) - .5) * 2) : 0);
      if (z > hh - drip) { set(o, 'frost', .55 + .3 * (z - (hh - drip)) / drip); if (z < hh - drip + .05) o.s = .35; return; }
      if (z < .14) { set(o, 'choc', .4); return; }
      if (fr(z * 1.7) < .2) { set(o, 'cream', .7 + .1 * vn(u * 6, z)); return; }
      set(o, 'sponge', .45 + .15 * vn(u * 5, z * 5) + (o.hp > .9 ? .15 : o.hp < .1 ? -.15 : 0));
    },
    props: [
      { spr: ['prop_cf_lolly', 'prop_cf_cane'], on: 'floor', near: 'wall', density: .02, r: .2 },
      { spr: 'prop_cf_cone', on: 'floor', near: 'wall', density: .01, r: .25 },
      { spr: ['prop_cf_donut', 'prop_cf_candy'], on: 'floor', density: .01, r: .25 },
      { spr: 'prop_cf_cake', on: 'floor', near: 'wall', density: .005, r: .35 },
      { spr: ['prop_cf_lolly', 'prop_cf_cane', 'prop_cf_cone'], on: 'wall', density: .03, bake: true, minDist: 1, maxDist: 4 },
    ],
    fx: [{ kind: 'liquid', dir: 'flow', max: 260, emit: [{ p: 'streak', rate: 5, cols: ['#a65e2e', '#c47e48'], r: [1, 3], life: 1.6, speed: .5 }, { p: 'bubble', rate: 1.5, cols: ['#6a3016', '#88441e'], r: [1, 2.5], life: 1.2, speed: .3 }] }],
    weather: { kind: 'mote', cols: ['#ff8070', '#ffffff', '#b0f0d0', '#fff4a0'], rate: 3 },
    mini: { floor: '#d8968a', path: '#6a3016', wall: '#e8d0c4', pit: '#4e200e' },
  });

  // ================================================================================================ THE CELESTIAL TEMPLE
  // the sun's half and the moon's half: one large slow field over the map (> 0 gold, < 0 violet), soft-edged where they meet
  const SUN = (x, y) => Math.sin(x * .07 - y * .05 + (vn(x * .05 + 3, y * .05 + 8) - .5) * 3);
  const half = (x, y) => SUN(x, y) > 0 ? 'gold' : 'vio';
  const scales = (x, y, o, m) => { const r = Math.floor(y * 3), fx = fr(x * 2 + (r & 1) * .5) - .5, fy = fr(y * 3); const d = Math.hypot(fx, fy * .7);   // fish-scale roof tiles
    set(o, m, .4 + .35 * (1 - fy) - fx * .2); if (d > .5) o.s = .22; else if (d > .43) o.s -= .15; };
  LW.Themes.reg('celestial', { portal: '#f0c0ff',
    ramps: {
      gold: ['#3a1c04', '#6a3a0a', '#a06414', '#d0901e', '#eeb836', '#fcdc6a', '#fff4b4'],
      vio: ['#14041e', '#2a0a40', '#46106a', '#6a1c94', '#9030bc', '#b658dc', '#dc90f4'],
      night: ['#06020e', '#0c0418', '#140824', '#1e0c34', '#2a1246'],
      starl: ['#fcdc6a', '#fff4b4', '#ffffff'],
      dark: ['#050208', '#0a040e', '#100616'] },
    emissive: ['starl'],
    ambient: '#f0e0f0', bg: '#05020a', fogCol: '#1a0a2a', blend: .2, frontScale: .38, smooth: {}, chasm: true, falls: false,   // pits: the open sky, full of stars
    hgt: { wall: () => 2.2, void: () => 2.3, low: () => .62, pit: () => -1,
      rock: (x, y, c) => { const d = Math.hypot(x - c.ix - .5, y - c.iy - .5); return d < .28 ? 1.5 + 1.5 * (1 - d / .28) : d < .38 ? .32 : 0; } },   // a pinnacle: shaft rising into a spire
    top(kind, x, y, c, o) {
      const m = half(x, y);
      switch (kind) {
        case 'floor': { Pat.brick(x * 1.2, y * .9, o, m); o.s = o.s * .8 + .05; const ix = Math.floor(x / 3), iy = Math.floor(y / 3);   // brick paving; now and then a star of the other colour set in it
          if (hash(ix, iy) > .8 && star(x - ix * 3 - 1.5, y - iy * 3 - 1.5, .9)) set(o, m === 'gold' ? 'vio' : 'gold', .72); break; }
        case 'path': { const a = fr((x + y) * .7), b = fr((x - y) * .7), k = (Math.floor((x + y) * .7) + Math.floor((x - y) * .7)) & 1; set(o, k ? 'gold' : 'vio', .5 + .08 * hash(Math.floor((x + y) * .7), Math.floor((x - y) * .7)));
          if (a < .05 || b < .05) set(o, 'gold', .85); break; }   // diamond flags with gilt joints
        case 'wall': case 'void': scales(x, y, o, m); if (kind === 'void') o.s *= .8; break;
        case 'low': set(o, m, .7); if (fr(x * 2) < .1 || fr(y * 2) < .1) o.s = .5; break;
        case 'rock': set(o, m, .5 + .3 * Pat.slope(x, y) * .6); break;
        case 'pit': { set(o, 'night', .3 + .4 * vn(x * .7, y * .7)); const X = x * 4, Y = y * 4, ix = Math.floor(X), iy = Math.floor(Y), h = hash(ix + 3, iy + 7);   // the sky below: stars
          if (h > .955) { const dx = X - ix - .5, dy = Y - iy - .5; if (h > .99 ? star(dx, dy, .45) : dx * dx + dy * dy < .02) set(o, 'starl', h > .99 ? .7 : .4); } break; }
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) {
      const hh = o.hh, m = half(o.x, o.y);
      if (kind === 'pit') { Pat.brick(u, z + 4, o, m); o.s *= .35 + .3 * (1 + z); return; }
      if (kind === 'low') { Pat.brick(u * 1.2, z, o, m); const q = Math.hypot(fr(u * 1.2) - .5, (z - hh * .5) / Math.max(.2, hh) * 1.2); if (q < .22 && q > .14) set(o, m, .9); else if (q < .14) set(o, 'night', .3); if (z > hh - .08) set(o, m, .85); return; }
      if (kind === 'rock') { if (z > 1.5) { const t = (z - 1.5) * 4; set(o, m, .4 + .4 * (.5 - Pat.lat(c, o)) - (fr(t) < .2 ? .15 : 0)); if (fr(t) < .2 && hash(Math.floor(t), c.ix) > .5) set(o, m, .9); return; }   // crockets up the spire
        Pat.column(u, z, c, o, m, .28, { flutes: 3, base: .32, cap: .1 }); return; }
      // the arcade: tall pointed (lancet) arches, a slim mullion and a round window of tracery in each; piers between; a gilt cornice
      Pat.brick(u, z, o, m); o.s *= .85;
      const P = 2.4, au = fr(u / P) * P - P / 2, hw = .78, spring = hh * .52, R = hw * 1.7, top = hh - .3;
      if (hh > 1.4) {
        const inside = z > .2 && (z < spring ? Math.abs(au) < hw : (Math.abs(au) + (R - hw)) ** 2 + (z - spring) ** 2 < R * R && z < top);
        const rim = z > .1 && (z < spring ? Math.abs(au) < hw + .12 : (Math.abs(au) + (R - hw)) ** 2 + (z - spring) ** 2 < (R + .12) ** 2 && z < top + .12);
        if (inside) { set(o, 'night', .3 + .25 * (z / hh)); o.raw = 1; const rz = spring + .35, q = Math.hypot(au, (z - rz) * 1.1);
          if (Math.abs(au) < .05 && z < rz - .3 || Math.abs(q - .3) < .05 || (q < .3 && (Math.abs(au) < .03 || Math.abs(z - rz) < .03))) set(o, m, .75); }
        else if (rim) set(o, m, .95 - (Math.abs(au) > hw ? 0 : .1));
        else if (Math.abs(au) > P / 2 - .18) set(o, m, .7 + .2 * Math.cos((Math.abs(au) - P / 2) / .18 * 1.57));   // the pier between arches
      }
      if (z > hh - .16) { set(o, m, .9 - (hh - z) * 1.5); }
      if (z < .1) set(o, m, .45);
    },
    props: [
      { spr: 'prop_ce_sun', on: 'floor', near: 'wall', density: .004, r: .4, z: 1.4 },
      { spr: 'prop_ce_moon', on: 'floor', near: 'wall', density: .004, r: .3, z: 1.4 },
      { spr: 'prop_ce_orb', on: 'floor', density: .006, r: .35 },
      { spr: 'prop_ce_chandelier', on: 'floor', density: .006, r: 0, z: 2.2 },
      { spr: 'prop_ce_star', on: 'void', density: .025, bake: true, minDist: 1, maxDist: 5 },
      { spr: 'prop_ce_star', on: 'pit', density: .02, bake: true },
    ],
    weather: { kind: 'mote', cols: ['#fcdc6a', '#dc90f4', '#fff4b4'], rate: 3 },
    fog: { col: '#6a1c94', alpha: .1, base: .05, scale: .8, drift: [3, 1] },
    mini: { floor: '#a06414', path: '#9030bc', wall: '#eeb836', pit: '#140824' },
  });

  // ================================================================================================ THE CIRCUIT BOARD
  // traces: runs of copper on a quarter-tile grid, horizontal + vertical, with pads (rings) and vias (dots). 1 = trace, 2 = pad, 3 = via
  const trace = (x, y) => { const X = x * 4, Y = y * 4, ix = Math.floor(X), iy = Math.floor(Y), fx = X - ix - .5, fy = Y - iy - .5, h = hash(ix * 3 + 1, iy * 7 + 2), q = fx * fx + fy * fy;
    if (h > .95) return q < .06 ? 3 : q < .16 ? 2 : 0;
    const hr = hash(Math.floor((ix + hash(iy, 5) * 7) / 5), iy * 3 + 11) > .55, vr = hash(ix * 3 + 13, Math.floor((iy + hash(ix, 9) * 7) / 5)) > .64;
    return (hr && Math.abs(fy) < .14) || (vr && Math.abs(fx) < .14) ? 1 : 0; };
  const board = (x, y, o, base, glow) => { set(o, 'pcb', base + .05 * vn(x * 2, y * 2) + (o.hp - .5) * .05); const t = trace(x, y);
    if (t === 1) set(o, glow ? 'volt' : 'trace', glow ? .55 : .6); else if (t === 2) set(o, 'gold', .75); else if (t === 3) set(o, 'chip', .3); };
  const steelBlock = (a, b, o) => { set(o, 'steel', .5 + .1 * vn(a * 5, b * 5) + (o.hp - .5) * .1); if (a < .07 || b < .07) o.s = .78; if (a > .93 || b > .93) o.s = .25;
    for (const [px, py] of [[.2, .2], [.8, .2], [.2, .8], [.8, .8]]) if ((a - px) ** 2 + (b - py) ** 2 < .004) o.s = .9; };
  LW.Themes.reg('circuit', { portal: '#80ff80',
    ramps: {
      pcb: ['#041a06', '#082a0c', '#0e3e12', '#16561a', '#207226', '#2e8e32', '#46ac40', '#6ccc58'],
      trace: ['#2a6a1a', '#4a9a2a', '#7acc44', '#a8ec70'],
      gold: ['#5a4010', '#9a7420', '#d0a830', '#f8dc68'],
      steel: ['#1c1e24', '#30343c', '#4a4e58', '#686e78', '#8e949e', '#b8bec6'],
      chip: ['#060608', '#0e0e12', '#18181e', '#24242c', '#34343e'],
      cap: ['#0a1440', '#16246a', '#22389a', '#3452c8', '#5a7ae8', '#9ab4ff'],
      volt: ['#0a1a4a', '#1a3a9a', '#3a6af0', '#8ab0ff', '#e0f0ff'],
      dark: DARK },
    emissive: ['volt'],
    ambient: '#d0e8d0', bg: '#010401', fogCol: '#062010', blend: 0, frontScale: .4, smooth: {},
    hgt: { wall: () => 1.9, void: () => 2, low: () => .8, pit: () => -.6,
      rock: (x, y, c) => { const d = Math.hypot(x - c.ix - .5, y - c.iy - .5); return d < .27 ? 1.5 : 0; } },   // a capacitor
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': board(x, y, o, .4); break;
        case 'path': { const t = Pat.track(x, y, c), a = fr(t.ac * 3); set(o, 'pcb', .3); if (a < .3) set(o, 'gold', .55 + (a < .1 ? .2 : 0)); break; }   // a bus: parallel gilt lines
        case 'wall': case 'void': { const u = x - c.ix, v = y - c.iy;   // a raised board: some cells carry a chip
          if (kind === 'wall' && c.h > .62 && u > .18 && u < .82 && v > .26 && v < .74) { set(o, 'chip', .35 + .1 * vn(x * 8, y * 8)); if (u < .22 || v < .3) o.s = .5; if (Math.abs(u - .3) < .04 && Math.abs(v - .35) < .04) o.s = .7; break; }
          if (kind === 'wall' && c.h > .62 && (u < .18 || u > .82) && v > .26 && v < .74 && fr(v * 8) < .5) { set(o, 'steel', .8); break; }   // chip legs
          board(x, y, o, .5); if (kind === 'void') o.s *= .75; break; }
        case 'low': steelBlock(fr(x), fr(y), o); break;
        case 'rock': { const u = x - c.ix - .5, v = y - c.iy - .5; set(o, 'steel', .65); if (Math.abs(u - v) < .03 || Math.abs(u + v) < .03) o.s = .35; break; }   // the scored top of a capacitor
        case 'pit': board(x * .8, y * .8, o, .1, true); o.s = o.m === 'volt' ? .45 + .3 * vn(x * 3, y * 3) : o.s * .5; break;   // the board far below, current running through it
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) {
      const hh = o.hh;
      if (kind === 'pit') { board(u, z, o, .15, true); return; }
      if (kind === 'low') { steelBlock(fr(u), clamp(z / Math.max(.1, hh), 0, 1), o); return; }
      if (kind === 'rock') { Pat.column(u, z, c, o, 'cap', .27, { base: .14, baseM: 'steel', cap: .18, capM: 'steel' }); if (Math.abs(Pat.lat(c, o) + .2) < .05 && z > .3 && z < hh - .3) set(o, 'cap', .95); return; }
      // the board's edge: layers of laminate, traces running down it, a gilt strip on top, gussets at the foot
      board(u, z, o, .38); if (z > hh - .1) set(o, 'gold', .65); else if (fr(z * 4) < .08) o.s *= .7;
      const pu = fr(u / 3) * 3; if (z < .6 && pu < .6 && z < .6 - pu) set(o, 'pcb', .55 - pu * .2);
    },
    props: [
      { spr: 'prop_cb_chip', on: 'floor', density: .012, bake: true },
      { spr: 'prop_cb_cap', on: 'floor', near: 'wall', density: .014, r: .2 },
      { spr: 'prop_cb_battery', on: 'floor', near: 'wall', density: .008, r: .2 },
      { spr: 'prop_cb_terminal', on: 'floor', near: 'wall', density: .004, r: .35 },
      { spr: 'prop_cb_plug', on: 'floor', near: 'wall', density: .006, r: .3 },
    ],
    lights: { pit: ['#3a6af0', 44, .35, .1] },
    fx: [{ kind: 'liquid', max: 200, emit: [{ p: 'glint', rate: 8, cols: ['#8ab0ff', '#e0f0ff'], r: [1, 2.5], life: .4 }, { p: 'streak', rate: 3, cols: ['#3a6af0', '#e0f0ff'], r: [1, 2], life: .5, speed: 2 }] }],
    weather: { kind: 'mote', cols: ['#a8ec70', '#8ab0ff'], rate: 2 },
    mini: { floor: '#16561a', path: '#9a7420', wall: '#2e8e32', pit: '#1a3a9a' },
  });
})();
