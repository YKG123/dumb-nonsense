// Lanternwitch — ACT 7B themes (B-side "The Prison Break", another dimension): penitentiary (camp), runeprison (NOT another dungeon:
// teal-green hex-cut stone, amber runes burning in every block), saltflat, ossuary, trench, planetarium (a starry sky everywhere you
// look), msword (inside a 1997 word processor: pages, ruled text, grey window chrome, a teal desktop), shadowrealm (glossy violet-black
// glass, black crystal spires with white rims: the stolen night).
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, fr = v => v - Math.floor(v);
  // hexagonal stone blocks: {e: distance to the cell edge, id}
  const hexc = (x, y, s) => { x /= s; y /= s; const q = x * 2 / 3, r = (-x / 3 + Math.sqrt(3) / 3 * y); let cx = Math.round(q), cz = Math.round(r), cy = Math.round(-q - r);
    const ex = Math.abs(cx - q), ez = Math.abs(cz - r), ey = Math.abs(cy + q + r); if (ex > ey && ex > ez) cx = -cy - cz; else if (ey <= ez) cz = -cx - cy;
    const hx = cx * 1.5, hy = Math.sqrt(3) * (cz + cx / 2), dx = x - hx, dy = y - hy;
    return { e: .866 - Math.max(Math.abs(dy), Math.abs(dx * .866 + dy * .5), Math.abs(dx * .866 - dy * .5)), id: hash(cx * 7 + 3, cz * 13 + 1) }; };
  const starsky = (x, y, o, m, star) => { o.m = m; o.s = .2 + .3 * vn(x * .15, y * .15) + .2 * Math.max(0, vn(x * .4 + 9, y * .4) - .5); if (o.hp > .985) { o.m = star; o.s = .5 + .5 * o.hp; } };

  // ======================================================================================== THE PENITENTIARY DIMENSION (camp)
  LW.Themes.reg('penitentiary', { portal: '#ff8030',
    ramps: {
      conc: ['#2a2a2e', '#38383e', '#48484e', '#5a5a60', '#6e6e74', '#828288'],
      paint: ['#3a4a3a', '#4a5e4a', '#5c745c', '#708a70'],
      bars: ['#1a1a1e', '#2a2a30', '#3e3e46', '#56565e'],
      orange: ['#7a2808', '#a83c10', '#d85a1c', '#f87c30'],
      void: ['#0a0612', '#140c22', '#1e1232', '#2a1844'],
      star: ['#8060c0', '#c0a0ff', '#ffffff'],
    },
    ambient: '#b0aab8', bg: '#0a0612', fogCol: '#1e1232', blend: 0, frontScale: .35, smooth: {}, chasm: true, falls: false,   // pits: the starry void the prison floats in
    hgt: { wall: () => 2.4, void: () => -1, low: () => .5, pit: () => -.3, rock: (x, y, c) => Pat.pillar(x, y, c, .3, 2.4, .2) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': o.m = 'conc'; o.s = .5 + .08 * vn(x * 2, y * 2) + (fr(x / 2) < .04 || fr(y / 2) < .04 ? -.15 : 0); break;
        case 'path': o.m = 'paint'; o.s = .55 + (fr((x + y) * .5) < .1 ? .15 : 0); break;
        case 'wall': if (c.dist <= 1) { o.m = 'bars'; o.s = .5; } else { o.m = 'conc'; o.s = .3; } break;
        case 'low': o.m = 'orange'; o.s = .55; break;
        case 'rock': o.m = 'bars'; o.s = .7; break;
        default: starsky(x, y, o, 'void', 'star');
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'void' || kind === 'pit') { o.m = 'void'; o.s = .3; return; }
      if (kind === 'rock') { if (z < .2 || z > o.hh - .14) { Pat.column(u, z, c, o, 'conc', .3, { base: 0, cap: 0 }); return; } Pat.column(u, z, c, o, 'bars', .3, { base: 0, cap: 0 }); if (fr((LW.Pat.lat(c, o) + 1) * 7) < .5) { o.m = 'void'; o.s = .25 + .1 * vn(u * 3, z * 2); } return; }   // a round cage: concrete collar + cap, bars with the void showing through
      if (kind === 'low') { o.m = 'orange'; o.s = .45; return; }
      o.m = 'paint'; o.s = .5; if (z > 1) { o.m = 'conc'; o.s = .55; } if (fr(u * 3) < .14 && z > .2 && z < 2.1 && o.f === 1 && hash(Math.floor(u / 3), 2) > .4) { o.m = 'bars'; o.s = .7; }   // cell bars
      if (Math.abs(z - 1) < .04) { o.m = 'orange'; o.s = .7; }
    },
    campfire: 'prop_cellbars', tent: 'prop_bunk',
    props: [
      { spr: 'prop_bunk', on: 'floor', near: 'wall', density: .02, r: .4 },
      { spr: 'prop_cellbars', on: 'floor', near: 'wall', density: .015, r: .5 },
    ],
    weather: { kind: 'mote', cols: ['#c0a0ff', '#ffffff'], rate: 3 },
    mini: { floor: '#5a5a60', path: '#5c745c', wall: '#2a2a30', pit: '#140c22' },
  });

  // ======================================================================================== THE ANCIENT RUNE PRISON
  // deep teal-green stone cut in HEXAGONAL blocks, an amber rune burning in many of them; floors of the same hex slabs; bronze grilles;
  // a sickly green glow. Nothing like the grey crypts, the cell blocks or the sky dungeon of the A route.
  const RUNE = ['#5a2a04', '#a05a08', '#e09a20', '#ffd060', '#fff4c0'];
  const runeAt = (u, z, id) => { if (id < .55) return false; const k = ((id * 997) | 0) % 4, a = fr(u * 1.15) - .5, b = fr(z * 1.15) - .5;
    return k === 0 ? (Math.abs(a) < .05 || Math.abs(b - a) < .05) : k === 1 ? (Math.abs(b) < .05 || Math.abs(a + b * .6) < .05) : k === 2 ? Math.abs(Math.hypot(a, b) - .25) < .05 : (Math.abs(a - b) < .05 || Math.abs(a + b) < .05); };
  LW.Themes.reg('runeprison', { portal: '#ffd060',
    ramps: {
      jade: ['#04201c', '#082e28', '#0e3e36', '#165046', '#206458', '#2c7a6a', '#3a907c'],
      rune: RUNE,
      bronze: ['#2a1a08', '#4a3010', '#6a4a1c', '#8a6428', '#aa8038'],
      glow: ['#104a30', '#1c7a4a', '#30b06a', '#70f0a0'],
      dark: ['#020806', '#04100c', '#081812'],
    },
    emissive: ['rune', 'glow'],
    ambient: '#7aa498', bg: '#020806', fogCol: '#0e3e36', blend: 0, frontScale: .4, smooth: {},
    hgt: { wall: () => 2.6, void: () => 2.6, low: () => .55, pit: () => -.5, rock: (x, y, c) => { const u = Math.abs(x - c.ix - .5), v = Math.abs(y - c.iy - .5); return Math.max(u, v * 1.15, (u + v) * .7) < .4 ? 2.2 : 0; } },   // hexagonal pillars
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { const h = hexc(x, y, .9); o.m = 'jade'; o.s = .4 + .2 * h.id + (h.e < .1 ? -.25 : 0); if (h.id > .93 && h.e > .25) { o.m = 'rune'; o.s = .6; } break; }
        case 'path': { const h = hexc(x, y, .55); o.m = 'jade'; o.s = .55 + .15 * h.id + (h.e < .1 ? -.25 : 0); break; }
        case 'wall': if (c.dist <= 1) { o.m = 'bronze'; o.s = .5; } else { o.m = 'dark'; o.s = .6; } break;
        case 'low': o.m = 'bronze'; o.s = .5 + (fr((x + y) * 3) < .3 ? .2 : 0); break;
        case 'rock': o.m = 'rune'; o.s = .7; break;
        case 'pit': o.m = 'glow'; o.s = .3 + .4 * vn(x * 3, y * 3); break;
        default: o.m = 'dark'; o.s = .4;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'bronze'; o.s = fr(u * 4) < .3 ? .7 : .25; return; }   // bronze grilles
      if (kind === 'pit') { o.m = 'jade'; o.s = .3; if (z < -.3) { o.m = 'glow'; o.s = .5; } return; }
      const h = hexc(u + c.ix * .37, z, .55); o.m = 'jade'; o.s = .4 + .22 * h.id + (h.e < .08 ? -.28 : 0) + (kind === 'rock' ? .1 * -LW.Pat.lat(c, o) * 2 : 0);
      if (h.e > .12 && runeAt(u * 1.6, z * 1.6, h.id)) { o.m = 'rune'; o.s = .65 + .2 * (h.e > .3 ? 1 : 0); o.raw = 1; }
    },
    lights: { pit: ['#30b06a', 28, .3, .06], wall: ['#e09a20', 18, .12, .03] },
    props: [
      { spr: 'prop_runechain', on: 'floor', near: 'wall', density: .02 },
      { spr: 'prop_runebrazier', on: 'floor', near: 'wall', density: .012, r: .3, light: ['#ffb040', 40, .5] },
    ],
    weather: { kind: 'mote', cols: ['#ffd060', '#70f0a0'], rate: 4 },
    mini: { floor: '#165046', path: '#206458', wall: '#4a3010', pit: '#1c7a4a' },
  });

  // ======================================================================================== THE SALT FLAT
  // blinding white salt crust cracked into hexagons, a few salt mounds and dead husks, the dimension's violet sky low on every side
  // the great salt flat after the rain: an endless cream-white CRUST (warm, not snow-blue: faint beige ridges where the brine dried,
  // tyre tracks along the lanes, rows of harvested salt cones) ringed by a MIRROR - an inch of water over the salt holding the whole
  // blue sky and its clouds. Cactus islands and a rusted train graveyard out on it. Bright daylight.
  LW.Themes.reg('saltflat', { portal: '#ffffff',
    ramps: {
      salt: ['#b8ae9c', '#ccc2b0', '#dcd4c4', '#e8e2d4', '#f2ede2', '#faf7ef'],
      ridge: ['#a89c86', '#bcb09a', '#cdc2ac'],
      track: ['#9c907a', '#b0a48e'],
      sky: ['#3a7ac8', '#4a8ad4', '#5c9ade', '#70ace6', '#88bfee', '#a4d2f4', '#c4e4fa'],
      cloud: ['#c8d4e4', '#e0e8f2', '#f4f8fc', '#ffffff'],
      brine: ['#d8a8a0', '#e8c0b8', '#f4d8d0'],
      rock: ['#4a3a30', '#5e4a3c', '#74604e', '#8a7660'],
    },
    ambient: '#fffaf2', bg: '#5c9ade', fogCol: '#c4e4fa', blend: .5, frontScale: .6, smooth: { wall: true },
    hgt: { wall: () => -.08, void: () => -.08, low: (x, y, c) => .3 + .25 * vn(x * 3, y * 3), pit: () => -.15, rock: (x, y, c) => Pat.mound(x, y, c, .9, 1.1) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': case 'path': {
          o.m = 'salt'; o.s = .74 + .1 * vn(x * .3, y * .3) + .06 * vn(x * 2.5, y * 2.5) + (o.hp - .5) * .05;
          const rg = Math.abs(vn(x * .45 + 3, y * .45) - .5); if (rg < .009 && vn(x * .2, y * .2 + 5) > .4) { o.m = 'ridge'; o.s = .8; }   // dried brine ridges, soft and wandering
          if (kind === 'path') { const t = Pat.track(x, y, c), a = Math.abs(fr(t.ac * .5) - .5); if (Math.abs(a - .3) < .05) { o.m = 'track'; o.s = .6 + .3 * vn(x * 4, y * 4); } }   // tyre tracks
          if (c.dist <= 1 && vn(x * 1.4, y * 1.4) > .55) { o.m = 'sky'; o.s = .75 + .2 * o.hp; }   // the mirror lapping at the edge
          break; }
        case 'wall': case 'void': {   // the mirror: the sky reflected, clouds drifting in it, a wet sheen line now and then
          const cl = vn(x * .09 + 5, y * .09) + .35 * vn(x * .3, y * .3); o.m = cl > .78 ? 'cloud' : 'sky'; o.s = cl > .78 ? (cl - .78) * 2.5 : .25 + .5 * vn(x * .05, y * .05) + .15 * Math.min(1, (c.dist || 1) / 8);
          if (o.hp > .985) { o.m = 'cloud'; o.s = .9; } break; }
        case 'low': o.m = 'salt'; o.s = .55 + .4 * Pat.slope(x, y); break;   // salt blocks cut and stacked
        case 'rock': o.m = 'rock'; o.s = .3 + .55 * Pat.slope(x, y); break;   // cactus-island rock
        case 'pit': o.m = 'brine'; o.s = .4 + .3 * vn(x * 2, y * 2); break;
        default: o.m = 'sky'; o.s = .5;
      }
    },
    side(kind, u, z, c, o) { if (kind === 'rock') { o.m = 'rock'; o.s = .3 + .25 * vn(u * 3, z * 3); return; } if (kind === 'low') { o.m = 'salt'; o.s = .5 + (fr(z * 3) < .15 ? -.2 : 0); return; } o.m = 'salt'; o.s = .6; },
    props: [
      { spr: 'prop_saltcone', on: 'floor', density: .02, r: .3 },
      { spr: 'prop_bigcactus', on: 'floor', near: 'wall', density: .006, r: .35 },
      { spr: 'prop_rustloco', on: 'floor', density: .0015, r: .9 },
      { spr: 'prop_bones', on: 'floor', density: .004 },
    ],
    sparkle: { ramp: 'salt', col: '#ffffff', density: .006 },
    weather: { kind: 'mote', cols: ['#ffffff'], rate: 2 },
    mini: { floor: '#e8e2d4', path: '#dcd4c4', wall: '#5c9ade', pit: '#e8c0b8' },
  });


  // ======================================================================================== THE OSSUARY
  // walls of stacked skulls and long bones, floors of bone dust and grave slabs, PITS full of bones, bone piles everywhere, candles
  LW.Themes.reg('ossuary', { portal: '#ffe0a0',
    ramps: {
      bone: ['#3a3226', '#54483a', '#706250', '#8e7e68', '#ac9c84', '#c8baa0', '#e2d6bc'],
      dust: ['#2a241c', '#3a3226', '#4a4032', '#5c503e'],
      slab: ['#2a2a2c', '#3a3a3e', '#4c4c52', '#606066'],
      socket: ['#080604', '#120e0a'],
      candle: ['#6a3a08', '#c07010', '#f8b030', '#fff0a0'],
      dark: ['#060504', '#0c0a08', '#14110c'],
    },
    emissive: ['candle'],
    ambient: '#a09484', bg: '#060504', fogCol: '#2a2418', blend: .3, frontScale: .45, smooth: {},
    hgt: { wall: () => 2.4, void: () => 2.4, low: (x, y, c) => .4 + .3 * vn(x * 3, y * 3), pit: (x, y, c) => -2.2 - .4 * vn(x * 2, y * 2), rock: (x, y, c) => Pat.mound(x, y, c, 1, .7) * (Math.hypot(x - c.ix - .5, y - c.iy - .5) < .46 ? 1 : 0) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.dirt(x, y, o, 'dust'); if (o.hp > .95) { o.m = 'bone'; o.s = .7; } break;
        case 'path': Pat.flag(x, y, o, 'slab'); break;
        case 'wall': o.m = 'bone'; o.s = .4 + .3 * vn(x * 4, y * 4); break;
        case 'low': case 'rock': { o.m = 'bone'; o.s = .35 + .5 * Pat.slope(x, y); const a = fr(x * 2.5) - .5, b = fr(y * 2.5) - .5; if (a * a + b * b < .03) { o.m = 'socket'; o.s = .5; } break; }
        case 'pit': { const d = c.dist || 1;   // a deep shaft heaped with bones at the bottom, sinking into black: lit skulls at the lip, nothing but dark in the middle
          o.m = 'dark'; o.s = .15 + .35 * vn(x * 3, y * 3); if (o.hp > .93 && d < 2) { o.m = 'bone'; o.s = .08 + .1 * o.hp; }   // pitch black, the odd dim skull far down
          break; }
        default: o.m = 'dark'; o.s = .4;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'bone'; o.s = .32 + .25 * vn(u * 5, z * 5) + z * .12; if (z < -1) { o.m = 'dark'; o.s = .5; } const su = fr(u * 2.2) - .5, sz = fr(z * 2.2) - .5; if (z > -1 && (Math.abs(su + .14) < .08 || Math.abs(su - .14) < .08) && Math.abs(sz) < .1) { o.m = 'socket'; o.s = .5; } return; }   // the shaft walls: skulls, then darkness
      if (kind === 'low' || kind === 'rock') { o.m = 'bone'; o.s = .4 + .35 * vn(u * 6, z * 6); return; }
      // stacked skulls: rows of skulls (sockets) between courses of long bones laid end-out
      const row = Math.floor(z * 2.2); if (row % 2 === 0) { const su = fr(u * 2.2 + row * .5) - .5, sz = fr(z * 2.2) - .5; o.m = 'bone'; o.s = .55 + .2 * (sz < -.1 ? 1 : 0) - Math.hypot(su, sz) * .4;
        if ((Math.abs(su + .14) < .08 || Math.abs(su - .14) < .08) && Math.abs(sz + .02) < .1) { o.m = 'socket'; o.s = .5; } }
      else { o.m = 'bone'; o.s = .45 + .25 * (fr(u * 5) < .5 ? 1 : 0) + (fr(z * 2.2) < .15 ? -.15 : 0); const cu = fr(u * 5) - .5; if (Math.abs(cu) > .4) { o.m = 'bone'; o.s = .75; } }
      if (hash(Math.floor(u / 3), 7) > .7 && Math.abs(fr(u / 3) - .5) < .04 && z > 1.2 && z < 1.5) { o.m = 'candle'; o.s = .8; o.raw = 1; }
    },
    props: [
      { spr: 'prop_bonepile', on: 'floor', near: 'wall', density: .04, r: .35 },
      { spr: 'prop_candles', on: 'floor', near: 'wall', density: .02, light: ['#ffb040', 30, .45] },
      { spr: 'prop_bones', on: 'floor', density: .03 },
    ],
    weather: { kind: 'ash', cols: ['#c8baa0', '#8e7e68'], rate: 3 },
    railing: { over: ['pit'], cols: ['#2a2218', '#8e7e68', '#e2d6bc'] },   // a bone fence round every pit
    mini: { floor: '#4a4032', path: '#4c4c52', wall: '#ac9c84', pit: '#120e0a' },
  });

  // ======================================================================================== THE TRENCH
  // a muddy, cratered war zone: churned mud (floor), duckboards in the trench bottoms (path), sandbag-and-timber walls, barbed wire
  // (low), shell holes full of brown water (pit), shattered stumps (rock), smoke and drizzle
  LW.Themes.reg('trench', { portal: '#c0a060',
    ramps: {
      mud: ['#1c140c', '#2a1e12', '#3a2a1a', '#4c3824', '#5e4830', '#72583c'],
      board: ['#2a1e12', '#3e2c1a', '#544024', '#6a5230'],
      bag: ['#3a3424', '#504830', '#685e40', '#827652', '#9a8e66'],
      wire: ['#141210', '#242018', '#3a342a'],
      water: ['#1a1810', '#2a2618', '#3a3420', '#4c442a'],
      smoke: ['#3a3a38', '#565652', '#72726c'],
      dark: ['#060504', '#0c0a08', '#14100c'],
    },
    ambient: '#a8a090', bg: '#060504', fogCol: '#4a4438', blend: .6, frontScale: .6, smooth: { wall: true },
    fog: { col: '#a8a090', alpha: .2, base: .06, scale: 1, drift: [5, 1] },
    cliff: (u, z, c, o) => { const r = Math.floor(z * 3.4), id = Math.floor(u * 1.6 + (r & 1) * .5); o.m = 'bag'; o.s = .4 + .3 * hash(id, r) - (fr(z * 3.4) < .15 ? .2 : 0); if (fr(u / 2.4) < .06) { o.m = 'board'; o.s = .4; } },   // sandbagged trench walls
    hgt: { wall: (x, y, c) => 1.2 + Pat.mound(x, y, c, .7, .7), void: () => 1.3, low: () => .4, pit: () => -.4, rock: (x, y, c) => Pat.pillar(x, y, c, .14, 1.4, .1) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.dirt(x, y, o, 'mud'); if (vn(x * .9, y * .9 + 3) > .68) { o.m = 'water'; o.s = .4 + .2 * vn(x * 4, y * 4); } break;
        case 'path': { const t = Pat.track(x, y, c); o.m = 'board'; o.s = .45 + .2 * hash(Math.floor(t.al * 2), 1) + (fr(t.al * 2) < .15 ? -.25 : 0) + (Math.abs(fr(t.ac) - .5) > .4 ? -.2 : 0); break; }   // duckboards
        case 'wall': o.m = 'mud'; o.s = .3 + .5 * Pat.slope(x, y); break;
        case 'low': o.m = 'wire'; o.s = .4 + (fr((x + y) * 6) < .2 ? .3 : 0); break;
        case 'rock': o.m = 'board'; o.s = .5; break;
        case 'pit': Pat.water(x, y, o, 'water'); break;
        default: o.m = 'mud'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'wire'; o.s = (Math.abs(fr(u * 3 + z * 2) - .5) < .08 || Math.abs(fr(u * 3 - z * 2) - .5) < .08) ? .8 : .1; return; }   // barbed wire coils
      if (kind === 'rock') { o.m = 'board'; o.s = .35 + .2 * vn(u * 4, z * 4); return; }
      o.m = 'mud'; o.s = .35 + .2 * vn(u * 3, z * 3);
    },
    props: [
      { spr: 'prop_sandbags', on: 'floor', near: 'wall', density: .03, r: .4 },
      { spr: 'prop_helmet', on: 'floor', density: .01 },
      { spr: 'prop_shellcrate', on: 'floor', near: 'wall', density: .012, r: .3 },
    ],
    weather: { kind: 'rain', cols: ['#8a8070'], rate: 30 },
    mini: { floor: '#4c3824', path: '#544024', wall: '#685e40', pit: '#2a2618' },
  });

  // ======================================================================================== THE PLANETARIUM
  // a vast domed observatory floating in space: deep navy floors inlaid with silver constellations, brass orreries, glass walls, and
  // beyond every edge (void / pits) the STARRY SKY - nebulae, starfields, the odd planet
  LW.Themes.reg('planetarium', { portal: '#a0c0ff',
    ramps: {
      navy: ['#141c30', '#1c263e', '#26324e', '#303e60', '#3c4c72', '#4a5c86', '#5a6e9a'],
      silver: ['#4a5068', '#6a7088', '#9098b0', '#c0c8dc'],
      brass: ['#3a2406', '#5e3c0c', '#8a5c18', '#b07c26', '#d4a03c', '#f0c860'],
      carpet: ['#0e0a1e', '#160f2c', '#1e163c', '#28204e'],
      glass: ['#0a1430', '#122048', '#1c3060', '#2a4478'],
      space: ['#010108', '#020312', '#04061e', '#070a2a', '#0c1036'],
      neb: ['#0a1236', '#102048', '#183260', '#22467a', '#305c94'],
      star: ['#8090d0', '#c0ccf0', '#ffffff', '#fff4c0'],
    },
    emissive: ['star', 'neb', 'space'],
    ambient: '#b0b8d8', bg: '#010108', fogCol: '#04061e', blend: 0, frontScale: .4, smooth: {}, chasm: true, falls: false,   // pits: the dome sky
    hgt: { wall: () => 1.4, void: () => -2, low: () => .5, pit: () => -2, rock: (x, y, c) => Pat.pillar(x, y, c, .3, 1.2, .2) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { // polished black-blue stone, a soft sheen, a faint gold inlay grid every few tiles and the odd tiny reflected star
          // big polished slate-blue flags (each its own tone), a fine dark joint, a gold inlay line every other row, a brass lip at the drop
          const fx = Math.floor(x / 2), fy = Math.floor(y / 2); o.m = 'navy'; o.s = .42 + .16 * hash(fx, fy) + .08 * vn(x * .5, y * .5) + .04 * (o.hp - .5);
          if (fr(x / 2) < .05 || fr(y / 2) < .05) o.s = .15;
          if ((fy & 1) && Math.abs(fr(y / 2) - .5) < .03) { o.m = 'brass'; o.s = .55; }
          if (c.dist <= 1 && Math.min(fr(x), 1 - fr(x), fr(y), 1 - fr(y)) < .1) { o.m = 'brass'; o.s = .7; }
          if (o.hp > .996) { o.m = 'star'; o.s = .4; } break; }
        case 'path': { const t = Pat.track(x, y, c); o.m = 'carpet'; o.s = .5 + .1 * vn(x * 2, y * 2); if (Math.abs(fr(t.ac * .5) - .5) > .42) { o.m = 'brass'; o.s = .45; } break; }   // a dark runner with gold edging
        case 'wall': if (c.dist <= 1) { o.m = 'brass'; o.s = .5; } else { o.m = 'glass'; o.s = .4; } break;
        case 'low': o.m = 'brass'; o.s = .55; break;
        case 'rock': o.m = 'brass'; o.s = .7; break;
        default: { // the dome sky beyond the walkways: deep space, a soft blue Milky Way band, crisp stars
          const band = Math.exp(-Math.pow((x - y) * .045 + vn(x * .05, y * .05) * 1.2 - .6, 2) * 6), nb = band * (.5 + .5 * vn(x * .15, y * .15));
          o.m = nb > .35 ? 'neb' : 'space'; o.s = nb > .35 ? (nb - .35) * 1.3 : .25 + .5 * nb;
          if (o.hp > .992) { o.m = 'star'; o.s = .55 + .45 * (o.hp - .992) * 125; } else if (o.hp > .982 - band * .02) { o.m = 'star'; o.s = .05; } }
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'void' || kind === 'pit') { o.m = 'space'; o.s = .3 + .2 * vn(u * .5, z); if (hash(Math.floor(u * 7), Math.floor(z * 7)) > .985) { o.m = 'star'; o.s = .6; } return; }
      if (kind === 'low') { o.m = 'brass'; o.s = .45; return; }
      if (kind === 'rock') { o.m = 'brass'; o.s = .45 + .35 * -LW.Pat.lat(c, o) * 2; return; }
      o.m = 'glass'; o.s = .3 + .2 * (z / o.hh); if (fr(u / 1.5) < .06 || z > o.hh - .1) { o.m = 'brass'; o.s = .55; } if (hash(Math.floor(u * 5), Math.floor(z * 5)) > .97) { o.m = 'star'; o.s = .7; }
    },
    props: [
      { spr: 'prop_orrery', on: 'floor', density: .006, r: .45, fps: 2, light: ['#f0c860', 32, .45] },
      { spr: 'prop_telescope', on: 'floor', near: 'wall', density: .01, r: .3 },
      { spr: 'prop_starshard', on: 'floor', density: .01, glow: true },
    ],
    lights: { void: ['#4060c0', 40, .12, .003] },
    weather: { kind: 'mote', cols: ['#ffffff', '#c0d0ff'], rate: 3 },
    mini: { floor: '#3c4c72', path: '#28204e', wall: '#1c3060', pit: '#04061e' },
  });

  // ======================================================================================== MICROSOFT WORD (1997)
  // the floor is a PAGE: white paper with ruled lines of grey "text", margins, the odd red squiggle and blue hyperlink; the walls are
  // the grey window chrome (toolbars, buttons, scroll bars); the void around is the teal desktop
  LW.Themes.reg('msword', { portal: '#000080',
    ramps: {
      page: ['#a8a8a8', '#c0c0c0', '#d8d8d8', '#ececec', '#f8f8f8', '#ffffff'],
      text: ['#000000', '#303030', '#606060'],
      chrome: ['#404040', '#808080', '#a0a0a0', '#c0c0c0', '#dfdfdf', '#ffffff'],
      title: ['#000040', '#000080', '#1084d0', '#40a0f0'],
      desk: ['#004040', '#006060', '#008080', '#20a0a0'],
      red: ['#800000', '#ff0000', '#ff8080'], link: ['#000080', '#0000ff', '#8080ff'],
    },
    ambient: '#ffffff', bg: '#008080', fogCol: '#008080', blend: 0, frontScale: .3, smooth: {}, flatOk: ['pit'],   // pits: the flat teal desktop showing through (icons dotted on it)
    hgt: { wall: () => 1.4, void: () => -.6, low: () => .4, pit: () => -.4, rock: (x, y, c) => { const u = Math.abs(x - c.ix - .5), v = Math.abs(y - c.iy - .5); return u < .42 && v < .42 ? .9 : 0; } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { o.m = 'page'; o.s = .92; const ly = fr(y * 2.6), word = hash(Math.floor(x * 1.2 + Math.floor(y * 2.6) * 3), Math.floor(y * 2.6));
          if (ly > .35 && ly < .6 && word > .25 && fr(x * 1.2) < .85) { o.m = 'text'; o.s = .6 + .2 * word; if (word > .97) { o.m = 'link'; o.s = .7; } if (word < .3 && ly > .52) { o.m = 'red'; o.s = .7; } } break; }
        case 'path': o.m = 'page'; o.s = .78; if (fr(x * 4) < .5 && fr(y * 4) < .5) o.s = .82; break;   // the margins
        case 'wall': if (c.dist <= 1) { o.m = 'chrome'; o.s = .75; } else { o.m = 'chrome'; o.s = .55; if (fr(x * 1.2) < .1 || fr(y * 1.2) < .1) o.s = .35; } break;
        case 'low': o.m = 'chrome'; o.s = .7; break;
        case 'rock': o.m = 'chrome'; o.s = .85; break;
        case 'pit': { o.m = 'desk'; o.s = .5; const fx = fr(x / 1.5), fy = fr(y / 1.5), k = hash(Math.floor(x / 1.5), Math.floor(y / 1.5)); if (k > .6 && fx > .3 && fx < .7 && fy > .25 && fy < .6) { o.m = k > .8 ? 'link' : 'chrome'; o.s = fx < .36 || fy < .31 ? .9 : .55; } else if (k > .6 && fx > .25 && fx < .75 && fy > .66 && fy < .74) { o.m = 'page'; o.s = .9; } break; }   // the desktop showing through, icons + labels
        default: o.m = 'desk'; o.s = .55 + .03 * vn(x, y);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'void' || kind === 'pit') { o.m = 'desk'; o.s = .35; return; }
      if (kind === 'rock' || kind === 'low') { o.m = 'chrome'; o.s = z > o.hh - .1 ? .95 : .55; if (fr(u) < .08) o.s = .3; return; }   // 3-D buttons
      // window chrome: a title bar on top, then menu + toolbar strips with little buttons, then the white page edge
      o.m = 'chrome'; o.s = .7; if (z > o.hh - .25) { o.m = 'title'; o.s = .55 + .3 * (fr(u * .1) * 1); if (fr(u / 6) > .93 && z > o.hh - .2) { o.m = 'chrome'; o.s = .75; } return; }
      if (z > o.hh - .45) { o.m = 'chrome'; o.s = .75; if (fr(u * .8) < .3 && Math.abs(z - (o.hh - .35)) < .04) { o.m = 'text'; o.s = .5; } return; }
      if (z > o.hh - .75) { const bu = fr(u * 1.6); o.m = 'chrome'; o.s = bu < .08 ? .95 : bu > .92 ? .35 : .7; if (bu > .3 && bu < .7 && Math.abs(z - (o.hh - .6)) < .06) { o.m = hash(Math.floor(u * 1.6), 3) > .5 ? 'link' : 'red'; o.s = .6; } return; }
      o.m = 'chrome'; o.s = .6 - (z < .1 ? .2 : 0);
    },
    props: [
      { spr: 'prop_bigletter', on: 'floor', density: .006, r: .4 },
      { spr: 'prop_hourglass', on: 'path', density: .006, r: .2 },
    ],
    weather: { kind: 'glitch', cols: ['#000080', '#ffffff'], rate: 1 },
    mini: { floor: '#ffffff', path: '#d8d8d8', wall: '#808080', pit: '#008080' },
  });

  // ======================================================================================== THE SHADOW REALM
  // not the Outer Darkness: this is the NIGHT itself, stolen and bottled. Glossy violet-black glass underfoot reflecting pin-point
  // white lights, towering black crystal spires with hard white rims, mirror-still pools of ink, violet fog, falling white ash
  LW.Themes.reg('shadowrealm', { portal: '#e0c8ff',
    ramps: {
      glass: ['#04020a', '#080414', '#0e0820', '#160c2e', '#20123e', '#2c1a50'],
      shine: ['#3a2460', '#6a48a0', '#b090e0', '#ffffff'],
      crystal: ['#020104', '#06030c', '#0c0618', '#140a24'],
      rim: ['#8a6ac8', '#c0a8f0', '#ffffff'],
      ink: ['#000000', '#04020a', '#0a0616'],
      eye: ['#ffffff', '#e0c8ff'],
    },
    emissive: ['rim', 'shine', 'eye'],
    ambient: '#6a5a8a', bg: '#000000', fogCol: '#1a0c30', blend: .3, frontScale: .8, smooth: {},
    fog: { col: '#3a2060', alpha: .3, base: .1, scale: .9, drift: [-6, 2] },
    hgt: { wall: (x, y, c) => 2 + 3.5 * hash(Math.floor(x / 1.5), Math.floor(y / 1.5)), void: () => -2, low: () => .6, pit: () => -.25, rock: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5, d = Math.max(Math.abs(u) + Math.abs(v) * .6, Math.abs(v) + Math.abs(u) * .6); return d < .45 ? (.45 - d) * 9 : 0; } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': case 'path': { o.m = 'glass'; o.s = .3 + .3 * vn(x * .6, y * .6) + (kind === 'path' ? .15 : 0); if (fr((x - y) * .5 + vn(x * .2, y * .2) * 2) < .02) { o.m = 'shine'; o.s = .4; } if (o.hp > .993) { o.m = 'shine'; o.s = .9; } break; }   // glossy, with glints
        case 'wall': case 'rock': o.m = 'crystal'; o.s = .3 + .6 * Pat.slope(x, y); if (Pat.slope(x, y) > .75) { o.m = 'rim'; o.s = .5; } break;
        case 'low': o.m = 'crystal'; o.s = .6; break;
        case 'pit': o.m = 'ink'; o.s = .4; if (o.hp > .99) { o.m = 'eye'; o.s = .8; } break;
        default: o.m = 'ink'; o.s = .3; if (o.hp > .996) { o.m = 'shine'; o.s = .6; }
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'void' || kind === 'pit') { o.m = 'ink'; o.s = .4; return; }
      o.m = 'crystal'; o.s = .4 + .2 * (kind === 'rock' ? -LW.Pat.lat(c, o) * 2 : vn(u * 2, z)); if (fr(u * 1.3 + z * .2) < .05 || z > o.hh - .08) { o.m = 'rim'; o.s = .55; o.raw = 1; }   // hard white-violet edges
    },
    props: [
      { spr: 'prop_shadowspike', on: 'floor', near: 'wall', density: .015, r: .3 },
      { spr: 'prop_eyes', on: 'void', density: .01, glow: true },
    ],
    weather: { kind: 'ash', cols: ['#ffffff', '#c0a8f0'], rate: 7 },
    mini: { floor: '#160c2e', path: '#20123e', wall: '#06030c', pit: '#000000' },
  });
})();
