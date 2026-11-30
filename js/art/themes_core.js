'use strict';
// ============================================================================================================
// Reference themes: 'gloamwood' (outdoor / organic) and 'halls' (indoor / architectural).
// COPY ONE OF THESE when writing a new theme. Full contract: the comment at the top of js/world.js.
// Preview: tools/theme_preview.html?theme=gloamwood&layout=path&size=40&seed=3   (&overview=1, &at=exit, &mini=1)
//
// How a theme is put together
//   1. ramps    — 4-8 colours per material, dark -> light, hue-shifted (shadows cool, highlights warm).
//   2. hgt      — the SHAPE of each non-flat kind, as a height function of continuous world coords.
//   3. top/side — the SURFACE: pick a ramp (o.m) and a brightness 0..1 (o.s). The engine adds cast shadows,
//                 edge highlights, contact shadows and dithering, so keep o.s around .4-.8 and let patterns
//                 (LW.Pat.*) provide the texture. Sides get darkened automatically (left face x.8, right x.52).
//   4. props    — baked decoration (trees, tufts: free, no collision) and dynamic props (lights, obstacles).
//   5. mood     — ambient (multiply colour), weather particles, fog, ambient glows.
// ============================================================================================================
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, fr = LW.fr, clamp = LW.clamp, reg = LW.Sprites.reg;

  // ============================================================== GLOAMWOOD — Act 1 dark forest at dusk
  const GW = {
    moss: ['#0d1c20', '#14302a', '#1d4632', '#2d5e3a', '#447842', '#62944c', '#86ac5c'],   // grass / moss (teal shadows, yellow-green lights)
    earth: ['#1a141e', '#2e2228', '#483430', '#664c3a', '#866848', '#a4865a', '#c0a474'],   // dirt road
    bank: ['#0e0c14', '#1a141c', '#2a1f24', '#3e2e2c', '#544034', '#6c5640'],              // earth cliff under the trees
    stone: ['#161824', '#262a36', '#3c4248', '#585e5c', '#7a8070', '#9ca088', '#bcbc9c'],   // boulders, low dry-stone walls
    water: ['#04060c', '#070c18', '#0b1424', '#122036', '#1c3048', '#2c4a64', '#4a6c88'],   // black ponds (moonlit ripples)
    pine: ['#0a1418', '#0f2220', '#16332a', '#1f4a33', '#2e633b', '#42804a'],               // (used by the baked pine sprites)
  };

  // --- theme sprites. Baked props are generated procedurally from the ramps so they match the ground exactly.
  function mkPine(seed, tall) {
    const hT = tall ? 46 : 36, c = LW.mk(28, hT), g = c.getContext('2d'), P = GW.pine, tiers = tall ? 5 : 4;
    g.fillStyle = '#2a1a18'; g.fillRect(13, hT - 7, 3, 7); g.fillStyle = '#3a2620'; g.fillRect(13, hT - 7, 1, 7);
    for (let t = tiers - 1; t >= 0; t--) {
      const top = 1 + t * 7, hh = 15, mw = 4 + t * 2.4;
      for (let r = 0; r < hh; r++) { const hw = Math.round(.6 + (r / hh) * mw + (hash(seed * 31 + t, r) - .5) * 1.6);
        for (let x = -hw; x <= hw; x++) { const s = .52 - .32 * (x / (hw + 1)) + (hash(seed * 7 + x + t * 13, r + t * 5) - .5) * .5 - (r > hh - 3 ? .4 : 0); g.fillStyle = P[clamp(Math.round(s * 5), 0, 5)]; g.fillRect(14 + x, top + r, 1, 1); } }
    }
    return c;
  }
  function mkBush(seed, w, h, P, berries) {
    const c = LW.mk(w, h), g = c.getContext('2d');
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (x - (w - 1) / 2) / (w / 2), dy = (y - h * .55) / (h * .47);
      if (dx * dx + dy * dy + (hash(seed + x, y) - .5) * .35 < 1) { const s = .5 - dx * .28 - dy * .35 + (hash(seed + x * 3, y * 5) - .5) * .35; g.fillStyle = P[clamp(Math.round(s * (P.length - 1)), 0, P.length - 1)]; g.fillRect(x, y, 1, 1); } }
    for (let i = 0; i < berries; i++) { const x = 3 + ((hash(seed, i) * (w - 7)) | 0), y = 3 + ((hash(i, seed) * (h - 8)) | 0); g.fillStyle = '#a8283a'; g.fillRect(x, y, 2, 2); g.fillStyle = '#f07a6a'; g.fillRect(x, y, 1, 1); }
    return c;
  }
  [1, 2, 3].forEach(s => LW.Sprites.regCanvas('prop_gw_pine' + s, mkPine(s, s !== 2)));
  [1, 2].forEach(s => LW.Sprites.regCanvas('prop_gw_bush' + s, mkBush(s, 20, 15, GW.pine, s === 1 ? 5 : 0)));
  reg('prop_gw_fern', { pal: { a: '#224c34', b: '#33623a', c: '#4c7a42' }, frames: [['c..b..c', '.b.c.b.', '.ab.ba.', '..aba..', '..aa...']] });
  reg('prop_gw_shroom', { pal: { k: '#2a1f24', w: '#d8c8a8', r: '#b84a3a', R: '#e07a5a' }, frames: [['.RRr.', 'RwRrr', '.kwk.', '..w..']] });
  // hanging lantern on a crooked pole: the flame + warm light make the road readable from far away
  reg('prop_gw_lantern', { r: .2, light: ['#ffbe6e', 46, .7, 1.1], flame: { x: 3, y: -18, size: 1 }, pal: { k: '#14101a', w: '#574032', W: '#74583e', i: '#3c4248', y: '#f5a83a', Y: '#ffe07a' }, frames: [[
    '..kkkkkk.',
    '.kWwwwik.',
    '.kWk.kik.',
    '.kWk.iYi.',
    '.kWk.iyi.',
    '.kWk.kik.',
    '.kwk..k..',
    '.kWk.....',
    '.kWk.....',
    '.kwk.....',
    '.kWk.....',
    '.kWk.....',
    '.kWk.....',
    '.kwk.....',
    '.kWk.....',
    '.kWk.....',
    '.kWk.....',
    '.kwk.....',
    '.kWk.....',
    '.kWk.....',
    'kkWwk....',
    'kwwwk....']] });

  LW.Themes.reg('gloamwood', { portal: '#78d860',
    ramps: GW,
    ambient: '#6478a0',          // cold blue dusk; lanterns and the witch's light punch warm holes into it
    bg: '#04060a', fogCol: '#081018',
    blend: .9,                   // ragged, organic border between grass and the dirt road
    frontScale: .42,             // banks in front of the playfield are kept knee-high so they never hide it
    smooth: { rock: true },      // boulders are shaded as one curved surface (see top('rock'))
    hgt: {
      // walls = lumpy earth banks ~1-1.5 high; the pines baked on top make them read as dense forest
      wall: (x, y, c) => Pat.mound(x, y, c, 1.25, .35),
      // low = dry-stone wall, slightly uneven
      low: (x, y) => .34 + .1 * hash(Math.floor(x * 2), Math.floor(y * 2)),
      pit: () => -.4,
      // rocks: boulder domes of varying size; a third of them are flat-topped tree stumps
      rock: (x, y, c) => { if (c.h > .66) { const d = Math.hypot(x - c.ix - .5, y - c.iy - .5); return d < .27 ? .42 : d < .33 ? .42 * (.33 - d) / .06 : 0; } return Pat.dome(x, y, c, .36, 1.15); },
    },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'path': // packed dirt with pebbles and two faint cart ruts
          Pat.dirt(x, y, o, 'earth'); if (vn(x * 6.3, y * 6.3) > .78) o.s += .16; break;
        case 'floor': // grass; bare earth patches and dark tufts; a touch darker right under the trees
          Pat.grass(x, y, o, 'moss'); if (c.dist <= 1) o.s *= .9;
          if (vn(x * .9 + 11.3, y * .9 + 4.1) > .7) { o.m = 'earth'; o.s = .34 + .3 * vn(x * 2.1, y * 2.1) + (o.hp - .5) * .1; }
          break;
        case 'wall': // top of the bank: dark moss, shaded by its own lumps
          o.m = 'moss'; o.s = Pat.slope(x, y) * (.34 + .3 * vn(x * 2.1, y * 2.1)) + (o.hp - .5) * .06; break;
        case 'low': Pat.cobble(x, y, o, 'stone', 'moss'); o.s += .1; break;
        case 'rock':
          if (c.h > .66) { const d = Math.hypot(x - c.ix - .5, y - c.iy - .5); o.m = 'earth'; o.s = d < .26 ? (fr(d * 16) < .35 ? .6 : .82) : Pat.slope(x, y) * .45; if (d >= .26) o.m = 'bank'; } // stump: growth rings on top, bark on the rim
          else { o.m = 'stone'; o.s = Pat.slope(x, y) * (.66 + .3 * c.h2) + (o.hp - .5) * .08; if (vn(x * 5, y * 5) > .7 && o.s > .7) { o.m = 'moss'; o.s *= .7; } } // boulder with moss on the lit side
          break;
        case 'pit': Pat.water(x, y, o, 'water'); o.s = o.s * .85 + .06; break;
        default: // void: forest floor fading into the dark (the engine fades it further with distance)
          o.m = 'moss'; o.s = .12 + .22 * vn(x * 1.7, y * 1.7);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { Pat.rockface(u, z + 3, o, 'bank'); o.s *= z < -.25 ? .5 : .8; return; }       // muddy pond bank
      if (kind === 'low') { Pat.brick(u * 1.5, z * 1.6, o, 'stone'); if (z > o.hh - .1) o.s *= 1.2; return; }
      // earth bank: strata + roots, moss hanging over the top edge, darker damp foot
      Pat.rockface(u, z, o, 'bank'); o.s += .12;
      if (vn(u * 5, 1.5) > .62 && fr(u * 5) < .3) o.s *= .6;                                               // roots
      if (z > o.hh - .16 - .1 * vn(u * 6, 2.2)) { o.m = 'moss'; o.s = .6 + .2 * vn(u * 4, 7); }
      else if (z < .12) o.s *= .7;
    },
    props: [
      // dense pines on every bank that is NOT in front of the playfield, and thinner into the void
      { spr: ['prop_gw_pine1', 'prop_gw_pine2', 'prop_gw_pine3'], on: 'wall', front: false, density: .8, bake: true },
      { spr: ['prop_gw_pine1', 'prop_gw_pine2', 'prop_gw_pine3'], on: 'void', density: .6, bake: true },
      // front banks only get low bushes
      { spr: ['prop_gw_bush1', 'prop_gw_bush2'], on: 'wall', front: true, density: .4, bake: true },
      // ground clutter (baked: purely visual)
      { spr: 'prop_gw_fern', on: 'floor', density: .07, bake: true },
      { spr: 'prop_gw_shroom', on: 'floor', density: .02, bake: true },
      // lanterns along the edges of the playfield
      { spr: 'prop_gw_lantern', on: ['floor', 'path'], near: 'wall', density: .035 },
    ],
    sparkle: { ramp: 'water', col: '#6a98b8', density: .01 },
    weather: { kind: 'mote', cols: ['#d8f080', '#a8e060', '#f0e8a0'], rate: 5 },   // fireflies
    mini: { floor: '#3a6a44', path: '#8a7250', wall: '#101c1c', pit: '#1c3048' },
  });

  // ============================================================== HALLS — Act 1 vampire castle interior
  const HL = {
    stone: ['#14121e', '#221e2c', '#34303e', '#4c4654', '#686070', '#888090', '#aaa4ac', '#ccc6c4'],   // flagstones, trims, pillars
    brick: ['#120c14', '#22141c', '#361e26', '#4e2c30', '#683e3c', '#84544a', '#9e6e5c'],              // plum-brown masonry
    carpet: ['#22060e', '#480a16', '#74101e', '#a01c28', '#c83038', '#e85a50'],                        // blood-red runner / banners
    gold: ['#3a2410', '#6a4818', '#a07828', '#d0a840', '#f0d870'],                                     // trim
    blood: ['#14040a', '#2c0810', '#500c18', '#801424', '#b02434', '#e04848'],                         // pools
    dark: ['#050408', '#09070e', '#0e0b16', '#15111e'],                                                // niches, roof, void
  };
  // three-armed candelabra (dynamic prop: gives the halls their pools of candle light)
  reg('prop_hl_candelabra', { r: .2, light: ['#ffb868', 50, .7, 1], flame: [{ x: -4, y: -19, size: 1 }, { x: 0, y: -21, size: 1 }, { x: 4, y: -19, size: 1 }], pal: { k: '#1a1018', g: '#a07828', G: '#f0d870', d: '#6a4818', w: '#f0e0c0' }, frames: [[
    '.....w.....',
    '.w...w...w.',
    '.w..kGk..w.',
    'kGk.kgk.kGk',
    'kgkkkgkkkgk',
    '.kggGgggdk.',
    '..kkkGkkk..',
    '....kgk....',
    '....kGk....',
    '....kgk....',
    '....kgk....',
    '....kGk....',
    '....kgk....',
    '....kgk....',
    '....kGk....',
    '....kgk....',
    '....kgk....',
    '...kkGkk...',
    '..kGggddk..',
    '.kggggdddk.',
    '.kkkkkkkkk.']] });
  reg('prop_hl_bones', { pal: { w: '#aaa4ac', d: '#686070', k: '#221e2c' }, frames: [['.ww...d.', 'wkwk.d..', 'wwww.wd.', '.ww.d..w']] });

  LW.Themes.reg('halls', { portal: '#e83850',
    ramps: HL,
    ambient: '#544c6c',          // dim violet; candelabra and blood pools light it
    bg: '#050408', fogCol: '#10060c',
    blend: 0,                    // crisp carpet edges
    frontScale: .3,              // front walls are cut down to a parapet
    smooth: {},                  // pillars have real side faces (round shading is done by hand in side('rock'))
    hgt: {
      wall: () => 2.1,
      void: () => 2.1,             // the unseen castle mass beyond the walls is as tall as the walls: no outside faces
      // low = broken masonry: stepped half-tile blocks of random height
      low: (x, y) => { const h = hash(Math.floor(x * 2) + 3, Math.floor(y * 2) + 8); return h < .2 ? .12 : .22 + .4 * h; },
      pit: () => -.3,
      rock: (x, y, c) => Pat.pillar(x, y, c, .28, 2.1 - .9 * (c.h > .8 ? 1 : 0), .24),   // a few pillars are broken off short
    },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.flag(x, y, o, 'stone'); o.s *= .9; Pat.cracks(x, y, o); break;
        case 'path': { // carpet runner: woven diamonds, gold border wherever the neighbour tile is not carpet
          const fx = x - c.ix, fy = y - c.iy, e = .1, s = c.same;
          const edge = (fx < e && !(s & 1)) || (fy < e && !(s & 2)) || (fx > 1 - e && !(s & 4)) || (fy > 1 - e && !(s & 8));
          const edge2 = (fx < e * 2 && !(s & 1)) || (fy < e * 2 && !(s & 2)) || (fx > 1 - e * 2 && !(s & 4)) || (fy > 1 - e * 2 && !(s & 8));
          if (c.kind !== 'path') { Pat.flag(x, y, o, 'stone'); break; }
          if (edge) { o.m = 'gold'; o.s = .55 + .2 * hash(Math.floor(x * 8), Math.floor(y * 8)); }
          else { o.m = 'carpet'; const d = Math.abs(fr(x * 2) - .5) + Math.abs(fr(y * 2) - .5); o.s = (edge2 ? .3 : .5) + (d < .16 ? .22 : d < .3 ? -.08 : 0) + (o.hp - .5) * .1; }
          break; }
        case 'wall': // wall tops: slabs on the parapets and the inner rim, falling into darkness further back
          if (c.dist <= 1) { Pat.tiles(x, y, o, 'brick', null, .5); o.s *= c.front ? .8 : .6; }   // brick-coloured so they never read as floor
          else { o.m = 'dark'; o.s = .8 - .22 * c.dist + .2 * vn(x * 1.3, y * 1.3); } break;
        case 'low': Pat.tiles(x, y, o, 'stone', null, .5); o.s += .08; break;
        case 'rock': o.m = 'stone'; o.s = o.z > .5 ? .86 : .7; break;                             // pillar cap / plinth
        case 'pit': Pat.water(x * 1.3, y * 1.3, o, 'blood'); break;
        default: o.m = 'dark'; o.s = .1 + .2 * vn(x * 1.3, y * 1.3);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { Pat.brick(u, z + 2, o, 'stone'); if (z < -.14) { o.m = 'blood'; o.s *= .7; } else o.s *= .8; return; }
      if (kind === 'low') { Pat.brick(u, z, o, 'stone'); if (z > o.hh - .08) o.s *= 1.2; return; }
      if (kind === 'rock') { // round pillar: light wraps from the upper-left, fluting, bright collar rings
        if (z < .24) { o.m = 'stone'; o.s = .85; return; }
        const nx = o.x - c.ix - .5, ny = o.y - c.iy - .5, l = Math.hypot(nx, ny) || 1, d = (-.6 * nx + .5 * ny) / l;
        o.m = 'stone'; o.s = .5 + .38 * d; if (fr(Math.atan2(ny, nx) * 2.55) < .3) o.s *= .82; if (z > o.hh - .2 || z < .45) o.s *= 1.2; o.s += (o.hp - .5) * .06; o.raw = 1; return;
      }
      // --- brick wall with a stone cap and plinth
      Pat.brick(u, z, o, 'brick');
      if (z > o.hh - .14) { o.m = 'stone'; o.s = .9; return; }
      if (z < .2) { o.m = 'stone'; o.s *= .75; return; }
      if (o.hh < 1.5) return;                       // parapets stay plain
      if (o.f === 1) { // lit faces: dark arched niches every 3 tiles, framed with stone voussoirs
        const du = fr(u / 3) * 3 - 1.5, ad = Math.abs(du);
        if (ad < .7 && z < .65 + Math.sqrt(.49 - ad * ad) * .95) { o.m = 'dark'; o.s = .15 + .5 * Math.max(0, .6 - z) + o.hp * .1; }
        else if (ad < .86 && z < .76 + Math.sqrt(.7396 - ad * ad) * .95) { o.m = 'stone'; o.s = .78 + .16 * hash(Math.floor(Math.atan2(z - .65, du) * 4), 9); }
      } else { // shaded faces: hanging blood-red banners with gold trim (raw = keep them saturated in the shade)
        const du = fr(u / 3 + .5) * 3 - 1.5, ad = Math.abs(du), bot = .55 + (.4 - ad) * -.6 + .24;
        if (ad < .4 && z < 1.78 && z > bot) { o.raw = 1; o.m = 'carpet'; o.s = .5 + .16 * Math.sin(du * 9) + (o.hp - .5) * .08;
          if (ad > .32 || z < bot + .1 || z > 1.7) { o.m = 'gold'; o.s = .6; }
          else if (Math.abs(du) + Math.abs(z - 1.25) * .8 < .15) { o.m = 'gold'; o.s = .8; } }
      }
    },
    props: [
      { spr: 'prop_hl_candelabra', on: 'floor', near: 'wall', density: .04 },
      { spr: 'prop_hl_bones', on: 'floor', density: .025, bake: true },
    ],
    lights: { pit: ['#d02838', 40, .3, .2] },     // blood pools smoulder faintly
    weather: { kind: 'mote', cols: ['#a89078', '#c8a868'], rate: 2 },   // dust in the candle light
    mini: { floor: '#686070', path: '#a01c28', wall: '#1a1420', pit: '#801424' },
  });
})();
