// Lanternwitch — MAP-ONLY signature themes, batch 2c (templates js/data/mapdefs_signature.js, live fx js/zonefx.js):
//   seedbed        THE SEEDBED         teal goo islands full of eyes (live, they follow you) and toothed mouths, web strands over a maroon abyss
//   shadowvillage  THE SHADOW VILLAGE  saturated midnight blue: tall buildings with lit windows, riveted blocks, streetlamps, iron fences, trees
//   shardfield     THE SHARDWORKS      walls of crystal dust and broken chunks, diagonal lattices, glittering water, great crystals that REFRACT
//   torment        THE TORMENT PITS    raw red rock, lava rivers, fire; skin torment_steel = the buildings of bloody steel, spikes on every wall
//   fortress       THE WOODEN FORTRESS orange timber, crimson brick, red carpets, silver skull reliefs, candles and chandeliers; it climbs
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, clamp = LW.clamp, fr = v => v - Math.floor(v);
  const set = (o, m, s) => { o.m = m; o.s = s; };
  const DARK = ['#04050a', '#08090f', '#0e1018', '#161a24'];

  // ================================================================================================ THE SEEDBED
  const swirl = (x, y) => vn(x * .7 + vn(x * .3, y * .3) * 3, y * .7 + vn(y * .3 + 5, x * .3) * 3);
  // small eyes set in the goo: cells of .7, one in ~9 has an eye -> 0 none, 1 sclera, 2 iris, 3 pupil
  const gooEye = (x, y) => { const X = x / .7, Y = y / .7, ix = Math.floor(X), iy = Math.floor(Y); if (hash(ix * 3 + 1, iy * 5 + 2) > .07) return 0; const d = Math.hypot(fr(X) - .5, (fr(Y) - .5) * 1.4);
    return d < .1 ? 3 : d < .2 ? 2 : d < .3 ? 1 : 0; };
  const goo = (x, y, o, lit) => { const s = swirl(x, y); set(o, 'goo', clamp((.3 + .45 * s) * lit, .04, 1)); if (Math.abs(fr(s * 6) - .5) < .06) o.s *= .7;
    const e = gooEye(x, y); if (e === 1) set(o, 'teeth', .85); else if (e === 2) set(o, 'eye', .7); else if (e === 3) set(o, 'dark', .1); if (o.hp > .985) set(o, 'goo', 1); };
  LW.Themes.reg('seedbed', { portal: '#40f080',
    ramps: {
      goo: ['#021412', '#06261f', '#0c3a30', '#145444', '#1e705a', '#2e9076', '#4ab496', '#8ae0c4'],
      abyss: ['#0e0306', '#1a060a', '#26090e', '#340d14', '#44141a'],
      tend: ['#050c06', '#0a160c', '#122414', '#1c341c'],
      web: ['#3a4440', '#66766e', '#98aaa0', '#d0e2d8', '#f4fff8'],
      eye: ['#06300a', '#1a7a1a', '#3ad040', '#a0ff80'],
      teeth: ['#5a5040', '#9a8e74', '#d8ccaa', '#fff4dc'],
      mouth: ['#1a0104', '#3a0408', '#6a0a14', '#a01826', '#c83444'],
      dark: ['#020204', '#040306', '#08060a', '#0e0a10'] },
    ambient: '#a8b4ac', bg: '#0e0306', fogCol: '#2a0a10', blend: .9, frontScale: .55, smooth: {}, falls: false, chasm: true,   // pits: the swirling deep, tendrils
    hgt: { wall: (x, y, c) => Pat.mound(x, y, c, 1.3 + .3 * Math.min(2, c.dist), .45) * (.3 + .7 * Pat.edge(x, y, c)), void: () => -1, pit: () => -1,
      low: (x, y, c) => { const t = fr((x + y) * 2.2), d = Math.abs(t - .5) * 2; return .7 * (1 - d) * (.6 + .4 * c.h); },   // a ridge of fangs
      rock: (x, y, c) => Pat.dome(x, y, c, .38, 1.4) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': goo(x, y, o, .85); break;
        case 'path': { const t = Pat.track(x, y, c), a = Math.abs(fr(t.ac * 2.2) - .5), cr = fr(t.al * 1.3 + Math.sin(t.ac * 3) * .2);   // strands of web over the void
          if (a < .09) { set(o, 'web', .55 + (a < .04 ? .3 : 0)); if (hash(Math.floor(t.al * 2), Math.floor(t.ac * 2.2)) < .1 && fr(t.al * 2) < .3) set(o, 'goo', .8); }
          else if (cr < .06) set(o, 'web', .45); else { set(o, 'abyss', .3 + .2 * vn(x * 2, y * 2)); if (vn(x * 1.5 + 9, y * 1.5) > .6) set(o, 'tend', .6); } break; }
        case 'wall': goo(x, y, o, .6 + .5 * Pat.slope(x, y) * .7); break;
        case 'low': { const t = fr((x + y) * 2.2); set(o, Math.abs(t - .5) < .3 ? 'teeth' : 'mouth', .5 + .4 * (1 - Math.abs(t - .5) * 2)); break; }
        case 'rock': { const u = x - c.ix - .5, v = y - c.iy - .5, d = Math.hypot(u, v); if (d < .08) set(o, 'dark', .1); else if (d < .17) set(o, 'eye', .55 + .3 * (-u - v)); else if (d < .26) set(o, 'teeth', .85); else goo(x, y, o, .9); break; }
        case 'pit': case 'void': { const s = swirl(x * .4, y * .4); set(o, 'abyss', .25 + .45 * s); if (Math.abs(fr(vn(x * .35 + 2, y * .35) * 5) - .5) < .07) set(o, 'tend', .7); break; }   // tendrils in the deep
        default: set(o, 'abyss', .3);
      } },
    side(kind, u, z, c, o) {
      if (kind === 'pit' || kind === 'void') { set(o, 'abyss', .15); if (z > -.15) set(o, 'goo', .3); return; }
      if (kind === 'low') { set(o, 'teeth', .55 + .3 * (1 - z)); if (z < .1) set(o, 'mouth', .5); return; }
      if (kind === 'rock') { set(o, 'goo', .35 + .4 * (.5 - LW.Pat.lat(c, o)) + .1 * vn(u * 6, z * 3)); if (Math.abs(fr(u * 4 + vn(u, z * 2) * .8) - .5) < .06) set(o, 'mouth', .5); if (z < .12) set(o, 'tend', .5); return; }   // eye-bulb flesh, red veins, rooted in tendrils
      goo(u * 1.3, z * 2, o, .7);
      // a mouth: a toothed slit on some wall faces
      const pu = fr(u / 3.3) * 3.3; if (hash(Math.floor(u / 3.3), c.ix * 7 + c.iy) < .4 && Math.abs(pu - 1.65) < 1.1 && Math.abs(z - .75) < .26 && o.hh > 1) {
        const t = fr(pu * 2.6), up = z > .75, tooth = up ? (1.01 - z) / .26 > Math.abs(t - .5) * 2 : (z - .49) / .26 > Math.abs(t - .5) * 2;
        if (Math.abs(z - .75) < .035) set(o, 'mouth', .1); else if (tooth) set(o, 'teeth', .75 - Math.abs(t - .5) * .5); else set(o, 'mouth', .4); } },
    props: [
      { spr: ['prop_sb_eyestalk', 'prop_sb_eyestalk2'], on: 'floor', density: .03, r: .25 },
      { spr: 'prop_sb_fang', on: 'floor', near: 'wall', density: .02, r: .25 },
      { spr: 'prop_sb_sac', on: 'floor', near: 'wall', density: .014, r: .3, light: ['#40f0a0', 30, .4] },
    ],
    fx: [{ kind: 'eyes', density: .14, edge: .08, size: [2.5, 5], iris: '#3ad040', big: [{ landmark: 'sb_pod', u: 3.3, v: 1.4, z: 2.4, r: 11, dk: .9 }, { landmark: 'sb_pod', u: 5.7, v: 1.4, z: 2.4, r: 11, dk: .9 }] }],
    weather: { kind: 'spore', cols: ['#2e9076', '#4ab496', '#1c341c'], rate: 4 },
    mini: { floor: '#145444', path: '#66766e', wall: '#2e9076', pit: '#1a060a' },
  });

  // ================================================================================================ THE SHADOW VILLAGE
  LW.Themes.reg('shadowvillage', { portal: '#ffc860',
    ramps: {
      brick: ['#02040e', '#060a1e', '#0a1230', '#101c44', '#18285a', '#223672', '#30468a'],
      plate: ['#040816', '#0a122c', '#121e44', '#1a2a5e', '#243878', '#304890'],
      street: ['#03050c', '#070c1a', '#0c142a', '#121e3a', '#1a284c', '#24345e'],
      win: ['#5a2a04', '#a05a10', '#e09028', '#ffc860', '#fff0b0'],
      iron: ['#020306', '#06080e', '#0c1018', '#141a26', '#20283a'],
      tree: ['#020a10', '#06161e', '#0c2630', '#143844', '#1e4c58', '#2a6270'],
      water: ['#01030a', '#030818', '#061028', '#0a1a3a', '#12264e', '#1e3866', '#30508a'],
      dark: DARK },
    emissive: ['win'],
    ambient: '#7c8cc8', bg: '#010210', fogCol: '#06102c', blend: .3, frontScale: .38, smooth: { rock: true },
    hgt: { wall: (x, y, c) => 2.4 + (c.dist > 1 ? .5 + .8 * c.h : 0), void: () => 2.8, low: () => .8, pit: () => -.35,
      rock: (x, y, c) => { const t = Pat.dome(x, y, c, .46, 1.5); const u = x - c.ix - .5, v = y - c.iy - .5; return t > .05 ? t + .9 : (u * u + v * v < .01 ? 1 : 0); } },   // a tree: crown on a trunk
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.cobble(x * 1.5, y * 1.5, o, 'street'); o.s = o.s * .85 + .18; if (vn(x * .8 + 3, y * .8) > .7) { set(o, 'street', .62); if (o.hp > .996) set(o, 'win', .6); } break;   // puddles catching the lamps
        case 'path': Pat.tiles(x, y, o, 'street', null, 1); o.s = o.s * .7 + .2; break;
        case 'wall': if (c.dist <= 1) { set(o, 'brick', .5); if (fr(x) < .08 || fr(y) < .08) o.s = .7; }
          else { set(o, 'brick', .25 + .1 * vn(x * 2, y * 2)); if (hash(Math.floor(x / 1.5), Math.floor(y / 1.5)) < .07 && fr(x / 1.5) < .5 && fr(y / 1.5) < .5) set(o, 'win', .6); } break;   // rooftops, a lit skylight
        case 'low': set(o, 'iron', .7); if (fr((x + y) * 3) < .3) set(o, 'iron', 1); break;
        case 'rock': Pat.cobble(x * 3, y * 3, o, 'tree'); o.s = o.s * .5 + .35 * Pat.slope(x, y) * .7; break;
        case 'pit': Pat.water(x, y, o, 'water'); o.s = .3 + o.s * .7; if (o.hp > .985 && vn(x * 3, y * 3) > .5) set(o, 'win', .7); break;   // canal water, lamplight glints
        default: set(o, 'dark', .3);
      } },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { Pat.brick(u, z + 4, o, 'brick'); o.s *= .4; return; }
      if (kind === 'low') { const bar = fr(u * 5) < .3; set(o, bar ? 'iron' : 'street', bar ? .8 : .25); if (z > o.hh - .1 || Math.abs(z - .2) < .04) set(o, 'iron', .9); if (bar && z > o.hh - .16) set(o, 'iron', 1); return; }   // iron railings
      if (kind === 'rock') { set(o, 'iron', .6); return; }
      const blk = hash(Math.floor(u / 6), c.ix * 3 + c.iy * 5);
      if (blk < .3) { // a riveted-plate block, the diagonal tiles of the reference
        const a = fr(u / .8), b = fr(z / .8); set(o, 'plate', .5 + (a + b < 1 ? .15 : -.05)); if (a < .06 || b < .06) o.s = .25; if ((a < .14 || a > .86) && (b < .14 || b > .86)) o.s = .85; return; }
      Pat.brick(u, z, o, 'brick');
      // the shop floor (a lit shopfront now and then), windows up the storeys
      if (z < .7) { if (hash(Math.floor(u / 3), c.iy + c.ix) < .3 && fr(u / 3) > .15 && fr(u / 3) < .85 && z > .08 && z < .6) { set(o, 'win', .55 + .2 * (z / .6)); o.raw = 1; } return; }
      const wa = fr(u / .75), wz = fr((z - .7) / .62); if (wa > .25 && wa < .75 && wz > .2 && wz < .85 && z < o.hh - .25) { const lit = hash(Math.floor(u / .75), Math.floor((z - .7) / .62) + c.ix * 7) < .62;
        set(o, lit ? 'win' : 'plate', lit ? .72 : .2); o.raw = lit ? 1 : 0; if (lit && (Math.abs(wa - .5) < .03 || Math.abs(wz - .52) < .04)) set(o, 'win', .3); } },
    props: [
      { spr: 'prop_sv_lamp', on: 'floor', near: 'wall', density: .018, light: ['#ffc860', 54, .7] },
      { spr: 'prop_sv_lamp', on: 'path', density: .012, light: ['#ffc860', 54, .7] },
      { spr: ['prop_sv_binbox', 'prop_sv_bench'], on: 'floor', near: 'wall', density: .02, r: .3 },
      { spr: 'prop_sv_booth', on: 'floor', near: 'wall', density: .005, r: .35, light: ['#90b0ff', 30, .45] },
      { spr: 'prop_sv_tree', on: 'floor', density: .008, r: .35 },
    ],
    sparkle: { ramp: 'water', col: '#ffe0a0', density: .01 },
    weather: { kind: 'leaf', cols: ['#0a2228', '#103036', '#1a284c'], rate: 2 },
    mini: { floor: '#121e3a', path: '#1a284c', wall: '#223672', pit: '#030818' },
  });

  // ================================================================================================ THE SHARDWORKS
  // crystal chunks stuck in the dust walls: an angular shard on a jittered grid (one cell in three)
  // (one shard per .8-tile cell at most, kept inside its cell: a single lookup per sample, this runs for every ray step on a wall)
  const shard = (x, y) => { const X = Math.floor(x * 1.25), Y = Math.floor(y * 1.25); if (hash(X * 7 + 3, Y * 3 + 1) > .2) return 0;
    const cx = (X + .5 + (hash(X, Y) - .5) * .3) / 1.25, cy = (Y + .5 + (hash(X + 9, Y) - .5) * .3) / 1.25, R = .18 + .1 * hash(X + 3, Y + 5), d = Math.abs(x - cx) + Math.abs(y - cy) * .8;
    return d < R ? (.8 + 1.1 * hash(X + 1, Y + 1)) * (1 - d / R) : 0; };
  // one octave of noise (two, as Pat.mound has, doubled the bake: this runs for every ray step over a wall)
  const dustH = (x, y, c, base) => { const m = base * (.62 + .5 * vn(x * 1.1 + 5.5, y * 1.1 + 2.5)), s = shard(x, y); return s ? Math.max(m, base * .7 + s) : m; };
  const prismH = (x, y, c) => { const u = x - c.ix - .5 - (c.h2 - .5) * .2, v = y - c.iy - .5 - (c.h3 - .5) * .2, a = Math.atan2(v, u), sec = Math.PI / 3, k = Math.cos(sec / 2) / Math.cos(((a % sec) + sec) % sec - sec / 2), r = .32 + .08 * c.h, d = Math.hypot(u, v) / (r * k);
    return d < 1 ? (1.6 + 1.2 * c.h2) + .9 * (1 - d) : 0; };
  LW.Themes.reg('shardfield', { portal: '#a0e8ff',
    ramps: {
      dust: ['#0a1420', '#14243a', '#203a56', '#305478', '#46709a', '#6490b8', '#90b8d8', '#c8e4f8'],
      chunk: ['#0c2a44', '#164a70', '#2a74a4', '#4ca2d2', '#88d0f2', '#d0f4ff'],
      crys: ['#0a2a4a', '#145080', '#2a80b8', '#58b0e0', '#a0dcf8', '#e8faff'],
      steelb: ['#06101a', '#0e1e2e', '#1a3046', '#28465e', '#3a6078', '#5a8098', '#8ab0c4'],
      water: ['#08304a', '#10507a', '#2080b0', '#50b0e0', '#a0e0ff', '#f0ffff'],
      red: ['#3a0408', '#7a0a10', '#c01822', '#f03040', '#ff8890'],
      dark: DARK },
    emissive: ['red'],
    ambient: '#a8c4e4', bg: '#02060c', fogCol: '#0c2238', blend: .7, frontScale: .5, smooth: {},
    hgt: { wall: (x, y, c) => dustH(x, y, c, 1.4 + .15 * Math.min(2, c.dist)) * (.35 + .65 * Pat.edge(x, y, c, .4)), void: (x, y, c) => dustH(x, y, c, 1.6), low: () => .7, pit: () => -.3, rock: prismH },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'wall': case 'void': { const sh = shard(x, y), sl = .5 + .5 * clamp(o.hh / 2.4, 0, 1.3); if (sh > .1) {   /* height, not Pat.slope: 4 extra height samples per pixel doubled the bake */ const f = Math.floor(Math.atan2(y - Math.floor(y * 1.2) / 1.2, x - Math.floor(x * 1.2) / 1.2) * 2);
            set(o, 'chunk', clamp(.3 + .5 * sl * .7 + (f & 1 ? .12 : 0), .1, 1)); if (o.hp > .95) set(o, 'chunk', 1); }
          else { set(o, 'dust', clamp(.15 + .55 * sl * .75 + (o.hp - .5) * .3, .05, 1)); if (o.hp > .97) set(o, 'chunk', .9); }
          if (kind === 'void') o.s *= .7; break; }
        case 'floor': set(o, 'dust', .42 + .18 * vn(x * 2, y * 2) + (o.hp - .5) * .22); if (o.hp > .985) set(o, 'chunk', .95); if (c.dist <= 1 && vn(x * 3, y * 3) > .6) o.s += .12; break;   // grainy crystal dust
        case 'path': { const a = fr((x + y) * .9), b = fr((x - y) * .9); set(o, 'chunk', .45 + .15 * hash(Math.floor((x + y) * .9), Math.floor((x - y) * .9))); if (a < .08 || b < .08) set(o, 'steelb', .6); break; }   // cut crystal blocks in a diagonal lattice
        case 'low': { const a = fr((x + y) * 2), b = fr((x - y) * 2); set(o, 'steelb', a < .2 || b < .2 ? .75 : .25); break; }
        case 'rock': { const h = prismH(x, y, c); if (h > 0) { const u = x - c.ix - .5, v = y - c.iy - .5, f = Math.floor((Math.atan2(v, u) + Math.PI) / (Math.PI / 3)); set(o, 'crys', .55 + .07 * f); } else set(o, 'dust', .45); break; }
        case 'pit': { Pat.water(x * 1.2, y * 1.2, o, 'water'); o.s = .35 + o.s * .65; if (vn(x * .7 + 4, y * .7) > .6) o.s = o.s * .7 + .25; break; }   // glittering, clouded with dust
        default: set(o, 'dark', .3);
      } },
    side(kind, u, z, c, o) {
      if (kind === 'rock') { const f = Math.floor(fr(u * 1.5) * 3); set(o, 'crys', .3 + .14 * f + (o.f === 1 ? .1 : 0)); return; }
      if (kind === 'low') { const a = Math.abs(fr((u + z) * 3) - .5), b = Math.abs(fr((u - z) * 3) - .5); set(o, 'steelb', a < .1 || b < .1 ? .7 : .12); if (z > o.hh - .08 || z < .06) set(o, 'steelb', .85); return; }   // diagonal lattice
      if (kind === 'pit') { set(o, 'dust', .3); if (z > -.08) set(o, 'water', .8); return; }
      if (shard(o.x, o.y) > .1) { set(o, 'chunk', .3 + .25 * (o.f === 1 ? 1 : 0) + .15 * fr(u * 2)); return; }
      set(o, 'dust', .32 + .18 * vn(u * 4, z * 4) + (o.hp - .5) * .2); },
    props: [
      { spr: ['prop_sh_cluster', 'prop_sh_cluster2'], on: 'floor', near: 'wall', density: .035, r: .25 },
      { spr: 'prop_sh_red', on: 'floor', near: 'wall', density: .006, r: .3, light: ['#ff3040', 36, .5] },
      { spr: 'prop_sh_cart', on: 'floor', density: .005, r: .45 },
      { spr: 'prop_sh_lamp', on: 'floor', near: 'wall', density: .01, light: ['#a0e0ff', 44, .55] },
    ],
    fx: [{ kind: 'refract', ramp: 'crys', alpha: .9, facets: 3, range: 5.5, tint: 'rgba(140,210,255,.25)' },
      { kind: 'liquid', max: 320, emit: [{ p: 'glint', rate: 12, cols: ['#f0ffff', '#a0e0ff'], r: [1, 3], life: .7 }, { p: 'fizz', rate: 4, cols: ['#d0f4ff'], life: 1, speed: .7 }] }],
    sparkle: { ramp: 'dust', col: '#e8f8ff', density: .004 },
    weather: { kind: 'mote', cols: ['#e8faff', '#a0dcf8', '#ff8890'], rate: 4 },
    mini: { floor: '#46709a', path: '#4ca2d2', wall: '#6490b8', pit: '#2080b0' },
  });

  // ================================================================================================ THE TORMENT PITS
  const vein = (x, y) => Math.abs(vn(x * .45 + 3.1, y * .45 + 7.7) - .5) < .022 && vn(x * .2 + 9, y * .2) > .42;   // a few long glowing cracks, not a web
  LW.Themes.reg('torment', { portal: '#ff5020',
    ramps: {
      rock: ['#140404', '#2a0806', '#46100a', '#661a10', '#8a2a18', '#ae4224', '#cc6232'],
      lava: ['#5a0800', '#a01800', '#e04000', '#ff7a10', '#ffc040', '#fff0a0'],
      ash: ['#0a0606', '#161010', '#221816', '#30221e', '#40302a'],
      bone: ['#5a4a3a', '#9a866a', '#d0c0a0', '#f4ead4'],
      dark: ['#050101', '#0a0302', '#120604', '#1a0a06'] },
    emissive: ['lava'],
    ambient: '#d0887a', bg: '#0a0202', fogCol: '#3a0a04', blend: .8, frontScale: .45, smooth: {},
    hgt: { wall: (x, y, c) => Pat.mound(x, y, c, 1.9 + .1 * Math.min(3, c.dist), .35) * (.45 + .55 * Pat.edge(x, y, c, .45)), void: (x, y, c) => Pat.mound(x, y, c, 2.1, .35), low: (x, y, c) => Pat.dome(x, y, c, .4, .55) + .1,
      pit: () => -.3, rock: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5, d = Math.hypot(u, v), R = .36; return d < R ? 1.9 * (1 - d / R) * (.8 + .4 * c.h) : 0; } },   // a stalagmite spike
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.flag(x * .7, y * .7, o, 'rock'); o.s *= .75; if (vein(x, y)) set(o, 'lava', .7 + .3 * o.hp); else if (vn(x * 1.3 + 9, y * 1.3) > .7) set(o, 'ash', .35 + .25 * vn(x * 5, y * 5)); break;   // cracked plates, the odd glowing crack, ash drifts
        case 'path': Pat.flag(x, y, o, 'ash'); o.s = o.s * .9 + .1; break;
        case 'wall': case 'void': set(o, 'rock', clamp(.2 + .5 * Pat.slope(x, y) * .7 + .08 * vn(x * 4, y * 4), .05, 1)); if (vein(x, y)) set(o, 'lava', .8); if (kind === 'void') o.s *= .8; break;
        case 'low': set(o, 'bone', .3 + .5 * Pat.slope(x, y) * .6); if (o.hp < .3) set(o, 'ash', .5); break;   // bone heaps
        case 'rock': set(o, 'rock', .3 + .5 * Pat.slope(x, y) * .6); break;
        case 'pit': Pat.lava(x, y, o, 'lava'); break;
        default: set(o, 'dark', .3);
      } },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { Pat.rockface(u, z, o, 'rock'); o.s *= .6; if (z > -.12) set(o, 'lava', .5 + (z + .12) * 3); return; }
      if (kind === 'low') { set(o, 'bone', .4); return; }
      if (kind === 'rock') { Pat.rockface(u * 2.2, z * .5, o, 'rock'); o.s *= .75 + .5 * (.5 - LW.Pat.lat(c, o)); if (z < .2) set(o, 'ash', .3 + .3 * vn(u * 6, z * 6)); else if (Math.abs(fr(u * 3 + z * .4) - .5) < .04) set(o, 'lava', .6 + .3 * z / Math.max(.2, o.hh)); return; }   // stalagmite: drawn-out ridges, an ash foot, glowing seams
      Pat.rockface(u, z, o, 'rock'); if (Math.abs(fr(z * 1.6 + vn(u * .8, 3) * 1.4) - .5) < .03) set(o, 'lava', .75); if (z < .15) o.s *= .6; },
    props: [
      { spr: ['prop_tp_candles', 'prop_tp_candles2', 'prop_tp_candles3'], on: 'floor', near: 'wall', density: .045, r: .2 },
      { spr: 'prop_tp_candelabra', on: 'floor', density: .008, r: .25 },
      { spr: ['prop_tp_maiden', 'prop_tp_cage'], on: 'floor', near: 'wall', density: .01, r: .4 },
      { spr: 'prop_tp_brazier', on: 'floor', near: 'wall', density: .01, r: .3, light: ['#ff7030', 46, .6] },
    ],
    lights: { pit: ['#ff6020', 48, .45, .14] },
    fx: [{ kind: 'liquid', dir: 'flow', max: 420, emit: [
      { p: 'streak', rate: 10, cols: ['#ffc040', '#fff0a0'], r: [1, 3], life: 1.4, speed: 1 },
      { p: 'bubble', rate: 3, cols: ['#ff7a10', '#ffc040'], r: [1, 2.5], life: 1.1, speed: .5 },
      { p: 'ember', rate: 4, cols: ['#ff7a10', '#ffd060'], life: 1.4, speed: 1 } ] },
      { kind: 'chains', density: .01, cols: ['#1a1414', '#4a4040', '#7a6e6e'], blood: '#8a1010', top: 3.8 }],
    weather: { kind: 'ember', cols: ['#ff8a40', '#ffd060', '#ff5020'], rate: 10 },
    mini: { floor: '#661a10', path: '#30221e', wall: '#ae4224', pit: '#ff7a10' },
  });
  // the buildings of bloody steel (skin): plates, rivets, blood running down, a crown of spikes on every wall
  LW.Themes.reg('torment_steel', {
    ramps: { steel: ['#141418', '#24242a', '#36363e', '#4a4a54', '#62626c', '#7e7e88', '#a0a0aa'], blood: ['#1a0002', '#3a0006', '#62000c', '#8c0614', '#b8101e'], dark: DARK }, smooth: {},
    hgt: { wall: (x, y, c) => { const sx = Math.abs(fr(x * 2.5) - .5) * 2, sy = Math.abs(fr(y * 2.5) - .5) * 2; return 2.3 + .45 * Math.max(0, 1 - Math.max(sx, sy)); },   // spiked parapet
      void: () => 2.4, low: () => .55, rock: (x, y, c) => Pat.pillar(x, y, c, .24, 2.4, .4), pit: () => -.3 },
    top(kind, x, y, c, o) {
      if (kind === 'floor' || kind === 'path') { const a = fr(x * 3), b = fr(y * 3); set(o, 'steel', a < .2 || b < .2 ? .55 : .2); if (vn(x * 1.2 + 4, y * 1.2) > .64) set(o, 'blood', .35 + .3 * vn(x * 6, y * 6)); return; }   // grating, blood pooled on it
      if (kind === 'wall' || kind === 'void') { set(o, 'steel', .4 + .4 * Pat.slope(x, y) * .6); if (vn(x * 2, y * 2) > .62) set(o, 'blood', .5); return; }
      if (kind === 'low') { set(o, 'steel', .5); if (o.hp > .7) set(o, 'blood', .55); return; }
      if (kind === 'pit') { Pat.water(x, y, o, 'blood'); return; }   // a blood sump
      set(o, 'steel', .6); },
    side(kind, u, z, c, o) { if (kind === 'rock') { Pat.column(u, z, c, o, 'steel', .24, { flutes: 3, base: .4, cap: .15 }); if (fr(u * 2.7) < .18 && z > o.hh - .9 * vn(u * 2.3 + c.ix, 3)) set(o, 'blood', .55); return; }   // riveted steel pylons, blood run down them
      if (kind === 'pit') { set(o, 'steel', .3 + .1 * vn(u * 3, z * 6)); if (z > -.06) set(o, 'blood', .5); return; } const a = fr(u / 1.1), b = fr(z / .7); set(o, 'steel', .45 + .08 * hash(Math.floor(u / 1.1), Math.floor(z / .7))); if (a < .05 || b < .06) o.s = .25; if ((a < .12 || a > .88) && (b < .16 || b > .84)) o.s = .8;   // plates + rivets
      const run = vn(u * 2.3 + c.ix, 3) * 1.6; if (fr(u * 2.7) < .18 && z > o.hh - run) set(o, 'blood', .45 + .3 * (z - (o.hh - run)) / Math.max(.1, run));   // blood running down
      if (z > o.hh - .45 && o.hh > 2) set(o, 'steel', .7 - (o.hh - z)); }
  });

  // ================================================================================================ THE WOODEN FORTRESS
  // a fort a kid nailed together up a tree: mismatched boards (fresh orange, sun-greyed, red-stained) of every width, crooked rails,
  // \ braces and | posts on every wall, ragged tops, gaps between floorboards (and boards missing: the dark shows through, beams
  // below), real holes in the floor, tree trunks growing up through the rooms. Red carpets and candles anyway - but frayed and dripping.
  // Palette: warm woods, weathered grey wood, reds, pale bone paint, candlelight. No greens or blues.
  const BOARD = ['wood', 'wgrey', 'wred', 'wood', 'wood', 'wgrey'];
  const boardOf = (k, salt) => BOARD[(hash(k * 7 + 3, salt) * BOARD.length) | 0];
  // a floor board at (x, y): the boards run along x or y per 5-tile patch (whoever built that bit), rows of uneven width,
  // board ends staggered. -> { m: ramp, s, gap: 0 none / 1 crack / 2 hole }
  const FB = { m: 'wood', s: .5, gap: 0 };
  const floorBoard = (x, y) => { const px = Math.floor(x / 5), py = Math.floor(y / 5), alongX = hash(px * 3 + 1, py * 5 + 2) < .5, al = alongX ? x : y, ac = alongX ? y : x;
    const row = Math.floor(ac * 2.6 + vn(al * .15, ac) * .3), rf = fr(ac * 2.6 + vn(al * .15, ac) * .3), len = 1.4 + 1.6 * hash(row, 5), seg = Math.floor((al + hash(row, 9) * 3) / len), sf = fr((al + hash(row, 9) * 3) / len);
    const id = row * 131 + seg, r = hash(id, 11); FB.m = r < .1 ? 'wgrey' : r < .16 ? 'wred' : 'wood'; FB.s = .36 + .2 * hash(id, 3) + (vn(al * 3, row) - .5) * .1; FB.gap = 0;   // mostly one wood, the odd salvaged board
    if (rf < .09 + .07 * hash(row, 17)) FB.gap = 1; else if (sf * len < .05) FB.gap = 1;   // gaps between rows are uneven; board ends
    if (hash(id, 23) < .035) FB.gap = 2; return FB; };
  const below = (x, y, o) => { Pat.planks(x * 1.2, y * 1.2, o, 'wood'); o.s = o.s * .3 + .02; if (vn(x * 1.4, y * 1.4) > .6) set(o, 'dark', .3); if (Math.abs(fr(x + y) - .5) < .05 || Math.abs(fr((x - y) * .5) - .5) < .04) set(o, 'wgrey', .38); };   // the storey below in the dark: dim floorboards, beams crossing
  LW.Themes.reg('fortress', { portal: '#ff9040',
    ramps: {
      wood: ['#1e0c04', '#3a1a08', '#5c2c0e', '#7e4016', '#a0561e', '#be6e2a', '#d8883a'],
      wgrey: ['#141210', '#2a2622', '#423c34', '#5c5448', '#776e5e', '#928874', '#ada290'],
      wred: ['#1c0606', '#360c0a', '#521410', '#6e1e16', '#8a2a1e', '#a63a28'],
      bark: ['#0e0804', '#1e1208', '#30200e', '#443016', '#5a4220'],
      carpet: ['#220406', '#40080c', '#621016', '#841a1e', '#a42828', '#c03c34'],
      crim: ['#1c0606', '#360c0a', '#521410', '#6e1e16', '#8a2a1e', '#a63a28'],
      silver: ['#4a4640', '#7a746a', '#a89e8e', '#cec4b0', '#ece4d0'],
      candle: ['#6a4a2a', '#c8a070', '#f0e0c0', '#fff8e8'],
      gold: ['#2a1c08', '#5a4014', '#8a6424', '#b88a3a'],
      dark: ['#040201', '#080403', '#0e0705', '#160b07'] },
    ambient: '#e0b090', bg: '#060302', fogCol: '#241006', blend: 0, frontScale: .38, smooth: {}, elevTint: .04,
    hgt: { wall: (x, y, c) => 2.1 + .38 * hash(Math.floor((x + y) * 2.2), Math.floor((x - y) * .6) + 7) + (c.dist > 1 ? .2 * c.h : 0),   // ragged board tops
      void: () => 2.4, low: (x, y, c) => .42 + .12 * hash(Math.floor(x * 3), Math.floor(y * 3)), pit: () => -1,
      rock: (x, y, c) => { const u = x - c.ix - .5 - (c.h2 - .5) * .15, v = y - c.iy - .5 - (c.h3 - .5) * .15, d = Math.hypot(u, v), R = .26 + .14 * c.h; return d < R ? 2.7 + .4 * c.h2 : d < R + .1 ? .2 : 0; } },   // a tree trunk up through the floor
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { const b = floorBoard(x, y); if (b.gap === 2) { below(x, y, o); break; } set(o, b.m, b.s); if (b.gap === 1) set(o, 'dark', .1);
          else if (o.hp > .985) set(o, 'bark', .3); break; }   // knots / nail heads
        case 'path': { const fx = x - c.ix, fy = y - c.iy, sm = c.same, fray = (vn(x * 6, y * 6) - .5) * .12;   // a red carpet, frayed at the edges, patched
          const edge = (fx < .14 + fray && !(sm & 1)) || (fy < .14 + fray && !(sm & 2)) || (fx > .86 + fray && !(sm & 4)) || (fy > .86 + fray && !(sm & 8));
          if (edge) { const b = floorBoard(x, y); set(o, b.m, b.s); if (b.gap) set(o, 'dark', .1); break; }
          set(o, 'carpet', .5 + .08 * vn(x * 4, y * 4) - (Math.abs(fr((x + y) * .5) - .5) < .03 ? .15 : 0)); if (hash(Math.floor(x * .7), Math.floor(y * .7)) < .05) set(o, 'carpet', .3); break; }   // a darker patch sewn in
        case 'wall': if (c.dist <= 1) { const k = Math.floor((x + y) * 2.2); set(o, boardOf(k, 5), .45 + .2 * hash(k, 2)); if (fr((x + y) * 2.2) < .1) set(o, 'dark', .15); }   // board end grain
          else { const k = Math.floor((x - y) * 1.5); set(o, boardOf(k, 9), .3 + .15 * hash(k, 4)); if (fr((x - y) * 1.5) < .08) o.s = .12; if (vn(x * .4 + 3, y * .4) > .62) set(o, 'wred', .3 + .1 * vn(x * 3, y * 3)); } break;   // a roof of odd boards, red-stained patches
        case 'low': { const t = fr(x * 3); set(o, boardOf(Math.floor(x * 3) + Math.floor(y) * 7, 13), .5 + .15 * hash(Math.floor(x * 3), Math.floor(y))); if (t < .1) o.s = .15; break; }   // crate tables, plank tops
        case 'rock': { const u = x - c.ix - .5, v = y - c.iy - .5; if (Math.hypot(u, v) < .4) { set(o, 'bark', .5); if (Math.abs(Math.hypot(u, v) - .12) < .03) o.s = .3; } else { const b = floorBoard(x, y); set(o, b.m, b.s); } break; }   // trunk top: rings
        case 'pit': below(x, y, o); break;
        default: set(o, 'dark', .3);
      } },
    side(kind, u, z, c, o) { const hh = o.hh;
      if (kind === 'pit') { set(o, 'dark', .1); const k = Math.floor(u * 2.4); if (fr(u * 2.4) > .12) set(o, boardOf(k, 31), .16 + .06 * hash(k, 1)); if (Math.abs(z + .5 - (fr(u * .7) - .5) * .4) < .05) set(o, 'wgrey', .3); return; }   // under the floor: rough joists
      if (kind === 'low') { const k = Math.floor(z * 5 + hash(Math.floor(u), 3)); set(o, boardOf(k + Math.floor(u * 2) * 3, 17), .32 + .15 * hash(k, Math.floor(u))); if (fr(z * 5) < .15) o.s = .12; return; }   // steps / crates: odd planks
      if (kind === 'rock') { const a = Math.atan2(o.y - c.iy - .5, o.x - c.ix - .5); set(o, 'bark', .35 + .25 * -Math.cos(a + .8) + (fr(a * 3 + vn(z * 2, a) * 2) < .25 ? -.15 : 0)); return; }   // bark
      // the wall: vertical boards of uneven width (mismatched woods), dark gaps between them, two crooked rails, a | post and a \
      // brace every few tiles, nails, the odd patch board, a crude painted skull here and there, a gap in the boards at the top
      const k = Math.floor(u * 2.1 + .35 * Math.sin(u * .9 + c.ix)), f = fr(u * 2.1 + .35 * Math.sin(u * .9 + c.ix)), bm = boardOf(k + c.iy * 5, 21);
      set(o, bm, .34 + .2 * hash(k, c.ix + c.iy) + (vn(u * 4, z * .8 + k) - .5) * .1); if (f < .07 + .05 * hash(k, 3)) { set(o, 'dark', .1); return; }
      if (z > hh - .14 - .2 * hash(k, 8)) { set(o, bm, .22); }   // splintered, uneven tops
      const pu = fr(u / 3.4) * 3.4;
      if (pu < .3) { set(o, 'bark', .3 + (pu < .08 ? .15 : 0)); return; }   // the | post (a rough pole)
      for (const zr of [.5, 1.45]) { const tilt = (hash(Math.floor(u / 3.4), zr * 10 + c.iy) - .5) * .5, zz = zr + tilt * (pu - 1.7) / 1.7; if (Math.abs(z - zz) < .08) { set(o, 'wgrey', .45 + (z > zz ? .1 : 0)); if (Math.abs(fr(u * 2.1) - .5) < .06) set(o, 'silver', .6); return; } }   // crooked rails + nails
      const bz = hh - .35 - (pu - .3) * .55; if (pu > .3 && pu < 2.9 && Math.abs(z - bz) < .09 && hash(Math.floor(u / 3.4), c.ix) < .7) { set(o, 'wood', .55 + (z > bz ? .1 : 0)); return; }   // the \ brace
      const pk = Math.floor(u / 2.6), pz = .7 + hash(pk, 4) * .6, px0 = fr(u / 2.6);   // a patch board nailed on crooked
      if (hash(pk, c.iy + 1) < .25 && px0 > .55 && px0 < .9 && Math.abs(z - pz - (px0 - .7) * .3) < .14) { set(o, boardOf(pk, 41), .5); return; }
      // a crude skull daubed in pale paint every so often
      const sk = Math.floor(u / 5), su = fr(u / 5) * 5 - 2.5; if (hash(sk, c.ix * 3 + c.iy) < .35 && hh > 1.8 && Math.abs(su) < .45 && z > .95 && z < 1.4) { const a = su / .45, b = (z - .95) / .45;
        const head = a * a + (b - .62) * (b - .62) * 1.6 < .5 || (Math.abs(a) < .45 && b > .12 && b < .4), eye = (Math.abs(a - .3) < .14 || Math.abs(a + .3) < .14) && Math.abs(b - .62) < .12, teeth = b < .3 && fr(a * 3) < .3;
        if (head && !eye && !teeth) set(o, 'silver', .55 + .1 * o.hp); } },
    props: [
      { spr: 'prop_fs_chandelier', on: 'floor', density: .01, r: 0, z: 2.1 },
      { spr: ['prop_fs_skull_a', 'prop_fs_skull_b', 'prop_fs_skull_c', 'prop_fs_skull_d'], on: 'floor', near: 'wall', density: .025, r: .2 },
      { spr: ['prop_fs_candles', 'prop_fs_candles2'], on: 'floor', near: 'wall', density: .03, r: 0 },
      { spr: ['prop_fs_brace', 'prop_fs_brace2'], on: 'floor', near: 'wall', density: .04, r: .25 },
      { spr: ['prop_fs_ladder', 'prop_fs_bucket', 'prop_fs_rack', 'prop_fs_banner'], on: 'floor', near: 'wall', density: .018, r: .25 },
    ],
    weather: { kind: 'mote', cols: ['#ffd090', '#ffb060', '#be6e2a'], rate: 2 },   // candle-lit dust
    mini: { floor: '#7e4016', path: '#841a1e', wall: '#5c5448', pit: '#040201' },
  });
})();
