// Lanternwitch — MAP-ONLY signature themes, batch 2b (templates js/data/mapdefs_signature.js, live fx js/zonefx.js):
//   downpour     THE DOWNPOUR TEMPLE    one slow field splits the map RED / BLUE: blood runs in the red half, clear water in the blue
//                                       (rivers change as they cross), crosses carved in the walls, endless rain
//   greenhouse   PERMAFROST PLANTATION  glass houses in the snow. Glass walls are SEE-THROUGH: each pane pixel shows the ground behind
//                                       it (the view ray runs on: (x - z, y - z)) through white mullions; snow falls only outside
//   icecream     PALACE DULAIT          white tiles, strawberry / pistachio / chocolate ice cream dripping down every wall, scoops on top
//   lockcity     THE CITY OF LOCKS      cobbled lanes; the houses are SKINS lc_red / lc_green / lc_blue / lc_orange / lc_magenta / lc_azure
//                                       (bright block walls, stepped gables, keyhole windows), their D doors are live (fx 'doors')
//   pier         THE PIER               concrete quay with hazard edges, container stacks, timber docks, night harbour; skin pier_ship
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, clamp = LW.clamp, fr = v => v - Math.floor(v);
  const set = (o, m, s) => { o.m = m; o.s = s; };
  const KN = ['void', 'floor', 'path', 'wall', 'low', 'pit', 'rock'];
  const DARK = ['#04050a', '#08090f', '#0e1018', '#161a24'];
  const ink = (str, a, z, a0, z0, px) => { const i = Math.floor((a - a0) / (px * 4)); if (a < a0 || i < 0 || i >= str.length) return false;
    const cx = Math.floor((a - a0) / px) - i * 4, cy = 4 - Math.floor((z - z0) / px); if (cx > 2 || cy < 0 || cy > 4) return false; const f = LW.FONT && LW.FONT[str[i]]; return !!(f && f[cy * 3 + cx] === '1'); };

  // ================================================================================================ THE DOWNPOUR TEMPLE
  // > 0 red (blood), < 0 blue (water). Large, slow, interleaving; used by the shaders AND the liquid fx (so the flow matches)
  const RB = (x, y) => vn(x * .045 + 11.3, y * .045 + 3.7) - .5 + .22 * Math.sin((x - y) * .07);
  LW.Themes.reg('downpour', { portal: '#d060ff',
    ramps: {
      redst: ['#1a0408', '#360a12', '#5a1420', '#82202e', '#a6303c', '#c64a52', '#e47274'],
      bluest: ['#060e1c', '#0c1c34', '#14304e', '#1e466c', '#2a5e8c', '#447eac', '#70a6cc'],
      blood: ['#1a0002', '#3a0006', '#62000c', '#8c0614', '#ba121e', '#e23242', '#ff7484'],
      water: ['#04202e', '#0a3a50', '#106078', '#1a88a0', '#40b8d0', '#a0f0ff', '#e8ffff'],
      teal: ['#04201e', '#0a3a36', '#145a52', '#22806e', '#40a890', '#7ad0b8'],
      gold: ['#3a2406', '#7a5010', '#c0901c', '#f0c840', '#fff0a0'],
      dark: ['#030306', '#07070c', '#0c0c14', '#12121c'] },
    ambient: '#a8a0bc', bg: '#030308', fogCol: '#160e26', blend: .2, frontScale: .4, smooth: {},
    hgt: { wall: (x, y, c) => 2.3 + (c.dist > 1 ? .2 * c.h : 0), void: () => 2.4, low: () => .45, pit: () => -.3,
      rock: (x, y, c) => Pat.pillar(x, y, c, .26, 2.2, .35) },
    top(kind, x, y, c, o) { const F = RB(x, y), red = F > 0, st = red ? 'redst' : 'bluest';
      switch (kind) {
        case 'floor': Pat.brick(x * 1.2 + (red ? 0 : .3), y * 1.2, o, st); o.s *= .8; if (o.hp > .97) o.s = .95;   // wet glints
          if (Math.abs(F) < .012) set(o, 'gold', .7); break;
        case 'path': Pat.flag(x, y, o, st); o.s = o.s * .9 + .08; if (Math.abs(F) < .014) set(o, 'gold', .75); break;
        case 'wall': if (c.dist <= 1) { set(o, st, .62 + .08 * vn(x * 4, y * 4)); if (fr(x) < .06 || fr(y) < .06) o.s = .42; } else { set(o, 'dark', .3 + .3 * vn(x, y)); if (o.hp > .95) set(o, st, .5); } break;
        case 'low': set(o, red ? 'redst' : 'teal', .55); if (fr(x * 2) < .1) o.s = .4; break;
        case 'rock': { const u = x - c.ix - .5, v = y - c.iy - .5; if (u * u + v * v < .07) { set(o, red ? 'redst' : 'teal', .8); if (Math.abs(u) < .05 || Math.abs(v) < .05) set(o, 'gold', .8); } else Pat.flag(x, y, o, st); break; }
        case 'pit': Pat.water(x * 1.1, y * 1.1, o, red ? 'blood' : 'water'); o.s = .2 + o.s * .8; if (Math.abs(F) < .03) set(o, red ? 'blood' : 'water', .9); break;   // foam where the two waters meet
        default: set(o, 'dark', .3);
      } },
    side(kind, u, z, c, o) { const red = RB(o.x, o.y) > 0, st = red ? 'redst' : 'bluest';
      if (kind === 'pit') { Pat.brick(u, z + 4, o, st); o.s *= .5; if (z > -.1) set(o, red ? 'blood' : 'water', .65); return; }
      if (kind === 'rock') { set(o, red ? 'redst' : 'teal', .45 + .4 * -LW.Pat.lat(c, o) * 2); if (z > 2) set(o, 'gold', .7); return; }
      if (kind === 'low') { set(o, red ? 'redst' : 'teal', .4); if (z > o.hh - .06) set(o, 'gold', .6); return; }
      Pat.brick(u * .6, z * .6, o, st);
      // rain streaks down the walls
      if (fr(u * 3.7 + vn(u * 2, 1) * 2) < .08 && vn(u * 5, z * .5) > .45) o.s = Math.min(1, o.s + .18);
      // a carved cross every 3 tiles (teal in the blue half, red in the red half), a gold rim round it
      const pu = fr(u / 3) * 3 - 1.5, cz = 1.25; const inC = (Math.abs(pu) < .12 && z > cz - .55 && z < cz + .55) || (Math.abs(z - (cz + .2)) < .1 && Math.abs(pu) < .4);
      const nearC = (Math.abs(pu) < .19 && z > cz - .62 && z < cz + .62) || (Math.abs(z - (cz + .2)) < .17 && Math.abs(pu) < .47);
      if (o.hh > 1.6 && inC) set(o, red ? 'blood' : 'teal', .7); else if (o.hh > 1.6 && nearC) set(o, 'gold', .55);
      if (z < .1) set(o, st, .3); },
    props: [
      { spr: ['prop_dp_fontR', 'prop_dp_fontB'], on: 'floor', near: 'wall', density: .012, r: .3 },
      { spr: 'prop_dp_brazier', on: 'floor', near: 'wall', density: .012, light: ['#ff8060', 40, .5], r: .25 },
      { spr: 'prop_dp_candle', on: 'floor', near: 'wall', density: .014, r: 0 },
    ],
    fx: [{ kind: 'liquid', dir: 'flow', max: 520, colAt: (x, y) => RB(x, y) > 0 ? 0 : 1, emit: [
      { p: 'streak', rate: 16, sets: [['#ba121e', '#ff7484'], ['#40b8d0', '#e8ffff']], r: [1, 3], life: 1.1, speed: 1.6 },
      { p: 'glint', rate: 8, sets: [['#ff7484'], ['#e8ffff']], r: [1, 2], life: .35 } ] }],
    weather: { kind: 'rain', cols: ['#a0b4d8', '#8090b8', '#c0c8e8'], rate: 30 },
    mini: { floor: '#5a3048', path: '#6a4060', wall: '#a6303c', pit: '#3a2060' },
  });

  // ================================================================================================ PERMAFROST PLANTATION
  // glass: a wall cell is a glass pane when it borders the inside of a glass house (floor / planters / trellises), otherwise it is
  // snowbank and pine wood outside. Cached per cell record on first use (Pat.kind reads the zone being baked).
  const IN = [1, 4, 6];
  const glassOf = c => { if (c.gl !== undefined) return c.gl; let g = 0;
    for (let dy = -1; dy <= 1 && !g; dy++) for (let dx = -1; dx <= 1; dx++) { if (IN.includes(Pat.kind(c.ix + dx + .5, c.iy + dy + .5))) { g = 1; break; } }
    return (c.gl = g); };
  const pine = (x, y, c) => { if (c.h > .22 || c.dist < 2 || c.dist > 5) return 0;   /* only the fringe you can see: tall cones far out cost bake time for nothing */ const cx = c.ix + .5 + (c.h2 - .5) * .3, cy = c.iy + .5 + (c.h3 - .5) * .3, d = Math.hypot(x - cx, y - cy), R = .42 + .1 * c.h2; return d < R ? (2 + 1.2 * c.h3) * (1 - d / R) : 0; };
  const outside = (x, y, c) => Math.max(.32 * (.35 + .9 * vn(x * 1.3 + 5.5, y * 1.3 + 2.5)), pine(x, y, c));   // snowbanks (one noise octave: bake time)
  const ghTop = (kind, x, y, c, o) => {
    switch (kind) {
      case 'floor': { const X = x * 2, Y = y * 2; set(o, 'tile', .5 + .18 * hash(Math.floor(X), Math.floor(Y)) + (o.hp - .5) * .06); if (fr(X) < .07 || fr(Y) < .07) o.s *= .55;   // terracotta
        if (o.hp > .985) set(o, 'leaf', .55); break; }   // the odd fallen leaf
      case 'path': { Pat.snow(x, y, o, 'snow'); o.s *= .92; const t = Pat.track(x, y, c); if (Math.abs(t.ac - Math.floor(t.ac) - .5) < .22) o.s *= .9;   // trodden snow + footprints
        const fx = fr(t.al * 2), side = fr(t.al) < .5 ? -1 : 1; if (Math.abs(fr(t.ac) - .5 - side * .1) < .05 && fx > .3 && fx < .55) o.s *= .72; break; }
      case 'wall': case 'void': if (kind === 'wall' && glassOf(c)) { set(o, 'frame', .9); if (fr(x * 4) < .5 && fr(y * 4) < .5) o.s = .7; break; }
        { const t = pine(x, y, c), dim = kind === 'void' ? .8 : 1;   // (shaded by height, not Pat.slope: that doubled the bake time)
          if (t > .05) { const cx = c.ix + .5 + (c.h2 - .5) * .3, cy = c.iy + .5 + (c.h3 - .5) * .3; set(o, 'pine', (.35 + .4 * clamp(.5 - (x - cx) - (y - cy) * .8, 0, 1)) * dim); if (vn(x * 6, y * 6) > .55) set(o, 'snow', .75 * dim); }
          else { Pat.snow(x, y, o, 'snow'); o.s *= (.72 + .5 * o.hh) * dim; } } break;
      case 'low': { const fx = x - c.ix, fy = y - c.iy; if (fx < .1 || fy < .1 || fx > .9 || fy > .9) set(o, 'wood', .55); else { Pat.cobble(x * 3, y * 3, o, 'leaf'); if (o.hp > .93) set(o, 'flower', .4 + .5 * hash(Math.floor(x * 3), Math.floor(y * 3))); } break; }   // planter beds
      case 'rock': set(o, 'wood', .6); break;
      case 'pit': Pat.ice(x, y, o, 'ice'); break;
      default: set(o, 'snow', .5);
    } };
  LW.Themes.reg('greenhouse', { portal: '#a0ffb0',
    ramps: {
      snow: ['#38485c', '#56697f', '#7a90a8', '#a2b6ca', '#c6d6e6', '#e6f0f8', '#ffffff'],
      glass: ['#1a3a4a', '#2e5a6e', '#4a8098', '#78b0c4', '#b0e0ec', '#e8fcff'],
      frame: ['#3a4048', '#6a7480', '#a0aab4', '#d0d8e0', '#f6f8fa'],
      tile: ['#2a1208', '#4a2210', '#6e3618', '#904a22', '#b0622e', '#cc7e42'],
      leaf: ['#062006', '#0e3a0e', '#185a16', '#2a7a20', '#44a030', '#6ac048', '#a0e070'],
      flower: ['#6a0a2a', '#c02050', '#ff6090', '#ffd040', '#fff0a0'],
      soil: ['#140c06', '#241608', '#36220e', '#4a3016'],
      pine: ['#03100a', '#071c12', '#0e2a1c', '#163a28', '#204c34'],
      wood: ['#24160c', '#3e2814', '#5c3e20', '#7c582e'],
      ice: ['#2a4a6a', '#4a7aa0', '#7ab0d0', '#b0e0f4', '#e8faff'],
      dark: DARK },
    ambient: '#c4d0e4', bg: '#0a0e16', fogCol: '#34445c', blend: .4, frontScale: .45, smooth: {},
    hgt: { wall: (x, y, c) => glassOf(c) ? 1.9 : outside(x, y, c), void: () => .2,   // far out: a flat snowfield low: (x, y) => .42 + .12 * vn(x * 5, y * 5), pit: () => -.2,
      rock: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5, al = c.same & 5 ? 1 : c.same & 10 ? 2 : 0; if (al === 1) return Math.abs(v) < .07 ? 1.75 : 0; if (al === 2) return Math.abs(u) < .07 ? 1.75 : 0; return u * u + v * v < .012 ? 1.75 : 0; } },   // trellis panels in rows
    top: ghTop,
    side(kind, u, z, c, o) {
      if (kind === 'wall' && glassOf(c)) {
        // mullions + sill, else: the pane shows what lies behind it (the view ray continues to the ground at (x - z, y - z))
        if (fr(u / .75) < .07 || fr(z / .62) < .06 || z < .1 || z > o.hh - .08) { set(o, 'frame', o.f === 1 ? .85 : .6); return; }
        const bx = o.x - z, by = o.y - z, k = Pat.kind(bx, by), bc = Pat.cell(bx, by);
        if (k >= 0 && bc) { const zz = o.z; o.z = 0; ghTop(KN[k] === 'wall' && glassOf(bc) ? 'floor' : KN[k], bx, by, bc, o); o.z = zz; o.s = o.s * .82 + .04; }
        else set(o, 'snow', .5);
        o.raw = 1; if (((o.px + o.py * 3) & 7) === 0 || fr((o.px - o.py * 2) / 46) < .07) set(o, 'glass', .85);   // the glass itself: a sparse tint + a reflection streak
        return; }
      if (kind === 'wall') { if (pine(o.x, o.y, c) > .05) { set(o, 'pine', .35 + .1 * vn(u * 6, z * 6)); if (vn(u * 5, z * 5) > .6) set(o, 'snow', .7); return; } Pat.snow(u, z, o, 'snow'); o.s *= .8; return; }
      if (kind === 'rock') { const d = fr((u + z) * 3), e = fr((u - z) * 3); set(o, 'wood', d < .14 || e < .14 ? .6 : .2);   // the lattice, vines climbing it
        if (vn(u * 3.1 + c.ix, z * 2.3) > .42 - z * .08) { Pat.cobble(u * 4, z * 4, o, 'leaf'); if (o.hp > .95) set(o, 'flower', .5 + .5 * o.hp); } return; }
      if (kind === 'low') { set(o, 'wood', .45 + (fr(z * 6) < .15 ? -.15 : 0)); return; }
      if (kind === 'pit') { set(o, 'ice', .4); return; }
      Pat.snow(u, z, o, 'snow'); o.s *= .7; },
    props: [
      { spr: ['prop_gh_fern', 'prop_gh_citrus', 'prop_gh_pot'], on: 'floor', near: 'wall', density: .05, r: .25 },
      { spr: 'prop_gh_lamp', on: 'floor', near: 'wall', density: .012, light: ['#ffd8a0', 44, .55] },
      { spr: ['prop_gh_snowman', 'prop_gh_sled'], on: 'path', density: .012, r: .3 },
      { spr: 'prop_gh_post', on: 'path', density: .01, light: ['#b0d8ff', 40, .45] },
    ],
    lights: { floor: ['#ffd8a0', 46, .2, .03] },
    weather: { kind: 'snow', cols: ['#ffffff', '#e0ecf8', '#c8dcf0'], rate: 16, hide: ['floor', 'low', 'rock'] },
    mini: { floor: '#904a22', path: '#c6d6e6', wall: '#b0e0ec', pit: '#7ab0d0' },
  });

  // ================================================================================================ PALACE DULAIT (the ice cream parlour)
  const FLAV = ['straw', 'pist', 'choc'];
  const flavOf = c => FLAV[(hash(Math.floor(c.ix / 5) * 3 + 1, Math.floor(c.iy / 5) * 7 + 2) * 3) | 0];
  const scoop = (x, y, o, fl, k) => { set(o, fl, .4 + .45 * Pat.slope(x, y) * .75 + .08 * vn(x * 6, y * 6)); if (o.s > .86) o.s = 1;
    if (fl === 'straw' && hash(Math.floor(x * 5), Math.floor(y * 5)) < .05) set(o, 'sprk', hash(Math.floor(x * 5) + 1, Math.floor(y * 5)) * .99); };   // sprinkles on the strawberry
  LW.Themes.reg('icecream', { portal: '#ff90c0',
    ramps: {
      tile: ['#7a7a84', '#9a9aa4', '#b8b8c2', '#d2d2da', '#e8e8ee', '#f6f6f9', '#ffffff'],
      lilac: ['#5a4a70', '#7a6a94', '#a08cbc', '#c4b0dc', '#e4d4f4'], mint: ['#3a6a54', '#5a8c72', '#82b096', '#acd4bc', '#d4f0e0'],
      straw: ['#4a0610', '#7a0c1c', '#b01a2c', '#e03a4a', '#ff7a84', '#ffc0c4'],
      pist: ['#1a4a1a', '#2a6e26', '#46963a', '#6cbc56', '#a0dc84', '#d0f4b4'],
      choc: ['#140804', '#2a1408', '#42220e', '#5e3416', '#7a4a22', '#9a6634'],
      cone: ['#5a3008', '#8a5014', '#b87a2a', '#dca048', '#f4c870'],
      cream: ['#c0b080', '#e0d4a8', '#f8f0d8', '#fffcf0'],
      pink: ['#8a4a50', '#b0646a', '#d48a8e', '#ecb0b2', '#f8d0d0'],
      sprk: ['#ff4060', '#ffd040', '#40c0ff', '#60e060', '#ffffff'],
      dark: DARK },
    ambient: '#fff0f4', bg: '#0a070c', fogCol: '#3a2a34', blend: 0, frontScale: .32, smooth: { void: true },
    hgt: { wall: (x, y, c) => 2.2 + .22 * vn(x * 2.2, y * 2.2) + (c.dist > 1 ? .2 : 0), void: (x, y) => 2.2 + .5 * vn(x * 1.3, y * 1.3), low: () => .7, pit: () => -.25,
      rock: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5, d = Math.hypot(u, v); return d < .36 ? 1.3 + .4 * Math.sqrt(1 - (d / .36) ** 2) : 0; } },   // a sundae glass with its scoop
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { const ix = Math.floor(x), iy = Math.floor(y), k = hash(ix * 3 + 7, iy * 5 + 1); set(o, k < .08 ? 'lilac' : k < .16 ? 'mint' : 'tile', .62 + .12 * hash(ix, iy) + (o.hp - .5) * .05);
          if (fr(x) < .05 || fr(y) < .05) o.s *= .72; if (c.dist <= 1 && vn(x * 1.4 + 3, y * 1.4) > .66) scoop(x, y, o, flavOf(c), 0); break; }   // melted puddles under the walls
        case 'path': { const a = Math.floor(x + y), b = Math.floor(x - y); set(o, (a + b) & 1 ? 'pink' : 'tile', (a + b) & 1 ? .7 : .9); if (fr(x + y) < .04 || fr(x - y) < .04) o.s *= .8; break; }
        case 'wall': scoop(x, y, o, flavOf(c), 1); break;
        case 'void': scoop(x, y, o, FLAV[(hash(Math.floor(x / 6), Math.floor(y / 6)) * 3) | 0], 1); o.s *= .8; break;
        case 'low': { const fx = x - c.ix, fy = y - c.iy; if (fx < .08 || fy < .08 || fx > .92 || fy > .92) { set(o, 'tile', .9); break; }   // freezer: tubs of every flavour under the glass
          const tx = Math.floor(x * 3), ty = Math.floor(y * 3); set(o, FLAV[(hash(tx, ty) * 3) | 0], .55 + .2 * vn(x * 8, y * 8)); if (fr(x * 3) < .1 || fr(y * 3) < .1) set(o, 'tile', .5); break; }
        case 'rock': { const u = x - c.ix - .5, v = y - c.iy - .5, d = Math.hypot(u, v); if (d < .07) { set(o, 'straw', .85); break; } if (d < .36) { scoop(x * 3, y * 3, o, flavOf(c), 1); break; } Pat.tiles(x, y, o, 'tile', null, 1); break; }   // + the cherry
        case 'pit': { const f = vn(x * .5, y * .5) * 3 + Math.sin((x + y) * 1.6) * .35; set(o, FLAV[clamp(Math.floor(f), 0, 2)], .45 + .3 * fr(f) + .1 * vn(x * 4, y * 4)); if (Math.abs(fr(f) - .5) > .46) set(o, 'cream', .8); break; }   // melted swirl
        default: set(o, 'dark', .3);
      } },
    side(kind, u, z, c, o) { const fl = flavOf(c), hh = o.hh;
      if (kind === 'pit') { set(o, fl, .4); return; }
      if (kind === 'low') { set(o, 'tile', .82); if (Math.abs(z - .35) < .1) set(o, 'pink', .7); if (z < .06) set(o, 'tile', .5); return; }
      if (kind === 'rock') { const w = fr(u * 4 + z * 4) < .2 || fr(u * 4 - z * 4) < .2; set(o, 'cone', w ? .3 : .7); if (z > 1.25) set(o, fl, .6); return; }   // waffle glass
      // white tiles, a pastel band, the ice cream running down from the scoop on top
      Pat.tiles(u * 2, z * 2, o, 'tile', null, 1); if (Math.abs(z - .55) < .07) set(o, 'pink', .75);
      const L = .25 + 1.1 * Math.pow(vn(u * 1.7 + c.ix * .37, c.iy * .31 + 3), 2.2), tip = Math.sqrt(Math.max(0, 1 - Math.pow(fr(u * 5) * 2 - 1, 2))) * .07;
      if (z > hh - L - tip) { set(o, fl, .55 + .25 * vn(u * 3, z * 2) + (fr(u * 5) < .2 ? .15 : 0)); if (z < hh - L - tip + .04) o.s *= .7; }
      // the odd painted question mark, upright or upside down
      const pu = fr(u / 6) * 6; if (hh > 1.5 && pu > 2.6 && pu < 3.4 && z > .8 && z < 1.4 && z < hh - L - .1) { const inv = hash(Math.floor(u / 6), c.iy + c.ix) < .5, zz = inv ? 2.2 - z : z;
        if (ink('?', pu, zz, 2.74, .86, .1)) set(o, inv ? 'mint' : 'lilac', .4); } },
    props: [
      { spr: ['prop_ic_cone', 'prop_ic_sundae'], on: 'floor', near: 'wall', density: .03, r: .3 },
      { spr: 'prop_ic_cart', on: 'floor', near: 'wall', density: .006, r: .5 },
      { spr: 'prop_ic_sign', on: 'floor', near: 'wall', density: .01, r: .2 },
    ],
    fx: [{ kind: 'liquid', max: 200, emit: [
      { p: 'bubble', rate: 2, cols: ['#ffc0c4', '#fffcf0', '#d0f4b4'], r: [1, 2.5], life: 1.6, speed: .3 },
      { p: 'crest', rate: 2.5, cols: ['#fffcf0', '#ffffff'], r: [1, 2], life: 1.8, speed: .4 } ] }],
    weather: { kind: 'mote', cols: ['#ff7a84', '#a0dc84', '#fff0a0', '#a0c8ff'], rate: 3 },
    mini: { floor: '#e8e8ee', path: '#ecb0b2', wall: '#ff7a84', pit: '#7a4a22' },
  });

  // ================================================================================================ THE CITY OF LOCKS
  // lanes + squares (the base theme), and six house SKINS made by one factory (mapdef structures name them with `skin`)
  const LC_COMMON = { gold: ['#3a2406', '#7a5010', '#c0901c', '#f0c840', '#fff0a0'], win: ['#5a2a04', '#a05a10', '#e09028', '#ffc860', '#fff0b0'],
    wood: ['#24140a', '#3e2412', '#5e3a1c', '#7c5228', '#9a6a36'], cob: ['#12141c', '#1e222c', '#2e3440', '#424a58', '#5a6474', '#76808e'], dark: DARK };
  // stepped gables along every wall line (lego-ish crenellated tops), roof ridges further in
  const gable = (x, y, c) => 2 + (c.dist > 1 ? .3 + .2 * Math.min(3, c.dist) : Math.floor((1 - Math.abs(fr((x + y) * .25) * 2 - 1)) * 3) * .18);
  const keyhole = (a, b) => { const d = Math.hypot(a - .5, b - .66); return d < .2 || (Math.abs(a - .5) < .1 + (.62 - b) * .25 && b > .22 && b < .62); };   // a in 0..1 across, b 0..1 up
  LW.Themes.reg('lockcity', { portal: '#ffd040',
    ramps: Object.assign({ slate: ['#0c0e14', '#181c26', '#262c3a', '#363e50', '#4a5468', '#606c84'] }, LC_COMMON),
    emissive: ['win'], ambient: '#b8c0d8', bg: '#05060a', fogCol: '#1a1c2a', blend: .3, frontScale: .45, smooth: {},
    hgt: { wall: gable, void: () => 2.6, low: () => .5, pit: () => -.3, rock: (x, y, c) => Pat.pillar(x, y, c, .2, 2.4, .35) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.cobble(x * 1.3, y * 1.3, o, 'cob'); o.s *= .9; break;
        case 'path': { Pat.flag(x, y, o, 'cob'); o.s = o.s * .8 + .15; const t = Pat.track(x, y, c); if (Math.abs(fr(t.al / 6) - .5) < .06 && Math.abs(fr(t.ac) - .5) < .3) set(o, 'gold', .65); break; }   // gold key inlays down the road
        case 'wall': set(o, 'slate', .45 + .15 * vn(x * 3, y * 3)); if (fr((x + y) * 2) < .1) o.s *= .7; break;
        case 'low': set(o, 'gold', .5); break;   // planters / hitching rails
        case 'rock': set(o, 'gold', .7); break;   // lamp posts
        case 'pit': Pat.water(x, y, o, 'slate'); o.s = .15 + o.s; if (o.hp > .985) set(o, 'win', .6); break;   // the canal: lamplight glints on dark water
        default: set(o, 'dark', .3);
      } },
    side(kind, u, z, c, o) { if (kind === 'rock') { set(o, 'slate', .5 + .3 * -LW.Pat.lat(c, o) * 3); if (z > 2.1) set(o, 'win', .9); return; }
      Pat.brick(u * .7, z * .7, o, 'slate'); const pu = fr(u / 2.5); if (z > .9 && z < 1.6 && keyhole(pu * 2.5 - .75, (z - .9) / .7) && pu * 2.5 > .75 && pu * 2.5 < 1.75) { set(o, 'win', .7); o.raw = 1; } },
    props: [
      { spr: 'prop_lc_lamp', on: 'floor', near: 'wall', density: .014, light: ['#ffc860', 44, .55] },
      { spr: ['prop_lc_padlock', 'prop_lc_keys'], on: 'floor', near: 'wall', density: .014, r: .25 },
      { spr: 'prop_lc_flowers', on: 'floor', near: 'wall', density: .01, r: .25 },
    ],
    fx: [{ kind: 'doors', col: '#8a4a20', lock: '#f0c040', reach: 2.8 }],
    weather: { kind: 'mote', cols: ['#ffe080', '#ffffff'], rate: 2 },
    mini: { floor: '#424a58', path: '#5a6474', wall: '#363e50', pit: '#0c0e14' },
  });
  const HOUSE = { red: ['#2a0406', '#520a0e', '#821416', '#b02020', '#d83a30', '#f06a50', '#ffa080'], green: ['#04200a', '#0a3c14', '#14601e', '#1e8a2a', '#36b03c', '#68d060', '#a8f090'],
    blue: ['#040a2e', '#0a1858', '#142c8a', '#2044b8', '#3a66e0', '#6a92f4', '#a8c4ff'], orange: ['#2a1002', '#582206', '#8a3a0a', '#c05a10', '#e88020', '#f8a850', '#ffd090'],
    magenta: ['#2a0420', '#520a40', '#821466', '#b0208e', '#d83ab4', '#f070d4', '#ffb0ec'], azure: ['#022028', '#063e4e', '#0e6276', '#18889e', '#2ab0c4', '#62d4e0', '#b0f4f8'] };
  for (const name in HOUSE) {
    const H = HOUSE[name];
    LW.Themes.reg('lc_' + name, {
      ramps: Object.assign({ hc: H }, LC_COMMON), emissive: ['win'],
      doorCol: H[3], lockCol: '#f0c840', smooth: {},
      hgt: { wall: gable, void: () => 2.6, low: () => .45, pit: () => -.3, rock: (x, y, c) => Pat.pillar(x, y, c, .18, 1.2, .3) },
      top(kind, x, y, c, o) {
        switch (kind) {
          case 'floor': case 'path': { Pat.planks(x * 1.3, y * 1.3, o, 'wood'); o.s += .1; const fx = x - c.ix, fy = y - c.iy;   // a rug in the house colour
            if (Math.abs(fr(x / 3) - .5) < .3 && Math.abs(fr(y / 3) - .5) < .3) { set(o, 'hc', .45 + (Math.abs(fr(x / 3) - .5) > .25 || Math.abs(fr(y / 3) - .5) > .25 ? .3 : 0)); } break; }
          case 'wall': { set(o, 'hc', c.dist <= 1 ? .7 : .4 + .15 * (fr((x - y) * 2) < .5 ? 1 : 0)); if (c.dist <= 1 && (fr(x) < .07 || fr(y) < .07)) o.s = .5; if (c.dist === 2) set(o, 'gold', .6); break; }   // roof tiles, a gold ridge
          case 'low': set(o, 'hc', .5); break; case 'rock': set(o, 'gold', .7); break;
          case 'pit': Pat.water(x, y, o, 'cob'); o.s = o.s * .8 + .05; if (o.hp > .985) set(o, 'gold', .85); break;   // a wishing well in the yard: dark water, coins
          default: set(o, 'hc', .3);
        } },
      side(kind, u, z, c, o) {
        if (kind === 'rock') { Pat.column(u, z, c, o, 'hc', .18, { base: .3, baseM: 'gold', cap: .18, capM: 'win' }); return; }   // a lamp post in the house colour, lit lantern on top
        if (kind === 'pit') { const bu = fr(u / .7); set(o, 'hc', .45 + .1 * hash(Math.floor(u / .7), 5) + (bu < .08 ? .15 : bu > .92 ? -.15 : 0) + (z < -.18 ? -.15 : 0)); if (z > -.05) set(o, 'gold', .65); return; }   // bevelled well blocks
        if (kind !== 'wall') { set(o, 'hc', .5); return; }
        // big bevelled blocks (the reference's coloured squares), a gold string course, keyhole windows (most of them lit)
        const bu = fr(u / .7), bz = fr(z / .55); set(o, 'hc', .58 + .1 * hash(Math.floor(u / .7), Math.floor(z / .55) + c.iy * 3)); if (bu < .08 || bz > .9) o.s += .18; else if (bu > .92 || bz < .1) o.s -= .2;
        if (Math.abs(z - .62) < .05) set(o, 'gold', .65);
        const pu = fr(u / 2.2) * 2.2; if (z > .85 && z < 1.65 && pu > .6 && pu < 1.6) { const a = (pu - .6), b = (z - .85) / .8; if (keyhole(a, b)) { set(o, hash(Math.floor(u / 2.2), c.ix + c.iy) < .75 ? 'win' : 'dark', .75); o.raw = 1; } else if (a < .06 || a > .94 || b < .05 || b > .95) set(o, 'gold', .55); }
        if (z > o.hh - .12) set(o, 'hc', .85); }
    });
  }

  // ================================================================================================ THE PIER
  const contCol = c => ['cR', 'cB', 'cO', 'cG', 'cB', 'cR'][(hash(c.ix >> 1, c.iy * 3 + 1) * 6) | 0];
  const contLv = c => 1 + ((hash(c.ix >> 1, c.iy + 31) * 3) | 0);
  LW.Themes.reg('pier', { portal: '#ffb050',
    ramps: {
      conc: ['#1a1e22', '#282d32', '#383e44', '#4a5158', '#5e666e', '#767e86'],
      deck: ['#18100a', '#2a1e14', '#3e2e20', '#54402e', '#6c563e', '#86704e'],
      sea: ['#01070e', '#030e18', '#061624', '#0a2234', '#123246', '#22485c'],
      cR: ['#200604', '#460e0a', '#701a12', '#9c2a1c', '#c4402a'], cB: ['#040c1a', '#0a1e3a', '#123260', '#1c4a88', '#2a66aa'],
      cO: ['#241002', '#4a2006', '#78360a', '#a85212', '#d0701e'], cG: ['#041408', '#0a2812', '#123e1e', '#1e5a2c', '#2e7a3e'],
      yellow: ['#3a2c04', '#7a5c08', '#b88e10', '#e8bc28'], steel: ['#14161a', '#2a2e34', '#454b54', '#666e78', '#8e96a0'],
      lamp: ['#5a2a04', '#b06010', '#f0a030', '#ffd880'],
      dark: DARK },
    ambient: '#8494b4', bg: '#010307', fogCol: '#0a1828', blend: 0, frontScale: .5, smooth: {}, chasm: true,   // pits are the harbour (the same sea as the void)
    hgt: { wall: (x, y, c) => contLv(c) * .78, void: () => -.4, low: () => .45, pit: () => -.4,
      rock: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5, d = u * u + v * v; return d < .03 ? .45 : d < .045 ? .35 : 0; } },   // a bollard
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { Pat.tiles(x, y, o, 'conc', null, 2); o.s *= .85; const fx = x - c.ix, fy = y - c.iy, wet = (dx, dy) => { const k = Pat.kind(c.ix + dx + .5, c.iy + dy + .5); return k === 5 || k === 0; };
          if ((fx < .3 && wet(-1, 0)) || (fx > .7 && wet(1, 0)) || (fy < .3 && wet(0, -1)) || (fy > .7 && wet(0, 1))) set(o, fr((x + y) * 1.5) < .5 ? 'yellow' : 'dark', .6);   // hazard stripes along the quay edge
          else if (Math.abs(fr(x / 7) - .5) < .02 || Math.abs(fr(y / 7) - .5) < .02) set(o, 'yellow', .5); break; }
        case 'path': { const t = Pat.track(x, y, c); Pat.planks(t.ac * 1.3, t.al * 1.3, o, 'deck'); o.s += .05; break; }
        case 'wall': { const col = contCol(c); set(o, col, .45 + (fr(c.ix % 2 ? x : y) < .5 ? .1 : 0)); if (fr(x * 5) < .2) o.s *= .8; const fx = x - c.ix, fy = y - c.iy; if (fx < .05 || fy < .05) o.s *= .6; break; }   // container roofs (ribbed)
        case 'low': set(o, 'conc', .6); if (Math.abs(fr(x) - .5) < .08 || Math.abs(fr(y) - .5) < .08) set(o, 'yellow', .7); break;
        case 'rock': { const u = x - c.ix - .5, v = y - c.iy - .5; if (u * u + v * v < .045) { set(o, 'dark', .5); if (u * u + v * v > .03) set(o, 'yellow', .6); } else Pat.tiles(x, y, o, 'conc', null, 2); break; }
        case 'pit': case 'void': Pat.water(x * .7, y * .7, o, 'sea'); o.s = .15 + o.s * .6; break;
        default: set(o, 'dark', .3);
      } },
    side(kind, u, z, c, o) {
      if (kind === 'wall') { const col = contCol(c), lv = Math.floor(z / .78), zz = fr(z / .78); set(o, col, .4 + (fr(u * 6) < .5 ? .14 : 0));   // corrugated steel
        if (zz < .05 || zz > .95) set(o, col, .2); if (fr(u / 2) < .04) { set(o, 'steel', .6); } if (Math.abs(zz - .5) < .3 && Math.abs(fr(u / 2) - .2) < .02) set(o, 'steel', .75);   // door bars
        if (hash(Math.floor(u / 2), lv + c.iy) < .12 && zz > .3 && zz < .6 && fr(u / 2) > .4 && fr(u / 2) < .8) set(o, 'yellow', .55); return; }   // a logo patch
      if (kind === 'pit' || kind === 'void') { set(o, 'conc', .25); if (z > -.06) set(o, 'yellow', .3); if (fr(u * 1.2) < .08) set(o, 'deck', .3); return; }   // quay wall + fenders
      if (kind === 'low') { set(o, 'conc', .5); if (z > o.hh - .1) set(o, 'yellow', .6); return; }
      if (kind === 'rock') { set(o, 'dark', .4); if (Math.abs(z - .3) < .05) set(o, 'yellow', .6); return; }
      set(o, 'conc', .4); },
    props: [
      { spr: 'prop_pr_lamp', on: 'floor', near: 'wall', density: .01, light: ['#ffb050', 54, .6] },
      { spr: 'prop_pr_lamp', on: 'path', density: .008, light: ['#ffb050', 54, .6] },
      { spr: ['prop_pr_crate', 'prop_pr_drums'], on: 'floor', near: 'wall', density: .02, r: .35 },
      { spr: 'prop_pr_forklift', on: 'floor', density: .004, r: .5 },
      { spr: 'prop_pr_ring', on: 'path', density: .01, r: 0 },
    ],
    fx: [{ kind: 'liquid', max: 260, emit: [
      { p: 'crest', rate: 2.6, cols: ['#22485c', '#4a7890'], r: [2, 4], life: 2.4, speed: .35 },
      { p: 'glint', rate: 2.2, cols: ['#ffb050', '#ffe0a0'], r: [1, 2], life: 1 } ] }],
    railing: { over: ['pit', 'void'], style: 'rail', cols: ['#2a2e34', '#b88e10', '#e8bc28'], path: { style: 'rope', cols: ['#2a1e14', '#6c563e', '#86704e'] } },
    weather: { kind: 'mote', cols: ['#8090a8', '#a0b0c0'], rate: 2 },
    mini: { floor: '#4a5158', path: '#6c563e', wall: '#a85212', pit: '#061624' },
  });
  // the moored cargo ship's deck (node skin on the boss berth): red deck paint, hatch covers, white markings
  LW.Themes.reg('pier_ship', {
    ramps: { dk: ['#1e0606', '#3a0c0a', '#5a1410', '#7a2016', '#9a2e1e'], white: ['#8a8e94', '#c0c4ca', '#eef0f2'], hatch: ['#0c1a10', '#163020', '#204a30', '#2c6440'],
      sea: ['#01070e', '#030e18', '#061624', '#0a2234', '#123246', '#22485c'], dark: DARK }, smooth: {},
    hgt: { rock: (x, y, c) => Pat.pillar(x, y, c, .18, 2.6, .3) },
    top(kind, x, y, c, o) { if (kind === 'rock') { set(o, 'white', .8); return; } if (kind === 'pit') { Pat.water(x * .7, y * .7, o, 'sea'); o.s = .15 + o.s * .6; return; }   // an open hold flooded with harbour water
      set(o, 'dk', .45 + .1 * vn(x * 2, y * 2) + (o.hp - .5) * .06);
      if (Math.abs(fr(x / 4) - .5) < .3 && Math.abs(fr(y / 4) - .5) < .3) { set(o, 'hatch', .5 + (fr(x / 4 * 6) < .15 ? -.2 : 0)); } if (Math.abs(fr(x / 8)) < .02) set(o, 'white', .7); },
    side(kind, u, z, c, o) { if (kind === 'rock') { Pat.column(u, z, c, o, 'white', .18, { base: .3, baseM: 'dk', cap: .1 }); if (fr(z * 2) < .04) set(o, 'dk', .5); return; }   // derrick posts: white, red-banded
      if (kind === 'pit') { set(o, 'dk', .35 + .1 * vn(u * 3, z * 6) + (fr(u * 1.5) < .08 ? -.15 : 0)); return; } set(o, 'white', .6); } });
})();
