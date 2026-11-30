// Lanternwitch — MAP-ONLY signature themes, batch 2a (js/data/maps.js SIGNATURES; templates js/data/mapdefs_signature.js):
//   belltower   THE BELLTOWER       terracotta brick, vines everywhere, brown checkered floors, little gold bells; the great bell (fx 'bell')
//   brickworks  THE BRICKWORKS      red brick of every size, grey riveted steel [/] blocks, thin steel columns, a canal of sloshing acid
//   bubbles     THE BUBBLE BASIN    heaps of blue + brown bubbles, gold tube walkways and pipes over a sea of violent blue/yellow foam
//   burialbog   THE BURIAL BOG      rickety boardwalks over black bog water, headstones, grey-green fog
//   sunquarry   THE SUN QUARRY      golden sandstone, grand columns (some broken), steel blocks, timber, torches, blue water
// Live effects (animated liquids, the bell, chains): js/zonefx.js via each theme's `fx`.
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, clamp = LW.clamp, fr = v => v - Math.floor(v);
  const set = (o, m, s) => { o.m = m; o.s = s; };
  const DARK = ['#04050a', '#08090f', '#0e1018', '#161a24'];

  // ================================================================================================ THE BELLTOWER
  // vine field: big patches of overgrowth (walls, floors near walls, tops)
  const vine = (x, y) => vn(x * .33 + 2.1, y * .33 + 5.3) * .7 + vn(x * 1.3 + 7, y * 1.3 + 1) * .3;
  // foliage: clumps of leaves (rounded cells, lit from the upper left), dark gaps between them, the brightest leaf tips in 'leaf'
  const leaves = (x, y, o, base) => { Pat.cobble(x * 2.6 + 3.1, y * 2.6 + 1.7, o, 'vine'); o.s = base + (o.s - .2) * .75; if (o.s > base + .52) set(o, 'leaf', .35 + (o.s - base - .52) * 2); };
  LW.Themes.reg('belltower', { portal: '#ffd060',
    ramps: {
      brick: ['#2a120c', '#4a2216', '#6e3622', '#945034', '#b86e4c', '#d48e6a', '#ecb48e'],
      mortar: ['#24160e', '#3e2a1c', '#5e4430', '#806248'],
      chkA: ['#2c1a0e', '#4a2e1a', '#6a4428', '#8a5c36', '#a8744a'], chkB: ['#140c06', '#24160c', '#382414', '#4e341e', '#62442a'],
      vine: ['#04120a', '#0a2410', '#123a16', '#1e541e', '#2e7024', '#448c2e'], leaf: ['#3a7a22', '#5aa034', '#82c44a', '#b6e46a'],
      gold: ['#3a2406', '#6e4a0e', '#a8781a', '#e0b030', '#f8dc70', '#fff6c0'],
      wood: ['#1a0e06', '#2e1a0c', '#4a2c14', '#68401e', '#86582a'],
      shaft: ['#020101', '#070403', '#0e0907', '#18100c', '#22180f'],
      dark: DARK },
    ambient: '#c0a898', bg: '#060403', fogCol: '#1c120a', blend: .3, frontScale: .35, smooth: {},
    hgt: { wall: (x, y, c) => 2.3 + (c.dist > 1 ? .25 * c.h : 0), void: () => 2.5, low: () => .55, pit: () => -.9,
      rock: (x, y, c) => Pat.pillar(x, y, c, .3, 2.1, .4) },
    top(kind, x, y, c, o) {
      const V = vine(x, y);
      switch (kind) {
        case 'floor': { Pat.tiles(x, y, o, 'chkA', 'chkB', 1); Pat.cracks(x, y, o, .5);   // the brown checkerboard
          if (V + (c.dist <= 1 ? .16 : 0) - (c.dist > 2 ? .1 : 0) > .66) leaves(x, y, o, .25); break; }
        case 'path': Pat.brick(x * 1.4 + (fr(y) < .5 ? 0 : .5), y * .9, o, 'brick'); o.s *= .85; if (V > .7) leaves(x, y, o, .2); break;
        case 'wall': if (c.dist <= 1) { Pat.flag(x, y, o, 'brick'); o.s *= .82; if (V > .52) leaves(x, y, o, .3); }
          else { set(o, 'shaft', .35 + .2 * vn(x * 2, y * 2)); if (V > .45) leaves(x, y, o, .12); } break;
        case 'low': Pat.brick(x * 2, y, o, 'brick'); if (V > .5) leaves(x, y, o, .35); break;
        case 'rock': { const u = x - c.ix - .5, v = y - c.iy - .5; if (u * u + v * v < .09) { set(o, 'mortar', .6 + .2 * (-u - v)); if (V > .5) leaves(x, y, o, .35); } else Pat.tiles(x, y, o, 'chkA', 'chkB', 1); break; }
        case 'pit': Pat.tiles(x * 1.6, y * 1.6, o, 'chkA', 'chkB', 1); o.s = o.s * .32 + .04; if (vn(x * 2.5, y * 2.5) > .72) set(o, 'shaft', .35); else if (o.hp > .993) set(o, 'gold', .7); break;   // the drop down the tower: the floor far below, dim checkers, a glint of fallen brass
        default: set(o, 'shaft', .3);
      }
    },
    side(kind, u, z, c, o) {
      const V = vine(o.x, o.y), hh = o.hh;
      if (kind === 'pit') { Pat.brick(u, z + 4, o, 'brick'); o.s *= .35 + .3 * (1 + z); return; }
      if (kind === 'rock') { Pat.brick(Math.atan2(o.y - c.iy - .5, o.x - c.ix - .5) * .6, z, o, 'brick'); o.s *= .7 + .3 * -LW.Pat.lat(c, o) * 2;
        if (vn(u * 4 + c.ix, z * 2) + V * .4 > .82) leaves(u, z * 3, o, .25); return; }
      if (kind === 'low') { Pat.brick(u, z, o, 'brick'); if (z > o.hh - .12 && V > .4) leaves(u, z * 4, o, .3); return; }
      Pat.brick(u, z, o, 'brick');
      // the belfry openings: tall round-headed louvred windows every 4 tiles (blind on the low walls)
      const pu = fr(u / 4) * 4, top = hh - .45, half = .55;
      if (hh > 1.6 && pu > 2 - half && pu < 2 + half && z > .75 && z < top) { const ar = top - (1 - Math.sqrt(Math.max(0, 1 - ((pu - 2) / half) ** 2))) * .5;
        if (z < ar) { set(o, 'shaft', .25); if (fr(z * 5) < .45) set(o, 'wood', .35 + .2 * (fr(z * 5) / .45)); o.raw = 1; if (pu - (2 - half) < .08 || (2 + half) - pu < .08) set(o, 'mortar', .6); }
        else if (z < ar + .09) set(o, 'brick', .9); }
      // vines hang from the top (curtains where the overgrowth field is thick) and creep up from the foot
      const hang = (.25 + 1.5 * vn(u * .9 + c.ix * 3.1, c.iy * .7 + 4)) * clamp((V - .38) * 3, 0, 1);
      if (z > hh - hang) { leaves(u * 1.3, z * 2.5, o, .2); if (z < hh - hang + .08) set(o, 'leaf', .55); }
      else if (z < .3 * vn(u * 1.7 + 3, 9) * clamp((V - .3) * 4, 0, 1)) leaves(u * 1.3, z * 2.5, o, .25);
    },
    props: [
      { spr: 'prop_bt_smallbell', on: 'floor', near: 'wall', density: .045, r: 0, fps: 0 },
      { spr: 'prop_bt_rope', on: 'floor', near: 'wall', density: .012, r: 0 },
      { spr: ['prop_bt_candles', 'prop_bt_bellpile'], on: 'floor', near: 'wall', density: .012, r: .3 },
      { spr: 'prop_bt_vinepot', on: 'floor', density: .008, r: .3 },
    ],
    fx: [{ kind: 'bell', landmark: 'bt_belfry', u: 3.5, v: 2.5, beam: [1.6, 5.4], z: 3.8, size: 2 }],
    weather: { kind: 'leaf', cols: ['#448c2e', '#82c44a', '#2e7024'], rate: 3 },
    mini: { floor: '#6a4428', path: '#945034', wall: '#b86e4c', pit: '#070403' },
  });

  // ================================================================================================ THE BRICKWORKS
  const steelBlock = (a, b, o, lit) => {   // a riveted steel [/] block face, a,b in 0..1 (b up)
    if (a < .07 || a > .93 || b < .07 || b > .93) return set(o, 'steel', .78 * lit);
    if ((a < .17 || a > .83) && (b < .17 || b > .83)) return set(o, 'steel', o.hp > .5 ? .95 : .55);
    if (Math.abs(a - b) < .07) return set(o, 'brick', .72);
    set(o, 'steel', (.42 + .1 * vn(a * 6, b * 6) + (o.hp - .5) * .12) * lit); };
  LW.Themes.reg('brickworks', { portal: '#ff7a40',
    ramps: {
      brick: ['#1c0404', '#3a0a08', '#5e1410', '#82201a', '#a83226', '#c84a34', '#e46a4a'],
      mortar: ['#2a2220', '#4a3e38', '#6e6058', '#958478'],
      steel: ['#12141a', '#22262e', '#363c46', '#4e5662', '#6c7682', '#909aa6', '#bcc4ce'],
      acid: ['#2e2410', '#4e4020', '#76643a', '#9e8a58', '#c2ae7a', '#dccc9a', '#f2e6c4'],
      soot: ['#080505', '#120c0a', '#1c1410', '#281c16'],
      dark: DARK },
    ambient: '#d8b8b0', bg: '#070404', fogCol: '#24140e', blend: 0, frontScale: .35, smooth: {},
    hgt: { wall: (x, y, c) => 2.2 + (c.dist > 1 ? .2 * c.h : 0), void: () => 2.3, low: () => .8, pit: () => -.35,
      rock: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5, d = u * u + v * v; return d < .02 ? 2.1 : d < .05 ? (Math.abs(u) < .2 && Math.abs(v) < .2 ? .28 : 0) : 0; } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { const big = hash(Math.floor(x / 4), Math.floor(y / 4)) < .5, k = big ? .6 : 1.1; Pat.brick(x * k, y * k * .9, o, 'brick'); o.s *= .72 + .2 * vn(x * .7, y * .7);
          o.s *= .8 + .2 * clamp((.74 - vn(x * 1.5 + 4, y * 1.5)) * 4, 0, 1); break; }   // grimy patches
        case 'path': { const a = fr((x + y) * 2.5), b = fr((x - y) * 2.5); set(o, 'steel', .42 + .08 * vn(x * 3, y * 3)); if (Math.abs(a - .5) < .12 && Math.abs(b - .5) < .12) o.s = .66;   // diamond plate
          const fx = x - c.ix, fy = y - c.iy; if (fx < .05 || fy < .05) o.s *= .6; break; }
        case 'wall': if (c.dist <= 1) { set(o, 'mortar', .55 + .15 * vn(x * 4, y * 4)); if (fr(x) < .06 || fr(y) < .06) o.s = .35; }
          else { set(o, 'steel', .3 + .14 * (fr(x * 3) < .5 ? 1 : 0)); if (fr(y / 3) < .05) set(o, 'soot', .4); } break;   // corrugated shed roofs
        case 'low': steelBlock(fr(x), fr(y), o, 1); break;
        case 'rock': { const u = x - c.ix - .5, v = y - c.iy - .5; if (u * u + v * v < .02) set(o, 'steel', .8); else if (Math.abs(u) < .2 && Math.abs(v) < .2) set(o, 'steel', .5); else Pat.brick(x, y, o, 'brick'); break; }
        case 'pit': Pat.water(x * .8, y * .8, o, 'acid'); o.s = .3 + o.s * .7; if (o.hp > .985) set(o, 'acid', 1); break;
        default: set(o, 'soot', .4);
      }
    },
    side(kind, u, z, c, o) {
      const hh = o.hh;
      if (kind === 'pit') { Pat.brick(u, z + 4, o, 'brick'); o.s *= .45; if (z > -.12) set(o, 'acid', .55); return; }
      if (kind === 'low') { steelBlock(fr(u), z / Math.max(.1, hh), o, 1); return; }
      if (kind === 'rock') { set(o, 'steel', .45 + .4 * -LW.Pat.lat(c, o) * 3); if (z > 1.9 || z < .3) set(o, 'steel', .7); return; }
      // a steel [/] column every 5 tiles, blocks stacked up it
      const pu = fr(u / 5) * 5; if (pu < .9) { steelBlock(pu / .9, fr(z / .9), o, 1); return; }
      // big bricks low, small bricks high, a band of soldier bricks between
      if (z < .95) Pat.brick(u * .55, z * .55, o, 'brick'); else if (z < 1.05) { set(o, 'brick', fr(u * 4) < .15 ? .4 : .7); } else Pat.brick(u, z, o, 'brick');
      // blind arcade: a round-headed recess between the columns, brick voussoirs round it
      const au = pu - 2.95, hw = 1.5, base = 1.15, top = hh - .25;
      if (hh > 1.7 && Math.abs(au) < hw + .12) { const ar = top - .65 + Math.sqrt(Math.max(0, 1 - (au / hw) ** 2)) * .65, rim = ar + .14;
        if (z > base && z < ar && Math.abs(au) < hw) { set(o, 'soot', .35 + .25 * (z - base) / (ar - base)); o.raw = 1; }
        else if (z > base && z < rim && z >= ar) set(o, 'brick', fr(Math.atan2(z - (top - .65), au) * 4) < .2 ? .45 : .82); }
      if (z < .06) set(o, 'soot', .4);
    },
    props: [
      { spr: ['prop_bw_bricks', 'prop_bw_barrow'], on: 'floor', near: 'wall', density: .016, r: .35 },
      { spr: 'prop_bw_valve', on: 'floor', near: 'wall', density: .008, r: .25 },
      { spr: 'prop_bw_lamp', on: 'floor', near: 'wall', density: .012, light: ['#ffb070', 40, .5] },
    ],
    fx: [{ kind: 'liquid', max: 520, emit: [
      { p: 'crest', rate: 9, cols: ['#dccc9a', '#fffaf0'], r: [1, 2.5], life: 1.3, speed: 1.5 },
      { p: 'fizz', rate: 14, cols: ['#fff8e0', '#f2e6c4'], life: .7, speed: 1.2 },
      { p: 'bubble', rate: 3, cols: ['#c2ae7a', '#fff4d0'], r: [1, 2], life: .8 } ] },
      { kind: 'chains', density: .016, cols: ['#22262e', '#6c7682', '#bcc4ce'], top: 3.6, len: [1.3, 2.3] }],
    railing: { over: ['pit'], style: 'rail', cols: ['#22262e', '#6c7682', '#bcc4ce'] },
    sparkle: { ramp: 'acid', col: '#fffaf0', density: .01 },
    weather: { kind: 'ash', cols: ['#3a2e2a', '#5a4a44', '#2a2220'], rate: 3 },
    mini: { floor: '#82201a', path: '#4e5662', wall: '#c84a34', pit: '#9e8a58' },
  });

  // ================================================================================================ THE BUBBLE BASIN
  // the bubble field: spheres on a half-tile jittered grid. -> { h, nx, ny, id } of the sphere on top at (x, y)
  const BB = { h: 0, nx: 0, ny: 0, id: 0 };
  const bubbleAt = (x, y, base) => { const gx = Math.floor(x * 2), gy = Math.floor(y * 2); let best = -1;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = gx + i, Y = gy + j, cx = (X + .5 + (hash(X, Y) - .5) * .5) / 2, cy = (Y + .5 + (hash(X + 31, Y + 7) - .5) * .5) / 2, r = .2 + .16 * hash(X + 5, Y + 11);
      const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy; if (d2 >= r * r) continue; const h = Math.sqrt(r * r - d2) * 1.5 + .14 * hash(X + 3, Y + 9); if (h > best) { best = h; BB.nx = dx / r; BB.ny = dy / r; BB.id = hash(X + 13, Y + 17); } }
    // the heap: one smooth envelope (the bubbles only bulge out of it; separate heights per bubble made organ pipes)
    const env = base * (.7 + .5 * vn(x * .5 + 3.3, y * .5 + 1.7));
    BB.h = env + (best < 0 ? 0 : best); if (best < 0) { BB.nx = 0; BB.ny = 0; BB.id = 0; } return BB.h; };
  const bubbleShade = (x, y, o, base, dim) => { bubbleAt(x, y, base); const n = BB, nz = Math.sqrt(Math.max(0, 1 - n.nx * n.nx - n.ny * n.ny)), L = clamp(.52 - n.nx * .42 - n.ny * .34 + nz * .2, .05, 1);
    const blue = n.id < clamp(.25 + vn(x * .09 + 3, y * .09 + 1) * .9, .1, .95); set(o, blue ? 'bblue' : 'bbrown', L * dim);
    if (n.nx < -.25 && n.ny < -.2 && n.nx > -.75 && n.ny > -.7 && o.hp > .35) set(o, blue ? 'bblue' : 'bbrown', 1); };   // the specular spot
  LW.Themes.reg('bubbles', { portal: '#f0d040',
    ramps: {
      bblue: ['#040a28', '#08164a', '#0e286c', '#183e94', '#2658bc', '#4480dc', '#80b4f4', '#d4ecff'],
      bbrown: ['#160a04', '#2e1608', '#4c2810', '#6e3e18', '#925822', '#b67a34', '#d8a45a', '#f4d49a'],
      gold: ['#281804', '#563806', '#865c0e', '#b4861a', '#dcae2e', '#f6d868', '#fff4c0'],
      foam: ['#040c34', '#0a1c58', '#163884', '#2a58ac', '#5284cc', '#c8a838', '#f0dc70', '#fff8c8'],
      dark: DARK },
    ambient: '#a8b8e0', bg: '#02040c', fogCol: '#0a1438', blend: 0, frontScale: .5,
    smooth: { wall: true, void: true, rock: true, low: true },
    hgt: { wall: (x, y, c) => bubbleAt(x, y, c.dist > 1 ? 1.1 : .8) * (.25 + .75 * Pat.edge(x, y, c)), void: (x, y) => bubbleAt(x, y, 1.2), pit: () => -.25,
      low: (x, y, c) => { const al = c.same & 5 ? 1 : c.same & 10 ? 2 : 0, u = x - c.ix - .5, v = y - c.iy - .5, ac = al === 1 ? v : al === 2 ? u : Math.hypot(u, v), R = .3; return Math.abs(ac) < R ? .14 + .4 * Math.sqrt(1 - (ac / R) ** 2) : 0; },
      rock: (x, y, c) => Pat.dome(x, y, c, .42, 1.3) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'wall': bubbleShade(x, y, o, c.dist > 1 ? 1.1 : .8, 1); break;
        case 'void': bubbleShade(x, y, o, 1.2, .7); break;
        case 'floor': { Pat.cobble(x * 1.4, y * 1.4, o, 'bbrown', 'bblue'); o.s *= .8; if (o.m === 'bblue') o.s = .3; if (o.hp > .9) set(o, 'bblue', .7); break; }
        case 'path': { const a = fr((x + y) * 1.6), b = fr((x - y) * 1.6); set(o, 'foam', .25 + .15 * vn(x * 5, y * 5));   // gold lattice grating over the foam
          if (a < .16 || b < .16) set(o, 'gold', a < .06 || b < .06 ? .82 : .55); const fx = x - c.ix, fy = y - c.iy, s = c.same; if ((fx < .1 && !(s & 1)) || (fy < .1 && !(s & 2)) || (fx > .9 && !(s & 4)) || (fy > .9 && !(s & 8))) set(o, 'gold', .7); break; }
        case 'low': { const al = c.same & 5 ? 1 : c.same & 10 ? 2 : 0, u = x - c.ix - .5, v = y - c.iy - .5, ac = al === 1 ? v : al === 2 ? u : Math.hypot(u, v), along = al === 1 ? x : al === 2 ? y : 0;
          set(o, 'gold', clamp(.88 - (ac / .3 + .35) ** 2 * .55, .15, 1)); if (al && fr(along * .7) < .05) o.s *= .55; if (Math.abs(ac + .1) < .03) set(o, 'gold', 1); break; }   // golden tubes with joints
        case 'rock': bubbleShade(x * 1.5, y * 1.5, o, 0, 1.1); break;
        case 'pit': { const X = x * 2.7, Y = y * 2.7, ix = Math.floor(X), iy = Math.floor(Y); let d1 = 9, k = 0, ox = 0, oy = 0, R = 1;   // foam: a crust of round bubbles of every size
          for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = ix + i + .5 + (hash(ix + i, iy + j) - .5) * .7, cy = iy + j + .5 + (hash(ix + i + 7, iy + j + 3) - .5) * .7, r = .32 + .3 * hash(ix + i + 3, iy + j + 9), d = Math.hypot(X - cx, Y - cy) / r;
            if (d < d1) { d1 = d; k = hash(ix + i + 11, iy + j + 5); ox = (X - cx) / r; oy = (Y - cy) / r; R = r; } }
          if (d1 > 1) { set(o, 'foam', .12); break; } const yel = k > .62, sh = clamp(.75 - ox * .3 - oy * .25 - d1 * d1 * .35, 0, 1);
          set(o, 'foam', yel ? .62 + .38 * sh : .18 + .45 * sh); if (d1 > .82) o.s *= .55; if (ox < -.2 && oy < -.15 && d1 < .55 && d1 > .25) o.s = yel ? 1 : .62; break; }
        default: set(o, 'dark', .3);
      }
    },
    side(kind, u, z, c, o) { if (kind === 'pit') { set(o, 'foam', .2 + .1 * vn(u * 3, z * 3)); return; } set(o, 'bblue', .3); },
    props: [
      { spr: ['prop_bb_stalk', 'prop_bb_stalk2'], on: 'floor', density: .03, r: .2 },
      { spr: 'prop_bb_lattice', on: 'floor', near: 'wall', density: .008, r: .4 },
      { spr: 'prop_bb_lamp', on: 'floor', density: .008, light: ['#f0d870', 40, .5] },
    ],
    fx: [{ kind: 'liquid', max: 800, emit: [
      { p: 'bubble', rate: 30, cols: ['#4480dc', '#80b4f4', '#dcae2e', '#f6d868', '#d4ecff'], r: [1.5, 3.5], life: .9, speed: 1.6 },
      { p: 'bubble', rate: 9, cols: ['#2658bc', '#f0dc70', '#fff8c8'], r: [3, 5.5], life: 1.4, speed: 1 },
      { p: 'fizz', rate: 16, cols: ['#d4ecff', '#fff4c0'], life: .6, speed: 1.4 } ] }],
    railing: { over: ['pit'], style: 'rail', cols: ['#563806', '#b4861a', '#f6d868'] },
    weather: { kind: 'spore', cols: ['#80b4f4', '#f6d868', '#d4ecff'], rate: 5 },
    mini: { floor: '#6e3e18', path: '#dcae2e', wall: '#2658bc', pit: '#2a58ac' },
  });

  // ================================================================================================ THE BURIAL BOG
  LW.Themes.reg('burialbog', { portal: '#8af0b0',
    ramps: {
      bog: ['#030605', '#070c09', '#0c140f', '#121e16', '#1a2a1e', '#243828', '#304832'],
      mud: ['#0e0b07', '#1a150d', '#272016', '#352c1e', '#463b28', '#584c34'],
      moss: ['#081206', '#10200c', '#1c3414', '#2c4c1e', '#40662a'],
      plank: ['#16110c', '#271e16', '#3a2e22', '#4e4030', '#665440', '#806c52', '#9a8668'],
      stone: ['#242a26', '#3a423c', '#545e56', '#707a70', '#8e988c', '#b0b8aa'],
      ghost: ['#0a3a2a', '#1a6a4a', '#40b080', '#a0f0c8', '#e8fff4'],
      dark: DARK },
    emissive: ['ghost'],
    ambient: '#8c9c94', bg: '#020403', fogCol: '#1a2a22', blend: .8, frontScale: .6, smooth: { wall: true, rock: false },
    fog: { col: '#8e9e8a', alpha: .46, base: .1, scale: 1.15, drift: [5, 1.4] },
    hgt: { wall: (x, y, c) => Pat.mound(x, y, c, .9 + .3 * Math.min(3, c.dist) / 3, .5), void: (x, y, c) => Pat.mound(x, y, c, .5, .6), low: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5; return Math.max(0, .34 - (u * u * 1.6 + v * v * 3.2)); },
      pit: () => -.25,
      rock: (x, y, c) => { const u = x - c.ix - .5 - (c.h2 - .5) * .2, v = y - c.iy - .5 - (c.h3 - .5) * .2, lean = (c.h - .5) * .5, uu = u - lean * .0, w = .2 + .08 * c.h2;   // a headstone (rounded top), on its little plinth
        if (Math.abs(uu) < w && Math.abs(v) < .07) return .55 + .35 * c.h3 + Math.sqrt(Math.max(0, w * w - uu * uu)) * .9;
        return Math.abs(u) < w + .07 && Math.abs(v) < .14 ? .08 : 0; } },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': Pat.dirt(x, y, o, 'mud'); if (vn(x * 1.1 + 3, y * 1.1) > .55) { set(o, 'moss', .3 + .5 * vn(x * 6, y * 6)); } if (o.hp > .93) set(o, 'moss', .9); break;
        case 'path': { const t = Pat.track(x, y, c), b = Math.floor(t.al * 2.6), f = fr(t.al * 2.6), k = hash(b, Math.floor(t.ac + 50) * 3 + 1);   // boards across the walkway
          if (f < .14 || k < .06) { Pat.water(x, y, o, 'bog'); o.s *= .5; break; }   // gaps + missing boards: the bog shows through
          set(o, 'plank', .38 + .3 * hash(b, 7) + .1 * vn(t.ac * 3, b) + (o.hp - .5) * .08); if (k < .12) o.s *= .6;   // a rotten one
          if (Math.abs(fr(t.ac * .5 + .5) - .5) > .44 && f > .3 && f < .45) set(o, 'stone', .7); break; }   // nails
        case 'wall': case 'void': set(o, 'mud', .3 * Pat.slope(x, y) + .1); if (vn(x * .9, y * .9) > .5) set(o, 'moss', .25 * Pat.slope(x, y) + .1 * vn(x * 5, y * 5)); if (kind === 'void') o.s *= .7; break;
        case 'low': set(o, 'mud', .35 + .25 * vn(x * 4, y * 4)); if (o.hp > .9) set(o, 'moss', .6); break;   // a grave mound
        case 'rock': { const u = x - c.ix - .5, v = y - c.iy - .5; if (Math.abs(v) < .08) { set(o, 'stone', .7); if (vn(x * 5, y * 5) > .6) set(o, 'moss', .55); } else Pat.dirt(x, y, o, 'mud'); break; }
        case 'pit': { Pat.water(x * .6, y * .6, o, 'bog'); o.s = .25 + o.s * .6; const dw = vn(x * .8 + 9, y * .8 + 2); if (dw > .6 && o.hp > .4 + (1 - dw) * 2) set(o, 'moss', .3 + .3 * o.hp); break; }   // duckweed
        default: set(o, 'dark', .3);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'rock') { set(o, 'stone', .5 + .2 * vn(u * 3, z * 3)); if (vn(u * 2.3 + 3, z * 4) > .62) set(o, 'moss', .45);   // engraved lines on the face
        if (o.f === 1 && Math.abs(fr(z * 6) - .5) < .08 && z > .3 && z < .8 && Math.abs(o.x - c.ix - .5) < .14) set(o, 'stone', .25); return; }
      if (kind === 'pit') { set(o, 'mud', .2); return; }
      Pat.dirt(u, z, o, 'mud'); o.s *= .8;
    },
    props: [
      { spr: ['prop_bog_tree', 'prop_bog_tree2'], on: 'floor', density: .03, r: .35 },
      { spr: 'prop_bog_cross', on: 'floor', density: .03, r: .2 },
      { spr: 'prop_bog_lantern', on: 'path', density: .014, r: 0, light: ['#60f0a0', 42, .55] },
      { spr: ['prop_bog_post', 'prop_bog_reeds'], on: 'pit', density: .01, r: 0 },
    ],
    fx: [{ kind: 'liquid', max: 260, emit: [
      { p: 'bubble', rate: 1.4, cols: ['#243828', '#3a4a30', '#5a6a46'], r: [1.5, 3], life: 2.2, speed: .35 },
      { p: 'gas', rate: .5, cols: ['#7a9a70', '#9ab890'], r: [3, 6], life: 3.2, speed: .5 },
      { p: 'glint', rate: .6, cols: ['#3a5a40', '#a0c8a8'], r: [1, 2], life: .9 } ] }],
    railing: { over: ['pit'], style: 'rope', cols: ['#271e16', '#5a4a34', '#806c52'] },
    weather: { kind: 'mote', cols: ['#80f0b0', '#c0ffd8'], rate: 2 },
    mini: { floor: '#352c1e', path: '#665440', wall: '#272016', pit: '#0c140f' },
  });

  // ================================================================================================ THE SUN QUARRY
  LW.Themes.reg('sunquarry', { portal: '#ffd070',
    ramps: {
      sstone: ['#2a1606', '#4a2a0c', '#704214', '#9a5e20', '#c27e30', '#e0a44a', '#f4ca78', '#fff0b4'],
      sand: ['#3a260c', '#5e4016', '#8a6224', '#b08838', '#d0ac56', '#ecd084', '#fae8b4'],
      wood: ['#1c0c04', '#361a08', '#56300e', '#784616', '#985e20', '#b87a30'],
      steel: ['#121418', '#262a32', '#3c424c', '#585f6a', '#7a8290', '#a4acb8'],
      water: ['#051844', '#0a2a76', '#1240a8', '#2a62d4', '#5a90f2', '#a4d2ff', '#e8f6ff'],
      dark: ['#0a0603', '#140c06', '#1e140a', '#2a1c10'] },
    ambient: '#f4dcb4', bg: '#0c0804', fogCol: '#3a2410', blend: .6, frontScale: .4, smooth: {}, elevTint: .06,
    hgt: { wall: (x, y, c) => 2.2 + (c.dist > 1 ? .3 * c.h : 0), void: () => 2.4, low: (x, y, c) => .5 + (fr((x + y) * 3) < .5 ? .04 : 0), pit: () => -.4,
      rock: (x, y, c) => { const u = x - c.ix - .5, v = y - c.iy - .5, d2 = u * u + v * v; if (d2 > .2) return Math.abs(u) < .47 && Math.abs(v) < .47 ? .34 : 0;   // the plinth
        const broken = c.h < .3; return d2 < .13 ? (broken ? 1.1 + 1.1 * c.h2 - .35 * vn(x * 9, y * 9) : 3.3) : .34 + .22 * (d2 < .165); } },   // a grand column (r .36), some broken
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { set(o, 'sand', .45 + .16 * Math.sin((x * .7 + y * .35) * 5 + vn(x * .8, y * .8) * 4) + .08 * vn(x * 4, y * 4) + (o.hp - .5) * .1); break; }   // rippled sand
        case 'path': Pat.flag(x, y, o, 'sstone'); o.s = o.s * .9 + .05; break;
        case 'wall': if (c.dist <= 1) { set(o, 'sstone', .65 + .1 * vn(x * 4, y * 4)); if (fr(x) < .05 || fr(y) < .05) o.s = .45; } else set(o, 'sand', .55 + .15 * vn(x * .6, y * .6) + .05 * Math.sin((x - y) * 3)); break;
        case 'low': Pat.planks(x * 1.2, y * 1.2, o, 'wood'); o.s += .1; break;
        case 'rock': { const u = x - c.ix - .5, v = y - c.iy - .5, d2 = u * u + v * v; if (d2 < .13) { set(o, 'sstone', c.h < .3 ? .45 + .3 * o.hp : .8); if (c.h >= .3 && Math.abs(Math.sqrt(d2) - .28) < .03) o.s = .55; } else Pat.flag(x, y, o, 'sstone'); break; }
        case 'pit': Pat.water(x, y, o, 'water'); o.s = .25 + o.s * .8; break;
        default: set(o, 'dark', .4);
      }
    },
    side(kind, u, z, c, o) {
      if (kind === 'pit') { Pat.brick(u * .5, z * .5 + 2, o, 'sstone'); o.s *= .55; if (z > -.1) set(o, 'water', .7); return; }
      if (kind === 'low') { set(o, 'wood', .35 + .25 * hash(Math.floor(z * 6), c.ix * 3 + c.iy) + (fr(u * .7) < .05 ? -.15 : 0)); if (fr(z * 6) < .18) o.s *= .6; return; }   // timber cribbing / plank stair risers
      if (kind === 'rock') { const a = Math.atan2(o.y - c.iy - .5, o.x - c.ix - .5); set(o, 'sstone', .5 + .35 * -Math.cos(a + .8) + (fr(a * 2.5) < .25 ? -.12 : 0));   // fluted shaft
        if (z < .36) set(o, 'sstone', .55); else if (z < .5) set(o, 'sstone', .75); else if (c.h >= .3 && z > 2.95) set(o, 'sstone', .85 - (z > 3.12 ? .25 : 0)); return; }
      // ashlar: big sandstone blocks, a carved meander band, the odd riveted steel block
      const bu = Math.floor(u / 1.2), bz = Math.floor(z / .6);
      if (hash(bu, bz * 7 + c.ix + c.iy * 3) < .07 && z < o.hh - .2) { const a = fr(u / 1.2), b = fr(z / .6); set(o, 'steel', a < .06 || a > .94 || b < .08 || b > .92 ? .75 : .42 + .1 * o.hp); if ((a < .14 || a > .86) && (b < .2 || b > .8)) o.s = .9; return; }
      Pat.brick(u * .55, z * .55, o, 'sstone'); o.s = o.s * .95 + .05 * vn(u * 9, z * 9);
      if (Math.abs(z - 1.25) < .1) { const m = fr(u * 1.5), q = Math.abs(z - 1.25) < .04; set(o, 'sstone', (m < .5) === q ? .4 : .75); }
      if (z < .08) set(o, 'sand', .5);
    },
    props: [
      { spr: 'prop_sq_torch', on: 'floor', near: 'wall', density: .018, light: ['#ffa040', 46, .6] },
      { spr: ['prop_sq_urn', 'prop_sq_urn2'], on: 'floor', near: 'wall', density: .018, r: .25 },
      { spr: 'prop_sq_scaffold', on: 'floor', near: 'wall', density: .008, r: .45 },
      { spr: 'prop_sq_drum', on: 'floor', density: .006, r: .35 },
    ],
    sparkle: { ramp: 'water', col: '#e8f6ff', density: .012 },
    weather: { kind: 'ash', cols: ['#d0ac56', '#ecd084', '#b08838'], rate: 4 },
    mini: { floor: '#b08838', path: '#c27e30', wall: '#e0a44a', pit: '#1240a8' },
  });
})();
