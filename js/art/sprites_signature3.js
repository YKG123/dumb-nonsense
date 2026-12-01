// Lanternwitch — MAP-ONLY signature areas, batch 3: props (themes js/art/themes_sig_{d,e,f}.js, templates js/data/mapdefs_signature3.js).
// Painter: js/art/paint.js (S / F char grids). Sprites face LEFT, light from the upper-left, 1px dark outline.
(function () {
  const LW = window.LW, { S } = LW.Paint;
  const one = (w, h, fn) => [S(w, h, fn)];
  const R = (id, frames, pal, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal }, extra || {}));
  // a blob of foliage: n random puffs round (cx, cy) inside rx/ry, shaded hi/mid/lo + a few highlight dots
  const puffs = (g, cx, cy, rx, ry, n, ch, seed) => { let s = seed || 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()); g.e(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, 2.2 + rnd() * 2.4, 1.8 + rnd() * 1.8, ch); } };

  // ================================================================ THE AMBERFALL BLUFFS (golden autumn on sandstone knolls)
  const AF = { k: '#1a1006', x: '#0a0603',
    Y: '#fff0a0', y: '#f8c840', Q: '#e8a020', q: '#b06a10', z: '#6a3a06',    // gold leaves
    G: '#b8b4b0', g: '#84807a', h: '#5a5650', d: '#36332e',                 // grey bark / stone
    S: '#f4e49a', s: '#cca848', t: '#8a6a28',                               // sandstone
    R: '#e83030', r: '#901818', B: '#3a5ae0', b: '#1a2a8a', I: '#9aa0aa', i: '#5a6068', j: '#30343a' };
  // a windswept tree: a crooked grey trunk, branches out to flat golden cloud-shelves (bonsai-like, as in the old picture books)
  R('prop_af_tree', one(40, 52, g => { g.l(19, 51, 18, 38, 'g', 'h').l(18, 38, 22, 28, 'g', 'h').l(22, 28, 17, 18, 'g', 'h').l(17, 18, 20, 9, 'g', 'h');
    g.l(21, 31, 31, 24, 'g', 'h').l(31, 24, 35, 22, 'h').l(18, 22, 8, 17, 'g', 'h').l(19, 40, 12, 36, 'h'); g.r(15, 49, 9, 3, 'ghd');
    [[20, 7, 9, 4], [9, 15, 8, 3.4], [32, 20, 7, 3], [12, 34, 5, 2.4], [27, 13, 6, 2.6]].forEach(([x, y, rx, ry], i) => puffs(g, x, y, rx, ry, 9, 'yQq', 7 + i * 13));
    g.d(19, 4, 'YY').d(8, 13, 'Y').d(31, 18, 'Y'); g.l(18, 44, 18, 30, 'G'); g.o('k'); }), AF);
  R('prop_af_bush', one(16, 22, g => { g.p([[8, 0], [14, 14], [12, 21], [3, 21], [1, 14]], 'q'); puffs(g, 8, 13, 5, 7, 10, 'yQq', 3); g.p([[8, 0], [10, 6], [6, 6]], 'Q'); g.d(6, 8, 'Y').d(5, 14, 'y'); g.o('k'); }), AF);
  R('prop_af_tower', one(22, 40, g => { g.r(2, 34, 18, 6, 'Ggh'); g.r(4, 12, 14, 23, 'Ggh'); for (let y = 14; y < 34; y += 4) g.l(5, y, 16, y, 'h'); for (let y = 14; y < 34; y += 8) g.px(10, y + 2, 'h').px(14, y + 6, 'h');
    g.r(2, 8, 18, 4, 'Ggh'); for (let x = 2; x < 20; x += 4) g.r(x, 5, 2, 3, 'Gg'); g.r(8, 17, 6, 10, 'bBb'.slice(0, 2)); g.r(9, 18, 4, 8, 'b'); g.px(10, 19, 'B');
    g.l(11, 4, 11, -6, 'd'); g.p([[11, -6], [17, -4], [11, -2]], 'R'); g.px(12, -5, 'r'); g.o('k'); }), AF);
  R('prop_af_steel', one(14, 26, g => { [0, 9, 18].forEach(y => { g.r(1, y, 12, 8, 'IiJ'.replace('J', 'j')); g.px(2, y + 1, 'I').px(11, y + 1, 'i').px(2, y + 6, 'i').px(11, y + 6, 'j'); g.l(4, y + 2, 9, y + 5, 'i'); }); g.o('k'); }), AF);
  R('prop_af_boat', one(26, 10, g => { g.p([[0, 2], [25, 2], [21, 8], [4, 8]], 'q'); g.l(0, 2, 25, 2, 'y').l(2, 4, 23, 4, 'Q').l(4, 6, 21, 6, 'z'); g.o('k'); }), AF);

  // ================================================================ THE BRASSWORKS (verdigris pipes, copper filigree)
  const BS = { k: '#06100e', x: '#020605',
    V: '#cce8d4', v: '#9cc4aa', w: '#6a9c84', W: '#467a66', u: '#2e5a4c', U: '#1e3e36',     // verdigris
    C: '#f0b468', c: '#d88a40', o: '#b86424', n: '#8a4214', m: '#5a2408',                   // copper
    T: '#245050', t: '#0c2628', Y: '#f8e070' };
  R('prop_bs_wheel', one(26, 30, g => { g.e(13, 13, 11, 11, 'coN'.replace('N', 'n')); g.e(13, 13, 8.5, 8.5, '.'.repeat(1)); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283;
      g.l(13, 13, 13 + Math.cos(a) * 12.5, 13 + Math.sin(a) * 12.5, i & 1 ? 'o' : 'c'); g.e(13 + Math.cos(a) * 12.5, 13 + Math.sin(a) * 12.5, 1.2, 1.2, 'C'); }
    g.e(13, 13, 3, 3, 'Con'); g.r(11, 24, 4, 6, 'wWu').r(7, 28, 12, 2, 'vwU'); g.o('k'); }), BS);
  R('prop_bs_anchor', one(24, 30, g => { g.r(11, 4, 3, 20, 'coN'.replace('N', 'n')); g.e(12, 3, 3.4, 3.4, 'co'); g.e(12, 3, 1.6, 1.6, '.'); g.r(6, 8, 13, 2, 'con');
    for (let a = 0; a <= 1; a += .05) { const x = 12 + Math.sin((a - .5) * 3) * 10, y = 26 - Math.cos((a - .5) * 3) * 5; g.e(x, y, 1.4, 1.4, 'c'); }
    g.p([[1, 19], [5, 22], [3, 24]], 'c').p([[23, 19], [19, 22], [21, 24]], 'o'); g.o('k'); }), BS);
  R('prop_bs_valve', one(16, 28, g => { g.r(5, 8, 6, 20, 'vwU'); [10, 17, 24].forEach(y => g.r(4, y, 8, 2, 'Vwu')); g.r(2, 25, 12, 3, 'vWU'); g.e(8, 5, 6, 2.4, 'cN'.replace('N', 'n')); g.l(8, 1, 8, 5, 'o'); g.r(7, 0, 3, 1, 'C'); g.o('k'); }), BS);
  R('prop_bs_gears', one(24, 18, g => { const gear = (x, y, r, ch) => { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; g.r(x + Math.cos(a) * r - 1, y + Math.sin(a) * r * .6 - 1, 2, 2, ch[1]); } g.e(x, y, r - .6, (r - .6) * .6, ch); g.e(x, y, 1.6, 1.1, 't'); };
    gear(8, 11, 6.5, 'wWu'); gear(17, 9, 5, 'vwU'); g.o('k'); }), BS);

  // ================================================================ THE CONFECTIONERY (sepia + strawberry)
  const CF = { k: '#1e0804', x: '#0c0302',
    C: '#ffe8dc', c: '#f4c4b0', p: '#e49a8a', P: '#c86a5e',                 // cream / pink frosting
    H: '#a0583a', h: '#7a3a22', D: '#562414', d: '#3a160a',                 // chocolate
    R: '#e83a3a', r: '#a8141a', s: '#5a0a0e', G: '#7ab04a', W: '#fff8f0', Y: '#f8d060', y: '#c89030' };
  R('prop_cf_lolly', one(16, 34, g => { g.l(8, 14, 8, 33, 'C').l(9, 14, 9, 33, 'c'); g.e(8, 7, 7, 7, 'Rr'.slice(0, 1)); for (let a = 0; a < 18; a += .12) { const rr = a * .36; if (rr < 6.6) g.px(8 + Math.cos(a) * rr, 7 + Math.sin(a) * rr, 'C'); } g.px(5, 4, 'W'); g.o('k'); }), CF);
  R('prop_cf_cane', one(14, 34, g => { for (let y = 8; y < 34; y++) { const red = ((y + 0) >> 1) % 3 === 0; g.r(4, y, 4, 1, red ? 'Rr' : 'Cc'); }
    for (let a = 0; a <= Math.PI; a += .06) { const x = 8 - Math.cos(a) * 4, y = 8 - Math.sin(a) * 6, red = Math.floor(a * 4) % 3 === 0; g.e(x, y, 2, 2, red ? 'R' : 'C'); } g.o('k'); }), CF);
  R('prop_cf_cone', one(16, 30, g => { g.p([[3, 13], [13, 13], [8, 29]], 'y'); for (let i = 0; i < 6; i++) { g.l(3 + i * 2, 13, 8, 29, 'Y'); } g.l(3, 13, 8, 29, 'y');
    g.e(8, 10, 7, 4, 'Ccp'); g.e(8, 6, 5.4, 3.4, 'Ccp'); g.e(8, 2.5, 3.2, 2.4, 'Cc'); g.l(10, 0, 13, -4, 'h', 'D'); g.d(3, 12, 'p p p p'); g.o('k'); }), CF);
  R('prop_cf_donut', one(22, 14, g => { g.e(11, 8, 10, 5.6, 'HhD'); g.e(11, 7, 9, 4.8, 'cpP'); g.e(11, 7, 3.2, 1.8, 'd'); [[5, 6, 'R'], [8, 4, 'G'], [14, 5, 'Y'], [16, 8, 'W'], [6, 9, 'Y'], [13, 10, 'R']].forEach(([x, y, c]) => g.px(x, y, c)); g.o('k'); }), CF);
  R('prop_cf_candy', one(22, 12, g => { g.p([[0, 1], [6, 5], [0, 10]], 'r').p([[21, 1], [15, 5], [21, 10]], 'r'); g.e(11, 6, 5.5, 5, 'R'); for (let a = 0; a < 12; a += .2) { const rr = a * .42; if (rr < 4.6) g.px(11 + Math.cos(a) * rr, 6 + Math.sin(a) * rr * .9, 'C'); } g.o('k'); }), CF);
  R('prop_cf_cake', one(22, 26, g => { g.r(2, 16, 18, 9, 'HhD'); g.r(2, 16, 18, 3, 'Ccp'); for (let x = 3; x < 20; x += 3) g.r(x, 19, 1, 2 + (x % 2), 'c'); g.r(5, 8, 12, 8, 'HhD'); g.r(5, 8, 12, 3, 'Ccp');
    for (let x = 6; x < 17; x += 3) g.r(x, 11, 1, 2, 'c'); [8, 11, 14].forEach(x => { g.r(x, 3, 1, 5, 'C'); g.px(x, 2, 'Y'); }); g.e(11, 7, 1.6, 1.4, 'Rr'); g.o('k'); }), CF, { flame: [{ x: -3, y: -24, size: .6 }, { x: 0, y: -24, size: .6 }, { x: 3, y: -24, size: .6 }], light: ['#ffc080', 30, .4] });

  // ================================================================ THE CELESTIAL TEMPLE (gold + violet)
  const CE = { k: '#140620', x: '#06020c',
    Y: '#fff6b0', y: '#f8d860', Q: '#e8a830', q: '#b06a18', z: '#6a3a0c',    // gold
    V: '#e070f0', v: '#a838d0', u: '#7020a0', U: '#401060', w: '#200838',    // violet
    W: '#fff8f0', r: '#c83a2a' };
  R('prop_ce_sun', one(30, 30, g => { for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, L = i & 1 ? 10 : 14; g.p([[15 + Math.cos(a - .18) * 7, 15 + Math.sin(a - .18) * 7], [15 + Math.cos(a) * L, 15 + Math.sin(a) * L], [15 + Math.cos(a + .18) * 7, 15 + Math.sin(a + .18) * 7]], i & 1 ? 'Q' : 'y'); }
    g.e(15, 15, 7.5, 7.5, 'yQq'); g.px(12, 13, 'z').px(18, 13, 'z').l(13, 18, 17, 18, 'q').px(11, 15, 'Q').px(19, 15, 'Q'); g.o('k'); }), CE, { glow: 'yYQ', light: ['#ffd060', 60, .45] });
  R('prop_ce_moon', one(22, 26, g => { g.e(11, 13, 10, 12, 'VvU'); g.e(15, 11, 8.5, 11, '.'); g.e(15, 11, 8.5, 11, '.'); g.px(7, 11, 'w').l(6, 17, 9, 18, 'U'); g.o('k'); }), CE);
  R('prop_ce_orb', one(26, 34, g => { g.r(9, 22, 8, 12, 'vuU'); g.r(7, 31, 12, 3, 'VvU'); for (let y = 23; y < 31; y += 2) g.l(10, y, 15, y, 'U'); g.e(13, 12, 8, 8, 'yQq'); g.e(13, 13, 13, 3, 'Q'); g.e(13, 12, 8, 2.2, 'y'); g.e(13, 10, 7.4, 5.6, 'yQq'); g.l(9, 9, 16, 14, 'z'); g.l(16, 7, 16, 14, 'q'); g.o('k'); }), CE);
  R('prop_ce_chandelier', one(22, 30, g => { g.l(11, 0, 11, 12, 'q'); g.e(11, 15, 9, 3, 'yQq'); [3, 8, 14, 19].forEach(x => { g.r(x, 9, 1, 5, 'W'); }); g.l(11, 16, 11, 24, 'Q'); g.e(11, 25, 2, 2, 'yQ'); g.o('k'); }), CE,
    { flame: [{ x: -8, y: -21, size: .6 }, { x: -3, y: -21, size: .6 }, { x: 3, y: -21, size: .6 }, { x: 8, y: -21, size: .6 }], light: ['#ffc870', 46, .5], z: 0 });
  R('prop_ce_star', one(16, 16, g => { const P = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 - 1.571, L = i & 1 ? 3.2 : 7.6; P.push([8 + Math.cos(a) * L, 8 + Math.sin(a) * L]); } g.p(P, 'Q'); g.p([P[9], P[0], [8, 8]], 'y').p([P[0], P[1], [8, 8]], 'y').p([P[8], P[9], [8, 8]], 'Y'); g.p([P[3], P[4], P[5], [8, 8]], 'u'); g.o('k'); }), CE, { glow: 'QyY' });

  // ================================================================ THE CIRCUIT BOARD
  const CB = { k: '#020a02', x: '#010401',
    G: '#7ad84a', g: '#3a9a2a', n: '#1e6a18', m: '#0e3a0c',                 // board green
    S: '#d0d4d8', s: '#8a9098', t: '#545a62', u: '#2a2e34',                 // steel
    B: '#4a7af0', b: '#1e3aa0', Y: '#f8d860', y: '#b08a20', C: '#c8ecff', K: '#141418', L: '#60ff80' };
  R('prop_cb_chip', one(18, 12, g => { g.r(2, 2, 14, 8, 'tK'.replace('t', 'u')); g.r(3, 3, 12, 6, 'K'); g.px(4, 4, 's'); for (let x = 3; x < 16; x += 2) { g.px(x, 0, 'S').px(x, 1, 's').px(x, 10, 's').px(x, 11, 't'); } g.l(6, 6, 12, 6, 'u'); g.o('k'); }), CB);
  R('prop_cb_cap', one(10, 22, g => { g.r(1, 3, 8, 16, 'BbB'.slice(0, 2)); g.r(1, 3, 2, 16, 'B'); g.r(1, 3, 8, 16, 'Bb'); g.e(5, 3, 4, 1.6, 'Ss'); g.l(3, 5, 3, 17, 'C'); g.r(2, 19, 1, 3, 's').r(6, 19, 1, 3, 's'); g.o('k'); }), CB);
  R('prop_cb_terminal', one(22, 22, g => { g.r(2, 2, 18, 13, 'Sst'); g.r(4, 4, 14, 9, 'u'); g.r(5, 5, 12, 7, 'm'); for (let y = 6; y < 12; y += 2) g.l(6, y, 6 + ((y * 7) % 9), y, 'L'); g.r(8, 15, 6, 2, 'st'); g.r(3, 17, 16, 4, 'Sst'); g.l(5, 18, 16, 18, 't'); g.o('k'); }), CB, { glow: 'L', light: ['#60ff80', 30, .35] });
  R('prop_cb_plug', one(22, 14, g => { g.r(8, 2, 12, 10, 'Sst'); g.r(2, 4, 7, 2, 'S').r(2, 8, 7, 2, 's'); g.r(18, 4, 4, 6, 'tu'); g.l(10, 4, 10, 10, 't').l(13, 4, 13, 10, 't'); g.o('k'); }), CB);
  R('prop_cb_battery', one(10, 24, g => { g.r(1, 3, 8, 20, 'Sst'); g.r(1, 3, 8, 6, 'gn'); g.r(3, 1, 4, 2, 'st'); g.p([[5, 11], [3, 16], [5, 16], [4, 21], [7, 14], [5, 14], [6, 11]], 'y'); g.o('k'); }), CB);

  // ================================================================ THE DEEP FREEZER (teal steel, pipes, frost)
  const FZ = { k: '#04100e', x: '#020806',
    S: '#e4f4f4', s: '#a8c8c8', t: '#6e9494', u: '#3e6262', U: '#203838',   // steel
    W: '#ffffff', w: '#d8f0f4', i: '#9ad4e0', R: '#f04848', r: '#a01c1c', Y: '#f8d860' };
  R('prop_fz_tanks', one(22, 30, g => { [[2, 6], [11, 2]].forEach(([x, y]) => { g.r(x, y + 4, 8, 26 - y, 'stu'); g.e(x + 4, y + 4, 4, 3, 'Ss'); g.r(x + 3, y, 2, 3, 'tu'); g.r(x + 1, y - 1, 6, 1, 'R'); g.l(x + 2, y + 7, x + 2, 27, 'S'); g.r(x, y + 12, 8, 1, 'u'); }); g.o('k'); }), FZ);
  R('prop_fz_snow', one(24, 14, g => { g.e(12, 10, 11, 5, 'Wwi'); g.e(7, 7, 6, 4, 'Ww'); g.e(16, 8, 5, 4, 'Wwi'); g.e(10, 5, 3.6, 3, 'W'); g.o('k'); }), FZ);
  R('prop_fz_fan', one(20, 20, g => { g.r(1, 1, 18, 18, 'stu'); g.e(10, 10, 7.5, 7.5, 'U'); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; g.l(10, 10, 10 + Math.cos(a) * 7, 10 + Math.sin(a) * 7, 't'); g.l(10, 10, 10 + Math.cos(a + .25) * 6, 10 + Math.sin(a + .25) * 6, 'u'); } g.e(10, 10, 2, 2, 'st'); g.px(2, 2, 'S').px(17, 2, 'S'); g.o('k'); }), FZ);
  R('prop_fz_crate', one(18, 18, g => { g.r(1, 2, 16, 15, 'iwi'.slice(0, 1) + 'ti'.slice(0, 1) + 'u'); g.r(2, 3, 14, 13, 'i'); g.l(2, 3, 15, 15, 'w').l(15, 3, 2, 15, 'w'); g.r(1, 1, 16, 2, 'Ww'); g.l(3, 1, 3, 5, 'W'); g.o('k'); }), FZ);
  R('prop_fz_icicle', one(8, 22, g => { g.p([[0, 0], [7, 0], [4, 21]], 'i'); g.l(2, 1, 4, 18, 'w').l(1, 0, 6, 0, 'W'); g.o('k'); }), FZ);

  // ================================================================ THE GRIM UNDERGROWTH (moss + blood)
  const UG = { k: '#060a06', x: '#020302',
    M: '#a8c098', m: '#7a9a6e', n: '#4e6e48', N: '#2e4430', o: '#1a2a1c',    // moss
    B: '#5a5e50', b: '#3a3e34', d: '#22261e',                               // bark
    R: '#ff3a2a', r: '#c01810', q: '#6a0a08', S: '#d8dcc8', s: '#9aa08c', t: '#5e6456', W: '#fff4f0' };
  R('prop_ug_tree', one(44, 52, g => { g.l(20, 51, 21, 36, 'b', 'd').l(21, 36, 15, 26, 'b', 'd').l(15, 26, 19, 16, 'b', 'd').l(21, 34, 32, 24, 'b', 'd').l(32, 24, 36, 16, 'b', 'd').l(16, 22, 6, 18, 'b', 'd');
    g.l(21, 37, 22, 31, 'r').l(16, 25, 18, 19, 'r').l(31, 25, 34, 19, 'r').l(9, 19, 13, 21, 'q'); g.r(15, 48, 12, 4, 'bd');
    [[19, 12, 10, 4.5], [7, 15, 6, 3.6], [35, 13, 8, 4], [27, 20, 6, 3]].forEach(([x, y, rx, ry], i) => { puffs(g, x, y, rx, ry, 10, 'Mmn', 3 + i * 17); for (let k = 0; k < rx; k += 2.3) g.l(x - rx + 1 + k * 2, y + ry * .4, x - rx + 1 + k * 2 + (k & 1), y + ry + 3 + ((k * 7) % 5), 'n'); });
    g.o('k'); }), UG);
  R('prop_ug_gargoyle', one(26, 34, g => { g.r(5, 26, 16, 8, 'mnN'); g.r(3, 24, 20, 3, 'Mmn'); g.p([[2, 4], [8, 10], [6, 18], [2, 12]], 'n').p([[24, 4], [18, 10], [20, 18], [24, 12]], 'N');
    g.e(13, 18, 6, 6, 'mnN'); g.e(13, 9, 5, 4.6, 'Mmn'); g.p([[8, 6], [6, 0], [10, 5]], 'm').p([[18, 6], [20, 0], [16, 5]], 'n'); g.px(11, 9, 'R').px(15, 9, 'R'); g.l(11, 12, 15, 12, 'o'); g.r(10, 22, 2, 3, 'n').r(15, 22, 2, 3, 'N'); g.o('k'); }), UG);
  R('prop_ug_skulls', one(22, 14, g => { const sk = (x, y, s) => { g.e(x, y, 3.4 * s, 3 * s, 'Sst'); g.r(x - 2 * s, y + 2 * s, 4 * s, 2 * s, 'st'); g.px(x - 1.2 * s, y, 'x').px(x + 1.2 * s, y, 'x'); };
    sk(6, 9, 1); sk(15, 10, 1); sk(11, 5, 1.1); g.o('k'); }), UG);
  R('prop_ug_toad', one(12, 12, g => { g.r(5, 6, 2, 6, 'S'); g.e(6, 5, 5.5, 3.6, 'Rrq'); g.px(3, 3, 'W').px(7, 2, 'W').px(9, 5, 'W').px(4, 6, 'W'); g.o('k'); }), UG);
  R('prop_ug_cattail', one(14, 26, g => { [[3, 6], [7, 2], [11, 8]].forEach(([x, y], i) => { g.l(x, 25, x + (i - 1), y, 'n'); g.r(x + (i - 1) - 1, y, 2, 5, 'bd'); }); g.l(2, 25, 0, 14, 'm').l(12, 25, 13, 16, 'N'); g.o('k'); }), UG);

  // ================================================================ THE RUNIC GROTTO (purple stone, cyan glow)
  const RG = { k: '#0c0412', x: '#040108',
    C: '#c8fff8', c: '#40f0e0', e: '#18b0a8', E: '#0c6a6a',                 // cyan
    P: '#a088a8', p: '#7a6284', q: '#544060', Q: '#36283e', d: '#22182a',    // purple stone
    B: '#5a3a3a', b: '#3a2424' };
  R('prop_rg_pine', one(26, 52, g => { g.r(11, 36, 4, 16, 'qQ'); g.l(12, 44, 6, 50, 'Q').l(14, 44, 20, 50, 'Q'); for (let i = 0; i < 6; i++) { const y = 4 + i * 6, w = 4 + i * 1.8; g.p([[13, y - 4], [13 + w, y + 6], [13 - w, y + 6]], 'e'); for (let x = -w; x < w; x += 2) g.l(13 + x, y + 6, 13 + x * .7, y + 2, x < 0 ? 'c' : 'E'); }
    g.p([[13, -2], [15, 3], [11, 3]], 'c'); g.o('k'); }), RG);
  R('prop_rg_shroom', one(22, 26, g => { g.r(9, 12, 4, 14, 'pq'); g.p([[11, 0], [21, 12], [1, 12]], 'e'); g.p([[11, 0], [11, 12], [1, 12]], 'c'); g.r(1, 11, 20, 2, 'E'); for (let x = 3; x < 20; x += 3) g.l(11, 2, x, 11, 'E'); g.o('k'); }), RG, { glow: 'c' });
  R('prop_rg_stone', one(14, 26, g => { g.p([[2, 25], [1, 6], [5, 1], [10, 1], [13, 7], [12, 25]], 'p'); g.p([[2, 25], [1, 6], [5, 1], [6, 25]], 'P'); g.p([[10, 1], [13, 7], [12, 25], [10, 25]], 'q');
    g.e(7, 12, 3, 3, 'c').e(7, 12, 1.6, 1.6, 'p'); g.l(7, 15, 7, 20, 'c').l(5, 18, 9, 18, 'c'); g.o('k'); }), RG, { glow: 'c', light: ['#40f0e0', 26, .35] });
  R('prop_rg_frog', one(18, 14, g => { g.e(9, 9, 7, 4.6, 'ceE'); g.e(5, 5, 3, 2.6, 'ce'); g.e(12, 5, 2.6, 2.4, 'ce'); g.px(4, 4, 'd').px(12, 4, 'd'); g.r(1, 11, 5, 2, 'e').r(12, 11, 5, 2, 'E'); [[6, 9], [10, 7], [13, 10]].forEach(([x, y]) => g.px(x, y, 'E')); g.o('k'); }), RG, { glow: 'c' });
  R('prop_rg_dolmen', one(22, 18, g => { g.r(2, 6, 5, 12, 'pqQ'); g.r(15, 6, 5, 12, 'pqQ'); g.r(0, 2, 22, 5, 'Ppq'); g.px(5, 4, 'c').px(9, 4, 'c').px(13, 4, 'c'); g.o('k'); }), RG);

  // ================================================================ THE DRAGON'S HOARD (gold + lava rock)
  const HD = { k: '#120802', x: '#060301',
    Y: '#fff6b0', y: '#f8d850', Q: '#e0a820', q: '#a8701a', z: '#5a3a08',    // gold
    K: '#3a3430', j: '#24201e', J: '#141210', L: '#ff8a20', l: '#c03a10',    // black rock, lava
    W: '#7a5a3a', w: '#4a3420', h: '#2a1a10', R: '#e83030', r: '#8a1010', G: '#40d070', B: '#4080f0' };
  R('prop_hd_chest', one(24, 20, g => { g.r(1, 8, 22, 12, 'WwH'.replace('H', 'h')); g.e(12, 8, 11, 6, 'Ww'); g.r(1, 8, 22, 2, 'Qq'); g.r(1, 2, 2, 18, 'Qq').r(21, 2, 2, 18, 'Qq'); g.r(10, 9, 4, 5, 'yQ'); g.px(11, 11, 'z'); g.l(4, 14, 20, 14, 'h'); g.o('k'); }), HD);
  R('prop_hd_coins', one(26, 14, g => { g.e(13, 10, 12, 4, 'yQq'); g.e(10, 7, 7, 3.6, 'yQq'); g.e(16, 6, 5, 3, 'yQ'); for (let i = 0; i < 18; i++) g.px(3 + (i * 7) % 21, 5 + (i * 5) % 9, i % 3 ? 'Y' : 'q'); g.o('k'); }), HD);
  R('prop_hd_crown', one(18, 12, g => { g.r(2, 6, 14, 5, 'yQq'); g.p([[2, 6], [2, 0], [6, 5]], 'Q').p([[7, 6], [9, -1], [11, 6]], 'y').p([[12, 5], [16, 0], [16, 6]], 'q'); g.px(9, 8, 'R').px(5, 8, 'G').px(13, 8, 'B'); g.o('k'); }), HD);
  R('prop_hd_goblet', one(12, 18, g => { g.e(6, 4, 5, 4, 'yQq'); g.r(1, 0, 10, 2, 'Y'); g.r(5, 8, 2, 7, 'Qq'); g.e(6, 16, 4.6, 1.6, 'yQq'); g.px(6, 4, 'R'); g.o('k'); }), HD);
  R('prop_hd_idol', one(26, 34, g => { g.r(4, 26, 18, 8, 'yQq'); g.e(13, 16, 9, 9, 'yQq'); g.p([[4, 12], [0, 0], [8, 9]], 'Q').p([[22, 12], [26, 0], [18, 9]], 'q'); g.p([[8, 18], [13, 28], [18, 18]], 'Q');
    g.p([[7, 13], [11, 15], [7, 15]], 'R').p([[19, 13], [15, 15], [19, 15]], 'R'); g.l(10, 22, 16, 22, 'z'); g.px(10, 24, 'Y').px(16, 24, 'Y'); g.o('k'); }), HD, { light: ['#ffc040', 40, .35] });
  R('prop_hd_stalag', one(14, 34, g => { g.p([[7, 0], [12, 33], [2, 33]], 'K'); g.p([[7, 0], [7, 33], [2, 33]], 'j'); for (let y = 4; y < 33; y += 5) g.l(4 + y * .1, y, 10 - y * .05, y + 3, 'J'); g.o('k'); }), HD);

  // ================================================================ THE JADE CLIFFS (pink crags, cherry blossom, jade shrines)
  const JD = { k: '#1c0a0a', x: '#0a0404',
    P: '#ffd8d0', p: '#f0b0a0', o: '#d08a7c', O: '#a8665c', n: '#74423c',    // pink crag
    F: '#ffd0e8', f: '#f090c0', e: '#c8508a', E: '#8a2058',                 // blossom
    B: '#6a4430', b: '#4a2c1c', G: '#9ae070', g: '#5ab038', h: '#2e7020', H: '#184a12',   // bark, jade/moss
    R: '#e84040', r: '#9a1818', Y: '#f8d860', W: '#fff8f0', T: '#c89080', t: '#8a5a4c' };
  R('prop_jd_cherry', one(40, 46, g => { g.l(20, 45, 19, 32, 'B', 'b').l(19, 32, 12, 22, 'B', 'b').l(19, 32, 27, 20, 'B', 'b').l(12, 22, 6, 16, 'b').l(27, 20, 33, 13, 'b').l(20, 28, 20, 14, 'b'); g.r(15, 43, 10, 3, 'Bb');
    [[10, 14, 8, 5], [29, 11, 8, 5], [20, 9, 7, 5], [5, 20, 4, 3], [34, 18, 4, 3]].forEach(([x, y, rx, ry], i) => puffs(g, x, y, rx, ry, 12, 'Ffe', 11 + i * 7));
    for (let i = 0; i < 24; i++) g.px(3 + (i * 13) % 34, 4 + (i * 7) % 18, i % 4 ? 'E' : 'W'); g.o('k'); }), JD);
  R('prop_jd_lion', one(20, 26, g => { g.r(2, 20, 16, 6, 'Ggh'); g.r(1, 18, 18, 2, 'GgH'.slice(0, 2)); g.e(9, 13, 6, 6, 'Ggh'); g.e(10, 6, 5.5, 5, 'Ggh'); for (let i = 0; i < 7; i++) g.e(5 + i * 1.6, 2 + (i & 1), 1.6, 1.6, 'g');
    g.px(8, 5, 'H').px(12, 5, 'H').l(8, 9, 12, 9, 'H'); g.e(15, 16, 2.6, 2.6, 'gh'); g.r(4, 16, 3, 3, 'h'); g.o('k'); }), JD);
  R('prop_jd_lantern', one(16, 30, g => { g.r(5, 22, 6, 8, 'pon'.replace('n', 'O')); g.r(3, 28, 10, 2, 'po'); g.r(4, 12, 8, 9, 'RrR'.slice(0, 2)); g.r(6, 14, 4, 5, 'Y'); g.p([[0, 12], [8, 6], [16, 12]], 'o'); g.l(0, 12, 16, 12, 'n'); g.p([[3, 6], [8, 1], [13, 6]], 'O'); g.px(8, 0, 'Y'); g.o('k'); }), JD, { glow: 'Y', light: ['#ffb060', 34, .45] });
  R('prop_jd_bamboo', one(20, 44, g => { [[4, 2], [9, 0], [14, 6]].forEach(([x, y], i) => { for (let yy = y; yy < 44; yy++) g.r(x, yy, 3, 1, 'Ggh'); for (let yy = y + 5; yy < 44; yy += 7) g.r(x - 1, yy, 5, 1, 'h'); g.l(x + 1, y + 10, x + 6 - i * 4, y + 6, 'g').l(x + 6 - i * 4, y + 6, x + 8 - i * 5, y + 7, 'G'); }); g.o('k'); }), JD);
  R('prop_jd_shrub', one(16, 10, g => { puffs(g, 8, 6, 6, 3, 8, 'Ggh', 5); g.o('k'); }), JD);
  // the shrine pavilion (the jade landmark's deco): a two-tier pagoda roof of pink fish-scale tiles on four columns, a jade fret
  // frieze with the yin-yang roundel, two jade lions guarding a little red shrine inside
  R('prop_jd_pagoda', one(96, 112, g => {
    g.r(14, 44, 6, 62, 'pon'.replace('n', 'O')).r(76, 44, 6, 62, 'pon'.replace('n', 'O')); g.r(12, 42, 10, 3, 'po').r(74, 42, 10, 3, 'po'); g.r(12, 104, 10, 4, 'poO').r(74, 104, 10, 4, 'poO');
    g.r(20, 46, 56, 12, 'gh'); for (let x = 20; x < 76; x += 6) { g.l(x, 47, x + 3, 50, 'G').l(x + 3, 50, x, 53, 'G').l(x + 3, 50, x + 6, 47, 'H').l(x + 3, 50, x + 6, 53, 'H'); } g.r(20, 46, 56, 1, 'G').r(20, 57, 56, 1, 'H');
    g.e(48, 52, 5, 5, 'P'); g.e(48, 52, 5, 5, 'P'); g.p([[48, 47], [53, 52], [48, 57]], 'n'); g.e(48, 49.5, 1.2, 1.2, 'n').e(48, 54.5, 1.2, 1.2, 'P');
    // the jade lions + the little red shrine
    g.r(26, 94, 14, 10, 'Ggh').e(33, 86, 6, 6, 'Ggh').e(33, 80, 5, 5, 'Ggh'); g.px(31, 79, 'H').px(35, 79, 'H'); g.r(56, 94, 14, 10, 'Ggh').e(63, 86, 6, 6, 'Ggh').e(63, 80, 5, 5, 'Ggh'); g.px(61, 79, 'H').px(65, 79, 'H');
    g.r(42, 90, 12, 14, 'Rr'); g.r(45, 94, 6, 10, 'x'); g.p([[38, 90], [48, 82], [58, 90]], 'p'); g.l(38, 90, 58, 90, 'O'); g.p([[42, 82], [48, 76], [54, 82]], 'o'); g.px(48, 75, 'Y'); g.px(40, 92, 'Y').px(56, 92, 'Y');
    // the roofs: fish-scale tiles, eaves curling up at the corners
    const roof = (y0, y1, x0, x1, inset) => { for (let y = y0; y <= y1; y++) { const t = (y - y0) / (y1 - y0), a = x0 + inset * (1 - t), b = x1 - inset * (1 - t);
        for (let x = Math.floor(a); x <= b; x++) { const r = Math.floor((y - y0) / 3), fx = ((x - a + (r & 1) * 2.5) % 5 + 5) % 5, fy = (y - y0) % 3; g.px(x, y, fy === 2 || (fy === 1 && (fx < .8 || fx > 4.2)) ? 'O' : fx < 2.5 ? 'p' : 'o'); } }
      g.p([[x0 - 6, y1 - 3], [x0 + 2, y1], [x0 - 2, y1 + 3]], 'o').p([[x1 + 6, y1 - 3], [x1 - 2, y1], [x1 + 2, y1 + 3]], 'O'); g.r(x0, y1 + 1, x1 - x0, 2, 'nO'); };
    roof(0, 16, 24, 72, 12); g.r(28, 18, 40, 8, 'pO'); for (let x = 30; x < 66; x += 5) g.l(x, 19, x + 2, 24, 'g'); roof(26, 40, 4, 92, 18); g.r(46, -4, 4, 4, 'Yy'.replace('y', 'Y'));
    g.o('k'); }), JD, { light: ['#ffb070', 60, .35] });
  R('prop_jd_minipagoda', one(30, 40, g => { g.r(9, 26, 12, 14, 'Rr'); g.r(12, 30, 6, 10, 'x'); g.r(4, 38, 22, 2, 'po'); g.p([[0, 26], [15, 16], [30, 26]], 'p'); g.l(0, 26, 30, 26, 'O').p([[-2, 24], [3, 26], [0, 28]], 'o').p([[32, 24], [27, 26], [30, 28]], 'O');
    g.r(10, 12, 10, 5, 'Rr'); g.p([[4, 12], [15, 4], [26, 12]], 'o'); g.l(4, 12, 26, 12, 'O'); g.px(15, 3, 'Y').px(15, 2, 'Y'); g.px(8, 30, 'Y').px(22, 30, 'Y'); g.o('k'); }), JD, { light: ['#ff9050', 30, .35] });

  // ================================================================ THE BLOOMVINE TANGLE (lush green vines, pink flowers, pearls)
  const BV = { k: '#061204', x: '#020601',
    G: '#c8f080', g: '#8ad048', h: '#4aa02a', H: '#2a6a1a', d: '#163a0e',    // vine green
    F: '#fff0f8', f: '#f8b8d8', e: '#d85098', E: '#8a1a5a', Y: '#e8f070', y: '#a8b830', W: '#ffffff', w: '#d8d0e0', r: '#e05030' };
  R('prop_bv_daisy', one(18, 40, g => { g.l(9, 14, 8, 39, 'h', 'H'); g.p([[8, 30], [2, 24], [7, 26]], 'g').p([[9, 24], [16, 18], [11, 23]], 'h'); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; g.e(9 + Math.cos(a) * 4.5, 8 + Math.sin(a) * 3, 2, 1.6, i < 5 ? 'Ff' : 'fe'); }
    g.e(9, 8, 2.4, 2, 'Yy'); g.l(9, 3, 9, -1, 'H'); g.px(9, -2, 'r'); g.o('k'); }), BV);
  R('prop_bv_lily', one(18, 16, g => { g.p([[9, 0], [12, 8], [9, 14], [6, 8]], 'f'); g.p([[0, 6], [8, 9], [9, 14], [3, 12]], 'e').p([[18, 6], [10, 9], [9, 14], [15, 12]], 'E'); g.p([[9, 0], [9, 14], [6, 8]], 'F'); g.e(9, 14, 7, 2, 'gh'); g.o('k'); }), BV);
  R('prop_bv_fern', one(22, 20, g => { for (let k = 0; k < 5; k++) { const a = -2.6 + k * .55; let x = 11, y = 19; for (let s = 0; s < 14; s++) { x += Math.cos(a + s * .05) * 1; y += Math.sin(a + s * .05) * 1; g.px(x, y, k & 1 ? 'h' : 'g'); if (s % 3 === 1) g.px(x - Math.sin(a) * 1.5, y + Math.cos(a) * 1.5, 'H'); } } g.o('k'); }), BV);
  R('prop_bv_pearls', one(10, 34, g => { for (let y = 0; y < 34; y += 3) g.e(5 + Math.sin(y * .3) * 2, y + 1, 1.3, 1.3, 'Ww'); g.e(5, 30, 2.4, 2.4, 'fe'); g.o('k'); }), BV);

  // ================================================================ THE MOSAIC TERRACES (blue-green tesserae in gold frames)
  const MS = { k: '#140c04', x: '#060402',
    Y: '#ffe8a0', y: '#e8c060', Q: '#c89838', q: '#8a6020', z: '#4a3010',    // gilt sandstone
    B: '#6ab0ff', b: '#3060d0', n: '#1e3a90', G: '#40c090', g: '#1a7a5a', W: '#e8f4ff', R: '#c84028' };
  R('prop_ms_amphora', one(16, 28, g => { g.e(8, 16, 7, 9, 'yQq'); g.r(5, 3, 6, 6, 'Qq'); g.r(4, 2, 8, 2, 'y'); g.l(3, 5, 1, 9, 'q').l(1, 9, 3, 12, 'q').l(13, 5, 15, 9, 'q').l(15, 9, 13, 12, 'q');
    for (let x = 2; x < 15; x += 3) { g.l(x, 15, x + 1.5, 13, 'g').l(x + 1.5, 13, x + 3, 15, 'G'); } g.r(5, 25, 6, 2, 'qz'); g.o('k'); }), MS);
  R('prop_ms_urn', one(14, 20, g => { g.e(7, 11, 6, 7, 'yQq'); g.r(4, 1, 6, 4, 'Qq'); g.r(3, 0, 8, 1, 'y'); g.l(1, 9, 13, 9, 'b').l(1, 11, 13, 11, 'B'); g.r(4, 17, 6, 3, 'qz'); g.o('k'); }), MS);
  R('prop_ms_broken', one(22, 12, g => { g.p([[1, 11], [3, 4], [8, 2], [10, 11]], 'Q'); g.p([[13, 11], [14, 6], [20, 5], [21, 11]], 'q'); g.l(3, 7, 9, 6, 'b').l(14, 8, 20, 8, 'G'); g.e(17, 3, 3, 1.6, 'yQ'); g.o('k'); }), MS);
  R('prop_ms_arch', one(28, 30, g => { g.r(0, 6, 5, 24, 'yQq').r(23, 6, 5, 24, 'yQq'); g.r(0, 0, 28, 7, 'yQq'); for (let i = 0; i < 6; i++) g.p([[6 + i * 3, 30], [8 + i * 2, 12 - Math.abs(i - 2.5) * 2], [10 + i * 2, 30]], i & 1 ? 'b' : 'n');
    g.e(14, 13, 8, 7, '.'); for (let x = 1; x < 27; x += 4) g.p([[x, 2], [x + 2, 0], [x + 4, 2], [x + 2, 4]], x % 8 < 4 ? 'B' : 'G'); g.o('k'); }), MS);

  // ================================================================ THE MARBLE PALACE (white marble, gold veins, maroon brick)
  const PL = { k: '#1a0a08', x: '#080303',
    W: '#fffcf2', w: '#ece6d4', v: '#cfc6ae', V: '#a89e86', Y: '#f8d070', y: '#c09030',   // marble, gilt
    M: '#b84a3a', m: '#8a2a24', n: '#5a1614', B: '#3a7ae0', G: '#3ab060' };
  R('prop_pl_column', one(16, 46, g => { g.r(2, 40, 12, 6, 'wvV'); g.r(4, 8, 8, 32, 'wvV'); g.r(5, 8, 2, 32, 'W'); for (let x = 6; x < 12; x += 2) g.l(x, 9, x, 38, 'v'); g.r(1, 4, 14, 4, 'wvV'); g.e(2, 5, 2.2, 2.2, 'wv').e(14, 5, 2.2, 2.2, 'vV'); g.r(1, 2, 14, 2, 'Yy'); g.o('k'); }), PL);
  R('prop_pl_bust', one(14, 26, g => { g.r(3, 16, 8, 10, 'wvV'); g.r(1, 24, 12, 2, 'Yy'); g.e(7, 14, 6, 3, 'wv'); g.e(7, 7, 4, 5, 'Wwv'); g.px(6, 6, 'V').px(9, 6, 'V'); for (let i = 0; i < 5; i++) g.px(4 + i * 1.5, 2 + (i & 1), 'G'); g.o('k'); }), PL);
  R('prop_pl_portal', one(22, 32, g => { g.r(2, 8, 18, 24, 'Ww'); g.e(11, 9, 9, 8, 'Ww'); g.r(5, 10, 12, 22, 'B'); g.e(11, 10, 6, 5, 'B'); g.r(5, 24, 12, 8, 'G'); g.p([[6, 19], [10, 17], [15, 20], [10, 21]], 'W'); g.px(3, 14, 'M').px(18, 14, 'M').px(3, 15, 'm').px(18, 15, 'm'); g.r(0, 30, 22, 2, 'Yy'); g.o('k'); }), PL, { glow: 'BG', light: ['#80b8ff', 40, .35] });
  R('prop_pl_vase', one(14, 22, g => { g.e(7, 13, 6, 7, 'Wwv'); g.r(4, 2, 6, 5, 'wv'); g.r(3, 1, 8, 1, 'Y'); g.l(1, 12, 13, 12, 'y'); g.e(7, 20, 4, 1.4, 'Yy'); g.p([[5, 8], [3, 4], [6, 6]], 'G').p([[9, 8], [11, 3], [8, 6]], 'G'); g.o('k'); }), PL);

  // ================================================================ THE RUST HEAP (scrap metal, burning drums)
  const RH = { k: '#0c0806', x: '#040302',
    S: '#c8c0cc', s: '#968c9c', t: '#6a6070', u: '#443c48', U: '#2a242e',   // grey scrap
    O: '#f0a050', o: '#c87028', n: '#8a4418', m: '#4a2410', Y: '#f8e060', y: '#b0a030', K: '#1a1418' };
  R('prop_rh_drum', one(16, 22, g => { g.r(1, 3, 14, 19, 'stU'.replace('U', 'u')); g.e(8, 3, 7, 2.4, 'tu'); g.e(8, 3, 5.4, 1.6, 'K'); [8, 15].forEach(y => g.r(1, y, 14, 1, 'Ss')); g.r(3, 10, 4, 4, 'on'); g.px(10, 17, 'o').px(12, 6, 'n'); g.o('k'); }), RH,
    { flame: { x: 0, y: -21, size: 1.3 }, light: ['#ff9040', 54, .6] });
  R('prop_rh_heap', one(28, 18, g => { g.p([[0, 17], [6, 6], [12, 2], [18, 5], [27, 17]], 't'); [[4, 12, 'S'], [9, 7, 'o'], [15, 5, 's'], [19, 10, 'n'], [12, 13, 'u'], [23, 14, 's']].forEach(([x, y, c]) => g.r(x, y, 4, 3, c + 'u'));
    g.l(6, 15, 14, 9, 'S').l(16, 15, 22, 9, 'o'); g.e(9, 11, 2.4, 2.4, 'Ss'); g.o('k'); }), RH);
  R('prop_rh_sign', one(14, 30, g => { g.r(6, 10, 2, 20, 'tu'); g.r(1, 2, 12, 10, 'Yy'); for (let i = -1; i < 4; i++) for (let y = 2; y < 12; y++) { const x = 1 + i * 4 + (11 - y); if (x >= 1 && x < 13) g.px(x, y, 'K').px(x + 1 < 13 ? x + 1 : x, y, 'K'); } g.px(3, 5, 'n').px(9, 8, 'o'); g.o('k'); }), RH);
  R('prop_rh_crane', one(30, 40, g => { g.r(2, 34, 10, 6, 'onm'); g.l(7, 34, 26, 4, 'o', 'n'); g.l(7, 34, 26, 4, 'n'); g.l(26, 4, 26, 20, 't'); g.e(26, 22, 3, 2, 'stu'); g.l(4, 30, 10, 26, 'S'); g.r(3, 28, 7, 5, 'onm'); g.px(5, 29, 'Y'); g.o('k'); }), RH);

  // ================================================================ THE BAMBOO FOREST
  const BA = { k: '#061006', x: '#020602',
    G: '#c8f088', g: '#8ad050', h: '#58a838', H: '#347a24', d: '#1c4a14',    // culm green
    Y: '#e8e0a0', y: '#b8b068', L: '#a0d860', l: '#5a9a34', B: '#7a5a3a', b: '#4a3420', S: '#b0aca0', s: '#7a766c', t: '#4a4842', R: '#d83030' };
  // a clump of culms with leaf sprays (in-bounds props: thin, so they do not hide much)
  R('prop_ba_clump', one(24, 62, g => { [[4, 6, 'H'], [9, 0, 'h'], [14, 4, 'H'], [18, 10, 'h']].forEach(([x, y, c], i) => { for (let yy = y; yy < 62; yy++) g.r(x, yy, 3, 1, i & 1 ? 'Ghd'.slice(1) : 'ghd'.slice(0, 2)); for (let yy = y + 4 + i * 2; yy < 60; yy += 9) g.r(x - 1, yy, 5, 1, 'd').r(x, yy - 1, 3, 1, 'G');
      for (let k = 0; k < 3; k++) { const yy = y + 6 + k * 13 + i * 3, s = (i + k) & 1 ? 1 : -1; g.l(x + 1, yy, x + 1 + s * 7, yy - 4, 'l').l(x + 1 + s * 3, yy - 2, x + 1 + s * 8, yy - 1, 'L'); } }); g.o('k'); }), BA);
  R('prop_ba_shoots', one(16, 16, g => { [[3, 6], [8, 2], [12, 7]].forEach(([x, y]) => { g.p([[x, y], [x + 2, 15], [x - 2, 15]], 'h'); g.l(x, y, x, 15, 'g'); g.p([[x - 2, 15], [x + 2, 15], [x, 11]], 'B'); }); g.o('k'); }), BA);
  R('prop_ba_lantern', one(14, 30, g => { g.r(4, 20, 6, 10, 'Sst'); g.r(1, 28, 12, 2, 'st'); g.r(3, 11, 8, 8, 'Sst'); g.r(5, 13, 4, 4, 'Y'); g.p([[0, 11], [7, 5], [14, 11]], 's'); g.px(7, 4, 's'); g.o('k'); }), BA, { glow: 'Y', light: ['#ffd080', 30, .4] });
  R('prop_ba_stump', one(14, 12, g => { [[2, 4], [6, 1], [10, 5]].forEach(([x, y]) => { g.r(x, y, 3, 12 - y, 'yYb'.slice(0, 2)); g.r(x, y, 3, 1, 'Y'); }); g.o('k'); }), BA);
  R('prop_ba_leaves', one(26, 12, g => { for (let i = 0; i < 9; i++) { const x = 2 + i * 2.6, y = 6 + Math.sin(i * 1.7) * 3, s = i & 1 ? 1 : -1; g.l(x, y, x + 5, y + s * 2, i % 3 ? 'L' : 'l').l(x + 1, y + 1, x + 5, y + 1 + s * 2, 'l'); } g.o('k'); }), BA);
})();
