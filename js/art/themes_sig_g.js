// Lanternwitch — MAP-ONLY signature themes, batch 4g (templates js/data/mapdefs_signature4.js, props js/art/sprites_signature4.js,
// live fx js/zonefx2.js):
//   concourse  THE GRAND CONCOURSE   a huge subway station: tiled halls, platforms at the top of their trenches, tracks crossing, stairs
//                                    up and down. TRAINS run (telegraphed) and run you over.
//   subspace   SUBSPACE              black nothing, dark slate walkways rimmed in a cold teal line, and EYES: red, in the dark, watching.
//                                    A ghost train crosses a walkway between two tears in the dark; the eyes are its signals.
//   timerift   THE TIME RIFT         black, a few stars; framed tiles floating in it, purple corners above and amber below, a red diamond
//                                    in each; panels of stars that scroll.
//   limbo      LIMBO                 black and white, nothing else. Outlined shapes floating in an empty dark, a bonsai here and there,
//                                    now and then a white meander set in a wall.
//   mirrors    THE PALACE OF MIRRORS walls of live mirrors (some cracked: the reflection breaks into shards; some dead), mirror floors
//                                    that show you upside down, framed mirrors hanging on wires, glitter in the air
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, clamp = LW.clamp, fr = v => v - Math.floor(v);
  const set = (o, m, s) => { o.m = m; o.s = s; };
  const KV = 0, KF = 1, KP = 2, KW = 3, KL = 4, KPIT = 5, KR = 6;
  const wk = k => k === KF || k === KP;
  const V = { e: 0, id: 0, dx: 0, dy: 0, d: 0 };
  const vor = (x, y, jit = .8) => { const ix = Math.floor(x), iy = Math.floor(y), ox = x - ix < .5 ? -1 : 0, oy = y - iy < .5 ? -1 : 0; let d1 = 9, d2 = 9;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const X = ix + ox + i, Y = iy + oy + j, cx = X + .5 + (hash(X, Y) - .5) * jit, cy = Y + .5 + (hash(X + 17, Y + 31) - .5) * jit, d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      if (d < d1) { d2 = d1; d1 = d; V.id = hash(X + 5, Y + 3); V.dx = x - cx; V.dy = y - cy; } else if (d < d2) d2 = d; }
    V.d = Math.sqrt(d1); V.e = Math.sqrt(d2) - V.d; return V; };
  // distance from (x, y) to the nearest edge of its cell that borders a cell for which ok(kind) is false (4 sides + the 4 corners)
  const edgeD = (x, y, c, ok) => { const K = Pat.kind, fx = x - c.ix, fy = y - c.iy, X = c.ix + .5, Y = c.iy + .5; let d = 9;
    const l = !ok(K(X - 1, Y)), r = !ok(K(X + 1, Y)), u = !ok(K(X, Y - 1)), b = !ok(K(X, Y + 1));
    if (l) d = Math.min(d, fx); if (r) d = Math.min(d, 1 - fx); if (u) d = Math.min(d, fy); if (b) d = Math.min(d, 1 - fy);
    if (!l && !u && !ok(K(X - 1, Y - 1))) d = Math.min(d, Math.max(fx, fy)); if (!r && !u && !ok(K(X + 1, Y - 1))) d = Math.min(d, Math.max(1 - fx, fy));
    if (!l && !b && !ok(K(X - 1, Y + 1))) d = Math.min(d, Math.max(fx, 1 - fy)); if (!r && !b && !ok(K(X + 1, Y + 1))) d = Math.min(d, Math.max(1 - fx, 1 - fy));
    return d; };
  // a vertical face's outline: near its top / foot, or at a corner where the run of `ok` cells along the face ends
  const faceEdge = (z, hh, z0, c, o, w, ok) => { if (z > hh - w * 1.4 || z < z0 + w * 1.4) return true; const K = Pat.kind, X = c.ix + .5, Y = c.iy + .5;
    if (o.f === 1) { const fx = o.x - c.ix; return (fx < w && (!ok(K(X - 1, Y)) || ok(K(X - 1, Y + 1)))) || (fx > 1 - w && (!ok(K(X + 1, Y)) || ok(K(X + 1, Y + 1)))); }
    const fy = o.y - c.iy; return (fy < w && (!ok(K(X, Y - 1)) || ok(K(X + 1, Y - 1)))) || (fy > 1 - w && (!ok(K(X, Y + 1)) || ok(K(X + 1, Y + 1)))); };

  // ================================================================================================ THE GRAND CONCOURSE
  // white subway tile, a green line band, platform tiles with the yellow tactile strip at the edge, ballast + sleepers + rails in the
  // trenches (LW.Pat.rail: only on the real tracks), square tiled columns, departure boards and benches (props)
  const subTile = (u, z, o, base) => { const row = Math.floor(z * 8), off = (row & 1) * .5, a = fr(u * 4 + off), b = fr(z * 8);
    set(o, 'wallt', base + .08 * hash(Math.floor(u * 4 + off), row) + (a < .12 ? .14 : 0) - (b < .14 || a < .06 ? .22 : 0)); };
  LW.Themes.reg('concourse', { portal: '#ffd030',
    ramps: {
      tile: ['#2e2c2a', '#4a4744', '#6a6660', '#8c8780', '#b0aaa0', '#d2ccc0', '#ece6da'],
      safety: ['#4a3600', '#8a6a00', '#d0a000', '#ffd030', '#fff090'],
      ballast: ['#0e0c0a', '#1a1814', '#28251e', '#38342c', '#4a453a'],
      steel: ['#1e2024', '#3c4048', '#6a7078', '#a0a8b0', '#e0e6ec'],
      tie: ['#1a1612', '#302820', '#4a3e32', '#64564a'],
      wallt: ['#1e2428', '#36404a', '#56646e', '#7c8c96', '#a6b4bc', '#cad6dc', '#eaf2f4'],
      line: ['#0a2a10', '#145a20', '#2a8a34', '#52b85a', '#8ae08a'],
      conc: ['#1c1c20', '#2e2e34', '#46464e', '#62626a', '#82828a', '#a4a4aa'],
      sign: ['#060a1c', '#0c1638', '#1a2a60', '#2a3e80'],
      glow: ['#a8c0f0', '#d8e4ff', '#ffffff'],
      lamp: ['#ffc060', '#ffe8a0', '#fff8e0'],
      dark: ['#040406', '#08080c', '#0e0e14', '#16161e'] },
    emissive: ['glow', 'lamp'],
    ambient: '#c0c4d0', bg: '#050608', fogCol: '#0e1216', blend: 0, frontScale: .45, smooth: {}, readable: false,
    hgt: { wall: () => 2.2, void: () => 2.3, low: (x, y, c) => (Math.abs(fr(x) - .5) < .42 && Math.abs(fr(y) - .5) < .42) ? .45 : .3, pit: () => -.8,
      rock: (x, y, c) => Math.max(Math.abs(x - c.ix - .5), Math.abs(y - c.iy - .5)) < .3 ? 2.1 : 0 },
    // terrace cliffs = platform edges: concrete, a dark refuge recess under the lip, cable trays, the yellow line along the top
    cliff(u, z, c, o) { const hh = o.hh; if (z > hh - .06) { set(o, 'safety', .7); return; } if (z > hh - .12) { set(o, 'conc', .7); return; }
      if (z > hh - .4) { set(o, 'dark', .5); if (Math.abs(z - (hh - .28)) < .025) set(o, 'steel', .5); return; }
      set(o, 'conc', .35 + .12 * vn(u * 3, z * 3) - (fr(u * .5) < .03 ? .12 : 0)); if (Math.abs(z - .25) < .02) set(o, 'steel', .4); },
    top(kind, x, y, c, o) {
      const r = Pat.rail(x, y);
      switch (kind) {
        case 'floor': { const a = fr(x * 2), b = fr(y * 2); set(o, 'tile', .55 + .1 * hash(Math.floor(x * 2), Math.floor(y * 2)) + (o.hp - .5) * .05); if (a < .05 || b < .05) o.s -= .2;
          // the tactile strip: where a track lies beside (same level or below), the last .4 of a tile is yellow with dots
          const near = !r && (Pat.rail(x + .42, y) || Pat.rail(x - .42, y) || Pat.rail(x, y + .42) || Pat.rail(x, y - .42));
          if (near) { const dot = (fr(x * 8) - .5) ** 2 + (fr(y * 8) - .5) ** 2 < .06; set(o, 'safety', dot ? .85 : .55); } break; }
        case 'path': { if (r) { // ballast, sleepers, two rails + the covered third rail
            Pat.noise(x * 3, y * 3, o, 'ballast', 2.5, .25, .5); const ac = r.ac, al = r.al;
            if (Math.abs(ac) < .82 && fr(al * 1.8) < .42) set(o, 'tie', .45 + .2 * hash(Math.floor(al * 1.8), 3) - (Math.abs(ac) > .74 ? .2 : 0));
            if (Math.abs(Math.abs(ac) - .5) < .065) set(o, 'steel', Math.abs(Math.abs(ac) - .5) < .025 ? .95 : .5);
            if (ac > .9 && ac < 1.08) set(o, 'conc', .5 + (ac < .95 ? .15 : 0));
            break; }
          // a walkway: darker terrazzo with the line's colour band painted down the middle
          const t = Pat.track(x, y, c), ac = Math.abs(fr(t.ac + .5) - .5); set(o, 'tile', .36 + .1 * vn(x * 3, y * 3) + (hash(Math.floor(x * 6), Math.floor(y * 6)) > .9 ? .12 : 0));
          if (ac < .14) set(o, 'line', .55 + (ac < .1 ? .15 : 0)); break; }
        case 'wall': case 'void': { set(o, 'conc', kind === 'void' ? .18 : .3 + .1 * vn(x, y)); if (fr(x * 1.5) < .06 || fr(y * 1.5) < .06) o.s -= .1;
          break; }
        case 'low': { const e = Math.max(Math.abs(fr(x) - .5), Math.abs(fr(y) - .5)); set(o, e > .42 ? 'steel' : 'tie', e > .42 ? .55 : .5 + .2 * (fr(x * 5) < .5 ? 1 : 0)); break; }   // a bench / a barrier
        case 'rock': set(o, 'wallt', .8 - .2 * Math.max(Math.abs(x - c.ix - .5), Math.abs(y - c.iy - .5)) * 3); break;
        case 'pit': { Pat.noise(x * 3, y * 3, o, 'ballast', 2.5, .12, .35); if (Math.abs(fr(y * .5) - .5) < .04 || Math.abs(fr(y * .5 + .3) - .5) < .04) set(o, 'steel', .4); if (fr(x * 1.8) < .35) o.s *= .7; break; }   // a lower track bed far down
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) {
      const hh = o.hh;
      if (kind === 'pit') { set(o, 'conc', .2 + .2 * (1 + z)); if (z > -.06) set(o, 'safety', .6); return; }
      if (kind === 'rock') { const l = Pat.lat(c, o); subTile(u + l, z, o, .5 - .1 * l); if (z > 1.05 && z < 1.22) set(o, 'line', .6); if (z < .2) set(o, 'conc', .4);
        if (Math.abs(z - 1.6) < .14 && Math.abs(l) < .3 && hash(c.ix, c.iy) > .6) { set(o, 'dark', .3); if (Math.abs(z - 1.6) < .08 && Math.abs(l) < .22) set(o, 'lamp', .6); }   // a clock / a little sign
        return; }
      if (kind === 'low') { set(o, 'steel', .5); if (z < hh - .1) { set(o, 'dark', .4); if (fr(u * 2) < .2) set(o, 'steel', .4); } return; }
      // station walls: dado of concrete, white tile, the green line band, a station name panel now and then, cornice
      if (z < .32) { set(o, 'conc', .38 + .1 * hash(Math.floor(u * 2), 1)); if (z > .28) o.s += .2; return; }
      subTile(u, z, o, .55);
      if (z > 1.0 && z < 1.2) { set(o, 'line', .55 + (z > 1.16 ? .2 : 0)); return; }
      const pc = Math.floor(u / 3); if (hash(pc, c.iy * 3 + c.ix) > .55 && z > 1.32 && z < 1.74 && fr(u / 3) > .12 && fr(u / 3) < .88) { set(o, 'sign', .55);
        const q = fr(u / 3), w = Math.floor(q * 20); if (z > 1.45 && z < 1.62 && q > .2 && q < .8 && hash(w, pc) > .35 && fr(q * 20) < .7) set(o, 'glow', .8); return; }   // a name board: white letters on navy
      if (z > hh - .14) { set(o, 'conc', .5 + (z > hh - .05 ? .2 : 0)); return; }
    },
    props: [
      { spr: 'prop_cc_bench', on: 'floor', near: 'wall', density: .03, r: .3 },
      { spr: 'prop_cc_bin', on: 'floor', near: 'wall', density: .015, r: .2 },
      { spr: 'prop_cc_board', on: 'floor', density: .006, r: .25, glow: true, light: ['#ffb040', 40, .35] },
      { spr: 'prop_cc_ticket', on: 'floor', near: 'wall', density: .012, r: .3, light: ['#a0c0ff', 30, .3] },
      { spr: 'prop_cc_lamp', on: 'floor', near: 'wall', density: .009, r: 0, glow: true, light: ['#fff0c0', 56, .45] },
    ],
    lights: { floor: ['#e8eeff', 46, .16, .006] },
    weather: { kind: 'mote', cols: ['#a0a8b8', '#d0d4dc'], rate: 2 },
    fx: [{ kind: 'trains', period: [17, 25], warn: 3.4, speed: 24, cars: 3, carLen: 3.6, hw: .78, H: 1.6, dmg: .45 }],
    mini: { floor: '#b0aaa0', path: '#38342c', wall: '#56646e', pit: '#1a1814' },
  });

  // ================================================================================================ SUBSPACE
  // Colour plan (the eyes are the only warm thing, so they read): near-black blue-slate ground, a thin COLD teal rim on every edge
  // (the complement of the red), the abyss black with the faintest maroon haze deep down so it has depth without competing.
  LW.Themes.reg('subspace', { portal: '#ff3040',
    ramps: {
      slate: ['#05070a', '#0a0e14', '#10161e', '#18202a', '#222c38', '#2e3a48'],
      rim: ['#0c3a3c', '#167068', '#2aa89a', '#6ae0d0'],
      abyss: ['#000000', '#030102', '#070205', '#0d0308', '#16050c'],
      dark: ['#000000', '#010102', '#030306', '#06060a'] },
    emissive: ['rim'],
    ambient: '#8a94a4', bg: '#000000', fogCol: '#08020a', blend: 0, frontScale: .5, smooth: {}, chasm: true, readable: false,
    hgt: { wall: (x, y, c) => 1.4 + .6 * c.h, void: () => -1, low: () => .3, pit: () => -1,
      rock: (x, y, c) => { const dx = Math.abs(x - c.ix - .5), dy = Math.abs(y - c.iy - .5), d = Math.max(dx, dy); return d < .26 ? 2.6 - Math.max(0, (dx + dy) - .2) * 4 : 0; } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': case 'path': { const e = edgeD(x, y, c, wk); vor(x * .7, y * .7, .7); set(o, 'slate', .3 + .2 * V.id + (o.hp - .5) * .04); if (V.e < .03) o.s -= .15;
          if (e < .05) set(o, 'rim', .7); else if (e < .09) set(o, 'slate', .1); break; }
        case 'wall': case 'low': { const e = edgeD(x, y, c, k => k === KW || k === KL || k === KR); set(o, 'slate', .14); if (e < .05) set(o, 'rim', .55); break; }
        case 'rock': set(o, 'slate', .25); if (Math.abs(fr(x) - .5) + Math.abs(fr(y) - .5) < .06) set(o, 'rim', .8); break;
        case 'pit': case 'void': { set(o, 'abyss', .05 + .25 * vn(x * .25, y * .25) * vn(x * .6 + 3, y * .6)); if (hash(Math.floor(x * 5), Math.floor(y * 5)) > .997) set(o, 'abyss', .9); break; }
        default: set(o, 'dark', .3);
      }
    },
    side(kind, u, z, c, o) {
      const hh = o.hh;
      if (kind === 'pit') { set(o, 'slate', .1 * (1 + z)); if (z > -.05) set(o, 'rim', .6); else if (z < -.6) set(o, 'abyss', .3 * (-z - .6) * 2); return; }   // islands' sides: a rim at the lip, going to maroon-black
      if (kind === 'rock') { const l = Pat.lat(c, o); set(o, 'slate', .16 + .1 * (.5 - l)); if (Math.abs(l) > .44 || z > hh - .06) set(o, 'rim', .5); return; }
      set(o, 'slate', .1 + .04 * (o.f === 1 ? 1 : 0)); if (faceEdge(z, hh, 0, c, o, .05, k => k === kind_n(kind))) set(o, 'rim', .5);
    },
    props: [{ spr: 'prop_ss_shard', on: 'floor', near: 'pit', density: .012, r: .15 }],
    weather: { kind: 'ash', cols: ['#3a0810', '#22040a', '#160308'], rate: 3 },
    fx: [{ kind: 'redeyes', density: .15, size: [4, 10], maxDist: 7 },
      { kind: 'trains', period: [14, 20], warn: 3.6, speed: 26, cars: 4, carLen: 3.2, hw: .78, H: 1.5, dmg: .5, z: 0, signals: false,
        cols: { body: '#16141c', hi: '#2a2834', lo: '#0c0a10', dark: '#060508', stripe: '#a01020', stripe2: '#ff3040', win: '#ff3a30', winLo: '#300810', roof: '#100e14', face: '#1e1c26', lamp: '#ffd0c0', tail: '#ff2020', chev: '#ff4040', chev2: '#ff1030' },
        portal: { rim: '#ff2a3a', core: '#000000', glow: '#ff1030' } }],
    mini: { floor: '#222c38', path: '#2aa89a', wall: '#10161e', pit: '#000000' },
  });
  function kind_n(k) { return { void: KV, floor: KF, path: KP, wall: KW, low: KL, pit: KPIT, rock: KR }[k]; }

  // ================================================================================================ THE TIME RIFT
  // Every walkable cell is a framed tile: a cream line round it, purple brackets at the far corners, amber at the near ones, a red
  // diamond in the middle, a dusting of stars in the black inside. Paths are the big star panels (fx starscroll scrolls them).
  // Nothing of it shows until you are near (fx reveal), so ambient is full: what is revealed is seen at its true colours.
  const riftTile = (u, v, o, big) => { const e = Math.min(u, v, 1 - u, 1 - v);
    if (e < .035) { set(o, 'line', .55 + .3 * (u + v < 1 ? 1 : 0)); return true; }
    if (e < .1) { const near = u + v > 1.25, far = u + v < .75; if (far && Math.min(u, v) < .1) { set(o, 'vio', .35 + .5 * (1 - (u + v) / .75)); return true; } if (near && Math.max(u, v) > .9) { set(o, 'amber', .3 + .6 * ((u + v) - 1.25) / .75); return true; } }
    const d = Math.abs(u - .5) + Math.abs(v - .5); if (!big && d < .14) { set(o, 'diam', d < .07 ? .3 : .7); return true; } return false; };
  LW.Themes.reg('timerift', { portal: '#ffb040',
    ramps: {
      vio: ['#2a0a3a', '#4a1468', '#7a2aa0', '#a450cc', '#cc88ec'],
      amber: ['#5a2404', '#9a4a08', '#d07a10', '#f0aa30', '#ffd870'],
      line: ['#a08060', '#d0b088', '#f0d8b0', '#fff4dc'],
      diam: ['#2a0606', '#601414', '#9a2424', '#c83838'],
      panel: ['#010102', '#030206', '#06040c', '#0a0612'],
      sfield: ['#020106', '#04020a', '#06030e', '#080412'],
      star: ['#6a5030', '#b08848', '#f0d090', '#fff4d0'],
      dark: ['#000000', '#000000', '#010102', '#020204'] },
    emissive: ['vio', 'amber', 'line', 'diam', 'star', 'panel', 'sfield'],
    ambient: '#ffffff', bg: '#000000', fogCol: '#000000', blend: 0, frontScale: .3, smooth: {}, chasm: true, cutaway: false, readable: false, falls: false,
    hgt: { wall: () => .12, void: () => .12, low: () => .35, pit: () => -1, rock: (x, y, c) => Math.max(Math.abs(x - c.ix - .5), Math.abs(y - c.iy - .5)) < .34 ? .7 : 0 },
    top(kind, x, y, c, o) {
      const u = fr(x * .5), v = fr(y * .5);
      switch (kind) {
        case 'floor': { if (riftTile(u, v, o, false)) break; set(o, 'panel', .4); const h = hash(Math.floor(x * 10), Math.floor(y * 10)); if (h > .965) set(o, 'star', h > .993 ? .8 : .35); break; }
        case 'path': { const e = edgeD(x, y, c, k => k === KP); if (e < .035) { set(o, 'line', .75); break; } if (e < .09) { set(o, u + v < 1 ? 'vio' : 'amber', .5); break; }
          set(o, 'sfield', .5); if (Math.abs(u - .5) + Math.abs(v - .5) < .1 && hash(c.ix >> 1, c.iy >> 1) > .5 && (c.ix & 1) && (c.iy & 1)) set(o, 'diam', .6); break; }
        case 'low': case 'rock': if (!riftTile(u, v, o, false)) set(o, 'panel', .5); break;
        case 'pit': case 'wall': case 'void': { set(o, 'dark', .2); const h = hash(Math.floor(x * 10), Math.floor(y * 10)); if (h > .9993) set(o, 'star', h > .99985 ? 1 : .75); break; }   // a few far stars (single pixels)
        default: set(o, 'dark', .2);
      }
    },
    side(kind, u, z, c, o) { const hh = o.hh;
      if (kind === 'pit') { set(o, 'panel', .2); if (z > -.05) set(o, 'line', .5); else if (z > -.16) set(o, fr(u) < .5 ? 'vio' : 'amber', .4); return; }
      if (kind === 'low' || kind === 'rock') { set(o, 'panel', .3); if (z > hh - .05 || fr(u) < .04 || fr(u) > .96) set(o, 'line', .5); else if (z < .08) set(o, 'amber', .5); return; }
      set(o, 'dark', .2); },
    props: [{ spr: 'prop_tr_hourglass', on: 'floor', density: .004, r: .25, bake: true }, { spr: 'prop_tr_clock', on: 'floor', density: .004, r: .25, bake: true }],
    fx: [{ kind: 'starscroll', ramp: 'sfield', speed: 9 }],   // (the 'reveal' veil was dropped 2026-12-01: the map reads better fully visible)
    mini: { floor: '#7a2aa0', path: '#d07a10', wall: '#000000', pit: '#000000' },
  });

  // ================================================================================================ LIMBO
  // Pure black and pure white: every ramp is one colour (no dither greys), the white lines are emissive (no shadows), raw (no face
  // darkening). Shapes are outlined: floor / walk edges, block tops, their corners and feet, island undersides. Sparse white meander
  // tiles in a few wall faces; bonsai on pedestals; diamonds hanging in the dark (props).
  const B4 = ['#000000', '#000000', '#000000', '#000000'], W4 = ['#ffffff', '#ffffff', '#ffffff', '#ffffff'];
  // a square meander (greek key spiral) in u, v in 0..1: true where the white line is
  const meander = (u, v) => { if (u < .08 || v < .08 || u > .92 || v > .92) return u < .14 || v < .14 || u > .86 || v > .86;   // frame
    const a = (u - .14) / .72, b = (v - .14) / .72, A = Math.floor(a * 5), Bq = Math.floor(b * 5), fa = fr(a * 5), fb = fr(b * 5), on = fa < .4 || fb < .4;
    const P = ['11111', '10001', '10101', '10111', '10000']; const cell = P[Bq] && P[Bq][A] === '1'; return cell && on && ((fa < .4 && fb < .4) || (fa < .4 ? (P[Bq + 1] && P[Bq + 1][A] === '1') || (P[Bq - 1] && P[Bq - 1][A] === '1') : (P[Bq][A + 1] === '1' || P[Bq][A - 1] === '1'))); };
  LW.Themes.reg('limbo', { portal: '#ffffff',
    ramps: { ink: B4, line: W4, dark: B4 },
    emissive: ['line'],
    ambient: '#ffffff', bg: '#000000', fogCol: '#000000', blend: 0, frontScale: .45, smooth: {}, chasm: true, readable: false, falls: false, cutStub: .15,
    hgt: { wall: (x, y, c) => .9 + .9 * c.h, void: () => -1, low: () => .4, pit: () => -1,
      rock: (x, y, c) => Math.abs(x - c.ix - .5) + Math.abs(y - c.iy - .5) < .36 ? 1.1 : 0 },
    top(kind, x, y, c, o) {
      const w = .08;
      switch (kind) {
        case 'floor': case 'path': { const e = edgeD(x, y, c, wk); set(o, 'ink', 0); if (e < w) { set(o, 'line', 1); o.raw = 1; }
          else if (kind === 'floor' && hash(c.ix * 7 + 1, c.iy * 3 + 5) > .985 && meander(fr(x), fr(y))) { set(o, 'line', 1); o.raw = 1; } break; }
        case 'wall': case 'low': { const e = edgeD(x, y, c, k => k === kind_n(kind)); set(o, 'ink', 0); if (e < w) { set(o, 'line', 1); o.raw = 1; } break; }
        case 'rock': { const d = Math.abs(x - c.ix - .5) + Math.abs(y - c.iy - .5); set(o, 'ink', 0); if (d > .31 || (d > .1 && d < .16)) { set(o, 'line', 1); o.raw = 1; } break; }   // outlined, a small diamond set in the top
        case 'pit': case 'void': set(o, 'ink', 0); break;
        default: set(o, 'ink', 0);
      }
    },
    side(kind, u, z, c, o) { const hh = o.hh; set(o, 'ink', 0);
      if (kind === 'pit') { if (z > -.09 || z < -.91) { set(o, 'line', 1); o.raw = 1; } return; }   // island sides: a white lip and foot
      if (kind === 'rock') { const l = Pat.lat(c, o); if (Math.abs(l) > .44 || z > hh - .06 || z < .05) { set(o, 'line', 1); o.raw = 1; } return; }
      if (faceEdge(z, hh, 0, c, o, .07, k => k === kind_n(kind))) { set(o, 'line', 1); o.raw = 1; return; }
      // a meander tile set in the face, sparsely (one face in ~14), centred, square
      if (kind === 'wall' && hh > .9 && hash(c.ix * 5 + (o.f === 1 ? 1 : 2), c.iy * 7 + 3) > .93) { const a = (o.f === 1 ? o.x - c.ix : o.y - c.iy), mz = hh * .5, s = Math.min(.36, hh * .3);
        const uu = (a - .5) / (2 * s) + .5, vv = (z - mz) / (2 * s) + .5; if (uu > 0 && uu < 1 && vv > 0 && vv < 1 && meander(uu, 1 - vv)) { set(o, 'line', 1); o.raw = 1; } } },
    props: [{ spr: 'prop_lb_bonsai', on: 'floor', density: .005, r: .3 }, { spr: 'prop_lb_diamond', on: 'pit', density: .006, bake: true }, { spr: 'prop_lb_glyph', on: 'floor', density: .004, r: .25 }],
    mini: { floor: '#ffffff', path: '#ffffff', wall: '#606060', pit: '#000000' },
  });

  // ================================================================================================ THE PALACE OF MIRRORS
  // Not ice: silver glass in lavender-silver frames, a deep indigo polished floor. Wall glass is LIVE (theme.mirror, +y and +x faces);
  // a share of panes is cracked (ramp mirrorc: the reflection breaks into shards) and some are dead (shatter: dark, crazed, nothing).
  // Mirror floors (mfloor) reflect you upside down (fx floormirror); framed mirrors hang on wires (fx hangmirror).
  const glassS = (u, z, o, m) => { const st = fr((u + z * .8) * 1.6); set(o, m, .42 + .2 * (st < .18 ? 1 : 0) + .1 * (st > .5 && st < .56 ? 1 : 0) + (o.hp - .5) * .04); };
  LW.Themes.reg('mirrors', { portal: '#c0d8ff',
    ramps: {
      marble: ['#08080e', '#101018', '#181a24', '#222532', '#2e3242', '#3e4256'],
      mfloor: ['#343e58', '#525e7e', '#7a88a8', '#a2b2cc', '#cad6ea', '#eef4fe'],
      mirror: ['#3a4660', '#5a6a88', '#8698b6', '#b2c2dc', '#d8e4f4', '#f6faff'],
      mirrorc: ['#2c3650', '#485676', '#7084a6', '#98acca', '#c0d0e8', '#e6eefc'],
      shatter: ['#06070e', '#0e1020', '#1a1e34', '#2c3250', '#6a7898', '#d0dcf0'],
      frame: ['#1a1836', '#302e58', '#4e4c84', '#7270aa', '#9c9ad0', '#c8c6ee', '#eeecff'],
      glint: ['#b0c8f0', '#e0ecff', '#ffffff'],
      dark: ['#030308', '#06060e', '#0a0a16'] },
    emissive: ['glint'],
    mirror: { ramp: 'mirror', crack: 'mirrorc', alpha: .62, tint: 'rgba(170,190,240,.16)', crackTint: 'rgba(150,170,230,.24)', range: 9 },
    ambient: '#d4d8ee', bg: '#04050c', fogCol: '#121838', blend: 0, frontScale: .55, smooth: {}, readable: false, cutStub: .3,
    hgt: { wall: () => 2.2, void: () => 2.3, low: (x, y, c) => .5 * Pat.edge(x, y, c, .25), pit: () => -.45,
      rock: (x, y, c) => { const d = Math.max(Math.abs(x - c.ix - .5), Math.abs(y - c.iy - .5)); return d < .3 ? 2.1 : d < .38 ? .18 : 0; } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { // indigo marble flags; every 3 tiles a framed 2x2 mirror panel in the floor
          const px = ((x % 3) + 3) % 3, py = ((y % 3) + 3) % 3, inP = px > .45 && px < 2.55 && py > .45 && py < 2.55 && hash(Math.floor(x / 3), Math.floor(y / 3)) > .35;
          if (inP) { const e = Math.min(px - .45, py - .45, 2.55 - px, 2.55 - py); if (e < .1) { set(o, 'frame', .55 + (e < .04 ? .25 : 0)); break; } set(o, 'mfloor', .4 + .12 * fr((x + y) * .7)); break; }
          set(o, 'marble', .45 + .15 * vn(x * 1.5, y * 1.5)); const vv = Math.abs(vn(x * 2.2 + 5, y * .8) - .5); if (vv < .02) set(o, 'marble', .85); if (fr(x) < .03 || fr(y) < .03) o.s -= .2; break; }
        case 'path': { const e = edgeD(x, y, c, k => k === KP); if (e < .12) { set(o, 'frame', .5 + (e < .05 ? .3 : 0)); break; } set(o, 'mfloor', .45 + .1 * fr((x - y) * .5)); break; }   // a mirrored aisle
        case 'wall': case 'void': set(o, 'frame', kind === 'void' ? .12 : .25); if (fr(x * 2) < .08 || fr(y * 2) < .08) o.s += .12; break;
        case 'low': set(o, 'frame', .6); if (Pat.edge(x, y, c, .25) > .9) set(o, 'mirror', .55); break;
        case 'rock': set(o, 'frame', .75 - Math.max(Math.abs(x - c.ix - .5), Math.abs(y - c.iy - .5)) * .8); break;
        case 'pit': { set(o, 'mfloor', .3 + .15 * vn(x * .8, y * .8)); break; }   // a still mirror pool (fx floormirror reflects in it too)
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) {
      const hh = o.hh;
      if (kind === 'pit') { set(o, 'frame', .3 + .3 * (1 + z)); if (z > -.06) set(o, 'frame', .8); return; }
      if (kind === 'low') { set(o, 'frame', .4 + (z > hh - .06 ? .4 : 0)); if (fr(u * 2) < .1) o.s -= .15; return; }
      if (kind === 'rock') { const l = Pat.lat(c, o); if (z < .25 || z > hh - .25) { set(o, 'frame', .5 + .2 * (.5 - l) + (fr(z * 8) < .3 ? .15 : 0)); return; }
        if (Math.abs(l) > .4) { set(o, 'frame', .6 - .2 * l); return; } glassS(u * 2, z, o, 'mirror'); return; }
      // a wall: framed panels a cell wide; cornice + plinth in frame; the glass live, cracked or dead (per panel)
      const pu = fr(u), h = hash(c.ix * 3 + o.f, c.iy * 5 + 1), m = h < .58 ? 'mirror' : h < .82 ? 'mirrorc' : 'shatter';
      if (z < .22) { set(o, 'frame', .35 + (z > .17 ? .35 : 0)); return; }
      if (z > hh - .3) { set(o, 'frame', .45 + (fr(u * 4) < .5 ? .15 : 0) + (z > hh - .08 ? .3 : 0)); if (z < hh - .24 && fr(u * 4) < .5) set(o, 'frame', .25); return; }   // scalloped cornice
      if (pu < .07 || pu > .93) { set(o, 'frame', .55 + (pu < .03 || pu > .97 ? .25 : 0)); return; }
      if (m === 'shatter') { // a dead pane: struck once, a spider-web of radial + ring cracks, some shards fallen out (the dark backing shows)
        const H = k => hash(c.ix * 7 + o.f * 3 + k, c.iy * 5 + k), iu = .3 + .4 * H(1), iz = .3 + (hh - .6) * (.25 + .5 * H(2)), du = pu - iu, dz = (z - iz) * 1.1, d = Math.hypot(du, dz), n = 8 + ((H(3) * 3) | 0);
        let a = Math.atan2(dz, du) / 6.283 + .5 + H(4), sec = Math.floor(a * n), fa = a * n - sec; const wob = 1 + .2 * Math.sin(a * 18 + H(5) * 6), ring = d < .1 * wob ? 0 : d < .3 * wob ? 1 : 2, sh = hash(sec + c.ix * 3, ring + c.iy * 7);
        set(o, 'shatter', ring === 0 ? .55 : .22 + .25 * sh - .08 * ring); if (ring === 2 && sh > .72) set(o, 'shatter', .02);
        if (Math.min(fa, 1 - fa) * d * 6.283 / n < .012 || Math.abs(d - .1 * wob) < .01 || Math.abs(d - .3 * wob) < .012) set(o, 'shatter', .9); if (d < .025) set(o, 'shatter', 1); return; }
      glassS(u, z, o, m);
    },
    props: [
      { spr: 'prop_mp_cheval', on: 'floor', near: 'wall', density: .02, r: .3 },
      { spr: 'prop_mp_shards', on: 'floor', density: .012, r: 0, bake: true },
      { spr: 'prop_mp_candel', on: 'floor', near: 'wall', density: .012, r: .25, light: ['#e0e8ff', 50, .4], flame: { x: 0, y: -18, size: 1 } },
    ],
    sparkle: { ramp: 'mirror', col: '#ffffff', density: .008 },
    weather: { kind: 'mote', cols: ['#c8d8ff', '#ffffff', '#a0b8f0'], rate: 4 },
    fx: [{ kind: 'floormirror', ramps: ['mfloor'], alpha: .45, tint: 'rgba(160,180,240,.2)' }, { kind: 'hangmirror', density: .045 }],
    mini: { floor: '#202650', path: '#a2b2cc', wall: '#7270aa', pit: '#7a88a8' },
  });
})();
