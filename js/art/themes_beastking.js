// Lanternwitch — ACT 5B themes (B-side "The Beast King"): granary (camp), highland, scarland, london, slums, drain, wolfden, hockey.
// Rainy, overcast daylight Britain. Contract: the doc comment at the top of js/world.js.
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, fr = v => v - Math.floor(v);
  const RAIN = { kind: 'rain', cols: ['#a8b8c8', '#c8d4e0'], rate: 60 };
  const rug = (x, y, c, o, m, edgeM) => { const fx = x - c.ix, fy = y - c.iy, s = c.same, e = .12;
    const edge = (fx < e && !(s & 1)) || (fy < e && !(s & 2)) || (fx > 1 - e && !(s & 4)) || (fy > 1 - e && !(s & 8)); o.m = edge ? edgeM : m; o.s = edge ? .65 : .5 + (o.hp - .5) * .08; };
  const puddle = (x, y, o, m, k = .68) => { if (vn(x * .55 + 7, y * .55 + 3) > k) { o.m = m; o.s = .35 + .25 * vn(x * 3, y * 3) + (o.hp > .97 ? .45 : 0); return true; } return false; };
  // claw marks: three parallel diagonal gouges, at hashed spots on a face (u along, z up)
  const claws = (u, z, seed) => { const cu = Math.floor(u / 2.2), h = hash(cu + seed, 17); if (h < .45) return false; const lu = fr(u / 2.2) * 2.2 - .5 - h * .6, lz = z - .5 - h * .8;
    if (lz < 0 || lz > 1.1) return false; for (let k = 0; k < 3; k++) if (Math.abs(lu - k * .22 - lz * .45) < .045) return true; return false; };

  // ======================================================================================== GRANARY TOWN (camp)
  LW.Themes.reg('granary', { portal: '#ffd080',
    ramps: {
      dirt: ['#3a2c1c', '#4e3c28', '#644e34', '#7a6040', '#92744e', '#aa8a5e'],
      hay: ['#6a5418', '#8a6e20', '#ac8c2c', '#cca83c', '#e8c452', '#fadc70'],
      barn: ['#3a0c0c', '#561412', '#741e18', '#922a20', '#ae3a2a', '#c8503a'],
      wood: ['#2a1c10', '#3e2a18', '#563a22', '#6e4c2e'],
      white: ['#8a8680', '#aca8a0', '#cac6be', '#e4e0d8', '#f6f4ee'],
      grass: ['#1c2a14', '#283a1c', '#344c24', '#42602e', '#52743a'],
      pond: ['#101810', '#18261a', '#223624', '#2e4a2e', '#42603c', '#5e7a52', '#8a9e74'],   // duck pond / trough water
      dark: ['#0c0a08', '#141210', '#1c1814'],
    },
    ambient: '#c8c8c4', bg: '#0c0a08', fogCol: '#4a4a48', blend: .5, frontScale: .4, smooth: {},
    hgt: { wall: () => 2.6, void: () => 2.6, low: () => .6, pit: () => -.3, rock: (x, y, c) => Pat.dome(x, y, c, .42, 1.2) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.dirt(x, y, o, 'dirt'); if (vn(x * .8, y * .8) > .66) { o.m = 'hay'; o.s = .35 + .3 * vn(x * 6, y * 2); } puddle(x, y, o, 'white', .8); break;
        case 'path': Pat.planks(x, y, o, 'wood'); break;
        case 'wall': if (c.dist <= 1) { o.m = 'barn'; o.s = .4; } else { o.m = 'wood'; o.s = .35 + .2 * vn(x * 2, y * 2); } break;
        case 'low': Pat.planks(x * 2, y, o, 'hay'); break;
        case 'rock': o.m = 'hay'; o.s = .4 + .5 * Pat.slope(x, y); break;
        case 'pit': Pat.water(x, y, o, 'pond'); if (vn(x * 3 + 7, y * 3) > .8) { o.m = 'grass'; o.s = .55 + .3 * vn(x * 9, y * 9); } break;   // green duck pond, duckweed rafts
        default: Pat.grass(x, y, o, 'grass');
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'hay'; o.s = .5 + .2 * vn(u * 6, z * 8); return; }
      if (kind === 'rock') { o.m = 'hay'; o.s = .45 + .3 * vn(u * 5, z * 5); return; }
      if (kind === 'pit') { Pat.rockface(u, z + 3, o, 'dirt'); o.s *= z < -.2 ? .6 : .85; return; }   // muddy pond bank
      o.m = 'barn'; o.s = .5 + (fr(u * 2.5) < .12 ? -.2 : 0) + .05 * vn(u * 3, z * 3);   // barn boards
      if (fr(u / 3.6) > .35 && fr(u / 3.6) < .65 && z < 1.6 && o.hh > 2) { o.m = 'white'; const a = fr(u / 3.6) - .5, b = z - .8; o.s = (Math.abs(a) > .13 || Math.abs(Math.abs(a) - Math.abs(b) * .2) < .03) ? .8 : .25; }   // white X barn doors
      if (z > o.hh - .15) { o.m = 'white'; o.s = .8; }
    },
    campfire: 'prop_campfire', tent: 'prop_haycart',
    props: [
      { spr: 'prop_haybale', on: 'floor', near: 'wall', density: .03, r: .4 },
      { spr: 'prop_silo_s', on: 'wall', density: .02 },
      { spr: 'prop_picket', on: 'floor', near: 'wall', density: .02 },
      { spr: 'prop_wolfsign', on: 'floor', density: .004, r: .2 },
    ],
    weather: { kind: 'rain', cols: ['#a8b8c8', '#c8d4e0'], rate: 30 },
    mini: { floor: '#7a6040', path: '#563a22', wall: '#922a20', pit: '#141210' },
  });

  // ======================================================================================== THE HIGHLANDS
  // A Lemmings-"Highland" daydream of Scotland, cheerful and loud: bright hills of brushy wavy grass whose flanks spill dark bush
  // studded with orange flowers over a skirt of grey pebble scree; TARTAN block walkways (red / yellow / green / blue gingham, every
  // block bevelled); riveted STEEL plates with a spanner bar for ledges, stair risers and loch tanks; cobalt water; tartan crates;
  // phone boxes, whisky casks, lollipop trees, clouds drifting over the edge, and long plaid banners streaming in the wind.
  const TARTS = ['tred', 'tyel', 'tgrn', 'tblu', 'tred', 'tgrn', 'tyel'];
  // gingham block: a,b in 0..1 across the block face, n checks per side; two half-tone bands overlap into three tones + a bevel
  const tart = (a, b, m, o, n = 4) => { o.m = m; o.s = .8 - (fr(a * n) < .5 ? .22 : 0) - (fr(b * n) < .5 ? .22 : 0) + (o.hp - .5) * .05;
    if (a < .06 || b < .06) o.s = .98; else if (a > .94 || b > .94) o.s = .12; };
  // riveted steel plate: rust-orange rim, bevelled grey frame, dark recess crossed by a pale spanner bar with orange ends
  const steel = (a, b, o) => { const fa = fr(a), fb = fr(b); o.m = 'steel';
    if (fa < .05 || fb < .05 || fa > .95 || fb > .95) { o.m = 'rust'; o.s = fa < .05 || fb < .05 ? .8 : .35; return; }
    if (fa < .15 || fb < .15) { o.s = .85; return; } if (fa > .85 || fb > .85) { o.s = .4; return; }
    o.s = .14 + (o.hp - .5) * .05; const d = fa + fb - 1, al = fa - fb;
    if (Math.abs(d) < .09 && Math.abs(al) < .5) { o.s = d < -.03 ? .95 : .62; if (Math.abs(al) > .38) { o.m = 'rust'; o.s = .75; } } };
  // round grey pebbles, lit from the upper left; k = stones per unit
  const pebble = (a, b, o, k = 6) => { const X = a * k, Y = b * k + (Math.floor(a * k) & 1) * .5, fx = fr(X) - .5, fy = fr(Y) - .5, h = hash(Math.floor(X), Math.floor(Y));
    o.m = 'pebble'; const r2 = fx * fx + fy * fy, R = .15 + .08 * h; o.s = r2 < R ? .5 + .35 * h - (fx + fy) * .9 : .06; };
  // dark bush with orange flowers
  const bush = (a, b, o) => { o.m = 'bush'; o.s = .2 + .6 * vn(a * 5, b * 5) + (o.hp - .5) * .2; const X = a * 7, Y = b * 7, fl = hash(Math.floor(X) + 11, Math.floor(Y) + 3);
    if (fl > .8 && fr(X) < .55 && fr(Y) < .6) { o.m = 'flower'; o.s = .35 + (fr(X) + fr(Y) < .5 ? .5 : 0) + (fl - .8); } };
  // brushy wavy grass: dark strokes with a light lip, like a painted hillside
  const wavy = (x, y, o, k = 1) => { const w = vn(x * 1.3 + 3, y * 1.3) * 1.6 + vn(x * 4, y * 4) * .35, b = fr((x * .9 - y * .5) * 3.2 * k + w * 2); o.m = 'grass';
    o.s = .56 + .18 * vn(x * .7, y * .7) + (b < .16 ? -.26 : b < .24 ? .2 : 0) + (o.hp - .5) * .1; };
  const scree = (u, z, o, hh) => { const lip = hh - .1, mid = hh * .42 - .12 * vn(u * 2.7, 4.1);   // a face: grass lip, bush band, pebbles
    if (z > lip) { wavy(u, z * 3, o); o.s += .15; } else if (z > mid) bush(u, z, o); else pebble(u, z, o); };
  LW.Themes.reg('highland', { portal: '#ffb040',
    ramps: {
      grass: ['#163e12', '#245e1a', '#367e22', '#4c9c2c', '#68b83a', '#8cd04e', '#b4e470'],
      bush: ['#0a1e0c', '#123014', '#1c421a', '#28561e'],
      flower: ['#8a2c06', '#d04a0c', '#ff7a1e', '#ffb048'],
      pebble: ['#24262e', '#4a4c56', '#7a7c86', '#aeb0b8', '#e2e4ea'],
      steel: ['#1a1c20', '#3a3c42', '#5e6068', '#8c8e96', '#bcbec6'],
      rust: ['#5a1c04', '#9a3a0a', '#d8601a', '#ff8a3a'],
      tred: ['#4a0c06', '#86180c', '#c42e16', '#ee5a24', '#ff8c48'],
      tyel: ['#5a4206', '#9a780c', '#d4ac1a', '#f2d63a', '#fff27a'],
      tgrn: ['#0c260a', '#184212', '#285e1a', '#3c7c26', '#58a036'],
      tblu: ['#0a1648', '#142c7e', '#2046b6', '#3666e0', '#6a94ff'],
      water: ['#081250', '#0e1e7a', '#1630a8', '#2248d2', '#3c6af0', '#86a8ff'],
      dark: ['#06120a', '#0c1c12', '#14281a'],
    },
    ambient: '#d0d4dc', bg: '#0c1c12', fogCol: '#1c3a24', blend: .5, frontScale: .55, smooth: {}, elevTint: .06,
    sparkle: { ramp: 'water', col: '#c8d8ff', density: .01 },
    cliff: (u, z, c, o, stair) => { if (stair) return steel(u * 2, z * 2, o); scree(u, z, o, o.hh); },
    hgt: { wall: (x, y, c) => .8 + Pat.mound(x, y, c, 1.1, .38), void: () => 1.2, low: () => .5, pit: () => -.4,
      rock: (x, y, c) => { const s = .36, u = x - c.ix - .5, v = y - c.iy - .5; return Math.abs(u) < s && Math.abs(v) < s ? (c.h > .55 ? 1.2 : .72) : 0; } },   // tartan crates
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': wavy(x, y, o); o.s += .06; { const p = vn(x * .7 + 9, y * .7 + 4); if (p > .82) pebble(x, y, o); else if (p > .78) bush(x, y, o); else if (hash(Math.floor(x * 5), Math.floor(y * 5)) > .985) { o.m = 'flower'; o.s = .8; } } break;
        case 'path': { const bx = Math.floor(x), by = Math.floor(y); tart(x - bx, y - by, TARTS[(hash(bx >> 1, by >> 1) * TARTS.length) | 0], o); } break;
        case 'wall': wavy(x, y, o, 1.3); o.s = o.s * (.6 + .4 * Pat.slope(x, y)); break;   // hill crowns (their faces: scree, below)
        case 'low': steel(x * 2, y * 2, o); break;
        case 'rock': { const s = .36; tart((x - c.ix - .5 + s) / (2 * s), (y - c.iy - .5 + s) / (2 * s), TARTS[(c.h2 * TARTS.length) | 0], o, 3); } break;
        case 'pit': Pat.water(x, y, o, 'water'); break;
        default: wavy(x, y, o); o.s *= .8;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low' || kind === 'pit') return steel(u * 2, z * 2, o);   // steel ledges + the steel tanks the lochs sit in
      if (kind === 'rock') { const s = .36, base = Math.floor(u), a = (u - base - .5 + s) / (2 * s); tart(a, 1 - z / Math.max(.1, o.hh), TARTS[(c.h2 * TARTS.length) | 0], o, 3); return; }
      if (kind === 'path') { tart(fr(u), 1 - fr(z), 'tred', o); return; }
      scree(u, z, o, o.hh);
    },
    props: [
      { spr: ['prop_plaidbanner_r', 'prop_plaidbanner_g', 'prop_plaidbanner_y', 'prop_plaidbanner_b'], on: 'floor', near: 'wall', density: .03, r: .15 },
      { spr: ['prop_plaidbanner_r', 'prop_plaidbanner_g', 'prop_plaidbanner_y', 'prop_plaidbanner_b'], on: 'wall', front: false, density: .012, r: 0 },
      { spr: 'prop_phonebox', on: 'floor', near: 'wall', density: .004, r: .35 },
      { spr: 'prop_cask', on: 'floor', near: 'wall', density: .012, r: .3 },
      { spr: 'prop_thistle', on: 'floor', density: .015 },
      { spr: 'prop_standingstone', on: 'floor', near: 'wall', density: .004, r: .35 },
      { spr: 'prop_lolltree', on: 'wall', density: .035, bake: true },
      { spr: 'prop_snowrock', on: 'wall', density: .008, bake: true },
      { spr: 'prop_cloud', on: ['wall', 'void'], front: false, density: .006, bake: true, z: 3.2 },
    ],
    mini: { floor: '#4c9c2c', path: '#c42e16', wall: '#245e1a', pit: '#1630a8' },
  });

  // ======================================================================================== SCARLAND
  // red-brown badlands where the packs fight: dusty hardpan, rust-red ridges gouged with CLAW MARKS, bones, tufts of dead grass
  LW.Themes.reg('scarland', { portal: '#ff7050',
    ramps: {
      dust: ['#3a2418', '#4e3220', '#64422a', '#7a5434', '#906840', '#a67e50'],
      rock: ['#2a1210', '#401c16', '#58281e', '#723626', '#8c4630', '#a65a3e', '#c07050'],
      bone: ['#8a8070', '#aaa08e', '#c8bea8', '#e4dcc4'],
      grass: ['#4a3a1c', '#5e4a24', '#74602e'],
      gash: ['#100604', '#1c0a06', '#2a100a'],
      blood: ['#2a0206', '#3a0408', '#5a080e', '#801016', '#a82028', '#d04848'],
      dark: ['#0a0604', '#120a08', '#1a100c'],
    },
    ambient: '#d4bca8', bg: '#120a08', fogCol: '#6a3a28', blend: .6, frontScale: .32, smooth: {}, readable: { edge: .5, top: .72 },   // real rock faces: smooth walls smeared into ||||| streaks
    cliff: (u, z, c, o) => { Pat.rockface(u, z, o, 'rock'); if (claws(u, z, 3)) { o.m = 'gash'; o.s = .5; } },
    hgt: { wall: (x, y) => 1.3 + .9 * vn(x * .45 + 5.5, y * .45 + 2.5) + .15 * vn(x * 1.3, y * 1.3), void: () => 1.5, low: () => .45, pit: () => -.5, rock: (x, y, c) => Pat.dome(x, y, c, .42, 1.6) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.dirt(x, y, o, 'dust'); Pat.cracks(x, y, o, .7); if (o.hp > .97) { o.m = 'bone'; o.s = .7; } if (vn(x * 2 + 9, y * 2) > .78) { o.m = 'grass'; o.s = .4 + .3 * vn(x * 6, y * 6); } break;
        case 'path': Pat.dirt(x, y, o, 'dust'); o.s += .12; if (vn(x * .8, y * .8 + 5) > .75) { o.m = 'blood'; o.s = .4; } break;
        case 'wall': o.m = 'rock'; o.s = .25 + .6 * Pat.slope(x, y); { const d = fr((x - y) * .7 + vn(x, y) * .3); if (d < .05 && vn(x * .4, y * .4) > .5) { o.m = 'gash'; o.s = .4; } } break;   // claw furrows on the ridges
        case 'low': o.m = 'bone'; o.s = .5 + .3 * vn(x * 5, y * 5); break;
        case 'rock': o.m = 'rock'; o.s = .3 + .6 * Pat.slope(x, y); break;
        case 'pit': Pat.water(x * .8, y * .8, o, 'blood'); o.s *= .85; if (vn(x * 2.2 + 3, y * 2.2) > .74) { o.m = 'bone'; o.s = .35 + .4 * vn(x * 7, y * 7); } break;   // blood pooled in the gouges, bones awash
        default: o.m = 'dark'; o.s = .4;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'bone'; o.s = .5 + (fr(u * 3) < .3 ? .2 : 0); return; }
      Pat.rockface(u, z, o, 'rock'); if (claws(u, z, kind === 'rock' ? c.ix * 7 + c.iy : 1)) { o.m = 'gash'; o.s = .5; }
    },
    props: [
      { spr: 'prop_bonepile', on: 'floor', near: 'wall', density: .015, r: .35 },
      { spr: 'prop_ribs', on: 'floor', density: .006, r: .4 },
      { spr: 'prop_deadtree', on: 'wall', density: .03, bake: true },
      { spr: 'prop_packtotem', on: 'floor', near: 'wall', density: .006, r: .3 },
    ],
    weather: { kind: 'ash', cols: ['#a67e50', '#7a5434'], rate: 6 },
    mini: { floor: '#7a5434', path: '#906840', wall: '#723626', pit: '#1c0a06' },
  });

  // ======================================================================================== RAINY LONDON
  // old London in the rain: wet flagstone pavements (floor) with reflections, cobbled roads (path), and TERRACED TOWNHOUSES for walls:
  // each block a different front (London stock brick, red brick, white stucco), rusticated stucco ground floors, tall sash windows
  // with white glazing bars and stone lintels, cornice + parapet, black iron railings, the odd lit window; slate roofs with chimney
  // pots seen from above. Gas lamps; a gothic clock tower in the square (landmark).
  const FRONTS = ['stock', 'redb', 'stucco'];
  LW.Themes.reg('london', { portal: '#d8c890',
    ramps: {
      flag: ['#2a2c30', '#3a3c42', '#4c4e54', '#5e6066', '#72747a', '#888a90'],
      cobble: ['#24242a', '#323238', '#42424a', '#54545c', '#686870', '#7c7c84'],
      wet: ['#1a222c', '#24303c', '#32404e', '#445466', '#5a6c80', '#8094a8'],
      stock: ['#3a3020', '#52442e', '#6a583c', '#82704c', '#9a865e', '#b29c72'],   // yellow London stock brick
      redb: ['#3a1a14', '#54261c', '#6e3426', '#884432', '#a2563e', '#ba6a4c'],
      stucco: ['#6a6a66', '#868682', '#a2a29c', '#bcbcb4', '#d4d4cc', '#e8e8e0'],
      stone: ['#5a5650', '#76726a', '#928e84', '#ada99e', '#c6c2b6'],
      sash: ['#0c1218', '#141e28', '#1e2c3a', '#2c3e50', '#44586c', '#6a8094'],
      lit: ['#6a4010', '#a06818', '#d09a30', '#f4c860', '#fff0b0'],
      iron: ['#0a0a0c', '#141418', '#1e1e24', '#2a2a32'],
      slate: ['#1c1e24', '#262a32', '#323640', '#40444e', '#50545e'],
      pot: ['#5a2a1c', '#7a3a26', '#9a4c32'],
      door: ['#1a1010', '#2a1414', '#401c1c', '#5a2626'],
      dark: ['#06070a', '#0c0e12', '#121418'],
    },
    emissive: ['lit'],
    ambient: '#b4b8c4', bg: '#06070a', fogCol: '#3a404c', blend: .4, frontScale: .55, smooth: {},
    fog: { col: '#b8bcc6', alpha: .18, base: .04, scale: .8, drift: [6, 1] },
    hgt: { wall: (x, y, c) => 3.4 + (hash(Math.floor(x / 3), Math.floor(y / 3)) > .5 ? .5 : 0), void: () => 3.4, low: () => .55, pit: () => -.3, rock: (x, y, c) => Pat.pillar(x, y, c, .1, 2.6, 0) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.flag(x * 1.2, y * 1.2, o, 'flag'); puddle(x, y, o, 'wet', .62); break;   // York stone pavement, puddles
        case 'path': Pat.cobble(x * 1.4, y * 1.4, o, 'cobble'); if (o.hp > .9) { o.m = 'wet'; o.s = .7; } puddle(x, y, o, 'wet', .7); break;
        case 'wall': { if (c.dist <= 1) { o.m = 'stone'; o.s = .65; break; }   // parapet coping, then slate roofs with chimney stacks
          o.m = 'slate'; o.s = .35 + .2 * (fr((x + y) * 1.5) < .5 ? 1 : 0) + .1 * vn(x * 2, y * 2); const cx = fr(x / 2.6), cy = fr(y / 2.6);
          if (cx > .4 && cx < .6 && cy > .3 && cy < .7) { o.m = 'pot'; o.s = .55 + (cy < .4 ? .2 : 0); } break; }
        case 'low': o.m = 'iron'; o.s = .5; break;   // railings / bollards
        case 'rock': o.m = 'lit'; o.s = .75; break;   // the lantern's top
        case 'pit': Pat.water(x, y, o, 'wet'); break;
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'iron'; o.s = fr(u * 5) < .3 ? .9 : .15; if (z > o.hh - .08) o.s = .7; if (fr(u * 5) < .3 && z > o.hh - .14) { o.m = 'stone'; o.s = .7; } return; }   // spear railings
      if (kind === 'rock') { Pat.column(u, z, c, o, 'iron', .1, { base: .3, cap: 0, s: .75 }); if (z < .3) { o.m = 'iron'; o.s = .35 + (fr(z * 10) < .3 ? .4 : 0); }   // gas lamp: fluted iron post on a stepped foot
        else if (z > o.hh - .42) { o.m = (fr(u * 9) < .25 || z > o.hh - .08) ? 'iron' : 'lit'; o.s = o.m === 'lit' ? .6 + .3 * (z - o.hh + .42) * 2.4 : .7; } return; }   // the glass lantern
      // which house: fronts ~3.2 wide, each its own brick and colour
      const hu = Math.floor(u / 3.2), lu = fr(u / 3.2) * 3.2, hh = hash(hu, c.iy * 3 + c.ix), mat = FRONTS[(hh * 3) | 0];
      const gf = 1.05;   // ground floor: rusticated stucco, a door with a fanlight, area railings
      if (z < gf) { o.m = 'stucco'; o.s = .62 + (fr(z * 4) < .1 ? -.18 : 0) + (fr(lu * 1.2) < .04 ? -.1 : 0);
        if (Math.abs(lu - 1.0) < .32 && z < .9) { o.m = 'door'; o.s = .45 + (Math.abs(lu - 1) < .04 ? -.2 : 0); if (z > .72) { const d = Math.hypot(lu - 1, z - .72); o.m = d < .3 ? (fr(Math.atan2(z - .72, lu - 1) * 2) < .3 ? 'stone' : 'sash') : 'stucco'; o.s = .5; } return; }
        if (lu > 1.7 && lu < 2.8 && z > .25 && z < .82) { o.m = 'sash'; o.s = .35 + (fr((lu - z) * 2) < .2 ? .25 : 0); if (fr(lu * 3) < .1 || Math.abs(z - .55) < .03) { o.m = 'stucco'; o.s = .85; } }
        return; }
      if (z > o.hh - .45) { o.m = 'stucco'; o.s = .78 + (Math.abs(z - (o.hh - .32)) < .05 ? -.25 : 0) + (z > o.hh - .1 ? .1 : 0); return; }   // cornice band + parapet
      if (mat === 'stucco') { o.m = 'stucco'; o.s = .7 + .04 * vn(u * 2, z * 2); } else Pat.brick(u, z, o, mat);
      if (Math.abs(z - gf - .04) < .05) { o.m = 'stone'; o.s = .8; }   // string course
      // upper floors: three tall sash windows per house, white glazing bars, stone lintel, the odd lit one
      const wi = Math.floor(lu / 1.07), wu = fr(lu / 1.07) - .5, fl = Math.floor((z - gf) / 1.05), wz = fr((z - gf) / 1.05);
      if (Math.abs(wu) < .24 && wz > .16 && wz < .86 && fl < 3) { const lit = hash(hu * 7 + wi, fl + c.iy) > .8;
        o.m = lit ? 'lit' : 'sash'; o.s = lit ? .6 : .3 + (fr((u - z) * 1.6) < .18 ? .35 : 0); o.raw = lit ? 1 : 0;
        if (Math.abs(wu) > .2 || Math.abs(wu) < .02 || Math.abs(wz - .5) < .025 || (wz > .56 && fr(wz * 6) < .1)) { o.m = 'stucco'; o.s = .88; o.raw = 0; }   // glazing bars
        if (wz > .82) { o.m = 'stone'; o.s = .75; } }
      else if (Math.abs(wu) < .3 && wz > .1 && wz < .16 && fl === 0) { o.m = 'iron'; o.s = .35; }   // first-floor balconettes
    },
    props: [
      { spr: 'prop_gaslamp', on: 'floor', near: 'wall', density: .025, light: ['#ffc060', 44, .55] },
      { spr: 'prop_postbox', on: 'floor', near: 'wall', density: .004, r: .25 },
      { spr: 'prop_phonebox', on: 'floor', near: 'wall', density: .003, r: .35 },
      { spr: 'prop_trashcan', on: 'floor', near: 'wall', density: .008, r: .25 },
    ],
    sparkle: { ramp: 'wet', col: '#c8d8e8', density: .01 },
    weather: RAIN,
    mini: { floor: '#5e6066', path: '#42424a', wall: '#82704c', pit: '#24303c' },
  });

  // ======================================================================================== THE SLUMS
  // shacks of rusted corrugated sheet metal patched in faded paint, tarps, garbage heaps, plank walkways over open brown water,
  // packed dirt and litter. Hazy and humid.
  // a third-world shanty town: a dense patchwork of one-room shacks, each its own height and its own scrap roof (rusty corrugated
  // iron, bare galvanised tin, faded paint, a blue tarp weighed down with tyres and stones), packed so tight the alleys between them
  // are a dark seam; plastic water tanks and dishes on the roofs; dirt lanes, plank walks over the brown canals, laundry everywhere
  const plot = (x, y) => { const gx = Math.floor(x / 2.1 + .4 * vn(y * .37, 3.1)), gy = Math.floor(y / 1.8 + .4 * vn(x * .37, 7.3)); return { gx, gy, h: hash(gx * 3 + 1, gy * 5 + 2), m: hash(gx + 11, gy * 7 + 3),
    fx: fr(x / 2.1 + .4 * vn(y * .37, 3.1)), fy: fr(y / 1.8 + .4 * vn(x * .37, 7.3)) }; };
  const ROOFS = ['rust', 'rust', 'rust', 'tin', 'tin', 'tarp', 'teal', 'pink', 'green', 'rust'];
  LW.Themes.reg('slums', { portal: '#c0a060',
    ramps: {
      dirt: ['#2e2216', '#40301e', '#544028', '#6a5234', '#806640', '#98804e'],
      brown: ['#2a200c', '#3a2e12', '#4c3e1a', '#5e4e24', '#72622e', '#887a3c'],
      rust: ['#3a1608', '#54220e', '#6e3016', '#8a4220', '#a2562c', '#b86e3c', '#c8865a'],
      tin: ['#3e4446', '#555c60', '#6e767a', '#899296', '#a6aeb0', '#c4cacc'],
      teal: ['#14383a', '#1e4e50', '#2a6866', '#3a827c', '#56a096'], green: ['#1e3a18', '#2c5222', '#3c6a2e', '#52843c'], pink: ['#5a2a3a', '#7a3a50', '#9a5068', '#b86a80'],
      tarp: ['#0a2a5a', '#103c7a', '#1a50a0', '#2a6ac0', '#4a88d8'],
      trash: ['#2a2a22', '#3e3c30', '#545040', '#6c6650', '#8a8268'],
      plank: ['#2a1e12', '#3a2a1a', '#4c3824', '#5e4830', '#74583a'],
      dark: ['#0a0806', '#120e0a', '#1a140e'],
    },
    ambient: '#e8d8b8', bg: '#0a0806', fogCol: '#6a5a40', blend: .55, frontScale: .5, smooth: {},
    fog: { col: '#c8b890', alpha: .12, base: .05, scale: .9, drift: [3, 1] },
    hgt: { wall: (x, y, c) => { const P = plot(x, y), e = Math.min(P.fx, 1 - P.fx, P.fy, 1 - P.fy); return 1.35 + P.h * 1.15 + (P.m > .5 ? P.fx : P.fy) * .3 - (e < .06 ? .3 : 0); },   // each shack its own height + a lean-to pitch; seams between
      void: (x, y, c) => 1.6 + hash(Math.floor(x / 2), Math.floor(y / 2)) * .9, low: (x, y, c) => .45 + .25 * vn(x * 3, y * 3), pit: () => -.35, rock: (x, y, c) => Pat.mound(x, y, c, .8, .8) * (Math.hypot(x - c.ix - .5, y - c.iy - .5) < .45 ? 1 : 0) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.dirt(x, y, o, 'dirt'); if (vn(x * .6, y * .6 + 4) > .72) { o.m = 'brown'; o.s = .35 + .2 * vn(x * 4, y * 4); }   // puddles / runoff
          if (o.hp > .985) { o.m = ['tin', 'pink', 'tarp', 'trash', 'teal'][(o.hp * 4000) % 5 | 0]; o.s = .5; } break;   // bottle caps, bags, scraps
        case 'path': { const t = Pat.track(x, y, c); Pat.planks(t.ac * 1.3, t.al, o, 'plank'); break; }
        case 'void': case 'wall': { const P = plot(x, y), e = Math.min(P.fx, 1 - P.fx, P.fy, 1 - P.fy); o.m = ROOFS[(P.m * ROOFS.length) | 0];
          const along = hash(P.gx, P.gy + 40) > .5 ? x : y; o.s = .38 + .22 * (fr(along * 3.2) < .5 ? 1 : 0) + .08 * vn(x * 2, y * 2);   // corrugation
          if (o.m !== 'rust' && o.m !== 'tarp' && vn(x * 2.6 + P.gx, y * 2.6) > .64) { o.m = 'rust'; o.s = .45; }   // rust blooms through the paint
          if (o.m === 'tarp') o.s = .35 + .3 * vn(x * 4, y * 4);
          if (e < .06) { o.m = 'dark'; o.s = .4; }   // the seam / alley between two roofs
          const r = hash(Math.floor(x * 2.5), Math.floor(y * 2.5)); if (r > .985 && e > .15) { o.m = 'trash'; o.s = .2 + o.hp * .4; }   // tyres / stones holding the roof down
          break; }
        case 'low': o.m = 'trash'; o.s = .3 + .5 * vn(x * 5, y * 5); if (o.hp > .9) { o.m = ['tin', 'pink', 'tarp', 'green'][(o.hp * 997) & 3]; o.s = .6; } break;
        case 'rock': o.m = 'trash'; o.s = .3 + .5 * Pat.slope(x, y); break;
        case 'pit': Pat.water(x, y, o, 'brown'); if (o.hp > .97) { o.m = 'trash'; o.s = .5; } break;   // brown water with junk floating in it
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low' || kind === 'rock') { o.m = 'trash'; o.s = .35 + .4 * vn(u * 5, z * 5); return; }
      if (kind === 'pit') { o.m = 'dirt'; o.s = .35; return; }
      // shack walls: vertical corrugation, each panel a different scrap; a doorway (curtain / plank door), a tiny window, a roof overhang line
      const pi = Math.floor(u / 1.05), ph = hash(pi, c.iy * 5 + c.ix * 3), mat = ph < .38 ? 'rust' : ph < .56 ? 'tin' : ph < .66 ? 'teal' : ph < .76 ? 'green' : ph < .86 ? 'pink' : 'plank';
      o.m = mat; o.s = .42 + (fr(u * 5) < .5 ? .14 : -.04) + .08 * vn(u * 2, z * 4); if (fr(u / 1.05) < .05) o.s = .18;
      if (mat !== 'rust' && mat !== 'plank' && vn(u * 3, z * 3) > .62) { o.m = 'rust'; o.s = .4; }
      if (z > o.hh - .12) { o.m = 'dark'; o.s = .5; return; }   // the shadow under the roof edge
      const dc = fr(u / 3.3); if (z < 1.15 && dc > .4 && dc < .62 && hash(Math.floor(u / 3.3), c.ix + 9) > .4) { const cur = hash(Math.floor(u / 3.3), 2); o.m = cur > .5 ? 'tarp' : cur > .25 ? 'pink' : 'dark'; o.s = .35 + .15 * Math.sin(u * 22); return; }   // doorway curtains
      if (z > 1.05 && z < 1.35 && dc > .72 && dc < .86) { o.m = 'dark'; o.s = .3; }   // a little window hole
    },
    props: [
      { spr: 'prop_trashbag', on: 'floor', near: 'wall', density: .05, r: .3 },
      { spr: 'prop_tire', on: 'floor', density: .012, r: .3 },
      { spr: ['prop_waterdrum', 'prop_waterdrum', 'prop_radbarrel'], on: 'floor', near: 'wall', density: .03, r: .3 },
      { spr: 'prop_clothesline', on: 'floor', near: 'wall', density: .035 },
      { spr: 'prop_cookpot', on: 'floor', near: 'wall', density: .008, light: ['#ff9040', 30, .4] },
      { spr: ['prop_roofdish', 'prop_rooftank', 'prop_rooftank'], on: 'wall', density: .03, bake: true, maxDist: 4 },
    ],
    weather: { kind: 'mote', cols: ['#c8b890', '#a09068'], rate: 3 },
    mini: { floor: '#6a5234', path: '#4c3824', wall: '#8a4220', pit: '#5e4e24' },
  });

  // ======================================================================================== THE DRAIN
  // the great storm drain: poured-concrete platforms and culvert mouths (high), steel grating catwalks (path) spanning channels of
  // running water far BELOW (pits drawn deep), channels falling in waterfalls into the central lake. Grey daylight from grates above.
  LW.Themes.reg('drain', { portal: '#80c0d0',
    ramps: {
      conc: ['#3a3c40', '#4a4c50', '#5c5e62', '#6e7074', '#828488', '#96989c', '#aaacb0'],
      stain: ['#1c1e1a', '#262a22', '#30362a'],
      grate: ['#14181e', '#1e242c', '#2a323c', '#3a4450', '#4e5a68', '#66727e'],
      water: ['#0c2a30', '#123840', '#1a4850', '#245a60', '#306e72', '#428486', '#5e9c9c'],
      rail: ['#6a5418', '#8a6e20', '#ac8c2c', '#cca83c'],
      moss: ['#142014', '#1c2e1c', '#264026'],
      dark: ['#040506', '#08090a', '#0c0e10'],
    },
    ambient: '#c0c8cc', bg: '#040506', fogCol: '#283038', blend: .3, frontScale: .55, smooth: {},
    fog: { col: '#9aa4ac', alpha: .14, base: .03, scale: 1.1, drift: [4, 3] },
    cliff: (u, z, c, o) => { o.m = 'conc'; o.s = .4 + .08 * vn(u * 2, z * 3) + (fr(z / 1.2) < .04 ? -.15 : 0); if (vn(u * 1.3, z * .7) > .62) { o.m = 'stain'; o.s = .5; } },
    hgt: { wall: () => 3.2, void: () => 3.2, low: () => .55, pit: () => -2.6, rock: (x, y, c) => Pat.pillar(x, y, c, .34, 3.2, 0) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': o.m = 'conc'; o.s = .48 + .1 * vn(x * 2, y * 2) + (o.hp - .5) * .05; if (fr(x / 3) < .03 || fr(y / 3) < .03) o.s -= .12; if (vn(x * .7 + 3, y * .7) > .8) { o.m = 'stain'; o.s = .5; } break;
        case 'path': { o.m = 'grate'; const a = fr(x * 4), b = fr(y * 4); o.s = (a < .22 || b < .22) ? .6 : .18; const t = Pat.track(x, y, c); if (Math.abs(fr(t.ac * .5) - .5) > .44) { o.m = 'rail'; o.s = .6; } break; }   // grating with yellow edge rails
        case 'wall': if (c.dist <= 1) { o.m = 'conc'; o.s = .7; } else { o.m = 'conc'; o.s = .35; if (fr(x / 1.4) < .1 || fr(y / 1.4) < .1) o.s = .2; } break;
        case 'low': o.m = 'rail'; o.s = .55; break;
        case 'rock': o.m = 'conc'; o.s = .65; break;
        case 'pit': Pat.water(x * .8, y * .8, o, 'water'); { const f = Math.sin((x - y) * 6 + LW.vn(x, y) * 4); if (f > .85) o.s += .25; } break;   // running water
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'rail'; o.s = fr(z * 6) < .4 ? .7 : .2; return; }
      if (kind === 'rock') { Pat.column(u, z, c, o, 'conc', .34, { base: .5, baseM: 'moss', cap: .25 }); if (z < .5) o.s = .35 + .2 * vn(u * 6, z * 9); if (fr(z / 1.1) < .03) o.s -= .15; if (vn(u * 2 + 9, z * .8) > .74) { o.m = 'stain'; o.s = .5; } return; }   // support columns: algae tide line, shutter seams, damp streaks
      if (kind === 'pit') { o.m = 'conc'; o.s = .3 + .1 * vn(u * 2, z * 2) + (z < -1.6 ? -.1 : 0); if (z < -2) { o.m = 'moss'; o.s = .5; } if (fr(z * 1.2) < .06) o.s = .15; return; }   // the deep channel walls
      o.m = 'conc'; o.s = .45 + .08 * vn(u * 2, z * 2) + (fr(z / 1.1) < .05 ? -.15 : 0);
      const cu = fr(u / 5) - .5; if (Math.hypot(cu * 5, z - .9) < .85 && o.hh > 2.4) { o.m = 'dark'; o.s = .4 + (Math.hypot(cu * 5, z - .9) > .7 ? .3 : 0); }   // round culvert mouths
      if (vn(u * 1.2, z * .6) > .75) { o.m = 'stain'; o.s = .45; }
    },
    props: [
      { spr: 'prop_pipes', on: 'floor', near: 'wall', density: .02, r: .3 },
      { spr: 'prop_valve', on: 'floor', near: 'wall', density: .01, r: .2 },
      { spr: 'prop_drainlamp', on: 'floor', near: 'wall', density: .015, light: ['#e0f0ff', 40, .45] },
    ],
    lights: { pit: ['#60a0b0', 18, .15, .03] },
    railing: { over: ['pit'], cols: ['#3a3010', '#ac8c2c', '#ecc85c'] },   // yellow safety rails on every catwalk edge
    sparkle: { ramp: 'water', col: '#c0e8f0', density: .01 },
    weather: { kind: 'rain', cols: ['#90a8b8'], rate: 14 },
    mini: { floor: '#505256', path: '#3a4450', wall: '#323438', pit: '#24444e' },
  });

  // ======================================================================================== THE WEREWOLF DEN (Iron Pack Gym)
  // black rubber gym tiles, mirrored walls with motivational posters, weight benches (low), squat racks (rock); the steroid lab
  // (path rooms) in white tile spattered with green
  LW.Themes.reg('wolfden', { portal: '#80ff60',
    ramps: {
      rubber: ['#0e0e10', '#16161a', '#202024', '#2a2a30', '#36363c'],
      tile: ['#5a6064', '#787e82', '#969ca0', '#b2b8ba', '#ccd2d2', '#e4e8e8'],
      mirror: ['#2a3440', '#3e4c5a', '#566676', '#728494', '#94a6b4', '#c0d0dc'],
      wall: ['#1e1e22', '#2a2a30', '#38383e', '#48484e'],
      red: ['#3a0808', '#5a0e0e', '#801818', '#a82424', '#d03030'],
      steel: ['#2a2e34', '#3e444c', '#566068', '#727e88', '#96a2ac'],
      juice: ['#1a3a08', '#2a5a10', '#3e7e18', '#5aa424', '#80d040', '#b0f070'],
      fur: ['#2a2218', '#3e3424', '#544632'],
      dark: ['#060608', '#0c0c0e', '#121214'],
    },
    emissive: ['juice'],
    mirror: { ramp: 'mirror', alpha: .6 },   // the gym mirrors are real: js/world.js drawMirrors
    ambient: '#c8c4c0', bg: '#060608', fogCol: '#1a2014', blend: 0, frontScale: .3, smooth: {},
    hgt: { wall: () => 2.2, void: () => 2.2, low: () => .5, pit: () => -.25, rock: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5; return (Math.abs(u) > .3 && Math.abs(u) < .4 && Math.abs(v) < .3) ? 1.9 : (Math.abs(v) < .05 && Math.abs(u) < .45 ? 1.3 : 0); } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { o.m = 'rubber'; o.s = .5 + ((Math.floor(x) + Math.floor(y)) & 1 ? .08 : -.04); if (fr(x) < .04 || fr(y) < .04) o.s = .2; if (o.hp > .985) { o.m = 'fur'; o.s = .7; } break; }
        case 'path': Pat.tiles(x, y, o, 'tile', null, .5); if (vn(x * 1.1, y * 1.1) > .7) { o.m = 'juice'; o.s = .4 + .4 * vn(x * 4, y * 4); } break;   // the lab: white tile, green spills
        case 'wall': if (c.dist <= 1) { o.m = 'steel'; o.s = .5; } else { o.m = 'dark'; o.s = .5; } break;
        case 'low': o.m = 'red'; o.s = .45 + .25 * vn(x * 5, y * 5); break;   // benches
        case 'rock': o.m = 'steel'; o.s = .7; break;
        case 'pit': o.m = 'juice'; o.s = .4 + .4 * vn(x * 3, y * 3); break;
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'low') { o.m = 'steel'; o.s = .45; if (z > o.hh - .15) { o.m = 'red'; o.s = .6; } return; }
      if (kind === 'rock') { o.m = 'steel'; o.s = .4 + .3 * -LW.Pat.lat(c, o) * 2; if (Math.abs(z - 1.3) < .1) { o.m = 'dark'; o.s = .3; } return; }
      if (kind === 'pit') { o.m = 'tile'; o.s = .4; return; }
      o.m = 'wall'; o.s = .55;
      if (z > .12 && z < o.hh - .14 && o.f === 1) { o.m = 'mirror'; o.s = .35 + .3 * (fr((u - z) * .9) < .15 ? 1 : 0) + .1 * vn(u, z); if (fr(u / 2.4) < .04) { o.m = 'steel'; o.s = .6; } }   // floor-to-ceiling gym mirrors
      if (hash(Math.floor(u / 4), 5) > .6 && fr(u / 4) > .3 && fr(u / 4) < .6 && z > .9 && z < 1.7) { o.m = 'red'; o.s = .55 + (fr(z * 6) < .3 ? .3 : 0); o.raw = 0; }   // NO PAIN NO GAIN posters
    },
    props: [
      { spr: 'prop_dumbbells', on: 'floor', near: 'wall', density: .03, r: .3 },
      { spr: 'prop_shaker', on: 'floor', density: .008 },
      { spr: 'prop_syringes', on: 'path', near: 'wall', density: .02, r: .25, glow: true },
      { spr: 'prop_juicevat', on: 'path', near: 'wall', density: .01, r: .4, light: ['#80ff60', 28, .4] },
    ],
    weather: { kind: 'mote', cols: ['#c8ffb0', '#ffffff'], rate: 2 },
    mini: { floor: '#202024', path: '#b2b8ba', wall: '#38383e', pit: '#3e7e18' },
  });

  // ======================================================================================== FANG ARENA (hockey)
  // the rink: white ice with the red centre line, blue lines and face-off circles (floor), rubber walkways (path), the boards and
  // plexiglass, then the stands packed with a wolf crowd (wall faces), benches (low), goal frames (rock)
  // raked stands: rows of seats (every .3 up from z 1.05) with a crowd of wolves (fur, the odd pair of pale eyes)
  const stands = (u, z, c, o) => { const row = Math.floor((z - 1.05) / .3), seat = Math.floor(u * 2.5), h = hash(seat, row + c.ix * 3);
    o.m = 'seat'; o.s = .35 + (fr((z - 1.05) / .3) < .2 ? -.15 : 0); if (h > .3) { o.m = 'crowd'; o.s = .25 + .6 * hash(seat + 7, row); if (fr(u * 2.5) > .3 && fr(u * 2.5) < .7 && fr((z - 1.05) / .3) > .55 && fr((z - 1.05) / .3) < .75) { o.m = 'board'; o.s = .9; } } };
  LW.Themes.reg('hockey', { portal: '#80d0ff',
    ramps: {
      ice: ['#8aa0b8', '#a4b8cc', '#bccede', '#d2e0ec', '#e6f0f8', '#f6fbff', '#ffffff'],
      red: ['#801018', '#b01c24', '#e02c34', '#ff5a60'], blue: ['#103080', '#1c48b0', '#2c64e0', '#5a8cff'],
      rubber: ['#141416', '#1e1e22', '#28282e', '#34343a'],
      board: ['#c0c4c8', '#d8dcdf', '#eceef0', '#ffffff'], glass: ['#8ab0c8', '#b0d0e0', '#d8ecf6'],
      seat: ['#3a0c10', '#5a1418', '#7a1c22', '#9a262c'], crowd: ['#2a2218', '#4a3c2c', '#7a6a50', '#a08c6c', '#c0a880'],
      steel: ['#3e444c', '#566068', '#727e88', '#96a2ac'],
      dark: ['#06070a', '#0c0e12', '#14161a'],
    },
    ambient: '#e8eef4', bg: '#06070a', fogCol: '#2a3440', blend: 0, frontScale: .45, smooth: {},
    // Fang Arena is a bowl (mapdef b5_hockey): LOW cells are the SEATS (rows of red seats, packed with wolves), terrace cliffs between
    // the seat tiers are raked stands, the 1-tile wall rim against every walkway is dasher boards + glass (low), deeper walls tall
    cliff: (u, z, c, o, stair) => { if (stair) { o.m = 'rubber'; o.s = .55 - fr(z * 6) * .25; if (fr(z * 6) > .82) { o.m = 'board'; o.s = .85; } return; } stands(u, z + 1.05, c, o); },
    hgt: { wall: (x, y, c) => c.dist <= 1 ? 1.1 : 3, void: () => 3, low: () => .35, pit: () => -.2, rock: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5; return (Math.abs(u) < .42 && Math.abs(v) < .3) && (Math.abs(u) > .34 || v < -.22) ? 1 : 0; } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'path': { o.m = 'ice'; o.s = .72 + .06 * vn(x * 3, y * 3) + (o.hp > .97 ? .15 : 0); if (fr((x - y) * 2 + vn(x, y)) < .03) o.s -= .12;   // skate scratches
          const r = Math.hypot(fr(x / 9) * 9 - 4.5, fr(y / 9) * 9 - 4.5); if (Math.abs(r - 2.2) < .1) { o.m = 'red'; o.s = .7; } if (r < .18) { o.m = 'red'; o.s = .8; }   // face-off circles
          if (Math.abs(fr((x + y) / 14) * 14 - 7) < .16) { o.m = 'red'; o.s = .65; } else if (Math.abs(fr((x + y) / 14 + .25) * 14 - 7) < .14 || Math.abs(fr((x + y) / 14 - .25) * 14 - 7) < .14) { o.m = 'blue'; o.s = .6; } break; }
        case 'floor': o.m = 'rubber'; o.s = .5 + (fr(x * 2) < .1 ? -.2 : 0); break;
        case 'wall': if (c.dist <= 1) { o.m = 'board'; o.s = .8; } else { o.m = 'seat'; o.s = .3 + (fr(x + y) < .5 ? .2 : 0); if (o.hp > .5) { o.m = 'crowd'; o.s = o.hp; } } break;
        case 'low': { const sx = Math.floor(x * 3), sy = Math.floor(y * 3), fx = fr(x * 3), fy = fr(y * 3), h = hash(sx, sy);   // a block of seats, 3x3 a tile
          o.m = 'seat'; o.s = fx < .25 || fy < .25 ? .25 : .55 + (o.hp - .5) * .1;
          if (h > .35) { const d = Math.hypot(fx - .55, fy - .55); if (d < .36) { o.m = 'crowd'; o.s = .3 + .5 * hash(sx + 5, sy) + (fx + fy < .9 ? .15 : 0); if (d < .1 && h > .9) { o.m = 'board'; o.s = .95; } } } break; }   // a wolf in (almost) every seat
        case 'rock': o.m = 'red'; o.s = .75; break;
        case 'pit': Pat.ice(x, y, o, 'ice'); o.s = o.s * .55 - .05; if (vn(x * 1.4, y * 1.4) > .62) { o.m = 'blue'; o.s = .2 + .25 * vn(x * 4, y * 4); } break;   // the rink cracked through: dark water under thin ice
        default: o.m = 'dark'; o.s = .3;
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'ice'; o.s = .35 + .3 * vn(u * 3, z * 6) + (z < -.12 ? -.2 : 0); return; }   // broken ice edge
      if (kind === 'low') { o.m = 'seat'; o.s = .4 + (fr(u * 3) < .15 ? -.2 : 0); if (z > o.hh - .08) { o.m = 'red'; o.s = .6; } return; }   // seat fronts
      if (kind === 'rock') { o.m = 'red'; o.s = .7 - (o.f === 2 ? .1 : 0); if (z < .15) { o.m = 'board'; o.s = .8; } else if (fr(u * 2.4) > .12 && z < o.hh - .1) { o.m = 'board'; o.s = (fr(u * 12) < .2 || fr(z * 12) < .2) ? .75 : .2; } return; }   // goal: red pipe frame, white netting
      if (z < .45) { o.m = 'board'; o.s = .78 - (z < .08 ? .2 : 0); if (Math.abs(z - .4) < .04) { o.m = 'blue'; o.s = .6; } if (hash(Math.floor(u / 2), 3) > .7 && z > .1 && z < .35) { o.m = ['red', 'blue'][Math.floor(u / 2) & 1]; o.s = .6; } return; }   // dasher boards with sponsor panels
      if (z < 1.05) { o.m = 'glass'; o.s = .45 + (fr((u - z) * 1.2) < .15 ? .3 : 0); if (fr(u / 2) < .03) { o.m = 'steel'; o.s = .6; } return; }   // plexiglass
      stands(u, z, c, o);
    },
    props: [
      { spr: 'prop_hockeynet', on: 'path', near: 'wall', density: .004, r: .45 },
      { spr: 'prop_iceresurfacer', on: 'floor', near: 'wall', density: .004, r: .6 },
      { spr: 'prop_puck', on: 'path', density: .006 },
    ],
    sparkle: { ramp: 'ice', col: '#ffffff', density: .008 },
    weather: { kind: 'mote', cols: ['#ffffff', '#d0e8ff'], rate: 3 },
    mini: { floor: '#28282e', path: '#d2e0ec', wall: '#7a1c22', pit: '#a4b8cc' },
  });
})();
