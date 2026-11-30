// ACT 7 "The Underdeep" zone themes: mine, fungal, crystal, drowned, cindermaw, hellgate.  (contract: top of js/world.js)
// Each cave has its own colour key: mine = warm umber + lamp amber · fungal = teal/violet glow · crystal = indigo + magenta/cyan
// · drowned = cold verdigris + black water · cindermaw = black basalt + lava orange · hellgate = obsidian + blood-red runes.
(function () {
  const LW = window.LW; if (!LW.Themes) return;
  const P = LW.Pat, vn = LW.vn, hash = LW.hash, fr = x => x - Math.floor(x);
  const UMBER = ['#140a0c', '#27151a', '#402420', '#5e3a2a', '#805438', '#a4744c', '#c69a68', '#e2c08c'];
  const WOOD = ['#1c1210', '#3a241c', '#5a3a28', '#7a5234', '#9c7044', '#bc9058'];
  const IRON = ['#16161e', '#2c2c38', '#484854', '#6a6a78', '#9292a0', '#c0c0cc'];
  const BASALT = ['#0c080c', '#1a1218', '#2a2028', '#40323a', '#5a4a50', '#786a6c'];
  const LAVA = ['#5a1008', '#a02810', '#e05018', '#ff8a30', '#ffc050', '#fff0a0'];
  const ridge = (x, y, f, w) => Math.abs(vn(x * f, y * f) - .5) < w;         // thin wandering vein lines

  // ------------------------------------------------------------------ KETTLE MINE (and the Lift House camp)
  LW.Themes.reg('mine', { portal: '#e8a858',
    ramps: { rock: UMBER, wood: WOOD, iron: IRON, ore: ['#3a2a10', '#7a5a20', '#c89a30', '#ffe080'], dark: ['#050304', '#0c0808', '#181010'] },
    emissive: ['ore'], dry: true, ambient: '#75625a', bg: '#070405', fogCol: '#3a2a20', blend: .25, frontScale: .3, smooth: { rock: true, void: true },
    hgt: {
      wall: (x, y, c) => 1.7 + c.h * .45 + .25 * vn(x * 2.2, y * 2.2), low: (x, y, c) => .3 + .25 * vn(x * 3, y * 3),
      pit: () => -.9, rock: (x, y, c) => P.dome(x, y, c, .33, .6 + c.h * .5), void: (x, y, c) => P.mound(x, y, c, 2.1, .4)
    },
    top(kind, x, y, c, o) {
      if (kind === 'pit') { o.m = 'dark'; o.s = .2 + .3 * vn(x * 2, y * 2); return; }                       // bottomless shaft
      if (kind === 'path') {                                                                               // cart track: sleepers + two iron rails
        const t = P.track(x, y, c), along = t.al, across = fr(t.ac);                                         // follows the path's direction
        P.dirt(x, y, o, 'rock'); o.s = o.s * .8 + .05;
        if (fr(along * 2.5) < .32 && across > .14 && across < .86) { o.m = 'wood'; o.s = .42 + .25 * hash(Math.floor(along * 2.5), 7) + (o.hp - .5) * .12; }
        if (Math.abs(across - .3) < .045 || Math.abs(across - .7) < .045) { o.m = 'iron'; o.s = .8 + (o.hp - .5) * .2; }
        return;
      }
      if (kind === 'rock') { o.m = 'rock'; o.s = .55 * P.slope(x, y) + (o.hp - .5) * .08; return; }
      if (kind === 'void') { o.m = 'rock'; o.s = .26 * P.slope(x, y); return; }
      if (kind === 'wall' || kind === 'low') {
        o.m = 'rock'; o.s = .3 + .16 * vn(x * 2.6, y * 2.6) + (o.hp - .5) * .08; if (ridge(x, y, 1.7, .03)) o.s -= .14;
        if (vn(x * 3.1 + 40, y * 3.1) > .8 && o.hp > .45) { o.m = 'ore'; o.s = .45 + o.hp * .5; }           // gold seams
        return;
      }
      P.dirt(x, y, o, 'rock'); o.s = o.s * .7 + .2 + .1 * vn(x * .6, y * .6);                              // trodden floor
      if (vn(x * 4.2, y * 4.2) > .74) o.s -= .1;                                                            // gravel flecks
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'dark'; o.s = .5 + z * .5; return; }
      P.rockface(u, z, o, 'rock'); o.s = o.s * .8 + .08; if (fr(z * 2.2 + vn(u * 1.4, z) * .6) < .1) o.s -= .12;   // bedding planes
      if (vn(u * 3.3 + 9, z * 3.3) > .8 && o.hp > .5) { o.m = 'ore'; o.s = .4 + o.hp * .5; }
    },
    props: [
      { spr: 'prop_timber', on: 'floor', near: 'wall', density: .03, r: .2 },
      { spr: 'prop_lamp', on: 'floor', near: 'wall', density: .028, r: .12, glow: true, light: ['#ffbe6e', 46, .65] },
      { spr: 'prop_minecart', on: 'path', density: .012, r: .38 },
      { spr: 'prop_stalagmite', on: 'floor', density: .012, r: .2 },
      { spr: 'prop_stalagmite', on: ['wall', 'void'], density: .1, bake: true },
      { spr: 'prop_bones', on: 'floor', density: .006, bake: true }
    ],
    lights: { path: ['#ffbe6e', 30, .18, .03] },
    weather: { kind: 'mote', cols: ['#e2c08c', '#a4744c'], rate: 3 },
    mini: { floor: '#805438', path: '#9292a0', wall: '#27151a', pit: '#050304' }
  });

  // ------------------------------------------------------------------ FUNGAL GROTTO
  LW.Themes.reg('fungal', { portal: '#40e8c0',
    ramps: {
      moss: ['#06141c', '#0c2630', '#123e44', '#1c5a56', '#2e7a68', '#52a082', '#86c8a0'],
      rock: ['#100a1c', '#1e1432', '#30224c', '#463466', '#5e4a82', '#7a66a0'],
      cap: ['#2a1450', '#4a2a7a', '#7a4aa8', '#aa7cd8', '#d4b0f4'],
      glow: ['#0c5a60', '#18908c', '#3ac8b4', '#7af0d8', '#d0fff4'],
      pool: ['#06323c', '#0c5a66', '#18908c', '#4ad0c0', '#b0fff0']
    },
    emissive: ['glow', 'pool'], ambient: '#3e5870', bg: '#04060e', fogCol: '#1c5a56', blend: .9, frontScale: .32, smooth: { rock: true, wall: true, low: true, void: true },
    hgt: {
      wall: (x, y, c) => P.mound(x, y, c, 1.1 + Math.min(c.dist, 3) * .28, .6), low: (x, y, c) => P.mound(x, y, c, .4, .5),
      pit: () => -.3, void: (x, y, c) => P.mound(x, y, c, 2, .5),
      rock: (x, y, c) => { const d = Math.hypot(fr(x) - .5, fr(y) - .5); return d < .12 ? .95 + c.h * .4 : d < .44 ? (.95 + c.h * .4) * (1 - .35 * (d / .44) * (d / .44)) : 0; }   // giant toadstool: fat cap on a hidden stem
    },
    top(kind, x, y, c, o) {
      if (kind === 'pit') { o.m = 'pool'; const w = vn(x * 1.6, y * 3.2); o.s = .25 + .45 * w + (Math.sin((x + y) * 7 + w * 8) > .9 ? .3 : 0) + (c.dist < 1.2 ? .1 : 0); return; }
      if (kind === 'rock') {                                                                  // violet cap with glowing teal spots
        const sl = P.slope(x, y), sp = vn(x * 5.5 + c.h * 30, y * 5.5);
        if (sp > .7) { o.m = 'glow'; o.s = .5 + (sp - .7) * 1.6; } else { o.m = 'cap'; o.s = .55 * sl + .1 * vn(x * 2, y * 2); }
        return;
      }
      if (kind === 'wall' || kind === 'low' || kind === 'void') {
        const sl = P.slope(x, y); o.m = 'rock'; o.s = (kind === 'void' ? .3 : .5) * sl + .12 * vn(x * 2.4, y * 2.4) + (o.hp - .5) * .06;
        if (kind !== 'void' && sl > .98 && vn(x * 1.3 + 5, y * 1.3) > .5) { o.m = 'moss'; o.s = .45 * sl; }       // moss on the lit shoulders
        if (ridge(x + 13, y, 2.1, .016) && kind !== 'void') { o.m = 'glow'; o.s = .45 + o.hp * .3; }               // mycelium veins
        return;
      }
      o.m = 'moss'; o.s = .34 + .26 * vn(x * .8, y * .8) + .1 * vn(x * 3.6, y * 3.6) + (o.hp - .5) * .08;       // spongy moss floor
      if (kind === 'path') { o.s += .1; if (vn(x * 2.8, y * 2.8) > .6) o.s += .1; }                             // paler trodden lichen
      if (ridge(x, y, 1.5, .014)) { o.m = 'glow'; o.s = .35 + o.hp * .35; }                                     // glowing mycelium threads
      else if (hash(Math.floor(x * 6), Math.floor(y * 6)) > .975) { o.m = 'glow'; o.s = .75; }                  // tiny lightcaps
    },
    side(kind, u, z, c, o) { if (kind === 'pit') { o.m = 'pool'; o.s = .15 + (z + .3) * .8; return; } o.m = 'rock'; o.s = .4 + .2 * vn(u * 2, z * 4); },
    props: [
      { spr: ['prop_shroom1', 'prop_shroom2'], on: 'floor', density: .03, r: .22, glow: true, light: ['#5ad8c0', 42, .5] },
      { spr: 'prop_shroom2', on: 'floor', near: 'wall', density: .03, r: .25, glow: true, light: ['#b080e0', 36, .45] },
      { spr: 'prop_shroom3', on: 'floor', density: .03, bake: true },
      { spr: ['prop_shroom1', 'prop_shroom3', 'prop_shroom2'], on: ['wall', 'void'], density: .16, bake: true },
      { spr: 'prop_bones', on: 'floor', density: .004, bake: true }
    ],
    lights: { pit: ['#3ac8b4', 44, .4, .22], rock: ['#aa7cd8', 40, .35, .6], wall: ['#3ac8b4', 30, .16, .03] },
    sparkle: { ramp: 'pool', col: '#d0fff4', density: .02 },
    weather: { kind: 'spore', cols: ['#7af0d8', '#d4b0f4', '#d0fff4'], rate: 8 },
    mini: { floor: '#1c5a56', path: '#52a082', wall: '#1e1432', pit: '#3ac8b4' }
  });

  // ------------------------------------------------------------------ CRYSTAL HOLLOWS
  // facet(): chops the plane into angular shards, returns a per-shard hash and writes a flat-shaded brightness
  const facet = (x, y, f) => { const a = Math.floor(x * f + y * f * .5), b = Math.floor(y * f - x * f * .5), cc = Math.floor((x - y) * f * .7); return hash(a * 7 + cc * 3, b * 5 - cc); };
  LW.Themes.reg('crystal', { portal: '#ff60f0',
    ramps: {
      slate: ['#0a0818', '#16122c', '#241e44', '#362e60', '#4c447c', '#68609a'],
      mag: ['#3a0c4c', '#6a1a7a', '#a02ea6', '#d048c0', '#f07ce0', '#ffc0f8', '#fff0ff'],
      cyan: ['#0a2a4c', '#145080', '#2080b0', '#48b8dc', '#88e0f4', '#d0faff'],
      deep: ['#04030c', '#0a0818', '#1a1038', '#2a1a58', '#3e2a7a', '#5a44a0']
    },
    emissive: ['mag', 'cyan'], ambient: '#4c4478', bg: '#05040e', fogCol: '#6a1a7a', blend: .5, frontScale: .3, smooth: { rock: false },
    hgt: {
      wall: (x, y, c) => 1.1 + facet(x, y, 2.4) * 1.1, low: (x, y, c) => .25 + facet(x, y, 3) * .4, pit: () => -.9, void: (x, y, c) => 1.6 + facet(x, y, 1.6) * .6,
      rock: (x, y, c) => { const d = Math.max(Math.abs(fr(x) - .5), Math.abs(fr(y) - .5)) + Math.abs(fr(x) - fr(y)) * .25; return d < .3 ? (1.5 + c.h * .7) * (1 - d / .3) : 0; }   // sharp crystal spire
    },
    top(kind, x, y, c, o) {
      if (kind === 'pit') { o.m = 'deep'; o.s = .25 + .5 * vn(x * 1.5, y * 1.5); if (ridge(x, y, 2.2, .03)) { o.m = 'mag'; o.s = .35; } else if (ridge(x + 7, y + 3, 1.3, .015)) { o.m = 'cyan'; o.s = .3; } return; }   // a geode well: violet depths, glowing veins of crystal
      if (kind === 'rock') { o.m = c.h > .5 ? 'mag' : 'cyan'; o.s = .45 + .5 * fr(x) - .25 * fr(y) + (o.hp > .93 ? .3 : 0); return; }
      if (kind === 'wall' || kind === 'low') {
        const f = facet(x, y, kind === 'wall' ? 2.4 : 3), f2 = facet(x + 31, y, 1.1);
        if (f2 > .42) { o.m = f2 > .72 ? 'cyan' : 'mag'; o.s = .3 + f * .55 + (o.hp > .95 ? .25 : 0); } else { o.m = 'slate'; o.s = .35 + f * .4; }
        return;
      }
      if (kind === 'void') { o.m = 'slate'; o.s = .12 + facet(x, y, 1.6) * .25; return; }
      const f = facet(x, y, 1.3); o.m = 'slate'; o.s = .46 + f * .26 + .08 * vn(x * 3, y * 3) + (o.hp - .5) * .05;      // faceted slate floor
      if (kind === 'path') { o.s += .12; }
      const e = facet(x + .02, y + .02, 1.3) !== f;                                                                     // shard edges catch the light
      if (e) { if (hash(Math.floor(x * 1.3), Math.floor(y * 1.3)) > .6) { o.m = kind === 'path' ? 'cyan' : 'mag'; o.s = .3; } else o.s += .14; }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'deep'; o.s = .6 + z * .5; return; }
      if (kind === 'rock') { o.m = c.h > .5 ? 'mag' : 'cyan'; o.s = (o.f === 1 ? .62 : .3) + z * .12 + (fr(u * 3) < .12 ? .2 : 0); o.raw = 1; return; }
      const f = hash(Math.floor(u * 2.2 + z * .8), Math.floor(c.h * 50)), f2 = facet(o.x + 31, o.y, 1.1);
      if (f2 > .42) { o.m = f2 > .72 ? 'cyan' : 'mag'; o.s = .22 + f * .4 + z * .12 + (fr(u * 2.2 + z * .8) < .08 ? .2 : 0); } else { o.m = 'slate'; o.s = .3 + f * .3 + z * .08; }
    },
    props: [
      { spr: 'prop_crystal1', on: 'floor', near: 'wall', density: .035, r: .25, glow: true, light: ['#e060d8', 44, .5] },
      { spr: 'prop_crystal2', on: 'floor', density: .016, r: .28, glow: true, light: ['#48c8e0', 40, .5] },
      { spr: 'prop_crystal3', on: 'floor', density: .03, bake: true },
      { spr: ['prop_crystal1', 'prop_crystal2', 'prop_crystal3'], on: ['wall', 'void'], density: .14, bake: true },
      { spr: 'prop_stalagmite', on: 'floor', density: .006, r: .2 }
    ],
    lights: { rock: ['#d048c0', 46, .45, .8], wall: ['#48b8dc', 34, .22, .07], pit: ['#a02ea6', 36, .25, .1] },
    sparkle: { ramp: 'mag', col: '#ffffff', density: .02 },
    weather: { kind: 'mote', cols: ['#ffc0f8', '#88e0f4', '#ffffff'], rate: 5 },
    mini: { floor: '#362e60', path: '#68609a', wall: '#a02ea6', pit: '#04030c' }
  });

  // ------------------------------------------------------------------ THE DROWNED HALLS
  LW.Themes.reg('drowned', { portal: '#3c88d8',
    ramps: {
      stone: ['#0a1218', '#14222a', '#22363e', '#344e54', '#4c6a6c', '#6c8a86', '#94aca2', '#bccabc'],
      verd: ['#0c2a2c', '#145048', '#207a68', '#3aa888', '#74d0aa'],
      water: ['#010306', '#03080e', '#06121a', '#0c2230', '#1c4254', '#5a9ab0'],
      gold: ['#2a2010', '#5a4420', '#8a6c30', '#c0a048']
    },
    ambient: '#52708a', bg: '#02060a', fogCol: '#22363e', blend: 0, frontScale: .3, smooth: { rock: false },
    hgt: {
      wall: (x, y, c) => 2 + (fr(x * 2) < .5 !== fr(y * 2) < .5 ? .12 : 0), low: (x, y, c) => .38 + (c.h > .5 ? .14 * (vn(x * 4, y * 4) > .5) : 0),
      pit: () => -.45, rock: (x, y, c) => P.pillar(x, y, c, .26, c.h > .35 ? 1.9 : .5 + c.h * 1.5, .2), void: () => 2.1
    },
    top(kind, x, y, c, o) {
      if (kind === 'pit') {                                                                    // the black lake: still, with slow drip-rings
        o.m = 'water'; o.s = .22 + .25 * vn(x * .7, y * 1.4);
        const cx = Math.floor(x / 2.5) * 2.5 + 1.25 + (hash(Math.floor(x / 2.5), Math.floor(y / 2.5)) - .5), cy = Math.floor(y / 2.5) * 2.5 + 1.25, d = Math.hypot(x - cx, y - cy);
        if (fr(d * 2.2) < .1 && d < 1.1) o.s += .3 * (1 - d / 1.1);
        if (c.dist < 1.15) o.s += .12; return;
      }
      if (kind === 'path') { P.tiles(x, y, o, 'stone', 'verd', .5); o.s = o.s * .8 + .16; return; }                 // processional inlay
      if (kind === 'rock' || kind === 'wall' || kind === 'low' || kind === 'void') {
        o.m = 'stone'; o.s = (kind === 'void' ? .22 : .5) + .14 * vn(x * 2.5, y * 2.5) + (o.hp - .5) * .08;
        if (kind !== 'void' && vn(x * 1.8 + 7, y * 1.8) > .62) { o.m = 'verd'; o.s = .3 + .3 * vn(x * 5, y * 5); }  // verdigris slime
        return;
      }
      P.flag(x, y, o, 'stone'); o.s = o.s * .75 + .1;                                                              // wet flagstones
      const pud = vn(x * .9 + 20, y * .9 + 3); if (pud > .66) { o.m = 'water'; o.s = .45 + (pud - .66) * 1.2 + (o.hp > .96 ? .3 : 0); }   // standing puddles
      else if (vn(x * 2.2, y * 2.2 + 11) > .7) { o.m = 'verd'; o.s = .2 + .25 * o.hp; }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = 'water'; o.s = .1 + (z + .45) * .5; return; }
      if (kind === 'rock') { o.m = 'stone'; o.s = .52 + (fr(u * 6) < .3 ? -.14 : 0) + (z > o.hh - .14 || z < .2 ? .14 : 0); if (z < .5 && vn(u * 4, z * 5) > .55) { o.m = 'verd'; o.s = .35; } return; }
      P.brick(u, z, o, 'stone'); o.s = o.s * .8 + .06;
      if (z > 1.35 && z < 1.62) { o.m = 'gold'; const g = fr(u * 2); o.s = (z > 1.4 && z < 1.57 && (g < .5 ? fr(z * 12 + g * 6) < .5 : fr(z * 12 - g * 6) < .5)) ? .75 : .3; }   // dwarf knot-work frieze
      if (z < .55 + .25 * vn(u * 2.2, 3)) { o.m = 'verd'; o.s = .22 + .3 * vn(u * 5, z * 6); }                      // tide line
      if (fr(u * .5) < .035 && z < 1.3) o.s -= .15;                                                                 // seep stains
    },
    props: [
      { spr: 'prop_dwarfstatue', on: 'floor', near: 'wall', density: .028, r: .3 },
      { spr: 'prop_brokenpillar', on: 'floor', density: .012, r: .22 },
      { spr: 'prop_bones', on: 'floor', density: .008, bake: true },
      { spr: 'prop_lamp', on: 'floor', near: 'wall', density: .01, r: .12, glow: true, light: ['#8fd8f8', 44, .5] },
      { spr: 'prop_crystal3', on: 'floor', near: 'wall', density: .006, bake: true }
    ],
    lights: { pit: ['#3a8ab0', 44, .2, .06], path: ['#74d0aa', 30, .14, .04] },
    sparkle: { ramp: 'water', col: '#9ad0e0', density: .01 },
    weather: { kind: 'rain', cols: ['#9ad0e0', '#5a9ab0'], rate: 3 },
    mini: { floor: '#4c6a6c', path: '#3aa888', wall: '#14222a', pit: '#06121a' }
  });

  // ------------------------------------------------------------------ THE CINDER MAW
  const basaltTop = (x, y, o, base) => {                                                       // hexagonal-ish columnar basalt
    const f = 2.1, a = Math.floor(x * f + .5 * (Math.floor(y * f) & 1)), b = Math.floor(y * f), h = hash(a, b), ex = fr(x * f + .5 * (b & 1)), ey = fr(y * f);
    o.m = 'basalt'; o.s = base + h * .22 + (o.hp - .5) * .06; if (ex < .1 || ey < .1) o.s -= .16; else if (ex < .22 || ey < .22) o.s += .08; return h;
  };
  LW.Themes.reg('cindermaw', { portal: '#ff7a20',
    ramps: { basalt: BASALT, lava: LAVA, ash: ['#1c1416', '#30262a', '#4a3c3e', '#685658', '#8a7672'] },
    emissive: ['lava'], ambient: '#5e3a36', bg: '#080304', fogCol: '#a02810', blend: .8, frontScale: .32, smooth: { rock: true, wall: true, low: true, void: true },
    hgt: {
      wall: (x, y, c) => P.mound(x, y, c, 1.2 + Math.min(c.dist, 3) * .3, .7), low: (x, y, c) => P.mound(x, y, c, .42, .6),
      pit: () => -.28, rock: (x, y, c) => P.dome(x, y, c, .34, .7 + c.h * .7), void: (x, y, c) => P.mound(x, y, c, 2.1, .6)
    },
    top(kind, x, y, c, o) {
      if (kind === 'pit') {                                                                    // lava river: bright core, crusted floes, hot banks
        const w = vn(x * .9 + vn(x * 2, y * 2) * .8, y * .9), crust = vn(x * 2.6, y * 2.6);
        if (crust > .66 && c.dist > .6) { o.m = 'basalt'; o.s = .2 + (crust - .66) * 1.2; return; }
        o.m = 'lava'; o.s = .42 + .5 * w - (crust > .58 ? .25 : 0) + (c.dist < 1.1 ? .12 : 0); return;
      }
      if (kind === 'wall' || kind === 'low' || kind === 'void' || kind === 'rock') {
        const sl = P.slope(x, y); o.m = 'basalt'; o.s = (kind === 'void' ? .24 : kind === 'rock' ? .52 : .34) * sl + .1 * vn(x * 2.6, y * 2.6) + (o.hp - .5) * .06;   // walls darker than the floor so they read as walls
        if (kind !== 'void' && ridge(x, y, 1.6, kind === 'rock' ? .02 : .009)) { o.m = 'lava'; o.s = .35 + o.hp * .4; }                      // molten seams in the rock
        return;
      }
      basaltTop(x, y, o, kind === 'path' ? .54 : .44);
      if (kind === 'path') { if (vn(x * 1.4, y * 1.4) > .5) { o.m = 'ash'; o.s = .4 + .3 * vn(x * 3, y * 3); } return; } // ash-drifted trail
      const heat = Math.max(0, 1.6 - c.dist) * .0;                                                                  // (reserved)
      if (ridge(x + 7, y, 1.15, .017 + heat)) { o.m = 'lava'; o.s = .3 + o.hp * .45; }                              // glowing floor cracks
      else if (ridge(x + 7, y, 1.15, .05)) o.s -= .14;
    },
    side(kind, u, z, c, o) { if (kind === 'pit') { o.m = 'lava'; o.s = .1 + (z + .28) * 1.6; return; } o.m = 'basalt'; o.s = .4 + .2 * vn(u * 2, z * 4); },
    props: [
      { spr: 'prop_lavarock', on: 'floor', density: .03, r: .28, glow: true, light: ['#ff7a30', 30, .4] },
      { spr: 'prop_stalagmite', on: 'floor', density: .012, r: .2 },
      { spr: ['prop_lavarock', 'prop_stalagmite'], on: ['wall', 'void'], density: .1, bake: true },
      { spr: 'prop_bones', on: 'floor', density: .006, bake: true }
    ],
    lights: { pit: ['#ff6a20', 52, .5, .3], wall: ['#ff7030', 30, .16, .04], floor: ['#ff7030', 22, .14, .012] },
    sparkle: { ramp: 'lava', col: '#fff0a0', density: .015 },
    weather: { kind: 'ember', cols: ['#ffc050', '#ff8a30', '#e05018'], rate: 10 },
    mini: { floor: '#40323a', path: '#685658', wall: '#1a1218', pit: '#ff8a30' }
  });

  // ------------------------------------------------------------------ THE HELLGATE (boss arena)
  LW.Themes.reg('hellgate', { portal: '#ff3a14',
    ramps: {
      obs: ['#08040c', '#140a1a', '#22122a', '#34203c', '#4c3252', '#6c4c6c', '#987890'],
      rune: ['#4a0810', '#8a1418', '#d02a20', '#ff6a30', '#ffc060'],
      lava: LAVA, basalt: BASALT
    },
    emissive: ['lava', 'rune'], ambient: '#6e4850', bg: '#0a0204', fogCol: '#4a0c10', blend: 0, frontScale: .3, smooth: { rock: false, void: true },
    hgt: {
      wall: (x, y, c) => 1.3 + c.h * .9 + (Math.max(Math.abs(fr(x) - .5), Math.abs(fr(y) - .5)) < .28 ? .5 : 0), low: () => .34,
      pit: () => -.35, rock: (x, y, c) => P.pillar(x, y, c, .28, 2 + c.h * .2, .24), void: (x, y, c) => -.35 + (vn(x * .5, y * .5) > .68 ? 1.4 * (vn(x * .5, y * .5) - .68) / .32 * 2 : 0)
    },
    top(kind, x, y, c, o) {
      if (kind === 'pit' || (kind === 'void' && o.hh < -.2)) {                                 // the lava sea, out to the horizon
        const w = vn(x * .7 + vn(x * 1.8, y * 1.8) * .9, y * .7), crust = vn(x * 2.2 + 9, y * 2.2);
        if (crust > .68) { o.m = 'basalt'; o.s = .15 + (crust - .68) * 1.2; return; }
        o.m = 'lava'; o.s = .36 + .5 * w - (crust > .6 ? .22 : 0) - (kind === 'void' ? .12 : 0); return;
      }
      if (kind === 'void') { o.m = 'basalt'; o.s = .3 * P.slope(x, y) + .1 * vn(x * 3, y * 3); return; }
      if (kind === 'wall' || kind === 'low' || kind === 'rock') { o.m = 'obs'; o.s = .28 + .22 * hash(Math.floor(x * 2), Math.floor(y * 2)) + (o.hp > .96 ? .25 : 0); return; }
      // floor: polished obsidian slabs with glassy diagonal streaks; path = the rune-road to the gate
      const sx = fr(x * .5), sy = fr(y * .5), seam = sx < .035 || sy < .035, h = hash(Math.floor(x * .5), Math.floor(y * .5));
      o.m = 'obs'; o.s = .42 + h * .18 + (o.hp - .5) * .04; const st = fr((x - y) * .45 + h * 3); if (st < .1) o.s += .16 * (1 - st / .1);
      if (seam) { if (kind === 'path' || h > .72) { o.m = 'rune'; o.s = .45 + o.hp * .4; } else o.s -= .16; }
      if (kind === 'path') {
        o.s += .08; const gx = fr(x) - .5, gy = fr(y) - .5, d = Math.hypot(gx, gy);                                   // one sigil per tile
        const hh = hash(Math.floor(x), Math.floor(y)); if (hh > .62 && (Math.abs(d - .32) < .03 || (Math.abs(Math.abs(gx) + Math.abs(gy) - .2) < .03))) { o.m = 'rune'; o.s = .35 + o.hp * .3; }
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { o.m = z > -.12 ? 'obs' : 'lava'; o.s = z > -.12 ? .3 : .2 + (z + .35) * 1.5; return; }
      o.m = 'obs'; o.s = .34 + .25 * hash(Math.floor(u * 3), Math.floor(c.h * 40)) + z * .08 + (fr(u * 3) < .1 ? .2 : 0);
      if (kind === 'rock' && Math.abs(fr(z * 1.5) - .5) < .06) { o.m = 'rune'; o.s = .6; }                           // rune bands on the pylons
      else if (kind === 'wall' && fr(u * 1.5) > .46 && fr(u * 1.5) < .54 && z < 1.1 && z > .2) { o.m = 'rune'; o.s = .3 + z * .4; }
    },
    props: [
      { spr: 'prop_lavarock', on: 'floor', near: 'wall', density: .02, bake: true },
      { spr: 'prop_bones', on: 'floor', density: .012, bake: true }
    ],
    lights: { pit: ['#ff5a20', 56, .5, .3], rock: ['#ff4a28', 40, .4, 1], path: ['#d02a20', 26, .2, .1] },
    sparkle: { ramp: 'lava', col: '#fff0a0', density: .015 },
    weather: { kind: 'ember', cols: ['#ffc060', '#ff6a30', '#d02a20'], rate: 14 },
    mini: { floor: '#34203c', path: '#d02a20', wall: '#140a1a', pit: '#ff8a30' }
  });
})();
