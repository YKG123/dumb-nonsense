// Lanternwitch — MAP-ONLY signature themes, batch 4h (templates js/data/mapdefs_signature4.js, props js/art/sprites_signature4.js,
// live fx js/zonefx2.js + js/zonefx_vapor.js):
//   rgb        RGB                   wireframe trusses and bundles of fibre floating in a purple nebula; the wires cycle the rainbow where
//                                    you walk (fx strands) and a GIANT RGB KEYBOARD you walk across clacks under your feet (fx keyboard)
//   vaporwave  VAPORWAVE             purple neon grid floors, a magenta checkerboard used sparingly (walkways, block caps), ionic
//                                    columns, Win95 bevels, night-city blocks, BSOD panels, wingdings tiles; windows, cursors, busts,
//                                    prisms and a synth sun float in the void (fx billboards), CRT scanlines, glitch
//   paddy      THE RICE PADDIES      terraced rice fields stepping down a hillside, five levels: flooded plots, bunds, stone stairs
//   saltworks  THE SALT WORKS        corrugated steel halls crusted with salt, conveyor belts, pink brine pans, hazard rails, a steel deck
//   canopy     THE SUNSET CANOPY     platforms and rope bridges high in a jungle canopy. Some of it is lit by a sunset so bright that
//                                    everything else goes black against it; some is dark, wet undergrowth in the rain (theme.biome)
//   fogspire   THE FOGSPIRES         tower tops in a sea of pink fog: you cross from spire to spire, the towers fall away under you into
//                                    the cloud, the wind gusts
//   redsteel   THE REDSTEEL FLEET    riveted red steel decks hanging from the sky on chains, grated catwalks over a blue drop, hooks
//                                    and crates swinging below, clouds drifting under you
// The open SKY under platforms shows what holds them up: below() finds, for a pit pixel, the platform it would see going down (a
// shaft at depth d under the cell at (x - d, y - d)) so towers / trunks / hulls fall away into the haze instead of ending at the lip.
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, clamp = LW.clamp, fr = v => v - Math.floor(v);
  const set = (o, m, s) => { o.m = m; o.s = s; };
  const KV = 0, KF = 1, KP = 2, KW = 3, KL = 4, KPIT = 5, KR = 6;
  const wk = k => k === KF || k === KP;
  const solidish = k => k === KF || k === KP || k === KW || k === KL || k === KR;
  const V = { e: 0, id: 0, dx: 0, dy: 0, d: 0 };
  const vor = (x, y, jit = .8) => { const ix = Math.floor(x), iy = Math.floor(y), ox = x - ix < .5 ? -1 : 0, oy = y - iy < .5 ? -1 : 0; let d1 = 9, d2 = 9;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const X = ix + ox + i, Y = iy + oy + j, cx = X + .5 + (hash(X, Y) - .5) * jit, cy = Y + .5 + (hash(X + 17, Y + 31) - .5) * jit, d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      if (d < d1) { d2 = d1; d1 = d; V.id = hash(X + 5, Y + 3); V.dx = x - cx; V.dy = y - cy; } else if (d < d2) d2 = d; }
    V.d = Math.sqrt(d1); V.e = Math.sqrt(d2) - V.d; return V; };
  const edgeD = (x, y, c, ok) => { const K = Pat.kind, fx = x - c.ix, fy = y - c.iy, X = c.ix + .5, Y = c.iy + .5; let d = 9;
    const l = !ok(K(X - 1, Y)), r = !ok(K(X + 1, Y)), u = !ok(K(X, Y - 1)), b = !ok(K(X, Y + 1));
    if (l) d = Math.min(d, fx); if (r) d = Math.min(d, 1 - fx); if (u) d = Math.min(d, fy); if (b) d = Math.min(d, 1 - fy); return d; };
  // the shaft under a platform seen from this pit pixel: { d (depth below the pit surface), f (1 = lit +y face, 2 = shaded +x face), u
  // (coordinate along that face) } or null. D = how far down to look.
  const B = { d: 0, f: 1, u: 0, k: 0 };
  const below = (x, y, ok, D = 8, step = .5) => { const K = Pat.kind; let d = step; for (; d <= D; d += step) if (ok(K(x - d, y - d))) break; if (d > D) return null;
    let lo = d - step, hi = d; for (let i = 0; i < 4; i++) { const m = (lo + hi) / 2; if (ok(K(x - m, y - m))) hi = m; else lo = m; }
    const qx = x - hi, qy = y - hi, fx = qx - Math.floor(qx), fy = qy - Math.floor(qy); B.d = hi; B.f = (1 - fx) < (1 - fy) ? 2 : 1; B.u = B.f === 1 ? qx : qy; B.k = K(qx, qy); return B; };

  // ================================================================================================ RGB
  // lattice: a square frame + X bracing per tile in the wire ramp (u, v in 0..1)
  const lattice = (u, v, w) => u < w || v < w || u > 1 - w || v > 1 - w || Math.abs(u - v) < w * .8 || Math.abs(u + v - 1) < w * .8;
  const space = (x, y, o) => { const n = vn(x * .12 + 4, y * .12 + 1) * .6 + vn(x * .35, y * .35) * .4; set(o, n > .58 ? 'neb' : 'space', n > .58 ? (n - .58) * 2.2 : .2 + n * .5);
    const h = hash(Math.floor(x * 6), Math.floor(y * 6)); if (h > .985) set(o, 'star', h > .997 ? .9 : .4); };
  LW.Themes.reg('rgb', { portal: '#40f0ff',
    ramps: {
      space: ['#010006', '#040212', '#08051e', '#0e082a', '#150c38'],
      neb: ['#14052a', '#24083e', '#380e56', '#501670', '#6a2088'],
      wire: ['#0a4a58', '#1488a0', '#24c4d8', '#5ce8f0', '#b0fffc', '#f0ffff'],
      star: ['#70708c', '#b0b0d0', '#ffffff'],
      planet: ['#2a0806', '#4a140c', '#6a2414', '#8a3a20', '#a45230'],
      dark: ['#000002', '#020108', '#04020e'] },
    emissive: ['wire', 'star'],
    ambient: '#a8a0d0', bg: '#020008', fogCol: '#0a0420', blend: 0, frontScale: .6, smooth: {}, chasm: true, readable: false, falls: false, cutStub: .3,
    hgt: { wall: (x, y, c) => 1.3 + .8 * c.h, void: () => -1, low: () => .35, pit: () => -1,
      rock: (x, y, c) => Math.max(Math.abs(x - c.ix - .5), Math.abs(y - c.iy - .5)) < .26 ? 1.9 : 0 },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { space(x, y, o); o.s *= .8; if (lattice(fr(x * .5), fr(y * .5), .025)) set(o, 'wire', .45 + .25 * (fr(x * .5) < .025 || fr(y * .5) < .025 ? 1 : 0)); const e = edgeD(x, y, c, wk); if (e < .05) set(o, 'wire', .85); break; }
        case 'path': { space(x, y, o); o.s *= .7; const t = Pat.track(x, y, c), a = fr(t.ac + .5) - .5; // a bundle of five fibres along the way
          for (const off of [-.3, -.15, 0, .15, .3]) if (Math.abs(a - off) < .032) { set(o, 'wire', .55 + .3 * (off === 0 ? 1 : 0) + .1 * Math.sin(t.al * 3 + off * 9)); break; }
          if (Math.abs(fr(t.al * .5) - .5) < .02 && Math.abs(a) < .36) set(o, 'wire', .35); break; }   // ties round the bundle
        case 'wall': case 'low': { set(o, 'space', .25); if (lattice(fr(x), fr(y), .05)) set(o, 'wire', .55); break; }
        case 'rock': set(o, 'wire', .7); break;
        case 'pit': case 'void': { space(x, y, o); const b = below(x, y, solidish, 6); if (b && !(o.s > .9 && o.m === 'star')) { const f = 1 - b.d / 6; if (lattice(fr(b.u * .5), fr(b.d * .5), .04) && f > .25) set(o, 'wire', .05 + .2 * f * (b.f === 1 ? 1 : .7)); } break; }
        default: set(o, 'dark', .3);
      }
    },
    side(kind, u, z, c, o) { const hh = o.hh;
      if (kind === 'pit') { set(o, 'space', .1); if (lattice(fr(u), fr(-z), .07) || z > -.05) set(o, 'wire', .5 + .3 * (1 + z)); return; }
      if (kind === 'rock') { const l = Pat.lat(c, o); set(o, 'space', .2); if (Math.abs(l) > .42 || lattice(.5 + l, fr(z * 1.5), .08)) set(o, 'wire', .6 - .2 * l); return; }
      set(o, 'space', .18); if (lattice(fr(u), fr(z), .05) || z > hh - .05) set(o, 'wire', .5 + .15 * (o.f === 1 ? 1 : 0)); },
    props: [{ spr: 'prop_rg_node', on: 'floor', density: .008, r: .2, glow: true, light: ['#40f0ff', 36, .35] }, { spr: 'prop_rg_coil', on: 'floor', near: 'pit', density: .01, r: .25, glow: true }],
    weather: { kind: 'mote', cols: ['#ff4060', '#40ff80', '#4080ff', '#ffffff'], rate: 3 },
    fx: [{ kind: 'strands', ramp: 'wire', r: 48, life: 2.8, ambient: .22 }, { kind: 'keyboard', landmark: 'rgb_keyboard' }, { kind: 'billboards', set: 'space', density: .02 }],
    mini: { floor: '#1488a0', path: '#5ce8f0', wall: '#0e082a', pit: '#040212' },
  });

  // ================================================================================================ VAPORWAVE
  const chk = (x, y, o, n) => { const a = Math.floor(x * n) + Math.floor(y * n); set(o, a & 1 ? 'mag' : 'ink', a & 1 ? 1 : 0); };
  const winBevel = (u, v, o, hi) => { set(o, 'win', .55); if (u < .06 || v < .06) set(o, 'win', 1); else if (u > .94 || v > .94) set(o, 'win', .15); else if (u > .9 || v > .9) set(o, 'win', .35); };
  LW.Themes.reg('vaporwave', { portal: '#ff60ff',
    ramps: {
      grid: ['#12052a', '#1c083e', '#280c52', '#361268', '#461a80'],
      neon: ['#8a1aa8', '#c838e0', '#f060ff', '#ff9cff', '#ffd8ff'],
      mag: ['#80005e', '#c4009a', '#f020c8', '#ff60e0'],
      ink: ['#06020a', '#0c0414', '#14081e', '#1c0c28'],
      marble: ['#4a2a50', '#7a5682', '#a682ac', '#ccaad0', '#ead0ec', '#fff0fc'],
      city: ['#0a031c', '#140630', '#1e0c44', '#2a1458', '#381c6c'],
      lights: ['#9a7aff', '#d8b8ff', '#fff0ff', '#ffffff'],
      win: ['#202020', '#404040', '#808080', '#a8a8a8', '#c0c0c0', '#dfdfdf', '#ffffff'],
      navy: ['#000050', '#000080', '#0c4ab0', '#1084d0'],
      bsod: ['#00007a', '#0000a8', '#1010c0'],
      sky: ['#0a0418', '#140828', '#20103c', '#2e1650', '#401e68'],
      white: ['#e8e0f0', '#ffffff'],
      dark: ['#04020a', '#08040e', '#0c0614'] },
    emissive: ['neon', 'lights', 'white'],
    ambient: '#eee0ff', bg: '#0a0418', fogCol: '#2a0a48', blend: 0, frontScale: .5, smooth: {}, chasm: true, readable: false, falls: false, cutStub: .25,
    hgt: { wall: (x, y, c) => 1.7 + .5 * c.h, void: () => 2.0, low: () => .5, pit: () => -1,
      rock: (x, y, c) => Pat.pillar(x, y, c, .26, 2.0, .3) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { set(o, 'grid', .35 + .2 * vn(x * .4, y * .4) + (o.hp - .5) * .04); const a = fr(x), b = fr(y);   // the neon grid
          if (a < .035 || b < .035) set(o, 'neon', .45 + .2 * (a < .035 && b < .035 ? 1 : 0)); break; }
        case 'path': { const e = edgeD(x, y, c, k => k === KP); if (e < .05) { const da = fr((x + y) * 3); set(o, da < .5 ? 'white' : 'ink', da < .5 ? .9 : .3); break; } chk(x, y, o, 2); break; }   // checker with a dashed white edge
        case 'wall': { if (c.dist <= 1) { const e = edgeD(x, y, c, k => k === KW); if (e < .05) { set(o, fr((x + y) * 3) < .5 ? 'white' : 'ink', .9); break; } chk(x, y, o, 3); o.s *= .9; break; }
          set(o, 'city', .25); if (hash(Math.floor(x * 5), Math.floor(y * 5)) > .9) set(o, 'lights', .4); break; }
        case 'void': { set(o, 'sky', .25 + .2 * vn(x * .3, y * .3)); if (hash(Math.floor(x * 4), Math.floor(y * 4)) > .99) set(o, 'lights', .8); break; }
        case 'low': winBevel(fr(x), fr(y), o); break;
        case 'rock': set(o, 'marble', .8 - .5 * Math.hypot(x - c.ix - .5, y - c.iy - .5)); break;
        case 'pit': { set(o, 'sky', .1 + .2 * vn(x * .2, y * .2)); const a = fr(x * .5), b = fr(y * .5); if (a < .025 || b < .025) set(o, 'grid', .55); const h = hash(Math.floor(x * 5), Math.floor(y * 5)); if (h > .993) set(o, 'lights', .7); break; }
        default: set(o, 'dark', .3);
      }
    },
    side(kind, u, z, c, o) { const hh = o.hh;
      if (kind === 'pit') { set(o, 'sky', .3 + .25 * (1 + z)); if (fr(u * .5) < .05 || z > -.04) set(o, 'neon', .35 + .3 * (1 + z)); return; }
      if (kind === 'low') { winBevel(fr(u), (hh - z) / hh, o); return; }
      if (kind === 'rock') { Pat.column(u, z, c, o, 'marble', .26, { flutes: 10, base: .3, baseM: 'marble', cap: .2, capM: 'marble' }); return; }
      // the blocks: a checker trim at the top, then per face either a night city, a blue screen of death, or a wingdings panel
      if (z > hh - .14) { chk(u, z, o, 4); if (z < hh - .11) set(o, 'white', .8); return; }
      const h = hash(c.ix * 7 + o.f, c.iy * 3 + 1);
      if (h < .14) { set(o, 'bsod', .5); const row = Math.floor((hh - .2 - z) * 9), q = fr((hh - .2 - z) * 9), col = fr(u); if (row >= 0 && row < 12 && q > .25 && q < .75 && col > .08 && col < .08 + .84 * hash(row, c.ix + c.iy) && hash(Math.floor(u * 14), row) > .25) set(o, 'white', .8);
        if (row === 3 && col > .3 && col < .7) set(o, 'win', .9); return; }   // white text rows on blue; a grey highlighted line
      if (h < .24) { set(o, 'navy', .5); const a = fr(u * 3), b = fr(z * 3), g = hash(Math.floor(u * 3), Math.floor(z * 3) + c.iy); if (Math.abs(a - .5) < .3 && Math.abs(b - .5) < .3) {   // wingdings
          const s = g * 4 | 0; const on = s === 0 ? Math.hypot(a - .5, b - .5) < .22 && Math.hypot(a - .5, b - .5) > .12 : s === 1 ? Math.abs(a - .5) + Math.abs(b - .5) < .24 : s === 2 ? (Math.abs(a - .5) < .07 || Math.abs(b - .5) < .07) : (Math.abs(a - b) < .08 || Math.abs(a + b - 1) < .08); if (on) set(o, 'white', .9); } return; }
      set(o, 'city', .3 + .15 * (o.f === 1 ? 1 : 0)); const wx = Math.floor(u * 6), wz = Math.floor(z * 8);
      if (fr(u * 6) < .5 && fr(z * 8) < .45 && hash(wx + c.ix * 9, wz + c.iy * 5) > .55) set(o, 'lights', .3 + .5 * hash(wx, wz));
      if (z < .1) set(o, 'ink', .5); },
    props: [
      { spr: 'prop_vw_palm', on: 'floor', near: 'wall', density: .02, r: .25 },
      { spr: 'prop_vw_bust', on: 'floor', near: 'wall', density: .01, r: .3 },
      { spr: 'prop_vw_column', on: 'floor', density: .008, r: .3 },
      { spr: 'prop_vw_crystal', on: 'floor', density: .01, r: .2, glow: true, light: ['#ff60ff', 30, .3] },
    ],
    weather: { kind: 'glitch', cols: ['#ff40ff', '#40ffff', '#ffffff'], rate: 2 },
    fx: [{ kind: 'billboards', set: 'vapor', density: .07 }, { kind: 'crt', alpha: .08 }],
    mini: { floor: '#361268', path: '#f020c8', wall: '#1e0c44', pit: '#140828' },
  });

  // ================================================================================================ THE SUNSET CANOPY
  // biome(x, y) > .5: SUNSET (a blinding sky, black silhouettes rim-lit orange); below: the wet UNDERGROWTH (dark green, rain)
  const biome = (x, y) => clamp((vn(x * .032 + 3.1, y * .032 + 7.7) * .8 + vn(x * .1, y * .1) * .2 - .44) * 3 + .5, 0, 1);
  const leafy = (x, y, o, m, base) => { vor(x * 2.4, y * 2.4, .85); set(o, m, base + .2 * V.id - V.dx * .4 - V.dy * .3); if (V.e < .05) o.s -= .2; };
  LW.Themes.reg('canopy', { portal: '#ffb050',
    biome,
    ramps: {
      sky: ['#b0300a', '#d84c12', '#f07020', '#ff9a38', '#ffc260', '#ffe49a', '#fff8d8'],
      haze: ['#4a1006', '#6a1c08', '#8a2c0e', '#a83e14', '#c45418'],
      sil: ['#060201', '#0e0503', '#170905', '#220e07'],
      rim: ['#b04810', '#e87a28', '#ffb048', '#ffe090'],
      wood: ['#140a04', '#24140a', '#3a2412', '#54361c', '#704a28', '#8e6236'],
      moss: ['#040804', '#081208', '#0e1c0c', '#162a12', '#203a18', '#2e4e22'],
      leaf: ['#040a06', '#08140a', '#0e2010', '#163018', '#204422', '#2e5a2e'],
      gloom: ['#010302', '#030805', '#060e09', '#0a160e', '#0e1e14'],
      thatch: ['#3a2410', '#5a3c1c', '#7e5c2e', '#a48044', '#c8a866'],
      rope: ['#2a1a0a', '#5a4022', '#8a6a3a', '#b8985a'],
      dark: ['#030101', '#060302', '#0a0503'] },
    emissive: ['sky', 'rim'],
    ambient: '#868076', bg: '#120402', fogCol: '#3a1206', blend: .4, frontScale: .55, smooth: {}, chasm: true, readable: false, falls: false,
    hgt: { wall: (x, y, c) => (1.6 + .6 * vn(x * .6, y * .6)) * (.5 + .5 * Pat.edge(x, y, c, .6)), void: (x, y) => 1.9 + .5 * vn(x * .6, y * .6), low: (x, y, c) => .45 * Pat.edge(x, y, c, .3), pit: () => -1,
      rock: (x, y, c) => Pat.pillar(x, y, c, .34, 2.4, 0) },
    top(kind, x, y, c, o) {
      const S = biome(x, y) > .5;
      switch (kind) {
        case 'floor': { const a = fr(y * 3), pl = Math.floor(y * 3); set(o, 'wood', (S ? .2 : .32) + .18 * hash(pl, Math.floor(x * .7 + hash(pl, 1))) - (a < .12 ? .15 : 0));   // a deck of planks
          if (S) { const e = edgeD(x, y, c, wk); if (e < .06) set(o, 'rim', .5 + .4 * (1 - e / .06)); } else if (vn(x * .9, y * .9) > .62) set(o, 'moss', .3 + .2 * vn(x * 4, y * 4)); break; }
        case 'path': { const t = Pat.track(x, y, c), a = fr(t.ac + .5) - .5, pl = fr(t.al * 2.4);   // a rope bridge: planks across, ropes down the sides
          if (Math.abs(a) > .42) { set(o, 'rope', .5 + (S ? .2 : 0)); break; } set(o, 'wood', (S ? .25 : .35) + .2 * hash(Math.floor(t.al * 2.4), 5) - (pl < .2 ? .25 : 0)); if (pl < .14) set(o, S ? 'sky' : 'gloom', S ? .5 : .3); break; }
        case 'wall': case 'void': if (S) { set(o, 'sil', .4 + .3 * Pat.slope(x, y) * .5); leafy(x, y, o, 'sil', .2); if (Pat.slope(x, y) > 1.1 && hash(Math.floor(x * 7), Math.floor(y * 7)) > .5) set(o, 'rim', .4); }
          else { leafy(x, y, o, 'leaf', .2 + .3 * Pat.slope(x, y) * .6); if (kind === 'void') o.s *= .7; } break;
        case 'low': set(o, S ? 'sil' : 'wood', .5); break;
        case 'rock': set(o, S ? 'sil' : 'wood', .55); if (S && Math.hypot(x - c.ix - .5, y - c.iy - .5) > .3) set(o, 'rim', .6); break;
        case 'pit': { if (S) { // the sky below: glare, and the canopy far off as silhouettes in the haze; trunks under the platforms
            const g = vn(x * .08 + 1, y * .08 + 2), h = vn(x * .5, y * .5); set(o, 'sky', .35 + .5 * g + .1 * h); if (h + g * .3 > .78) set(o, 'haze', .3 + .3 * (h - .78) * 4);
            const b = below(x, y, solidish, 9); if (b) { const f = b.d / 9; if (f + (o.hp - .5) * .15 < .7) set(o, f < .35 ? 'sil' : 'haze', f < .35 ? .3 : .2 + f * .3); } }
          else { // the undergrowth below: a lower storey of dark green canopy, gaps into the gloom between the crowns
            const cr = vn(x * .35 + 9, y * .35 + 4) * .7 + vn(x * 1.1, y * 1.1) * .3; if (cr > .42) { leafy(x * .8, y * .8, o, 'leaf', .1 + .45 * (cr - .42) * 2.2); if (cr < .47) o.s *= .6; } else set(o, 'gloom', .15 + .3 * cr);
            const b = below(x, y, solidish, 6); if (b && b.d < 4.5) set(o, 'wood', .08 + .08 * (b.f === 1 ? 1 : 0)); } break; }
        default: set(o, 'dark', .3);
      }
    },
    side(kind, u, z, c, o) { const S = biome(o.x, o.y) > .5, hh = o.hh;
      if (kind === 'pit') { if (S) { set(o, 'sil', .3); if (z > -.07) set(o, 'rim', .7); } else { set(o, 'wood', .2 + .15 * (1 + z)); if (fr(u * 2) < .15) o.s -= .12; } return; }   // deck edges: beams
      if (kind === 'rock') { const l = Pat.lat(c, o); if (S) { set(o, 'sil', .3); if (l < -.38) set(o, 'rim', .6); } else { set(o, 'wood', .3 + .15 * (.5 - l) + .1 * vn(u * 6, z * 1.5)); if (vn(u * 4, z * 3) > .66) set(o, 'moss', .4); } return; }
      if (kind === 'low') { set(o, S ? 'sil' : 'wood', .45); if (z > hh - .06) { if (S) set(o, 'rim', .6); } return; }
      if (S) { leafy(u, z * 1.3, o, 'sil', .25); if (z > hh - .12 && o.f === 1) set(o, 'rim', .55); return; }
      leafy(u, z * 1.3, o, 'leaf', .2 + .1 * (o.f === 1 ? 1 : 0)); },
    props: [
      { spr: 'prop_cn_hut', on: 'floor', near: 'pit', density: .012, r: .6 },
      { spr: 'prop_cn_cage', on: 'pit', density: .006, bake: true },
      { spr: 'prop_cn_fern', on: 'floor', near: 'wall', density: .03, r: 0 },
      { spr: 'prop_cn_lantern', on: 'floor', near: 'wall', density: .012, r: 0, glow: true, light: ['#ffb060', 46, .45] },
    ],
    weather: { kind: 'mote', cols: ['#ffd090', '#ffb060', '#fff0c0'], rate: 3 },
    fx: [{ kind: 'sunset', glow: '#ffa040', rain: 150, rainCol: '#8aa8b0' }],
    mini: { floor: '#54361c', path: '#8a6a3a', wall: '#163018', pit: '#ff9a38' },
  });

  // ================================================================================================ THE RICE PADDIES
  // Terraced rice fields stepping DOWN a green hillside, five levels from the entry to the boss at the foot. Each terrace is a flooded
  // paddy: still water the colour of the sky, rows of bright rice seedlings, earthen bunds (low dikes) curving with the contour and
  // splitting it into plots. Packed-earth paths with grass verges along the terraces, stone stairs down the terrace walls (stacked
  // stone, grass on the lip), a hillside of tea-bush clumps around it all, a pond at the bottom.
  const pdU = (x, y) => x + 1.3 * vn(x * .13 + 4, y * .13 + 9), pdV = (x, y) => y + 1.1 * vn(x * .11 + 2, y * .11 + 5);   // contour warp: bunds curve
  const paddy = (x, y, o) => { const u = pdU(x, y), v = pdV(x, y), bu = fr(u / 4.6), bv = fr(v / 3.4), e = Math.min(bu * 4.6, (1 - bu) * 4.6, bv * 3.4, (1 - bv) * 3.4);
    if (e < .13) { set(o, 'mud', .5 + .2 * (e < .05 ? 1 : 0) + .08 * vn(x * 5, y * 5)); if (hash(Math.floor(x * 6), Math.floor(y * 6)) > .7) set(o, 'grass', .55 + .2 * o.hp); return; }   // a bund
    const ru = fr(u * 2.6 + .3 * Math.floor(v * 2.4)), rv = fr(v * 2.4);   // rows of seedlings in the water
    if (ru < .5 && rv < .6 && hash(Math.floor(u * 2.6), Math.floor(v * 2.4)) > .06) { set(o, 'rice', .35 + .5 * (1 - rv / .6) - .2 * ru); return; }
    set(o, 'water', .3 + .22 * vn(x * .25 + 1, y * .25 + 3) + .1 * Math.sin(x * 3 + y * 2 + vn(x, y) * 4) * .5); if (e < .3) o.s -= .12; if (o.hp > .985) set(o, 'water', 1); };   // sky in the water
  const stones = (u, z, o, k) => { const r = Math.floor(z * 3.2), su = u * 1.6 + (r & 1) * .5 + hash(r, k) * .3; set(o, 'stone', .4 + .2 * hash(Math.floor(su), r + k) + .12 * (o.hp - .5)); if (fr(z * 3.2) < .14 || fr(su) < .08) set(o, 'stone', .1);
    else if (hash(Math.floor(su * 3), r * 7 + 2) > .86) set(o, 'grass', .35); };   // a dry-stone terrace wall, tufts in the joints
  LW.Themes.reg('paddy', { portal: '#a0e070',
    ramps: {
      water: ['#102838', '#183c50', '#245468', '#36707e', '#5a9298', '#9cc4c0', '#e8f6ec'],
      rice: ['#1e3a0c', '#2e5a12', '#46801c', '#64a428', '#8cc83c', '#c0e870'],
      mud: ['#24160a', '#3a240e', '#563818', '#724e24', '#8e6834', '#ac8650'],
      grass: ['#10280c', '#1a3e12', '#28581a', '#3a7424', '#52922e', '#76b23e', '#a4d064'],
      bush: ['#08200c', '#0e3214', '#16461c', '#205c26', '#2e7432', '#46903e'],
      stone: ['#262420', '#3c3830', '#56503e', '#706850', '#8c8466', '#aaa284'],
      dark: ['#030602', '#060c04', '#0a1206'] },
    ambient: '#fff4e2', bg: '#0a1408', fogCol: '#26402a', blend: .4, frontScale: .45, smooth: {}, elevTint: .06,
    hgt: { wall: (x, y, c) => (1.2 + .5 * vn(x * .5, y * .5) + .25 * vn(x * 2.2, y * 2.2)) * (.5 + .5 * Pat.edge(x, y, c, .6)), void: (x, y, c) => c.dist > 5 ? 1.5 : 1.4 + .5 * vn(x * .5, y * .5) + .25 * vn(x * 2.2, y * 2.2),
      low: (x, y, c) => .3 * Pat.edge(x, y, c, .35), pit: () => -.35, rock: (x, y, c) => Pat.dome(x, y, c) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': paddy(x, y, o); break;
        case 'path': { const t = Pat.track(x, y, c), a = Math.abs(fr(t.ac + .5) - .5); if (a > .38) { set(o, 'grass', .45 + .2 * vn(x * 4, y * 4)); break; }   // packed earth, grass verges
          set(o, 'mud', .55 + .12 * vn(x * 2, y * 2) - .1 * (vn(x * 6, y * 6) > .7 ? 1 : 0)); break; }
        case 'wall': case 'void': { vor(x * 1.4, y * 1.4, .85); const sl = Pat.slope(x, y); set(o, 'bush', .2 + .35 * sl * .6 + .2 * V.id - V.dx * .3 - V.dy * .2); if (V.e < .05) o.s -= .18;   // clumps of tea bush
          if (sl < .35 && vn(x * .7, y * .7) > .55) set(o, 'grass', .45 + .15 * vn(x * 3, y * 3)); if (kind === 'void') o.s *= .78; break; }
        case 'low': set(o, 'grass', .55 + .15 * vn(x * 4, y * 4)); break;   // a grassy dike
        case 'rock': set(o, 'stone', .3 + .5 * Pat.slope(x, y) * .6); if (vn(x * 4, y * 4) > .6) set(o, 'grass', .5); break;
        case 'pit': Pat.water(x, y, o, 'water'); if (o.hp > .985) set(o, 'water', 1); break;
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) { const hh = o.hh;
      if (kind === 'pit') { stones(u, z + 3, o, 1); if (z > -.08) set(o, 'water', .6); return; }
      if (kind === 'low') { set(o, 'mud', .4 + .2 * z / Math.max(.1, hh)); if (z > hh - .08) set(o, 'grass', .6); return; }
      if (kind === 'rock') { stones(u * 1.5, z * 1.5, o, 3); o.s += .2 * (.5 - Pat.lat(c, o)); return; }
      vor(u * 1.4, z * 1.8 + c.iy * .3, .85); set(o, 'bush', .25 + .25 * V.id - V.dx * .4 + (V.dy > 0 ? .1 : -.05)); if (V.e < .05) o.s -= .18; if (z < .15) set(o, 'mud', .3);   // the hillside's flank
    },
    cliff: (u, z, c, o, stair) => { if (stair) { const f = fr(z * 6); set(o, 'stone', .55 - f * .3); if (f > .82) set(o, 'stone', .7); return; }
      if (z > o.hh - .1) { set(o, 'grass', .6 + .15 * (z > o.hh - .04 ? 1 : 0)); return; } stones(u, z, o, 5); },   // terrace walls: dry stone, a grass lip
    props: [
      { spr: 'prop_rp_scarecrow', on: 'floor', density: .004, r: .25 },
      { spr: 'prop_rp_sheaf', on: 'floor', near: 'wall', density: .012, r: .2 },
      { spr: 'prop_jd_lantern', on: 'path', density: .004, r: .25 },
      { spr: 'prop_jd_shrub', on: 'wall', density: .05, bake: true, minDist: 1, maxDist: 4 },
      { spr: 'prop_jd_bamboo', on: 'floor', near: 'wall', density: .006, r: .3 },
    ],
    fx: [{ kind: 'liquid', max: 160, emit: [{ p: 'glint', rate: 4, cols: ['#ffffff', '#e8f6ec'], r: [1, 2], life: .6 }] }],
    sparkle: { ramp: 'water', col: '#ffffff', density: .006 },
    weather: { kind: 'mote', cols: ['#e8f6c0', '#ffffff', '#c0e870'], rate: 2 },
    mini: { floor: '#528a86', path: '#8e6834', wall: '#205c26', pit: '#36686e' },
  });

  // ================================================================================================ THE SALT WORKS
  // An old salt factory. Halls of corrugated steel streaked with rust, salt crusting the foot of every wall and drifting across the
  // concrete; conveyor belts down the middle of the halls carrying salt; pink brine in the evaporation pans; salt pillars and hoppers;
  // yellow-and-black hazard rails; a raised steel deck (level 1) up grated stairs, where the crusher hall is.
  const saltCrust = (x, y, o, base) => { vor(x * 3, y * 3, .9); set(o, 'salt', base + .25 * V.id - V.dx * .3 - V.dy * .2); if (V.e < .04) o.s -= .16; };   // crystalline crust
  const hazard = (a, b) => fr((a + b) * 1.4) < .5;   // diagonal yellow / black stripes
  LW.Themes.reg('saltworks', { portal: '#f0c0d0',
    ramps: {
      conc: ['#2a2a2c', '#3e3d3e', '#545252', '#6c6a68', '#868380', '#a09c96'],
      steel: ['#1a2028', '#28303a', '#3a4450', '#4e5a68', '#667484', '#8494a4', '#a8b8c6'],
      rust: ['#3a1a0c', '#5a2a12', '#7e3e1a', '#a45626', '#c87436'],
      salt: ['#8c949c', '#a8b0b8', '#c4cad0', '#dce0e4', '#eef0f2', '#ffffff'],
      brine: ['#4a1e30', '#6e2e46', '#94445e', '#b8647a', '#d88c9c', '#f0bcc4', '#fff0f2'],
      belt: ['#121214', '#1c1c20', '#28282e', '#36363e', '#46464e'],
      haz: ['#3a2a04', '#7a5a0a', '#c89a14', '#f0c828', '#fce878'],
      dark: ['#050506', '#0a0a0c', '#101014'] },
    ambient: '#e8e4dc', bg: '#060607', fogCol: '#2a2628', blend: .2, frontScale: .45, smooth: {}, elevTint: .05,
    hgt: { wall: () => 2.2, void: () => 2.3, low: (x, y, c) => .55 * Pat.edge(x, y, c, .2), pit: () => -.4, rock: (x, y, c) => Pat.pillar(x, y, c, .32, 2.1, .2) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { Pat.flag(x * .5, y * .5, o, 'conc'); o.s = o.s * .85 + .05; const dr = vn(x * .45 + 3, y * .45 + 8) + .15 * vn(x * 2, y * 2);   // concrete slabs, drifts of salt
          if (dr > .66) saltCrust(x, y, o, .45 + (dr - .66) * 1.5); else if (dr > .6 && hash(Math.floor(x * 8), Math.floor(y * 8)) > .6) set(o, 'salt', .5);
          if (vn(x * .7 + 9, y * .7) > .82) set(o, 'rust', .25 + .15 * vn(x * 5, y * 5)); break; }   // rust stains
        case 'path': { const t = Pat.track(x, y, c), a = Math.abs(fr(t.ac + .5) - .5);   // a conveyor belt: steel rails, rubber slats, salt riding on it
          if (a > .4) { set(o, 'steel', .55 + (a > .46 ? .25 : 0)); if (fr(t.al * 1.5) < .12) set(o, 'steel', .3); break; }
          set(o, 'belt', .45 - (fr(t.al * 3) < .18 ? .3 : 0)); if (hash(Math.floor(t.al * 4), Math.floor(t.ac * 4 + 7)) > .93) set(o, 'salt', .7 + .2 * o.hp); break; }
        case 'wall': case 'void': { const px = fr(x * 1.2), py = fr(y * 1.2); set(o, 'steel', .35 + .1 * hash(Math.floor(x * 1.2), Math.floor(y * 1.2)));   // roof plates, rivets, salt caked on
          if (px < .06 || py < .06) o.s -= .15; else if ((px < .14 || px > .86) && (py < .14 || py > .86)) set(o, 'steel', .75);
          if (vn(x * .5 + 2, y * .5) > .76) saltCrust(x, y, o, .35); if (kind === 'void') o.s *= .75; break; }
        case 'low': set(o, 'haz', hazard(x, y) ? .7 : .05); if (!hazard(x, y)) set(o, 'belt', .15); break;   // hazard rail
        case 'rock': saltCrust(x * 1.5, y * 1.5, o, .6); break;   // a salt pillar, crystal on top
        case 'pit': Pat.water(x, y, o, 'brine'); if (o.hp > .985) set(o, 'brine', 1); if (vn(x * 2.5, y * 2.5) > .74) saltCrust(x, y, o, .6); break;   // brine with rafts of salt
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) { const hh = o.hh;
      if (kind === 'pit') { saltCrust(u, z * 2 + 4, o, .4); if (z > -.08) set(o, 'brine', .55); return; }   // the pan's salt-crusted rim
      if (kind === 'low') { set(o, hazard(u, z) ? 'haz' : 'belt', hazard(u, z) ? .6 : .2); if (z > hh - .07) set(o, 'steel', .7); return; }
      if (kind === 'rock') { vor(u * 2.4, z * 1.6, .9); set(o, 'salt', .45 + .3 * V.id - V.dx * .4 + .25 * (.5 - Pat.lat(c, o))); if (V.e < .05) o.s -= .15; if (z < .15) set(o, 'salt', .3); return; }   // faceted salt
      // corrugated steel: ribs, rust bleeding down from the bolts, salt crust heaped at the foot, a steel cap
      if (z > hh - .14) { set(o, 'steel', .6 + (z > hh - .05 ? .2 : 0)); return; }
      const rib = fr(u * 3.5); set(o, 'steel', .32 + .22 * Math.sin(rib * 6.283) * .5 + .08 * (o.f === 1 ? 1 : 0));
      const st = vn(u * 2.2, 3) > .62 && vn(u * 9, z * .6) > .4; if (st) set(o, 'rust', .25 + .4 * vn(u * 6, z * 3) * (z / hh));
      if (fr(z * 1.6) < .05) set(o, 'steel', .2);   // panel seams
      const cr = .22 + .3 * vn(u * 1.3, c.iy * .7) + .08 * vn(u * 6, 2); if (z < cr) saltCrust(u, z * 2, o, .3 + .4 * (cr - z) / cr); },
    cliff: (u, z, c, o, stair) => { if (stair) { const f = fr(z * 6); set(o, 'steel', .6 - f * .35); if (f > .85) set(o, 'haz', .6); return; }   // grated steel stairs, yellow nosing
      if (z > o.hh - .1) { set(o, 'haz', hazard(u, z) ? .7 : .05); if (!hazard(u, z)) set(o, 'belt', .15); return; }   // the deck edge: hazard paint
      set(o, 'steel', .3 + .15 * Math.sin(fr(u * 3.5) * 6.283)); if (fr(u * .5) < .06) set(o, 'steel', .6); },   // deck skirt, steel posts
    props: [
      { spr: 'prop_sw_sacks', on: 'floor', near: 'wall', density: .012, r: .35 },
      { spr: 'prop_sw_heap', on: 'floor', density: .006, r: .4 },
      { spr: 'prop_sw_valve', on: 'floor', near: 'wall', density: .006, r: .25 },
      { spr: 'prop_sw_lamp', on: 'floor', near: 'wall', density: .008, r: 0, glow: true, light: ['#fff0d0', 50, .5] },
    ],
    fx: [{ kind: 'liquid', max: 160, emit: [{ p: 'glint', rate: 3, cols: ['#ffffff', '#fff0f2'], r: [1, 2], life: .6 }] }],
    sparkle: { ramp: 'salt', col: '#ffffff', density: .006 },
    weather: { kind: 'mote', cols: ['#ffffff', '#e8eaee', '#f0d8dc'], rate: 3 },
    mini: { floor: '#6c6a68', path: '#36363e', wall: '#4e5a68', pit: '#b8647a' },
  });

  // ================================================================================================ THE FOGSPIRES
  // tower tops: faceted mauve stone with pale line work (chevrons on the roofs, a light line round every edge); under every top
  // the tower falls away into the pink cloud (below()); spires rise between; the fog drifts over all of it (theme.fog) and the
  // wind gusts (fx clouds)
  const pale = (o, s) => { set(o, 'edge', s); };
  LW.Themes.reg('fogspire', { portal: '#ffd0e0',
    ramps: {
      stone: ['#24181a', '#382428', '#4e3436', '#664648', '#7e5c5c', '#987676', '#b49494', '#d0b6b2'],
      edge: ['#d0aaa4', '#ecccc4', '#fff0ea'],
      fog: ['#b49490', '#cab0aa', '#dcc6c0', '#ecdcd6', '#f8eeea'],
      dark: ['#1a0a0c', '#240e12', '#2e1418'] },
    emissive: ['edge'],
    ambient: '#f2e4e0', bg: '#e6d2cc', fogCol: '#f4e4de', blend: 0, frontScale: .55, smooth: {}, chasm: true, readable: false, falls: false,
    fog: { col: '#f8ecea', alpha: .42, base: .08, scale: 1.2, drift: [9, 2] },
    hgt: { wall: (x, y, c) => 1.6 + .7 * c.h, void: () => -1, low: () => .4, pit: () => -1,
      rock: (x, y, c) => { const dx = Math.abs(x - c.ix - .5), dy = Math.abs(y - c.iy - .5), d = Math.max(dx, dy); return d < .3 ? 2.1 + c.h * .6 - Math.max(0, dx + dy - .12) * 3.2 : 0; } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': case 'path': { const e = edgeD(x, y, c, wk); set(o, 'stone', .5 + .12 * vn(x * 2, y * 2) + (o.hp - .5) * .04);
          if (e < .04) { pale(o, .6); break; } const a = Math.abs(fr(x * .5) - .5) * 2, b = fr(y * .5); if (Math.abs(b - a * .5 - .25) < .025 && hash(Math.floor(x * .5), Math.floor(y * .5)) > .5) pale(o, .35);   // a chevron
          if (kind === 'path') { const t = Pat.track(x, y, c); if (Math.abs(fr(t.ac + .5) - .5) > .38) set(o, 'stone', .3); } break; }
        case 'wall': case 'low': { set(o, 'stone', .45 + .15 * Pat.slope(x, y) * .5); if (edgeD(x, y, c, k => k === KW || k === KL) < .04) pale(o, .5); break; }
        case 'rock': set(o, 'stone', .6); break;
        case 'pit': case 'void': { set(o, 'fog', .35 + .45 * vn(x * .15 + 2, y * .15) + .1 * vn(x * .6, y * .6));   // the cloud sea, and the towers going down into it
          const b = below(x, y, solidish, 11); if (b) { const f = b.d / 11 + (o.hp - .5) * .12; if (f < .62) { set(o, 'stone', (b.f === 1 ? .42 : .25) + .25 * (1 - f) - (fr(b.u * 2) < .05 ? .1 : 0)); if (f > .3) set(o, 'fog', .1 + f * .3); } } break; }
        default: set(o, 'dark', .3);
      }
    },
    side(kind, u, z, c, o) { const hh = o.hh;
      if (kind === 'pit') { set(o, 'stone', (o.f === 1 ? .5 : .32) + .1 * (1 + z)); if (z > -.05) pale(o, .55); else if (fr(u * 2) < .03) pale(o, .3); return; }
      if (kind === 'rock') { const l = Pat.lat(c, o); set(o, 'stone', .3 + .35 * (.5 - l)); if (Math.abs(l) < .03 || Math.abs(l) > .46) pale(o, .4); return; }
      set(o, 'stone', (o.f === 1 ? .45 : .28) + .1 * vn(u, z * .5)); if (z > hh - .05 || fr(u) < .025) pale(o, .45);
      if (hash(Math.floor(u * 2), Math.floor(z * 2) + c.ix) > .93 && fr(u * 2) > .3 && fr(u * 2) < .7 && fr(z * 2) > .3 && fr(z * 2) < .6) set(o, 'dark', .5); },   // a slit window
    props: [{ spr: 'prop_fs_banner', on: 'floor', near: 'pit', density: .012, r: .15, fps: 6 }, { spr: 'prop_fs_cairn', on: 'floor', density: .008, r: .25 }],
    weather: { kind: 'mote', cols: ['#ffffff', '#f8e8e4'], rate: 4 },
    fx: [{ kind: 'clouds', cols: ['#ffffff', '#f6e8e6', '#e8d4d0'], n: 22, speed: 14, alpha: .6, wind: { rate: 22, cols: ['#ffffff', '#f4e0dc'], every: 9, gustLen: 2.4, push: .7 } }],
    mini: { floor: '#8a4446', path: '#a45a5a', wall: '#582428', pit: '#ecdcd6' },
  });

  // ================================================================================================ THE REDSTEEL FLEET
  const plates = (x, y, o, base, sx = 1, sy = 1) => { const X = x * sx, Y = y * sy, ix = Math.floor(X), iy = Math.floor(Y), a = X - ix, b = Y - iy;
    set(o, 'plate', base + .12 * hash(ix, iy) + .08 * vn(x * 2, y * 2) + (o.hp - .5) * .05); if (a < .04 || b < .04) o.s -= .25; else if (a < .08 || b < .08) o.s += .1;
    const rv = (p, q) => (a - p) ** 2 + (b - q) ** 2 < .002; if (rv(.12, .12) || rv(.88, .12) || rv(.12, .88) || rv(.88, .88)) set(o, 'rivet', .7); };
  LW.Themes.reg('redsteel', { portal: '#ffd0a0',
    ramps: {
      plate: ['#2a0c0a', '#46160f', '#64241a', '#843628', '#a24c3a', '#be6a54', '#d68a72'],
      rivet: ['#3a1410', '#c49080', '#f0c8b8'],
      iron: ['#0e121c', '#1a2030', '#2a3446', '#3e4c62', '#5a6c84'],
      sky: ['#3466a6', '#4278bc', '#548ccc', '#6aa2dc', '#86b8e8', '#a8d0f2', '#d0e6fa', '#f0f8ff'],
      wood: ['#2a1a10', '#4a301c', '#6a4828'],
      dark: ['#0a0406', '#12080a', '#1a0c0e'] },
    ambient: '#f2f2fa', bg: '#5a8ccc', fogCol: '#a0c4ec', blend: 0, frontScale: .55, smooth: {}, chasm: true, readable: false, falls: false,
    hgt: { wall: (x, y, c) => 1.2 + .9 * c.h, void: () => -1, low: () => .45, pit: () => -1,
      rock: (x, y, c) => Math.hypot(x - c.ix - .5, y - c.iy - .5) < .24 ? 2.3 : 0 },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': plates(x, y, o, .42); break;
        case 'path': { const t = Pat.track(x, y, c), a = fr(t.ac + .5) - .5;   // a grated catwalk: you see the sky through it
          if (Math.abs(a) > .4) { set(o, 'iron', .5); break; } const g = fr(t.al * 5) < .3 || fr(a * 7) < .3; set(o, g ? 'iron' : 'sky', g ? .4 : .5 + .2 * vn(x * .2, y * .2)); break; }
        case 'wall': plates(x, y, o, .5, 1, 1); break;
        case 'low': set(o, 'iron', .55); if (fr(x * 3) < .2 || fr(y * 3) < .2) o.s -= .2; break;
        case 'rock': set(o, 'iron', .6 - .5 * Math.hypot(x - c.ix - .5, y - c.iy - .5)); break;
        case 'pit': case 'void': { const cl = vn(x * .12 + 5, y * .3) * .7 + vn(x * .4, y * .9) * .3; set(o, 'sky', .3 + .3 * vn(x * .05, y * .05) + (cl > .62 ? (cl - .62) * 3 : 0));   // sky with streaky cloud
          const b = below(x, y, k => k === KF || k === KW || k === KL || k === KR, 3); if (b && b.d < 2.4) { const k = b.d / 2.4;   // the hull under a deck, tapering to a keel
            if (k < .92 - (o.hp - .5) * .1) { set(o, 'plate', (b.f === 1 ? .38 : .22) - k * .12); if (fr(b.d * 2.2) < .07 || fr(b.u) < .03) o.s -= .15; } } break; }
        default: set(o, 'dark', .3);
      }
    },
    side(kind, u, z, c, o) { const hh = o.hh;
      if (kind === 'pit') { plates(u, z * 1.4, o, o.f === 1 ? .35 : .2); if (z > -.06) set(o, 'iron', .5); return; }
      if (kind === 'low') { set(o, 'iron', .35); const a = fr(u * 1.5), b = (z / hh); if (Math.abs(a - b) < .08 || Math.abs(a + b - 1) < .08 || b > .85 || b < .12) set(o, 'iron', .6); else set(o, 'iron', .12); return; }   // a truss railing
      if (kind === 'rock') { const l = Pat.lat(c, o); set(o, 'iron', .35 + .3 * (.5 - l)); if (fr(z * 2.5) < .1) set(o, 'rivet', .55); return; }
      plates(u, z * 1.2, o, o.f === 1 ? .45 : .3); },
    props: [
      { spr: 'prop_rs_crate', on: 'floor', near: 'wall', density: .03, r: .35 },
      { spr: 'prop_rs_umbrella', on: 'floor', density: .005, r: .45 },
      { spr: 'prop_rs_winch', on: 'floor', near: 'pit', density: .012, r: .3 },
      { spr: 'prop_rs_lamp', on: 'floor', near: 'pit', density: .012, r: 0, glow: true, light: ['#ffd8a0', 40, .3] },
    ],
    weather: { kind: 'mote', cols: ['#ffffff', '#e8f0ff'], rate: 2 },
    fx: [{ kind: 'skychains', up: .06, down: .035 }, { kind: 'chains', density: .01, top: 3.6, len: [1.2, 2.4], cols: ['#141c30', '#2a3a5a', '#4a5e84'] },
      { kind: 'clouds', cols: ['#ffffff', '#eef6ff', '#d8e8f8'], n: 18, speed: 10, alpha: .65, wind: { rate: 12, cols: ['#ffffff'], every: 14, gustLen: 1.6, push: .25 } }],
    mini: { floor: '#a24c3a', path: '#3e4c62', wall: '#843628', pit: '#6aa2dc' },
  });
})();
