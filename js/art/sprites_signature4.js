// Lanternwitch — MAP-ONLY signature areas, batch 4: props (themes js/art/themes_sig_{g,h}.js). Painter: js/art/paint.js.
// Sprites face LEFT, light from the upper-left, 1px dark outline.
(function () {
  const LW = window.LW, { S, F } = LW.Paint;
  const one = (w, h, fn) => [S(w, h, fn)];
  const R = (id, frames, pal, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal }, extra || {}));

  // ================================================================ THE GRAND CONCOURSE
  const CC = { k: '#0a0c10', x: '#040506',
    S: '#e0e6ec', s: '#a0a8b0', t: '#6a7078', u: '#3c4048',          // steel
    W: '#8a6a44', w: '#5a4228', v: '#3a2a18',                        // wood slats
    G: '#52b85a', g: '#2a8a34', n: '#145a20',                        // line green
    A: '#ffd070', a: '#ff9a30', b: '#4a2a08', N: '#0c1638', B: '#a8c0f0', Y: '#ffd030', y: '#a07800', L: '#fff8e0', l: '#ffe8a0' };
  R('prop_cc_bench', one(26, 14, g => { g.r(1, 4, 24, 3, 'WWv'); g.r(1, 8, 24, 2, 'Wwv'); g.l(1, 5, 24, 5, 'w'); g.r(3, 10, 2, 4, 'stu'); g.r(21, 10, 2, 4, 'stu'); g.r(3, 0, 2, 5, 'stu'); g.r(21, 0, 2, 5, 'stu'); g.r(2, 0, 22, 1, 'S'); g.o('k'); }), CC);
  R('prop_cc_bin', one(10, 14, g => { g.r(1, 2, 8, 12, 'Ggn'); g.r(0, 0, 10, 3, 'Sst'); g.l(2, 5, 2, 12, 'n'); g.l(5, 5, 5, 12, 'n'); g.r(3, 1, 4, 1, 'x'); g.o('k'); }), CC);
  // a departure board on two posts: amber dot-matrix lines on black
  R('prop_cc_board', one(30, 34, g => { g.r(4, 16, 2, 18, 'stu'); g.r(24, 16, 2, 18, 'stu'); g.r(0, 0, 30, 17, 'stu'); g.r(1, 1, 28, 15, 'x');
    for (let r = 0; r < 4; r++) for (let x = 2; x < 28; x++) if ((x * 7 + r * 13) % 5 > 1 && !(x > 12 && x < 15)) g.px(x, 3 + r * 3, r === 0 ? 'A' : 'a'); g.r(1, 0, 28, 1, 'S'); g.o('k'); }), CC);
  R('prop_cc_ticket', one(16, 26, g => { g.r(1, 0, 14, 26, 'Sst'); g.r(3, 2, 10, 7, 'N'); g.r(4, 3, 8, 5, 'B'); g.px(5, 4, 'L').px(6, 4, 'L'); g.r(4, 11, 8, 3, 'u'); g.r(5, 12, 6, 1, 'x'); g.r(3, 16, 4, 4, 'Ggn'); g.r(9, 16, 4, 4, 'Yyb'); g.r(4, 22, 8, 2, 'x'); g.o('k'); }), CC);
  R('prop_cc_lamp', one(8, 38, g => { g.r(3, 6, 2, 32, 'stu'); g.r(0, 0, 8, 6, 'Sst'); g.r(1, 4, 6, 2, 'L'); g.r(2, 36, 4, 2, 'tu'); g.o('k'); }), CC, { glow: true });

  // ================================================================ SUBSPACE
  R('prop_ss_shard', one(8, 18, g => { g.p([[4, 0], [8, 10], [5, 18], [2, 17], [0, 8]], 'b'); g.p([[4, 0], [5, 9], [2, 17], [0, 8]], 'a'); g.l(4, 1, 4, 16, 'c'); g.px(3, 4, 'd'); g.o('k'); }),
    { k: '#000000', a: '#10161e', b: '#0a0e14', c: '#2aa89a', d: '#6ae0d0' });

  // ================================================================ THE TIME RIFT
  const TR = { k: '#000000', V: '#cc88ec', v: '#7a2aa0', A: '#ffd870', a: '#d07a10', L: '#fff4dc', l: '#d0b088', R: '#c83838', s: '#fff0b0', d: '#06040c' };
  R('prop_tr_hourglass', one(12, 20, g => { g.r(0, 0, 12, 2, 'V'); g.r(0, 18, 12, 2, 'a'); g.p([[1, 2], [11, 2], [7, 9], [7, 11], [11, 18], [1, 18], [5, 11], [5, 9]], 'L'); g.p([[2, 3], [10, 3], [6, 8]], 'd'); g.p([[3, 17], [9, 17], [6, 13]], 'A'); g.px(6, 10, 'A').px(6, 12, 'A'); g.o('k'); }), TR, { glow: true });
  R('prop_tr_clock', one(16, 22, g => { g.r(7, 14, 2, 8, 'l'); g.e(8, 8, 7.5, 7.5, 'L'); g.e(8, 8, 6, 6, 'd'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.px(8 + Math.cos(a) * 5, 8 + Math.sin(a) * 5, i % 3 ? 'v' : 'A'); } g.l(8, 8, 8, 4, 'A').l(8, 8, 11, 9, 'R'); g.o('k'); }), TR, { glow: true });

  // ================================================================ THE PALACE OF MIRRORS
  const MP = { k: '#0a0a1a', F: '#eeecff', f: '#c8c6ee', h: '#9c9ad0', m: '#7270aa', n: '#4e4c84', G: '#f6faff', g: '#d8e4f4', q: '#b2c2dc', r: '#8698b6', s: '#5a6a88', C: '#fff4d0', c: '#ffd890' };
  R('prop_mp_cheval', one(18, 40, g => { g.l(3, 39, 6, 26, 'n').l(15, 39, 12, 26, 'n'); g.r(1, 38, 16, 2, 'hmn'); g.e(9, 15, 8, 14, 'fhm'); g.e(9, 15, 6.5, 12.5, 'q'); g.e(9, 15, 5.5, 11.5, 'r');
    g.p([[5, 6], [8, 5], [4, 20]], 'g').p([[11, 8], [12, 9], [7, 25], [6, 24]], 'q'); g.px(6, 8, 'G').px(7, 9, 'G'); g.px(9, 0, 'F'); g.o('k'); }), MP);
  R('prop_mp_shards', one(18, 8, g => { g.p([[0, 6], [4, 2], [6, 7]], 'q'); g.p([[7, 7], [10, 1], [12, 6]], 'g'); g.p([[13, 7], [16, 4], [18, 7]], 'r'); g.px(9, 2, 'G').px(4, 3, 'G'); }), MP);
  R('prop_mp_candel', one(16, 24, g => { g.r(7, 6, 2, 16, 'fhm'); g.r(4, 21, 8, 3, 'fhm'); g.l(2, 9, 14, 9, 'h'); g.r(1, 5, 2, 4, 'F'); g.r(13, 5, 2, 4, 'F'); g.r(7, 2, 2, 4, 'F'); g.px(2, 4, 'C').px(14, 4, 'C').px(8, 1, 'C'); g.o('k'); }), MP);

  // ================================================================ RGB
  const RG = { k: '#020010', C: '#e0ffff', c: '#5ce8f0', d: '#1488a0', R: '#ff4060', G: '#40ff80', B: '#4080ff' };
  R('prop_rg_node', one(12, 20, g => { g.l(6, 8, 6, 20, 'd'); g.l(2, 20, 6, 14, 'd').l(10, 20, 6, 14, 'd'); g.e(6, 5, 5, 5, 'Ccd'); g.px(4, 4, 'C').px(5, 3, 'C'); g.o('k'); }), RG, { glow: true });
  R('prop_rg_coil', one(14, 18, g => { for (let i = 0; i < 6; i++) { g.l(1, 2 + i * 3, 13, 2 + i * 3, ['R', 'G', 'B'][i % 3]); } g.r(5, 0, 4, 18, 'cd'); g.o('k'); }), RG, { glow: true });

  // ================================================================ VAPORWAVE (small ground props; the big floating art is js/zonefx_vapor.js)
  const VW = { k: '#1a0628', P: '#ff70ff', p: '#e040f0', q: '#a020c0', T: '#5a1a8a', M: '#fff0fc', m: '#d8b8d4', n: '#a682ac', o: '#7a5682', K: '#0a0410', W: '#ffffff', c: '#60e0d0', b: '#4a5ae0', r: '#ff60c0' };
  R('prop_vw_palm', one(30, 48, g => { g.l(15, 47, 14, 30, 'q', 'T').l(14, 30, 16, 16, 'q', 'T'); for (let y = 20; y < 47; y += 3) g.l(13, y, 16, y, 'T');
    [[-1, -.2], [1, -.25], [-1, .35], [1, .3], [0, -1], [-.7, -.8], [.7, -.8]].forEach(([dx, dy]) => { for (let i = 0; i < 13; i++) { const x = 16 + dx * i, y = 15 + dy * i + (Math.abs(dx) * i * i) * .06; g.px(x, y, 'P').px(x, y + 1, 'p'); if (i > 3 && i % 2) g.px(x + dy, y + 2, 'p'); } });
    g.e(16, 15, 2, 2, 'P'); }), VW);
  R('prop_vw_bust', one(20, 30, g => { g.r(4, 25, 12, 5, 'mno'); g.p([[1, 25], [3, 19], [8, 17], [12, 17], [17, 19], [19, 25]], 'n'); g.p([[2, 24], [4, 19], [8, 18], [11, 18], [10, 24]], 'm');
    g.r(7, 12, 6, 7, 'mn'); g.e(10, 8, 6, 7.5, 'Mmn'); g.p([[4, 8], [2, 11], [4, 12]], 'm'); for (let i = 0; i < 9; i++) g.e(5 + i * 1.2, 2.2 + Math.abs(i - 4) * .5, 1.4, 1.2, 'Mn');
    g.r(2, 6, 16, 4, 'K'); g.d(4, 7, 'W.WW.W.WW').d(4, 8, '.WW.W.W.W'); g.o('k'); }), VW);
  R('prop_vw_column', one(14, 40, g => { g.r(0, 0, 14, 4, 'Mmn'); g.e(2, 3, 2, 2, 'Mn'); g.e(12, 3, 2, 2, 'Mn'); g.r(2, 4, 10, 32, 'Mmn'); for (let x = 3; x < 12; x += 2) g.l(x, 5, x, 35, 'n'); g.l(3, 5, 3, 35, 'M');
    g.r(1, 36, 12, 4, 'Mmn'); g.r(2, 22, 10, 3, 'K'); g.l(3, 23, 10, 23, 'P'); g.o('k'); }), VW);
  R('prop_vw_crystal', one(12, 20, g => { g.p([[6, 0], [12, 7], [6, 20], [0, 7]], 'b'); g.p([[6, 0], [6, 20], [0, 7]], 'c'); g.p([[6, 0], [12, 7], [6, 9]], 'r'); g.l(6, 0, 6, 20, 'W'); g.o('k'); }), VW, { fly: 6, glow: true });

  // ================================================================ THE SUNSET CANOPY
  const CN = { k: '#060201', T: '#c8a866', t: '#a48044', u: '#7e5c2e', v: '#5a3c1c', W: '#704a28', w: '#54361c', x: '#3a2412', R: '#b8985a', r: '#5a4022', L: '#ffe090', l: '#ff9a40', G: '#2e5a2e', g: '#204422', h: '#163018' };
  // a straw hut on stilts: thatched cone roof, a cage-like frame of poles, a deck, crossed stilts below
  R('prop_cn_hut', one(34, 62, g => { // stilts + bracing
    g.l(6, 61, 8, 38, 'x', 'x').l(27, 61, 25, 38, 'x', 'x').l(8, 58, 25, 42, 'w').l(25, 58, 8, 42, 'w').l(16, 61, 16, 38, 'x');
    g.r(2, 36, 30, 3, 'Wwx'); for (let x = 3; x < 31; x += 3) g.l(x, 30, x, 36, 'w'); g.l(2, 30, 31, 30, 'W');   // the deck + railing
    for (let x = 5; x < 30; x += 4) g.l(x, 14, x, 30, 'x'); g.l(4, 22, 30, 22, 'w').l(5, 14, 29, 14, 'w'); g.l(9, 16, 25, 28, 'x');   // the cage of poles
    g.p([[17, 0], [33, 14], [30, 15], [4, 15], [1, 14]], 't'); for (let i = 0; i < 16; i++) g.l(17, 1, 2 + i * 2, 14, i & 1 ? 'u' : 'T'); g.l(1, 14, 33, 14, 'v'); g.r(15, 0, 4, 2, 'x');
    g.o('k'); }), CN);
  R('prop_cn_cage', one(18, 50, g => { g.l(9, 0, 9, 18, 'R'); g.p([[9, 18], [17, 26], [1, 26]], 't'); for (let i = 0; i < 8; i++) g.l(9, 19, 2 + i * 2, 25, i & 1 ? 'u' : 'T');
    for (let x = 3; x < 16; x += 3) g.l(x, 27, x, 44, 'x'); g.r(2, 44, 14, 2, 'Wwx'); g.l(2, 34, 15, 34, 'w'); g.o('k'); }), CN, { fly: 26 });
  R('prop_cn_fern', one(18, 14, g => { [[-1, -.5], [1, -.5], [-1, -.1], [1, -.15], [0, -1]].forEach(([dx, dy]) => { for (let i = 0; i < 8; i++) g.px(9 + dx * i, 13 + dy * i - (Math.abs(dx) > 0 ? -i * i * .06 : 0), i < 4 ? 'g' : 'G'); }); g.o('k'); }), CN);
  R('prop_cn_lantern', one(8, 14, g => { g.l(4, 0, 4, 3, 'r'); g.r(1, 3, 6, 9, 'L'); g.r(2, 4, 4, 7, 'l'); g.r(0, 2, 8, 2, 'tuv'); g.r(0, 12, 8, 2, 'tuv'); g.o('k'); }), CN, { glow: true });

  // ================================================================ THE RICE PADDIES
  const RP = { k: '#1a1006', T: '#e8cc78', t: '#c0a050', u: '#8a6a30', v: '#5a4420', W: '#7a5430', w: '#523618', B: '#3a5a8a', b: '#24406a', R: '#c84030', r: '#8a2418', G: '#8cc83c', g: '#46801c', S: '#f0e0c0' };
  // a scarecrow: straw hat, a sack face, arms out on the cross-pole, a blue rag coat, straw at the cuffs
  R('prop_rp_scarecrow', one(22, 36, g => { g.r(10, 14, 2, 22, 'Ww'); g.r(1, 15, 20, 2, 'Ww'); g.r(6, 14, 10, 11, 'Bb'); g.l(6, 24, 16, 24, 'b'); g.px(9, 18, 'R').px(12, 20, 'R');
    g.e(11, 9, 3.6, 3.6, 'Stu'); g.px(10, 9, 'k').px(12, 9, 'k'); g.l(10, 11, 12, 11, 'v'); g.p([[3, 7], [19, 7], [14, 3], [8, 3]], 'T'); g.p([[8, 3], [14, 3], [12, 0], [10, 0]], 't'); g.l(3, 7, 19, 7, 'u');
    g.l(1, 17, 0, 19, 'T').l(2, 17, 2, 19, 't').l(20, 17, 21, 19, 'T').l(19, 17, 19, 19, 't'); g.o('k'); }), RP);
  // a stook: rice sheaves leant together, tied at the waist
  R('prop_rp_sheaf', one(16, 20, g => { g.p([[8, 0], [15, 19], [1, 19]], 'Ttu'); g.p([[8, 0], [8, 19], [1, 19]], 'T'); for (let x = 3; x < 14; x += 2) g.l(8, 2, x, 19, x < 8 ? 't' : 'u'); g.r(4, 9, 8, 2, 'Ww'); g.px(8, 0, 'G'); g.o('k'); }), RP);

  // ================================================================ THE SALT WORKS
  const SW = { k: '#16161a', S: '#ffffff', s: '#dce0e4', t: '#a8b0b8', B: '#d8c8a0', b: '#a8946a', c: '#786644', R: '#c84030', I: '#8494a4', i: '#4e5a68', j: '#28303a', Y: '#f0c828', L: '#fff8e0', l: '#ffe8a0' };
  // stacked sacks of salt, tied at the neck, one spilling
  R('prop_sw_sacks', one(24, 18, g => { g.e(7, 13, 6.5, 4.5, 'Bbc'); g.e(17, 13, 6.5, 4.5, 'Bbc'); g.e(12, 7, 6.5, 4.5, 'Bbc'); g.r(10, 1, 4, 2, 'c'); g.l(5, 12, 9, 12, 'R'); g.l(15, 12, 19, 12, 'R');
    g.e(21, 17, 3, 1, 's'); g.px(22, 16, 'S'); g.o('k'); }), SW);
  // a heap of loose salt, a shovel stuck in it
  R('prop_sw_heap', one(26, 18, g => { g.p([[0, 17], [9, 5], [14, 2], [19, 6], [26, 17]], 's'); g.p([[0, 17], [9, 5], [14, 2], [12, 17]], 'S'); g.p([[19, 6], [26, 17], [18, 17]], 't');
    g.l(17, 0, 15, 9, 'c'); g.r(16, 0, 3, 1, 'b'); g.o('k'); }), SW);
  // a pipe coming up out of the floor with a red valve wheel
  R('prop_sw_valve', one(14, 20, g => { g.r(5, 6, 4, 14, 'Iij'); g.r(3, 17, 8, 3, 'Iij'); g.e(7, 5, 5, 2.5, 'R'); g.e(7, 5, 3, 1.2, 'k'); g.r(6, 3, 2, 3, 'i'); g.o('k'); }), SW);
  // a work lamp on a post: a cage over the bulb, a yellow band
  R('prop_sw_lamp', one(10, 34, g => { g.r(4, 8, 2, 26, 'Iij'); g.r(2, 31, 6, 3, 'ij'); g.r(4, 20, 2, 3, 'Y'); g.r(1, 0, 8, 8, 'i'); g.r(2, 1, 6, 6, 'L'); g.r(3, 2, 4, 4, 'l'); g.l(1, 4, 8, 4, 'i'); g.l(5, 0, 5, 7, 'i'); g.o('k'); }), SW, { glow: true });

  // ================================================================ THE FOGSPIRES
  const FS = { k: '#1a0a0c', R: '#e0c0b8', r: '#a45a5a', q: '#703236', s: '#582428', W: '#fff0ea', w: '#ecccc4', P: '#c8507a', p: '#8a2a4a' };
  R('prop_fs_banner', F(14, 34, 2, (g, f) => { g.l(1, 0, 1, 34, 'q', 'q'); g.px(1, 0, 'R'); const s = f ? 1 : -1; g.p([[3, 2], [13, 3 + s], [12, 9 + s], [13, 15 + s * 2], [3, 14]], 'P'); g.l(3, 2, 3, 14, 'p'); g.l(5, 6, 11, 7 + s, 'W'); g.o('k'); }), FS);
  R('prop_fs_cairn', one(14, 14, g => { g.e(7, 11, 7, 3, 'rqs'); g.e(7, 7, 5, 2.4, 'Rrq'); g.e(7, 3.5, 3.5, 2, 'Rr'); g.e(7, 1, 2, 1.2, 'R'); g.o('k'); }), FS);

  // ================================================================ THE REDSTEEL FLEET
  const RS = { k: '#140606', P: '#d68a72', p: '#a24c3a', q: '#843628', s: '#46160f', i: '#3e4c62', j: '#1a2030', W: '#f0c8b8', U: '#e83030', u: '#a01818', T: '#e8e0d0', t: '#a8a090', L: '#fff0c0', l: '#ffc060', b: '#2a1a10' };
  // an iso crate: a lit top, the left (+y) face light, the right (+x) face shaded, plank seams and a cross brace on each face
  R('prop_rs_crate', one(22, 24, g => { g.p([[11, 0], [22, 5.5], [11, 11], [0, 5.5]], 'P'); g.p([[0, 5.5], [11, 11], [11, 24], [0, 18.5]], 'p'); g.p([[11, 11], [22, 5.5], [22, 18.5], [11, 24]], 'q');
    g.l(3, 4, 14, 9.5, 'p').l(8, 1.5, 19, 7, 'p'); g.l(0, 12, 11, 17.5, 'q').l(11, 17.5, 22, 12, 's'); g.l(1, 7, 10, 22, 'q').l(12, 22, 21, 7, 's');
    g.l(0, 5.5, 11, 11, 'W').l(11, 11, 22, 5.5, 'P'); g.l(11, 11, 11, 24, 's'); g.px(1, 7, 'W').px(10, 12, 'W').px(12, 12, 'P').px(21, 7, 'P'); g.o('k'); }), RS);
  R('prop_rs_umbrella', one(28, 34, g => { g.p([[14, 0], [28, 9], [0, 9]], 'U'); g.p([[14, 0], [14, 9], [0, 9]], 'u'); g.l(14, 9, 14, 30, 'j'); g.r(6, 20, 16, 2, 'ij'); g.l(8, 22, 7, 30, 'j').l(20, 22, 21, 30, 'j');
    g.r(2, 22, 4, 7, 'Tt'); g.r(22, 22, 4, 7, 'Tt'); g.px(10, 18, 'u').px(11, 17, 'u').px(17, 19, 'P'); g.o('k'); }), RS);
  R('prop_rs_winch', one(20, 20, g => { g.r(2, 12, 16, 8, 'iji'); g.e(10, 9, 6, 6, 'pqs'); g.e(10, 9, 3, 3, 'j'); for (let y = 4; y < 15; y += 2) g.l(5, y, 15, y, 'j'); g.l(10, 0, 10, 4, 'j'); g.o('k'); }), RS);
  R('prop_rs_lamp', one(8, 30, g => { g.r(3, 6, 2, 24, 'ij'); g.r(1, 0, 6, 7, 'pq'); g.r(2, 2, 4, 4, 'L'); g.px(3, 3, 'l'); g.r(1, 28, 6, 2, 'ij'); g.o('k'); }), RS, { glow: true });
})();
