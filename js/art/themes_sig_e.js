// Lanternwitch — MAP-ONLY signature themes, batch 3e (templates js/data/mapdefs_signature3.js, props js/art/sprites_signature3.js):
//   freezer      THE DEEP FREEZER       teal steel panels, honeycomb grilles, silver pipes, red-framed hatches, icicles, slush coolant
//   undergrowth  THE GRIM UNDERGROWTH   black-green moss heaped over cobblestone, trees bleeding red sap, gargoyles, pools of blood
//   grotto       THE RUNIC GROTTO       mottled violet rock and slate, a fringe of cyan grass, glowing runes, cyan pines, starlit water
//   hoard        THE DRAGON'S HOARD     drifts of gold coin, gilt brick, black rock cracked with lava, chains, chests and crowns
//   jade         THE JADE CLIFFS        jagged pink crags of angular stone tufted with moss, cherry blossom, bamboo, jade shrines; terraced
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, clamp = LW.clamp, fr = v => v - Math.floor(v);
  const set = (o, m, s) => { o.m = m; o.s = s; };
  const DARK = ['#04050a', '#08090f', '#0e1018', '#161a24'];
  const V = { e: 0, id: 0, dx: 0, dy: 0, d: 0 };
  // (2x2: the 4 feature points round the quadrant the point is in - with jitter <= .9 that is nearly always the true nearest pair,
  //  and it is ~2x cheaper than 3x3; these run once per pixel of an 8-megapixel bake)
  const vor = (x, y, jit = .8) => { const ix = Math.floor(x), iy = Math.floor(y), ox = x - ix < .5 ? -1 : 0, oy = y - iy < .5 ? -1 : 0; let d1 = 9, d2 = 9;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const X = ix + ox + i, Y = iy + oy + j, cx = X + .5 + (hash(X, Y) - .5) * jit, cy = Y + .5 + (hash(X + 17, Y + 31) - .5) * jit, d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      if (d < d1) { d2 = d1; d1 = d; V.id = hash(X + 5, Y + 3); V.dx = x - cx; V.dy = y - cy; } else if (d < d2) d2 = d; }
    V.d = Math.sqrt(d1); V.e = Math.sqrt(d2) - V.d; return V; };

  // ================================================================================================ THE DEEP FREEZER
  // honeycomb: distance to the nearest hex centre -> edge factor (1 at the centre, 0 on the rim)
  const hex = (x, y) => { const q = x * 1.1547, r = y - x * .57735, ix = Math.round(q), iy = Math.round(r); let best = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cq = ix + i, cr = iy + j, cx = cq / 1.1547, cy = cr + cx * .57735, dx = x - cx, dy = y - cy, d = Math.max(Math.abs(dy), Math.abs(dx * .866 + dy * .5), Math.abs(dx * .866 - dy * .5)); if (d < best) best = d; }
    return 1 - best / .5; };
  const panel = (a, b, o, id, base) => { set(o, 'steel', base + .08 * id + (o.hp - .5) * .05);   // a tech panel: a bevelled frame and a groove decal
    if (a < .05 || b < .05) o.s = base + .28; else if (a > .95 || b > .95) o.s = base - .25;
    else if ((id > .5 ? Math.abs(a - .3) < .03 && b > .35 && b < .8 : Math.abs(b - .65) < .03 && a > .2 && a < .7) || (Math.abs(a - .7) < .03 && Math.abs(b - .3) < .12)) o.s = base - .18; };
  LW.Themes.reg('freezer', { portal: '#a0f0ff',
    ramps: {
      steel: ['#0e1c1e', '#1a2e30', '#2a4446', '#3e5c5e', '#587a7a', '#7a9c9a', '#a2c2c0', '#cce4e2'],
      frost: ['#6a9aa4', '#9ac4cc', '#c8e8ec', '#f0fcfc'],
      hazard: ['#4a0808', '#8a1414', '#d02828', '#f05050'],
      pipe: ['#2a3436', '#4a5658', '#6e7c7e', '#94a4a4', '#bccaca', '#e4f0f0'],
      coolant: ['#0a2a34', '#124050', '#1c5a6c', '#2a7a8a', '#48a0aa', '#80d0d4'],
      dark: DARK },
    ambient: '#d4e8ec', bg: '#020607', fogCol: '#10282c', blend: 0, frontScale: .4, smooth: {},
    hgt: { wall: () => 2.1, void: () => 2.2, low: (x, y, c) => .8 * (.3 + .7 * Math.sqrt(Pat.edge(x, y, c, .5))), pit: () => -.4,
      rock: (x, y, c) => Pat.pillar(x, y, c, .26, 2.2, .35) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': panel(fr(x), fr(y), o, hash(Math.floor(x), Math.floor(y)), .42); if (vn(x * .8 + 3, y * .8) > .68) { set(o, 'frost', .3 + .5 * vn(x * 4, y * 4)); } break;   // panels, rimed in patches
        case 'path': { const a = fr(x / 2), b = fr(y / 2); panel(fr(x), fr(y), o, .5, .38); if (a < .06 || b < .06 || a > .94 || b > .94) set(o, 'hazard', a < .02 || b < .02 ? .85 : .6); else if ((a - .1) ** 2 + (b - .1) ** 2 < .001 || (a - .9) ** 2 + (b - .9) ** 2 < .001) set(o, 'hazard', .9); break; }   // red-framed hatches
        case 'wall': case 'void': { const h = hex(x * 1.6, y * 1.6); set(o, 'steel', h < .14 ? .12 : .34 + .3 * h); if (kind === 'wall' && c.dist <= 1 && vn(x * 2, y * 2) > .45) set(o, 'frost', .55 + .3 * vn(x * 5, y * 5)); if (kind === 'void') o.s *= .75; break; }
        case 'low': set(o, 'pipe', clamp(.2 + .6 * Pat.slope(x, y) * .7, .05, 1)); break;
        case 'rock': { const d = Math.hypot(x - c.ix - .5, y - c.iy - .5); set(o, 'pipe', d < .2 ? .35 : .7); break; }
        case 'pit': Pat.ice(x, y, o, 'coolant'); if (vn(x * 1.5, y * 1.5) > .66) set(o, 'frost', .25 + .4 * vn(x * 6, y * 6)); break;   // slushy coolant, floes of ice
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) {
      const hh = o.hh;
      if (kind === 'pit') { panel(fr(u), fr(z + 1), o, .3, .22); if (z > -.08) set(o, 'frost', .5); return; }
      if (kind === 'low') { const b = Math.sin(Math.PI * clamp(z / Math.max(.1, hh), 0, 1)); set(o, 'pipe', .25 + .55 * b); if (fr(u / 3) < .35 && fr(u * 6) < .4) o.s -= .2; return; }   // a silver pipe, ribbed flex hose in places
      if (kind === 'rock') { Pat.column(u, z, c, o, 'pipe', .26, { base: .35, cap: .12 }); if (Math.abs(z - hh * .55) < .25 && fr(z * 10) < .45) o.s -= .25; return; }
      // tech panels two wide; icicles hanging from the lip; a crust of snow along the top
      panel(fr(u / 2), fr(z / 1.05), o, hash(Math.floor(u / 2), Math.floor(z / 1.05)), .4);
      const col = Math.floor(u * 7), L = hash(col, c.ix + c.iy) * .7 * (vn(u * .5, 3) > .4 ? 1 : .3), t = 1 - Math.abs(fr(u * 7) - .5) * 2;
      if (hh - z < L * t) set(o, 'frost', .4 + .5 * t);
      if (z > hh - .08) set(o, 'frost', .85);
    },
    props: [
      { spr: 'prop_fz_tanks', on: 'floor', near: 'wall', density: .01, r: .35 },
      { spr: 'prop_fz_snow', on: 'floor', near: 'wall', density: .02, r: .3 },
      { spr: 'prop_fz_fan', on: 'floor', near: 'wall', density: .006, r: .35 },
      { spr: 'prop_fz_crate', on: 'floor', density: .008, r: .35 },
      { spr: 'prop_fz_snow', on: 'wall', density: .03, bake: true, minDist: 1, maxDist: 3 },
    ],
    fx: [{ kind: 'liquid', max: 200, emit: [{ p: 'glint', rate: 8, cols: ['#f0fcfc', '#80d0d4'], r: [1, 2.5], life: .8 }, { p: 'gas', rate: 2, cols: ['#c8e8ec'], r: [3, 6], life: 2, speed: .3 }] }],
    weather: { kind: 'snow', cols: ['#ffffff', '#c8e8ec'], rate: 5 },
    fog: { col: '#c8e8ec', alpha: .1, base: .05, scale: .8, drift: [2, 1] },
    mini: { floor: '#3e5c5e', path: '#8a1414', wall: '#7a9c9a', pit: '#2a7a8a' },
  });

  // ================================================================================================ THE GRIM UNDERGROWTH
  const vein = (u, z) => Math.abs(vn(u * 1.1 + 3, z * .8 + 9) - .5) < .014;   // thin red sap veins in the stone
  LW.Themes.reg('undergrowth', { portal: '#ff4030',
    ramps: {
      moss: ['#0a140c', '#142418', '#1e3424', '#2c4632', '#3e5c42', '#567656', '#74946e', '#98b48c'],
      stone: ['#141814', '#22281e', '#323a2c', '#46503e', '#5e6a52', '#7a866a', '#9aa486'],
      bark: ['#0e0e0a', '#1c1c16', '#2c2c22', '#3e3e32'],
      blood: ['#2a0202', '#5a0606', '#9a0c0a', '#d41a12', '#ff4a2a', '#ff9070'],
      dark: ['#030503', '#070a07', '#0c100c', '#121812'] },
    emissive: ['blood'],
    ambient: '#b4c8b0', bg: '#020302', fogCol: '#0e1a10', blend: .8, frontScale: .5, smooth: {},
    hgt: { wall: (x, y, c) => (1.75 + .45 * vn(x * .5 + 1, y * .5 + 6)) * (.45 + .55 * Pat.edge(x, y, c, .5)), void: (x, y) => 1.9 + .45 * vn(x * .5 + 1, y * .5 + 6),
      low: () => .6, pit: () => -.3, rock: (x, y, c) => Pat.pillar(x, y, c, .32, 2.3, .3) },   // cobblestone columns
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.grass(x, y, o, 'moss'); o.s = o.s * .5 + .15; if (vn(x * .9 + 5, y * .9) > .7) { Pat.cobble(x * .8, y * .8, o, 'stone', 'moss'); o.s *= .8; } break;   // black turf, old stones showing through
        case 'path': Pat.cobble(x, y, o, 'stone', 'moss'); o.s *= .85; break;
        case 'wall': case 'void': set(o, 'moss', clamp(.12 + .5 * Pat.slope(x, y) * .65 + .14 * vn(x * 5, y * 5), .02, 1)); if (hash(Math.floor(x * 6), Math.floor(y * 6)) > .9) o.s += .18; if (kind === 'void') o.s *= .7; break;   // moss heaped over everything
        case 'low': { const a = fr(x), b = fr(y), q = Math.abs(a - .5) + Math.abs(b - .5); set(o, 'bark', .5); if (Math.abs(q - .28) < .05) set(o, 'blood', .5); else if (a < .06 || b < .06) o.s = .8; break; }   // black studded blocks, a red diamond in each
        case 'rock': Pat.cobble(x * 1.6, y * 1.6, o, 'stone', 'moss'); break;
        case 'pit': Pat.lava(x * .8, y * .8, o, 'blood'); o.s = .25 + o.s * .55; break;
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) {
      const hh = o.hh;
      if (kind === 'pit') { Pat.cobble(u, z * 1.4, o, 'stone', 'moss'); o.s *= .55; if (z > -.1) set(o, 'blood', .55); return; }
      if (kind === 'low') { set(o, 'bark', .4); if (z > hh - .07 || fr(u) < .06) { set(o, 'blood', .45); } return; }
      if (kind === 'rock') { const a = Math.atan2(o.y - c.iy - .5, o.x - c.ix - .5); Pat.cobble(a * .9, z * 1.5, o, 'stone', 'moss'); o.s = o.s * (.6 + .6 * (.5 - Pat.lat(c, o))); if (z > hh - .15 - .2 * vn(a * 3, 1)) set(o, 'moss', .45 + .3 * (.5 - Pat.lat(c, o))); return; }
      // heaped cobblestone under a pelt of moss that hangs off the brow in ragged strands; red sap seeping through the cracks
      Pat.cobble(u * .9, z * 1.3, o, 'stone', 'moss'); o.s *= .8; if (vein(u, z)) set(o, 'blood', .6);
      const strand = hash(Math.floor(u * 7), c.ix * 3 + c.iy) > .55 ? .5 * hash(Math.floor(u * 7) + 3, 5) * (1 - Math.abs(fr(u * 7) - .5) * 1.6) : 0, drape = .22 + .3 * vn(u * 2.3 + c.iy, 4) + strand;
      if (z > hh - drape) { set(o, 'moss', .3 + .45 * vn(u * 6, z * 6) + (z > hh - .05 ? .2 : 0)); } else if (z < .12) set(o, 'moss', .25);
    },
    props: [
      { spr: 'prop_ug_tree', on: 'floor', near: 'wall', density: .01, r: .4 },
      { spr: 'prop_ug_tree', on: 'wall', density: .03, bake: true, minDist: 1, maxDist: 4 },
      { spr: 'prop_ug_gargoyle', on: 'floor', near: 'wall', density: .005, r: .4 },
      { spr: 'prop_ug_skulls', on: 'floor', near: 'wall', density: .012, r: .25 },
      { spr: 'prop_ug_toad', on: 'floor', density: .018, r: .12 },
      { spr: 'prop_ug_cattail', on: 'floor', near: 'wall', density: .015, r: .15 },
      { spr: 'prop_ug_gargoyle', on: 'wall', density: .008, bake: true, minDist: 1, maxDist: 2 },
    ],
    lights: { pit: ['#ff3020', 40, .4, .12] },
    fx: [{ kind: 'liquid', max: 260, emit: [{ p: 'bubble', rate: 3, cols: ['#d41a12', '#ff4a2a'], r: [1, 2.5], life: 1.1, speed: .4 }, { p: 'glint', rate: 4, cols: ['#ff9070'], r: [1, 2], life: .6 }] }],
    weather: { kind: 'spore', cols: ['#74946e', '#98b48c', '#3e5c42'], rate: 4 },
    fog: { col: '#3e5c42', alpha: .16, base: .06, scale: .7, drift: [2, 1] },
    mini: { floor: '#1e3424', path: '#46503e', wall: '#3e5c42', pit: '#9a0c0a' },
  });

  // ================================================================================================ THE RUNIC GROTTO
  // a rune: one of 6 glyphs inside a disc of radius 1 (local a, b); true where the stroke is
  const RUNES = [(a, b) => Math.abs(Math.hypot(a, b) - .55) < .13 || (Math.abs(a) < .12 && b > .4),
    (a, b) => Math.abs(a) < .12 || (Math.abs(b + .1) < .12 && Math.abs(a) < .6),
    (a, b) => Math.abs(Math.abs(a) - (b + .6) * .6) < .13 && b < .7 && b > -.6 || (Math.abs(b + .6) < .12 && Math.abs(a) < .55),
    (a, b) => Math.abs(Math.hypot(a, b - .25) - .35) < .12 || Math.abs(Math.hypot(a, b + .4) - .25) < .12,
    (a, b) => (Math.abs(a + b * .3) < .12 && Math.abs(b) < .8) || Math.abs(Math.hypot(a - .2, b + .1) - .42) < .12 && a > .05,
    (a, b) => Math.abs(a - b) < .13 && Math.abs(a) < .6 || Math.abs(a + b) < .13 && Math.abs(a) < .6 || Math.abs(Math.hypot(a, b) - .75) < .1];
  const mottle = (x, y, o, base) => { vor(x * 1.4, y * 1.4, .9); set(o, 'prock', base + .18 * V.id + .1 * vn(x * 5, y * 5) - V.dx * .25); if (V.e < .05) o.s -= .2; };
  LW.Themes.reg('grotto', { portal: '#40f0e0',
    ramps: {
      prock: ['#120a16', '#1e1424', '#2c1e34', '#3c2a46', '#523a5c', '#6c4e76', '#8a6a92', '#a88cae'],
      slate: ['#140c18', '#22162a', '#32223c', '#44304e', '#5a4264', '#72587c'],
      cyan: ['#06302e', '#0c5a56', '#14908a', '#28c8c0', '#68f0e8', '#c8fff8'],
      glow: ['#14908a', '#28c8c0', '#68f0e8', '#c8fff8'],
      water: ['#020208', '#04040e', '#080816', '#0e0e20', '#141430'],
      dark: ['#04020a', '#080410', '#0e0818', '#140c20'] },
    emissive: ['glow'],
    ambient: '#d0c4e0', bg: '#030108', fogCol: '#140a24', blend: .7, frontScale: .5, smooth: {},
    hgt: { wall: (x, y, c) => (1.75 + .45 * vn(x * .5 + 7, y * .5 + 2)) * (.45 + .55 * Pat.edge(x, y, c, .5)), void: (x, y) => 1.9 + .45 * vn(x * .5 + 7, y * .5 + 2),
      low: () => .7, pit: () => -.5, rock: (x, y, c) => Pat.pillar(x, y, c, .28, 2.2, .3) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { mottle(x, y, o, .32); const gr = vn(x * .8 + 1, y * .8 + 5) + (c.dist <= 1 ? .2 : 0); if (gr > .58) { Pat.grass(x * 2.4, y * 2.4, o, 'cyan'); o.s = .2 + .5 * o.s * (gr - .3); } break; }   // violet stone, cyan grass creeping over it
        case 'path': Pat.flag(x * 1.3, y * 1.3, o, 'slate'); o.s *= .85; break;
        case 'wall': case 'void': { const sl = Pat.slope(x, y); if (kind === 'wall' && sl > .75) { Pat.grass(x * 2.4, y * 2.4, o, 'cyan'); o.s = .2 + .45 * o.s * sl; } else mottle(x, y, o, .2 + .25 * sl); if (kind === 'void') o.s *= .7; break; }
        case 'low': Pat.brick(x * 1.4, y, o, 'slate'); break;
        case 'rock': { const d = Math.hypot(x - c.ix - .5, y - c.iy - .5); set(o, 'slate', .55); if (Math.abs(d - .15) < .03) set(o, 'glow', .6); break; }
        case 'pit': { set(o, 'water', .3 + .4 * vn(x * .8, y * .8)); const X = x * 5, Y = y * 5; if (hash(Math.floor(X) + 1, Math.floor(Y) + 2) > .965 && (fr(X) - .5) ** 2 + (fr(Y) - .5) ** 2 < .03) set(o, 'cyan', .6 + .3 * o.hp); break; }   // still black water full of drifting motes
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) {
      const hh = o.hh;
      if (kind === 'pit') { mottle(u, z * 1.4, o, .15); return; }
      if (kind === 'low') { Pat.brick(u * 1.5, z * 1.3, o, 'slate'); if (z > hh - .06) set(o, 'cyan', .55); return; }
      if (kind === 'rock') { Pat.column(u, z, c, o, 'slate', .28, { base: .3, cap: .15 }); const k = Math.floor(z / .55), b = (fr(z / .55) - .5) * 2, a = Pat.lat(c, o) * 4.5;
        if (z > .35 && z < hh - .2 && RUNES[Math.floor(hash(k, c.ix + c.iy * 7) * 6)](a, b)) set(o, 'glow', .55 + .3 * (.5 - Pat.lat(c, o))); return; }   // a rune pillar: glyphs stacked up it
      // mottled violet rock, slate laid in courses where it was built up, a rune now and then; cyan grass on the brow, cyan drips hanging
      if (vn(u * .35 + 4, z * .5 + c.ix * .1) > .56) { Pat.brick(u * 1.2, z * 1.4, o, 'slate'); o.s *= .9; } else mottle(u, z * 1.2, o, .3);
      const ru = Math.floor(u / 3.2), rh = hash(ru, c.ix * 5 + c.iy);
      if (rh > .7 && hh > 1.2) { const a = (fr(u / 3.2) - .5) * 3.2 / .4, b = (z - hh * .45) / .4; if (a * a + b * b < 1.3 && RUNES[Math.floor(hash(ru + 3, 9) * 6)](a, -b)) { set(o, 'glow', .7); return; } }
      const drip = hash(Math.floor(u * 9), c.ix + 3) > .6 ? .55 * hash(Math.floor(u * 9) + 1, c.iy) : 0, fringe = .1 + .08 * vn(u * 6, 2);
      if (z > hh - fringe) set(o, 'cyan', .45 + .4 * (z - hh + fringe) / fringe); else if (z > hh - fringe - drip && fr(u * 9) < .35) set(o, 'cyan', .4 + .3 * (z - (hh - fringe - drip)) / Math.max(.05, drip));
    },
    props: [
      { spr: 'prop_rg_pine', on: 'floor', near: 'wall', density: .012, r: .35 },
      { spr: 'prop_rg_pine', on: 'wall', density: .035, bake: true, minDist: 1, maxDist: 4 },
      { spr: 'prop_rg_shroom', on: 'floor', near: 'wall', density: .016, r: .3 },
      { spr: 'prop_rg_stone', on: 'floor', density: .006, r: .3 },
      { spr: 'prop_rg_frog', on: 'floor', near: 'wall', density: .004, r: .3 },
      { spr: 'prop_rg_dolmen', on: 'floor', density: .003, r: .5 },
    ],
    lights: { rock: ['#40f0e0', 36, .3, .6] },
    sparkle: { ramp: 'water', col: '#68f0e8', density: .012 },
    weather: { kind: 'mote', cols: ['#68f0e8', '#28c8c0', '#c8fff8'], rate: 4 },
    mini: { floor: '#3c2a46', path: '#44304e', wall: '#6c4e76', pit: '#080816' },
  });

  // ================================================================================================ THE DRAGON'S HOARD
  const coinField = (x, y) => vn(x * .16 + 2, y * .16 + 7) > .34;   // drifts of coin vs bare black rock (one big slow field; gold is the baseline, rock the outcrop)
  const coins = (x, y, o, base) => { const X = x * 6, Y = y * 6, ix = Math.floor(X), iy = Math.floor(Y); let best = 9, id = 0, ddx = 0, ddy = 0;   // overlapping coins, lit from the upper left
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = ix + i + .5 + (hash(ix + i, iy + j) - .5) * .7, cy = iy + j + .5 + (hash(ix + i + 9, iy + j + 4) - .5) * .7, dx = X - cx, dy = (Y - cy) * 1.3, d = dx * dx + dy * dy, z = hash(ix + i + 2, iy + j + 7);
      if (d < .3 && d - z * .2 < best) { best = d - z * .2; id = z; ddx = dx; ddy = dy; } }
    if (best > 8) { set(o, 'gold', base - .3); return; } const r = Math.sqrt(best + id * .2); set(o, 'gold', base + .15 * id - ddx * .25 - ddy * .2); if (r > .5) o.s -= .22; else if (r > .42) o.s += .1; if (o.hp > .985) set(o, 'gold', 1); };
  // black rock; only some of its seams glow (thin, dim), the rest are plain dark cracks
  const lavaRock = (x, y, o, base) => { vor(x * 1.2, y * 1.2, .9); set(o, 'lrock', base + .2 * V.id - V.dx * .3); if (V.e < .03 && V.id < .35) set(o, 'lava', .3 + .35 * (.03 - V.e) / .03); else if (V.e < .07) o.s -= .14; };
  LW.Themes.reg('hoard', { portal: '#ffd040',
    ramps: {
      gold: ['#3a2004', '#6a4008', '#a06a10', '#d0981c', '#f0c030', '#fce060', '#fff6b0'],
      lrock: ['#060404', '#0e0a08', '#18120e', '#241c16', '#30261e', '#3e3228'],
      lava: ['#5a0800', '#a01800', '#e04000', '#ff7a10', '#ffc040', '#fff0a0'],
      iron: ['#141414', '#24221e', '#3a362e', '#58524a', '#7a7266'],
      dark: ['#040202', '#080404', '#0e0806', '#140c08'] },
    emissive: ['lava'],
    ambient: '#f0d0a0', bg: '#040201', fogCol: '#2a1404', blend: .6, frontScale: .45, smooth: {},
    hgt: { wall: (x, y, c) => (coinField(x, y) ? 1.2 + .5 * vn(x * .6, y * .6) : 1.8 + .4 * vn(x * .5 + 3, y * .5)) * (.4 + .6 * Pat.edge(x, y, c, .55)),
      void: (x, y) => coinField(x, y) ? 1.4 + .5 * vn(x * .6, y * .6) : 2 + .4 * vn(x * .5 + 3, y * .5), low: () => .55, pit: () => -.35,
      rock: (x, y, c) => { const d = Math.hypot(x - c.ix - .5, y - c.iy - .5), R = .36; return d < R ? 2.1 * Math.pow(1 - d / R, .8) * (.8 + .4 * c.h) : 0; } },   // a twisted black stalagmite
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': if (coinField(x, y) && vn(x * .9, y * .9) > .2) coins(x, y, o, .55); else lavaRock(x, y, o, .35); break;
        case 'path': Pat.brick(x * 1.3, y * .9, o, 'gold'); o.s = o.s * .8 + .05; break;   // gilt brick
        case 'wall': case 'void': { const sl = Pat.slope(x, y); if (coinField(x, y)) coins(x, y, o, .3 + .35 * sl); else lavaRock(x, y, o, .15 + .3 * sl); if (kind === 'void') o.s *= .75; break; }
        case 'low': Pat.brick(x * 2, y, o, 'gold'); o.s += .05; break;
        case 'rock': set(o, 'lrock', clamp(.2 + .6 * Pat.slope(x, y) * .6, 0, 1)); break;
        case 'pit': Pat.lava(x, y, o, 'lava'); break;
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) {
      const hh = o.hh;
      if (kind === 'pit') { lavaRock(u, z * 1.4, o, .25); if (z > -.12) set(o, 'lava', .5 + (z + .12) * 3); return; }
      if (kind === 'low') { Pat.brick(u * 1.2, z * 1.2, o, 'gold'); return; }
      if (kind === 'rock') { set(o, 'lrock', .3 + .5 * (.5 - Pat.lat(c, o)) + (fr(u * 2.5 + z * 2.2) < .25 ? -.18 : 0)); if (z < .12) set(o, 'gold', .55); return; }   // spiral twist, coins round its foot
      if (coinField(o.x, o.y)) { coins(u, z * 1.3, o, .45); return; }
      lavaRock(u, z * 1.3, o, .25); if (z < .1) o.s *= .7;
    },
    props: [
      { spr: 'prop_hd_chest', on: 'floor', near: 'wall', density: .006, r: .4 },
      { spr: 'prop_hd_coins', on: 'floor', density: .02, r: 0 },
      { spr: ['prop_hd_crown', 'prop_hd_goblet'], on: 'floor', density: .012, r: .15 },
      { spr: 'prop_hd_idol', on: 'floor', near: 'wall', density: .003, r: .4 },
      { spr: 'prop_hd_stalag', on: 'void', density: .03, bake: true, minDist: 1, maxDist: 5 },
      { spr: ['prop_hd_coins', 'prop_hd_chest'], on: 'wall', density: .02, bake: true, minDist: 1, maxDist: 3 },
    ],
    lights: { pit: ['#ff6a20', 40, .35, .1] },
    fx: [{ kind: 'liquid', dir: 'flow', max: 360, emit: [{ p: 'streak', rate: 8, cols: ['#ffc040', '#fff0a0'], r: [1, 3], life: 1.4, speed: .8 }, { p: 'ember', rate: 4, cols: ['#ff7a10', '#ffd060'], life: 1.4, speed: 1 }] },
      { kind: 'chains', density: .014, cols: ['#6a4008', '#d0981c', '#fff6b0'], top: 3.8, len: [1.4, 2.6] }],
    sparkle: { ramp: 'gold', col: '#fffbe0', density: .008 },
    weather: { kind: 'ember', cols: ['#ff8a40', '#ffd060'], rate: 4 },
    mini: { floor: '#241c16', path: '#d0981c', wall: '#f0c030', pit: '#ff7a10' },
  });

  // ================================================================================================ THE JADE CLIFFS
  // CRAGS: the rock is a jumble of ANGULAR blocks. Each voronoi plate is a 4-faced pyramid (L1 distance -> flat facets, sharp ridges),
  // its own height, so the walls break up into pale pink stone points with dark seams between them, the tallest ones spires.
  // (heights use a 2x2 neighbourhood - the 4 feature points nearest the quadrant - which is ~2x cheaper than the full 3x3 and plenty
  //  with this jitter; the raymarch calls it a lot)
  const CR = { h: 0, id: 0, e: 0 };
  const crag = (x, y, base, amp) => { const S = .62, X = x * S, Y = y * S, ix = Math.floor(X), iy = Math.floor(Y), ox = X - ix < .5 ? -1 : 0, oy = Y - iy < .5 ? -1 : 0; let d1 = 9, d2 = 9, id = 0, dx = 0, dy = 0;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const PX = ix + ox + i, PY = iy + oy + j, cx = PX + .5 + (hash(PX, PY) - .5) * .8, cy = PY + .5 + (hash(PX + 17, PY + 31) - .5) * .8, d = (X - cx) * (X - cx) + (Y - cy) * (Y - cy);
      if (d < d1) { d2 = d1; d1 = d; id = hash(PX + 5, PY + 3); dx = X - cx; dy = Y - cy; } else if (d < d2) d2 = d; }
    CR.id = id; CR.e = Math.sqrt(d2) - Math.sqrt(d1);
    // a block: an angular L1 pyramid with its tip cut off (a flat top facet), tilted a little per block; the tallest few are sharp spires
    const tx = (hash(PXs(id), 1) - .5) * .5, k = Math.abs(dx) * (1.1 + .5 * id) + Math.abs(dy) * (1.5 - .4 * id) + dx * tx, spire = id > .9;
    const Hp = base + amp * (spire ? 1.5 + id : .3 + .9 * id * id), flat = spire ? .04 : .32 + .14 * id, sl = spire ? 6 : 4.2;
    CR.h = Math.max(base * .6, Hp - Math.max(0, k - flat) * sl); return CR.h; };
  const PXs = id => Math.floor(id * 977);
  // the raymarch asks for heights millions of times: the crag shape (base 1.2, amp .9) is position-only, so it is cached on a 1/8-tile
  // grid (filled lazily, shared by every jade zone) and read back bilinearly. ~3x faster bakes; the facets stay crisp at 4 px.
  const CQ = 8, CM = 172 * CQ + 2; let CC = null;
  const cg = (i, j) => { const k = j * CM + i; let v = CC[k]; if (v < 0) v = CC[k] = crag(i / CQ, j / CQ, 1.2, .9); return v; };
  const cragAt = (x, y) => { if (!CC) { CC = new Float32Array(CM * CM); CC.fill(-1); }
    const X = x * CQ, Y = y * CQ, ix = Math.floor(X), iy = Math.floor(Y); if (ix < 0 || iy < 0 || ix >= CM - 1 || iy >= CM - 1) return crag(x, y, 1.2, .9);
    const fx = X - ix, fy = Y - iy, a = cg(ix, iy), b = cg(ix + 1, iy), c = cg(ix, iy + 1), d = cg(ix + 1, iy + 1);
    return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy; };
  // the stone, as lit plates: a light top facet, dusty sides, near-black seams; moss tufts where the stone faces up
  const plate = (o, lit, id, e) => { set(o, 'crag', clamp(.4 + .62 * lit + .1 * id, .05, .98)); if (e < .05) set(o, 'crag', .08); else if (e < .1) o.s -= .12; };
  const mossTuft = (x, y, dens) => { const X = x * 2.4, Y = y * 2.4, ix = Math.floor(X), iy = Math.floor(Y); if (hash(ix * 7 + 1, iy * 3 + 5) > dens) return 0;
    const dx = X - ix - .5 - (hash(ix, iy + 9) - .5) * .4, dy = (Y - iy - .5) * 1.5; const d = dx * dx + dy * dy; return d < .07 ? (dx + dy < -.05 ? 2 : 1) : 0; };
  const fret = (a, b) => { const A = fr(a) * 4, B = fr(b) * 4, i = Math.floor(A), j = Math.floor(B); return (j === 0) || (i === 0 && j < 3) || (j === 2 && i < 3) || (i === 2 && j > 1 && j < 3); };   // a key-fret meander
  LW.Themes.reg('jade', { portal: '#ff9ac0',
    ramps: {
      crag: ['#2a1210', '#4a2420', '#6e3a32', '#925446', '#b4705e', '#d08e7c', '#e8b0a0', '#fcd8cc'],
      moss: ['#123a10', '#1e5a18', '#2e7e22', '#48a034', '#70c44c'],
      jade: ['#0c3a20', '#145a30', '#1e7a42', '#2e9a58', '#4cbc76', '#86e0a4'],
      blossom: ['#8a2058', '#c8508a', '#f090c0', '#ffd0e8'],
      pave: ['#4a2420', '#6e3a32', '#925446', '#b4705e', '#d08e7c', '#e8b0a0'],
      water: ['#141a5a', '#1c2888', '#2a3cb8', '#3c56dc', '#6a84f0', '#a0b8ff'],
      dark: ['#060303', '#0c0606', '#140a0a', '#1c0e0e'] },
    ambient: '#fff6f2', bg: '#060203', fogCol: '#2a1414', blend: .5, frontScale: .42, smooth: {}, elevTint: .05,
    hgt: { wall: (x, y, c) => (cragAt(x, y) + .1 * Math.min(3, c.dist)) * (.5 + .5 * Pat.edge(x, y, c, .5)), void: (x, y, c) => c.dist > 5 ? 1.6 : cragAt(x, y) + .25,   // (far void fades out: left flat, it halves the bake)
      low: () => .55, pit: () => -.4,
      rock: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5, k = Math.abs(u) + Math.abs(v) * 1.2; return k < .42 ? (2 + .8 * c.h) * (1 - k / .42) : 0; } },   // a stone point
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { vor(x * .9, y * .9, .9); plate(o, .55 + .15 * V.id - V.dx * .3 - V.dy * .15, V.id, V.e); const m = mossTuft(x, y, .07 + (c.dist <= 1 ? .1 : 0)); if (m) set(o, 'moss', m > 1 ? .8 : .45);   // the flat tops of the crags, worn smooth
          else if (hash(Math.floor(x * 9), Math.floor(y * 9)) > .985) set(o, 'blossom', .6 + .3 * o.hp); break; }   // fallen petals
        case 'path': { const a = fr(x * 1.2), b = fr(y * 1.2); if (a < .14 || b < .14) { set(o, 'jade', fret(x * 1.2 * 2, y * 1.2 * 2) ? .7 : .35); break; } set(o, 'pave', .55 + .15 * hash(Math.floor(x * 1.2), Math.floor(y * 1.2))); if (a > .9 || b > .9) o.s -= .15; break; }   // shrine paving, jade fret inlay between
        case 'wall': case 'void': { crag(x, y, 1, 1); const id = CR.id, e = CR.e * 1.6, sl = Pat.slope(x, y); plate(o, .12 + (sl - .5) * .85, id, e); const m = kind === 'wall' && sl > .85 ? mossTuft(x, y, .16) : 0; if (m) set(o, 'moss', m > 1 ? .75 : .4); if (kind === 'void') o.s *= .78; break; }
        case 'low': set(o, 'jade', .55); if (fr(x * 2) < .1 || fr(y * 2) < .1) o.s = .8; break;   // jade balustrade cap
        case 'rock': plate(o, (Pat.slope(x, y) - .5) * .9, c.h, 1); break;
        case 'pit': Pat.water(x, y, o, 'water'); if (o.hp > .985) set(o, 'water', 1); break;
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) {
      const hh = o.hh;
      if (kind === 'pit') { vor(u * 1.3, z * 1.8 + 3, .9); plate(o, .3 - V.dx * .3, V.id, V.e); return; }
      if (kind === 'low') { set(o, 'jade', fret(u * 1.6, z * 1.6 + .1) ? .6 : .25); if (z > hh - .07) set(o, 'jade', .8); return; }   // a jade fret screen
      // crag faces: the same angular plates, standing; lit from the left, shadowed at the foot. (Terrace cliffs use this too.)
      vor(u * 1.25, z * 1.7 + c.iy * .3, .95); plate(o, .38 + .3 * V.id - V.dx * .5 + (V.dy > 0 ? .12 : -.04) + .2 * (.5 - Pat.lat(c, o)) * (kind === 'rock' ? 1 : 0), V.id, V.e);
      if (z < .12) o.s *= .75; else if (kind !== 'rock' && V.dy > .22 && V.e > .1 && hash(Math.floor(u * 1.25 * 3), Math.floor(z * 5)) > .82) set(o, 'moss', .5);   // moss on the ledges
    },
    cliff: (u, z, c, o, stair) => { if (stair) { set(o, 'pave', .45 - fr(z * 6) * .2); if (fr(z * 6) > .8) set(o, 'jade', .6); return; }
      vor(u * 1.25, z * 1.7 + 11, .95); plate(o, .38 + .3 * V.id - V.dx * .5 + (V.dy > 0 ? .12 : -.04), V.id, V.e); if (V.dy > .22 && V.e > .1 && hash(Math.floor(u * 4), Math.floor(z * 5)) > .8) set(o, 'moss', .5); },
    props: [
      { spr: 'prop_jd_cherry', on: 'floor', near: 'wall', density: .012, r: .35 },
      { spr: 'prop_jd_cherry', on: 'wall', density: .03, bake: true, minDist: 1, maxDist: 4 },
      { spr: 'prop_jd_bamboo', on: 'floor', near: 'wall', density: .014, r: .3 },
      { spr: 'prop_jd_shrub', on: 'wall', density: .06, bake: true, minDist: 1, maxDist: 5 },
      { spr: 'prop_jd_shrub', on: 'floor', near: 'wall', density: .02, r: 0 },
      { spr: 'prop_jd_lantern', on: 'floor', near: 'wall', density: .006, r: .25 },
      { spr: 'prop_jd_lion', on: 'floor', near: 'wall', density: .0025, r: .35 },
    ],
    sparkle: { ramp: 'water', col: '#d0e0ff', density: .01 },
    weather: { kind: 'leaf', cols: ['#ffd0e8', '#f090c0', '#fff4f8'], rate: 5 },
    mini: { floor: '#d08e7c', path: '#925446', wall: '#e8b0a0', pit: '#2a3cb8' },
  });
})();
