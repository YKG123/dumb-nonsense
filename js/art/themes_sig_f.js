// Lanternwitch — MAP-ONLY signature themes, batch 3f (templates js/data/mapdefs_signature3.js, props js/art/sprites_signature3.js):
//   bloomvine  THE BLOOMVINE TANGLE   leaf-heaped banks wrapped in fat green vines, pink lilies, strings of pearls, walkways along vine stems
//   mosaic     THE MOSAIC TERRACES    half outdoors (ochre boulders, sandy flagstones, blue water), half a sandstone + gilt palace;
//                                     blue + green mosaic is the accent: inlaid panels, a frieze, the hall runners
//   palace     THE MARBLE PALACE      gold-veined white marble, round arcades on ionic columns, maroon brick, lattice and key-fret, a blue pool
//   scrapheap  THE RUST HEAP          a world of scrap: heaps of crushed grey metal blooming with rust, oil drums burning, black oil pools
//   bamboo     THE BAMBOO FOREST      flat and green like the poppy field, but walled in by DENSE bamboo (stalks at the edge, a canopy
//                                     beyond); groves of bamboo standing in the clearings
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, clamp = LW.clamp, fr = v => v - Math.floor(v);
  const set = (o, m, s) => { o.m = m; o.s = s; };
  const DARK = ['#04050a', '#08090f', '#0e1018', '#161a24'];
  const V = { e: 0, id: 0, dx: 0, dy: 0, d: 0 };
  const vor = (x, y, jit = .8) => { const ix = Math.floor(x), iy = Math.floor(y), ox = x - ix < .5 ? -1 : 0, oy = y - iy < .5 ? -1 : 0; let d1 = 9, d2 = 9;   // 2x2 (see themes_sig_d.js)
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const X = ix + ox + i, Y = iy + oy + j, cx = X + .5 + (hash(X, Y) - .5) * jit, cy = Y + .5 + (hash(X + 17, Y + 31) - .5) * jit, d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      if (d < d1) { d2 = d1; d1 = d; V.id = hash(X + 5, Y + 3); V.dx = x - cx; V.dy = y - cy; } else if (d < d2) d2 = d; }
    V.d = Math.sqrt(d1); V.e = Math.sqrt(d2) - V.d; return V; };

  // ================================================================================================ THE BLOOMVINE TANGLE
  // leaves: voronoi cells as leaves (a midrib, lit on one side), dark maroon gaps; now and then a pink lily star with a yellow eye
  const leaves = (x, y, o, base, fl) => { vor(x * 2.2, y * 2.2, .85); const ang = V.id * 6.283, ca = Math.cos(ang), sa = Math.sin(ang), al = V.dx * ca + V.dy * sa, ac = -V.dx * sa + V.dy * ca;
    set(o, 'leaf', base + .18 * V.id - V.dx * .5 - V.dy * .3 + (ac > 0 ? .08 : -.05)); if (Math.abs(ac) < .035 && Math.abs(al) < .3) o.s += .15; if (V.e < .06) set(o, 'leaf', .05);
    if (fl && V.id > 1 - fl) { const r = V.d, a = Math.atan2(V.dy, V.dx); if (r < .1) set(o, 'lemon', .7); else if (r < .16 + .16 * Math.pow(Math.abs(Math.cos(a * 2.5)), 2)) set(o, 'flower', .55 + .35 * (-V.dx - V.dy > 0 ? 1 : 0)); } };
  LW.Themes.reg('bloomvine', { portal: '#ff90d0',
    ramps: {
      vine: ['#0c2408', '#163a0e', '#225414', '#2e701c', '#3e8c26', '#58a832', '#7cc440', '#a8e060'],
      leaf: ['#2a0a10', '#1a4a10', '#2e6a18', '#3e8822', '#5aa42c', '#7ec43c', '#a8e05a'],
      flower: ['#5a0a3a', '#a8287a', '#e070b0', '#f8b8d8', '#fff0f8'],
      lemon: ['#a8a020', '#e8e050', '#fff8a0'],
      pearl: ['#8a8098', '#c8c0d4', '#f0ecf4', '#ffffff'],
      water: ['#141e78', '#1e30a8', '#2a44d0', '#3c5ae8', '#6a88f8', '#a8c0ff'],
      dark: ['#030602', '#060c04', '#0a1206', '#0e1808'] },
    ambient: '#e8f8e0', bg: '#020501', fogCol: '#0a1a06', blend: .8, frontScale: .5, smooth: {},
    hgt: { wall: (x, y, c) => (1.7 + .5 * vn(x * .5 + 4, y * .5 + 9)) * (.45 + .55 * Pat.edge(x, y, c, .5)), void: (x, y) => 1.85 + .5 * vn(x * .5 + 4, y * .5 + 9),
      low: (x, y, c) => .6 * (.4 + .6 * Pat.edge(x, y, c, .5)), pit: () => -.3, rock: (x, y, c) => Pat.pillar(x, y, c, .3, 2.1, 0) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.grass(x * 1.3, y * 1.3, o, 'vine'); o.s = .25 + .45 * o.s; if (vn(x * .7, y * .7) > .62) leaves(x, y, o, .3, .06);   // short grass, drifts of leaves
          else { const X = x * 4, Y = y * 4; if (hash(Math.floor(X), Math.floor(Y) + 3) > .965 && (fr(X) - .5) ** 2 + (fr(Y) - .5) ** 2 < .06) set(o, 'flower', .75); } break;
        case 'path': { const t = Pat.track(x, y, c), a = fr(t.ac + .5) - .5, b = Math.cos(a * 3.1416);   // the walkway: a fat vine stem lying along the way, a spiral wrap round it
          set(o, 'vine', .25 + .55 * b - a * .3); if (Math.abs(fr(t.al * .8 + a * .8) - .5) < .06) o.s -= .2; if (b < .25) set(o, 'leaf', .1); break; }
        case 'wall': case 'void': leaves(x, y, o, .15 + .45 * Pat.slope(x, y) * .7, kind === 'wall' ? .12 : .05); if (kind === 'void') o.s *= .75; break;
        case 'low': leaves(x, y, o, .2 + .4 * Pat.slope(x, y) * .7, .1); break;
        case 'rock': set(o, 'vine', .6); if (Math.hypot(x - c.ix - .5, y - c.iy - .5) < .12) set(o, 'flower', .7); break;
        case 'pit': Pat.water(x, y, o, 'water'); { vor(x * .8, y * .8, .9); if (V.d < .22 && V.id > .55) { set(o, 'vine', .4 + .3 * (V.dx < 0 ? 1 : 0)); if (Math.abs(Math.atan2(V.dy, V.dx) - V.id * 6) < .25) set(o, 'water', .4); } } break;   // lily pads
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) {
      const hh = o.hh;
      if (kind === 'pit') { leaves(u, z * 1.4, o, .15, 0); if (z > -.08) set(o, 'water', .6); return; }
      if (kind === 'rock') { const a = Math.atan2(o.y - c.iy - .5, o.x - c.ix - .5) / 6.283; set(o, 'vine', .3 + .5 * (.5 - Pat.lat(c, o))); if (fr(z * .9 + a * 2) < .12) o.s -= .2;   // a vine trunk, twisted
        if (hash(Math.floor(z * 2.5), c.ix) > .7 && fr(z * 2.5) < .5 && Pat.lat(c, o) < 0) leaves(u * 3, z * 3, o, .4, 0); return; }
      // banks of leaves; a fat vine winding across them; strings of pearls hanging off the brow
      leaves(u, z * 1.2, o, .25 + .12 * (.5 - Pat.lat(c, o)), .05);
      const w = z - (hh * .45 + .45 * Math.sin(u * .9 + c.iy)); if (Math.abs(w) < .2 && hh > 1) { const b = Math.sqrt(1 - (w / .2) ** 2); set(o, 'vine', .25 + .55 * b - w); if (fr(u * 2 - w * 2) < .1) o.s -= .15; }
      const pc = Math.floor(u * 3), on = hash(pc, c.ix * 3 + c.iy) > .8, L = .5 + .9 * hash(pc + 4, 2);
      if (on && z > hh - L && Math.abs(fr(u * 3) - .5) < .14 && fr(z * 6) < .6) set(o, 'pearl', .6 + .35 * (fr(z * 6) < .25 ? 1 : 0));
    },
    props: [
      { spr: 'prop_bv_daisy', on: 'floor', near: 'wall', density: .03, r: .2 },
      { spr: 'prop_bv_daisy', on: 'wall', density: .035, bake: true, minDist: 1, maxDist: 3 },
      { spr: 'prop_bv_fern', on: 'floor', near: 'wall', density: .03, r: 0 },
      { spr: 'prop_bv_lily', on: 'floor', density: .01, r: 0 },
      { spr: 'prop_bv_lily', on: 'pit', density: .03, bake: true },
    ],
    sparkle: { ramp: 'water', col: '#c8d8ff', density: .01 },
    weather: { kind: 'spore', cols: ['#fff0f8', '#f8b8d8', '#ffffff'], rate: 4 },
    mini: { floor: '#2e701c', path: '#58a832', wall: '#3e8822', pit: '#2a44d0' },
  });

  // ================================================================================================ THE MOSAIC TERRACES
  // a mosaic panel: a gilt frame round a field of tesserae - blue and green diamonds on a blue ground (u,v in 0..1)
  const mosaic = (u, v, o, k) => { if (u < .09 || v < .09 || u > .91 || v > .91) { set(o, 'gilt', (u < .05 || v < .05) ? .85 : (u > .95 || v > .95) ? .35 : .65); return; }
    const a = (u - .5) * 3, b = (v - .5) * 3, d = Math.abs(fr(a + b * 0) - .5) + Math.abs(fr(b + .5) - .5), D = fr((a + b) * 1.5), E = fr((a - b) * 1.5);
    const tx = Math.floor(u * 14), ty = Math.floor(v * 14), tile = (fr(u * 14) < .14 || fr(v * 14) < .14);
    set(o, d < .3 ? (k ? 'green' : 'blue') : 'blue', d < .3 ? .55 + .25 * hash(tx, ty) : .3 + .15 * hash(tx, ty)); if (d < .3 && d > .2) set(o, k ? 'blue' : 'green', .7); if (tile) o.s -= .12; if (D < .04 || E < .04) o.s += .05; };
  const braid = (a, z, o) => { const t = fr(z * 2.2 + a * 1.1), t2 = fr(z * 2.2 - a * 1.1 + .5); set(o, 'gilt', .35 + .45 * Math.min(Math.abs(t - .5), Math.abs(t2 - .5)) * 3); };   // a rope-twist column
  // TWO HALVES (2026-12-02): blue is the ACCENT, not the ground. Level 0 of the template is OUTSIDE - ochre boulders cracked into
  // blocks with green drips, sandy flagstones, the blue water; levels 1+ are INSIDE the palace - sandstone + gilt, the blue only in
  // inlaid panels, a frieze band near the top of the walls and the runner down the halls. (c.lv: walls take the level of the ground
  // they face, so the palace's outer wall shows as a facade from the yard.)
  const outside = c => !(c.lv > .5);
  const boulder = (x, y, o, base) => { vor(x * 1.1, y * 1.1, .9); set(o, 'ochre', base + .22 * V.id - V.dx * .35 - V.dy * .15); if (V.e < .05) set(o, 'ochre', .08); else if (V.e < .1) o.s -= .14; };   // ochre rock cracked into blocks
  const boulderFace = (u, z, o, c) => { vor(u * 1.1, z * 1.5 + c.iy * .37, .9); set(o, 'ochre', .38 + .25 * V.id - V.dx * .45 + (V.dy > 0 ? .12 : -.05)); if (V.e < .05) set(o, 'ochre', .08); else if (V.e < .1) o.s -= .14;
    if (V.dy < -.25 && V.e > .1 && hash(Math.floor(u * 6), Math.floor(z * 1.5 + c.iy * .37)) > .7) set(o, 'moss', .35 + .3 * (1 + V.dy)); };   // green drips under the ledges
  const rockH = (x, y, c, b, a) => b + a * vn(x * .55 + 3, y * .55 + 1) + .3 * vn(x * 1.6, y * 1.6);
  LW.Themes.reg('mosaic', { portal: '#60c0ff',
    ramps: {
      gilt: ['#2a1806', '#4a2e0e', '#6e4818', '#946424', '#b88432', '#d8a848', '#f0cc70', '#fff0b0'],
      blue: ['#0e1e5a', '#1a3a9a', '#2a5ad0', '#4a84f0', '#8ab8ff'],
      green: ['#0a3a2a', '#146a4a', '#20966a', '#40c090', '#80e8bc'],
      ochre: ['#2a1606', '#4a280c', '#6e3e14', '#94581e', '#b8762c', '#d49440', '#ecb460'],
      sand: ['#3a2410', '#5a3a1a', '#7e5628', '#a07038', '#c08c4c', '#dcac68', '#f0cc8c'],
      moss: ['#0e2a10', '#1a4a1a', '#2a6a24', '#448a30'],
      water: ['#141e8a', '#2030b8', '#2e48e0', '#4a6af8', '#7a96ff', '#d0dcff'],
      dark: DARK },
    ambient: '#f4ead8', bg: '#040302', fogCol: '#241806', blend: .2, frontScale: .4, smooth: {}, elevTint: .05,
    hgt: { wall: (x, y, c) => outside(c) ? rockH(x, y, c, 1.5, .8) * (.45 + .55 * Pat.edge(x, y, c, .6)) : 2.1,
      void: (x, y, c) => c.dist > 2 || outside(c) ? rockH(x, y, c, 1.5, .7) : 2.2, low: (x, y, c) => outside(c) ? .5 + .2 * vn(x * 2, y * 2) : .55, pit: () => -.4,
      rock: (x, y, c) => outside(c) ? Pat.dome(x, y, c) * 1.3 : Pat.pillar(x, y, c, .3, 2.2, .3) },
    top(kind, x, y, c, o) {
      const out = outside(c);
      switch (kind) {
        case 'floor': { if (out) { Pat.flag(x * .7, y * .7, o, 'sand'); o.s = o.s * .85 + .04 + .1 * (vn(x * .4, y * .4) - .5); if (vn(x * 1.3 + 4, y * 1.3) > .7) { set(o, 'ochre', .45 + .2 * hash(Math.floor(x * 4), Math.floor(y * 4))); } break; }   // sandy flagstones, drifts of grit
          const X = Math.floor(x / 3), Y = Math.floor(y / 3);   // inside: sandstone paving; now and then ONE inlaid mosaic panel
          if (hash(X + 7, Y + 3) > .86) mosaic(fr(x / 3), fr(y / 3), o, (X + Y) & 1); else { Pat.flag(x * .8, y * .8, o, 'gilt'); o.s = o.s * .8 + .05; } break; }
        case 'path': { if (out) { Pat.flag(x, y, o, 'gilt'); o.s *= .8; break; } const t = Pat.track(x, y, c), a = fr(t.ac / 3 + .5); if (a > .36 && a < .64) mosaic(fr(t.al / 3), (a - .36) / .28, o, 1); else { Pat.flag(x, y, o, 'gilt'); o.s *= .85; } break; }   // a narrow mosaic runner
        case 'wall': if (out) { boulder(x, y, o, .2 + .4 * Pat.slope(x, y)); break; } if (fr(x) < .08 || fr(y) < .08) set(o, 'gilt', .5); else { Pat.flag(x * 1.3, y * 1.3, o, 'sand'); o.s = o.s * .7 + .1; } break;   // wall tops: sandstone coping
        case 'void': boulder(x, y, o, .15 + .35 * Pat.slope(x, y)); o.s *= .8; break;   // the ochre rock the terraces were cut from
        case 'low': if (out) { boulder(x * 2, y * 2, o, .4); break; } set(o, 'gilt', .55); if (fr(x * 2) < .1 || fr(y * 2) < .1) o.s = .75; break;
        case 'rock': if (out) { boulder(x * 2, y * 2, o, .25 + .45 * Pat.slope(x, y)); break; } set(o, 'gilt', .7); if (Math.hypot(x - c.ix - .5, y - c.iy - .5) < .14) set(o, 'blue', .6); break;
        case 'pit': Pat.water(x, y, o, 'water'); if (o.hp > .985) set(o, 'water', 1); break;
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) {
      const hh = o.hh, out = outside(c);
      if (kind === 'pit') { vor(u * 1.2, z * 1.6, .9); set(o, 'ochre', .3 + .2 * V.id); if (V.e < .06) o.s -= .15; if (z > -.1) set(o, 'water', .7); return; }
      if (kind === 'low') { if (out) { boulderFace(u * 1.6, z * 1.6, o, c); return; } if (z > hh - .1) { set(o, 'gilt', .75); return; } Pat.brick(u * 1.4, z * 2, o, 'sand'); if (Math.abs(z - hh * .5) < .07) set(o, 'blue', .55); return; }   // a sandstone parapet, one blue tile line
      if (kind === 'rock') { if (out) { boulderFace(u * 1.6, z * 1.6, o, c); o.s += .2 * (.5 - Pat.lat(c, o)); return; }
        if (z < .3 || z > hh - .25) { set(o, 'gilt', .5 + .4 * (.5 - Pat.lat(c, o))); if (fr(z * 8) < .25) o.s -= .2; return; } braid(Math.atan2(o.y - c.iy - .5, o.x - c.ix - .5), z, o); o.s += .3 * (.5 - Pat.lat(c, o)); return; }
      if (out || kind === 'void') { boulderFace(u, z, o, c); if (z < .12) o.s *= .75; return; }
      // the palace walls: sandstone ashlar between braided gilt columns every 4 tiles, a gilt plinth + cornice, and ONE band of
      // mosaic (the frieze) under the cornice
      const pu = fr(u / 4) * 4; if (pu < .7) { braid(pu * 3, z, o); o.s += .15 * Math.cos((pu / .7 - .5) * 3.14); return; }
      if (z > hh - .22) { set(o, 'gilt', .55 + .3 * (z > hh - .06 ? 1 : 0)); return; } if (z < .2) { set(o, 'gilt', .4); return; }
      const fb = hh - .22 - .45; if (z > fb) { mosaic(fr((pu - .7) / 3.3), clamp((z - fb) / .45, 0, 1), o, Math.floor(u / 4) & 1); return; }
      const r = Math.floor(z * 3), bu = (pu - .7) * 1.2 + (r & 1) * .5; set(o, 'sand', .5 + .12 * hash(Math.floor(bu), r + c.ix) + .08 * (o.hp - .5)); if (fr(z * 3) < .08 || fr(bu) < .05) o.s -= .2;
    },
    props: [
      { spr: ['prop_ms_amphora', 'prop_ms_urn'], on: 'floor', near: 'wall', density: .018, r: .25 },
      { spr: 'prop_ms_broken', on: 'floor', density: .01, r: .2 },
      { spr: 'prop_ms_arch', on: 'floor', near: 'wall', density: .004, r: .45 },
    ],
    railing: { over: ['pit'], style: 'balusters', cols: ['#6e4818', '#d8a848', '#fff0b0'] },
    fx: [{ kind: 'liquid', max: 220, emit: [{ p: 'crest', rate: 6, cols: ['#d0dcff', '#ffffff'], r: [1, 2.5], life: 1.1, speed: 1 }, { p: 'glint', rate: 4, cols: ['#ffffff'], r: [1, 2], life: .6 }] }],
    sparkle: { ramp: 'water', col: '#ffffff', density: .01 },
    weather: { kind: 'mote', cols: ['#f0cc70', '#fff0b0'], rate: 2 },
    mini: { floor: '#c08c4c', path: '#b88432', wall: '#94581e', pit: '#2e48e0' },
  });

  // ================================================================================================ THE MARBLE PALACE
  const marble = (x, y, o, base, sc) => { const X = x * sc, Y = y * sc; set(o, 'marble', base + .1 * hash(Math.floor(X), Math.floor(Y)) + .06 * vn(x * 2, y * 2) + (o.hp - .5) * .04);   // slabs with gold veins
    const a = vn(x * 1.1 + 7.7, y * 1.1 + 2.1), b = vn(x * 2.3 + 1.3, y * 2.3 + 8.4); if (Math.abs(a - .5) < .016 || Math.abs(b - .5) < .01) set(o, 'vein', .6 + .3 * o.hp);
    if (fr(X) < .04 || fr(Y) < .04) o.s -= .2; };
  const herring = (x, y, o) => { const a = Math.floor((x + y) * 2), b = fr((x - y) * 1 + (a & 1) * .5); set(o, 'brick', .45 + .2 * hash(a, Math.floor((x - y) + (a & 1) * .5))); if (b < .08 || fr((x + y) * 2) < .1) o.s = .2; };
  const lattice = (u, z) => Math.min(Math.abs(fr((u + z) * 1.6) - .5), Math.abs(fr((u - z) * 1.6) - .5)) > .38;   // diagonal criss-cross bars
  LW.Themes.reg('palace', { portal: '#ffe080',
    ramps: {
      marble: ['#4a4436', '#6e6654', '#968c76', '#b8b09a', '#d6d0bc', '#ece8da', '#fcfaf0', '#ffffff'],
      vein: ['#6a4a10', '#a87a20', '#d8a838', '#f8d070'],
      brick: ['#2a0808', '#4a1010', '#6a1a18', '#8a2a24', '#a83a30', '#c45040'],
      pool: ['#0e2a5a', '#14408a', '#1e5ab8', '#2e7ad8', '#5aa0f0', '#a8d0ff'],
      dark: ['#060303', '#0c0606', '#140a0a', '#1c0e0e'] },
    ambient: '#fff8ec', bg: '#060303', fogCol: '#2a1410', blend: .1, frontScale: .38, smooth: {}, elevTint: .05,
    hgt: { wall: () => 2.2, void: () => 2.3, low: () => .62, pit: () => -.4, rock: (x, y, c) => Pat.pillar(x, y, c, .27, 2.3, .35) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': marble(x, y, o, .62, .66); break;
        case 'path': herring(x, y, o); break;   // a maroon herringbone runner
        case 'wall': case 'void': marble(x, y, o, .55, 1); if (kind === 'wall' && c.dist <= 1 && (fr(x) < .12 || fr(y) < .12 || fr(x) > .88 || fr(y) > .88)) set(o, 'brick', .5); if (kind === 'void') o.s *= .8; break;
        case 'low': marble(x, y, o, .7, 2); break;
        case 'rock': set(o, 'marble', .8); if (Math.hypot(x - c.ix - .5, y - c.iy - .5) > .2) set(o, 'vein', .6); break;
        case 'pit': Pat.water(x, y, o, 'pool'); if (o.hp > .985) set(o, 'pool', 1); break;
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) {
      const hh = o.hh;
      if (kind === 'pit') { marble(u, z + 3, o, .45, 1); if (z > -.08) set(o, 'pool', .7); return; }
      if (kind === 'low') { if (z > hh - .12) { marble(u, z, o, .75, 2); return; } set(o, lattice(u, z) ? 'dark' : 'brick', lattice(u, z) ? .3 : .55); if (z < .1) set(o, 'brick', .4); return; }   // a lattice balustrade
      if (kind === 'rock') { Pat.column(u, z, c, o, 'marble', .27, { flutes: 4, base: .35, cap: .22, capM: 'vein' }); return; }   // ionic
      // ashlar marble; a round-arched arcade every 3 tiles with maroon lattice in the arches; a plinth of maroon brick and key-fret
      if (z < .35) { Pat.brick(u * 1.4, z * 1.4, o, 'brick'); if (Math.abs(z - .2) < .1 && (fr(u * 3) < .5) !== (fr(z * 10) < .5)) set(o, 'vein', .5); return; }
      const r = Math.floor(z * 1.6), fu = u * .7 + (r & 1) * .5; marble(fu, z * 1.6, o, .62, 1); if (fr(z * 1.6) < .05 || fr(fu) < .03) o.s -= .2;
      const P = 3, au = fr(u / P) * P - P / 2, hw = 1.05, spring = Math.max(.9, hh - 1.15), rr = Math.hypot(au, Math.max(0, z - spring));
      if (hh > 1.6 && z > .35) {
        if (rr < hw && z < spring + hw) { if (lattice(u * 1.3, z * 1.3)) { set(o, 'dark', .3 + .2 * (z / hh)); o.raw = 1; } else set(o, 'brick', .5); }
        else if (rr < hw + .18 && z < spring + hw + .18) set(o, 'marble', .82 - (fr(Math.atan2(z - spring, au) * 2.5) < .1 ? .3 : 0));
        else if (Math.abs(au) > P / 2 - .2) { const t = (Math.abs(au) - (P / 2 - .2)) / .2; set(o, 'marble', .6 + .3 * Math.cos(t * 1.57)); if (z > spring - .18 && z < spring) set(o, 'vein', .7); }
      }
      if (z > hh - .12) set(o, 'marble', .9);
    },
    props: [
      { spr: 'prop_pl_column', on: 'floor', near: 'wall', density: .008, r: .3 },
      { spr: 'prop_pl_bust', on: 'floor', near: 'wall', density: .008, r: .25 },
      { spr: 'prop_pl_vase', on: 'floor', near: 'wall', density: .012, r: .25 },
      { spr: 'prop_pl_portal', on: 'floor', near: 'wall', density: .003, r: .35 },
    ],
    railing: { over: ['pit'], style: 'balusters', cols: ['#968c76', '#ece8da', '#ffffff'] },
    sparkle: { ramp: 'pool', col: '#ffffff', density: .008 },
    weather: { kind: 'mote', cols: ['#f8d070', '#ffffff'], rate: 2 },
    mini: { floor: '#d6d0bc', path: '#8a2a24', wall: '#ece8da', pit: '#1e5ab8' },
  });

  // ================================================================================================ THE RUST HEAP
  // a piece of scrap per voronoi cell: tilted plates (lit by their own slant), rust blooms, now and then a gear or a tyre
  const scrap = (x, y, o, base) => { vor(x * 1.7, y * 1.7, .9); const tilt = (hash(Math.floor(V.id * 991), 3) - .5) * 1.2, rust = vn(x * 1.3 + V.id * 9, y * 1.3) > .55 - V.id * .2;
    set(o, rust ? 'rust' : 'scrap', base + .25 * V.id - V.dx * (.4 + tilt) - V.dy * tilt * .5);
    if (V.id > .88) { const r = V.d; if (r < .32) { set(o, 'scrap', r < .1 ? .25 : .35 + .3 * (fr(Math.atan2(V.dy, V.dx) * 2) < .5 ? 1 : 0) - V.dx); } }   // a gear
    else if (V.id < .08 && V.d < .3) set(o, 'oil', V.d > .2 ? .7 : .3);   // a tyre
    if (V.e < .05) set(o, 'oil', .3); else if (rust && o.hp > .9) set(o, 'rust', .9); };
  LW.Themes.reg('scrapheap', { portal: '#ffa040',
    ramps: {
      scrap: ['#16121a', '#241e2a', '#342c3a', '#463c4e', '#5e5266', '#7a6c82', '#9a8ca2', '#c0b4c8'],
      rust: ['#2a1006', '#4a1e0a', '#743010', '#9a481a', '#c06a2a', '#e09048'],
      oil: ['#06040a', '#0e0a14', '#18121e', '#241a2a', '#302436'],
      sheen: ['#3a1a5a', '#1a4a6a', '#4a6a2a', '#6a4a8a'],
      dirt: ['#1a140e', '#2a2016', '#3a2e20', '#4c3e2c', '#5e4e38'],
      hazard: ['#6a5a10', '#c8a820', '#f8e060'],
      dark: ['#040303', '#080606', '#0e0a0a', '#140e0e'] },
    ambient: '#e8dcd4', bg: '#030202', fogCol: '#1a120c', blend: .8, frontScale: .5, smooth: {},
    hgt: { wall: (x, y, c) => (1.6 + .6 * vn(x * .55 + 2, y * .55 + 5)) * (.42 + .58 * Pat.edge(x, y, c, .55)), void: (x, y) => 1.75 + .6 * vn(x * .55 + 2, y * .55 + 5),
      low: () => .7, pit: () => -.3, rock: (x, y, c) => Pat.pillar(x, y, c, .3, 1.1, 0) },   // an oil drum
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.dirt(x, y, o, 'dirt'); if (vn(x * .9 + 3, y * .9) > .72) set(o, 'oil', .3 + .2 * vn(x * 4, y * 4)); else if (hash(Math.floor(x * 6), Math.floor(y * 6)) > .93) set(o, o.hp > .5 ? 'rust' : 'scrap', .55); break;   // packed dirt, oil stains, bits of scrap
        case 'path': { const a = fr((x + y) * 2.5), b = fr((x - y) * 2.5); set(o, 'scrap', .45 + .1 * vn(x * 3, y * 3)); if (Math.abs(a - .5) < .12 && Math.abs(b - .5) < .12) o.s += .15; if (vn(x * 1.4, y * 1.4) > .55) { o.m = 'rust'; } if (fr(x) < .04 || fr(y) < .04) o.s *= .5; break; }   // rusty diamond plate
        case 'wall': case 'void': scrap(x, y, o, .1 + .4 * Pat.slope(x, y) * .7); if (kind === 'void') o.s *= .75; break;
        case 'low': scrap(x * .6, y * .6, o, .45); break;
        case 'rock': { const d = Math.hypot(x - c.ix - .5, y - c.iy - .5); set(o, 'rust', d < .24 ? .25 : .55); break; }
        case 'pit': set(o, 'oil', .3 + .25 * vn(x * 1.2, y * 1.2)); if (Math.abs(vn(x * .8, y * .8) - .5) < .03) set(o, 'sheen', .5 + .4 * vn(x * 3, y * 3)); break;   // black oil, a rainbow sheen in swirls
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) {
      const hh = o.hh;
      if (kind === 'pit') { scrap(u, z * 1.4, o, .15); return; }
      if (kind === 'low') { scrap(u * .7, z * 1.2, o, .4); if (fr(z / Math.max(.2, hh) * 2) < .08) o.s -= .2; return; }   // crushed cars, stacked
      if (kind === 'rock') { set(o, 'rust', .3 + .55 * (.5 - Pat.lat(c, o))); if (Math.abs(z - .35) < .05 || Math.abs(z - .75) < .05) set(o, 'scrap', .6); if (vn(u * 4, z * 4) > .7) set(o, 'scrap', .45); return; }
      scrap(u, z * 1.2, o, .3 + .12 * (.5 - Pat.lat(c, o))); if (z < .12) o.s *= .7;
    },
    props: [
      { spr: 'prop_rh_drum', on: 'floor', near: 'wall', density: .008, r: .3 },
      { spr: 'prop_rh_heap', on: 'floor', near: 'wall', density: .02, r: .3 },
      { spr: 'prop_rh_sign', on: 'floor', near: 'wall', density: .005, r: .2 },
      { spr: 'prop_rh_crane', on: 'wall', density: .006, bake: true, minDist: 2, maxDist: 4 },
      { spr: 'prop_rh_heap', on: 'wall', density: .03, bake: true, minDist: 1, maxDist: 3 },
    ],
    fx: [{ kind: 'liquid', max: 160, emit: [{ p: 'glint', rate: 4, cols: ['#6a4a8a', '#1a4a6a', '#4a6a2a'], r: [1, 3], life: 1.2 }, { p: 'bubble', rate: 1, cols: ['#241a2a'], r: [1, 2], life: 1 }] },
      { kind: 'chains', density: .008, cols: ['#2a1006', '#743010', '#c06a2a'], hook: true, top: 3.4 }],
    weather: { kind: 'ash', cols: ['#5e5266', '#743010', '#342c3a'], rate: 4 },
    mini: { floor: '#3a2e20', path: '#5e5266', wall: '#9a481a', pit: '#0e0a14' },
  });

  // ================================================================================================ THE BAMBOO FOREST
  // Flat ground everywhere (like the poppy field) - what walls the clearings in is BAMBOO, packed tight: every wall cell near the
  // playfield is a stand of tall stalks (a jittered grid of culms, nodes ringed every half unit), and deeper in the forest closes
  // over into a canopy of leaves. Bamboo groves (rock + walled structures) stand in the clearings too.
  const BC = { h: 0, dx: 0, dy: 0, r: 0, id: 0 };
  const culm = (x, y, dens, sc = 2.3) => { const X = x * sc, Y = y * sc, ix = Math.floor(X), iy = Math.floor(Y), ox = X - ix < .5 ? -1 : 0, oy = Y - iy < .5 ? -1 : 0; BC.h = 0;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const PX = ix + ox + i, PY = iy + oy + j, id = hash(PX * 3 + 1, PY * 5 + 7); if (id > dens) continue;
      const cx = PX + .5 + (hash(PX, PY) - .5) * .7, cy = PY + .5 + (hash(PX + 17, PY + 31) - .5) * .7, r = .2 + .1 * hash(PX + 3, PY + 9), dx = X - cx, dy = Y - cy;
      if (dx * dx + dy * dy < r * r) { BC.h = 2.1 + 1.1 * hash(PX + 11, PY + 2); BC.dx = dx / r; BC.dy = dy / r; BC.r = r; BC.id = id; return BC.h; } }
    return 0; };
  const canopy = (x, y) => 2.7 + .35 * vn(x * .7 + 5, y * .7 + 3);
  const litter = (x, y, o, base) => { Pat.dirt(x, y, o, 'soil'); o.s = base + o.s * .4; const X = x * 6, Y = y * 3, ix = Math.floor(X), iy = Math.floor(Y);   // dry bamboo leaves: thin slivers
    if (hash(ix, iy) > .7 && Math.abs(fr(Y) - .5 - (fr(X) - .5) * .4) < .12) set(o, hash(ix + 1, iy) > .5 ? 'straw' : 'leaf', .35 + .3 * hash(ix + 3, iy)); };
  LW.Themes.reg('bamboo', { portal: '#a0e060',
    ramps: {
      culm: ['#0e2a0a', '#18400e', '#245a14', '#32741c', '#448e26', '#5aa832', '#78c444', '#a0dc68'],
      leaf: ['#0a2208', '#123a0c', '#1e5414', '#2e701c', '#448c28', '#62a83a', '#86c450'],
      straw: ['#6a6230', '#9a8c48', '#c4b468', '#e4d690'],
      soil: ['#1e1810', '#2a2016', '#3a2e1c', '#4c3e26', '#605034', '#766444'],
      grass: ['#1e3a10', '#2a4c16', '#365e1c', '#447224', '#56882e', '#6c9e3a'],
      stone: ['#3a3a36', '#4a4a44', '#62625a', '#7c7c72', '#9a9a8e', '#b8b8aa'],
      water: ['#12303e', '#1a4256', '#24586e', '#30708a', '#4a8ca8', '#7ab0c8'],
      dark: ['#020401', '#050803', '#080e05', '#0c1408'] },
    ambient: '#e8f4dc', bg: '#030602', fogCol: '#1c3014', blend: .6, frontScale: .55, smooth: {},
    fog: { col: '#d8f0c8', alpha: .12, base: .05, scale: .8, drift: [3, 1] },
    hgt: { wall: (x, y, c) => c.dist > 3 ? canopy(x, y) : Math.max(.03, culm(x, y, c.dist > 2 ? .9 : .78)),
      void: (x, y, c) => c.dist > 3 ? canopy(x, y) : Math.max(.03, culm(x, y, .9)),
      low: (x, y) => { const v = fr(y * 4); return fr(x * 2) < .12 ? .75 : v < .5 ? .5 : .03; }, pit: () => -.3,   // a split-bamboo fence: posts + rails
      rock: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5; if (u * u + v * v > .2) return 0; return culm(x, y, .97, 3.4) || 0; } },   // a grove: a fistful of stalks
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.grass(x, y, o, 'grass'); o.s = o.s * .7 + .1; if (vn(x * .6 + 2, y * .6) > .58 || c.dist <= 1) litter(x, y, o, .2); break;   // moss and short grass, leaf litter under the trees
        case 'path': { vor(x * 1.4, y * 1.4, .8); if (V.e < .08) litter(x, y, o, .15); else set(o, 'stone', .45 + .2 * V.id - V.dx * .3); break; }   // stepping stones
        case 'wall': case 'void': case 'rock': {
          if (o.hh > 2.6 && (kind !== 'rock')) { vor(x * 3, y * 3, .9); set(o, 'leaf', clamp(.15 + .4 * Pat.slope(x, y) * .6 + .2 * V.id - V.dx * .4, .02, 1)); if (V.e < .05) set(o, 'leaf', .05); if (kind === 'void') o.s *= .8; break; }   // the canopy
          if (o.hh > .2) { if (kind === 'rock') culm(x, y, .97, 3.4); else culm(x, y, kind === 'wall' && c.dist <= 2 ? .78 : .9); set(o, 'culm', .55 + .25 * (-BC.dx - BC.dy) * .5); if (Math.hypot(BC.dx, BC.dy) > .7) o.s -= .2; break; }   // a stalk's cut top
          litter(x, y, o, .06); break; }   // the forest floor between the stalks, deep in shade
        case 'low': if (o.hh > .1) set(o, 'straw', .7); else litter(x, y, o, .2); break;
        case 'pit': Pat.water(x, y, o, 'water'); break;
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) {
      const hh = o.hh;
      if (kind === 'pit') { set(o, 'soil', .3 + .1 * vn(u * 4, z * 4)); if (z > -.08) set(o, 'water', .6); return; }
      if (kind === 'low') { set(o, 'straw', .4 + .3 * (.5 - Pat.lat(c, o)) + (fr(z * 4) > .8 ? .15 : 0)); return; }
      if (hh > 2.6 && kind !== 'rock') { vor(u * 3, z * 3, .9); set(o, 'leaf', .15 + .3 * V.id - V.dx * .3); if (V.e < .05) set(o, 'leaf', .04); return; }   // the canopy's flank
      // a stalk: lit across its round (the culm it belongs to was found by the height lookup, BC), rings at each node, a sheen
      const sc = kind === 'rock' ? 3.4 : 2.3; culm(o.x - (o.f === 2 ? .03 : 0), o.y - (o.f === 1 ? .03 : 0), kind === 'rock' ? .97 : kind === 'wall' && c.dist <= 2 ? .78 : .9, sc);
      const lat = clamp(o.f === 2 ? -BC.dy : BC.dx, -1, 1), b = .5 + .5 * Math.cos(lat * 1.4 + .6), nodeZ = .55 + .1 * BC.id, t = fr(z / nodeZ);
      set(o, 'culm', .2 + .6 * b + (o.hp - .5) * .05); if (t < .05) o.s -= .25; else if (t < .11) o.s += .15; if (lat > -.45 && lat < -.3) o.s += .15;
      if (z > hh - .25 && BC.id < .12) set(o, 'straw', .4 + .3 * b);   // a dry, yellowed tip on some
      if (z < .1) o.s *= .6;
    },
    props: [
      { spr: 'prop_ba_clump', on: 'floor', near: 'wall', density: .04, r: .25 },
      { spr: 'prop_ba_shoots', on: 'floor', density: .02, r: 0 },
      { spr: 'prop_ba_stump', on: 'floor', density: .008, r: .15 },
      { spr: 'prop_ba_lantern', on: 'floor', near: 'wall', density: .004, r: .25 },
      { spr: 'prop_ba_clump', on: 'wall', density: .06, bake: true, maxDist: 2 },
    ],
    sparkle: { ramp: 'water', col: '#c8f0e0', density: .01 },
    weather: { kind: 'leaf', cols: ['#86c450', '#62a83a', '#c4b468'], rate: 6 },
    mini: { floor: '#447224', path: '#7c7c72', wall: '#1e5414', pit: '#24586e' },
  });
})();
