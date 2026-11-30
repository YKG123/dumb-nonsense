// Lanternwitch — MAP-ONLY signature areas, batch 2: props + monsters (themes js/art/themes_sig_{a,b,c}.js, enemies js/data/bosses_signature.js).
// Painter: js/art/paint.js (S / F char grids). Sprites face LEFT, light from the upper-left, 1px dark outline.
(function () {
  const LW = window.LW, { S, F } = LW.Paint;
  const one = (w, h, fn) => [S(w, h, fn)];
  const R = (id, frames, pal, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal }, extra || {}));

  // ================================================================ THE BELLTOWER
  const BT = { k: '#1a0e08', x: '#060403',
    Y: '#fff0a0', y: '#f0c040', Q: '#b07a1a', q: '#6a420c',                 // bell gold
    I: '#9aa0aa', i: '#5a5e68', j: '#2e3038',                               // iron
    W: '#a8784a', w: '#6a4422', h: '#3a2210',                               // wood
    B: '#d48e6a', b: '#945034', n: '#5a2a18',                               // brick
    G: '#82c44a', g: '#3e8a2a', v: '#1e5418',                               // vine
    R: '#e04040', r: '#8a1c1c', C: '#f4ead0', c: '#c8b896', F: '#ffb040' };
  // a little gold bell on an iron bracket (frame 1: swung, for when the great bell rings)
  R('prop_bt_smallbell', [0, 1].map(f => S(12, 20, g => { g.r(5, 4, 2, 16, 'Ii').r(3, 18, 6, 2, 'ij').l(6, 4, 10, 4, 'I');
    const sx = f ? 1 : 0; g.l(10, 4, 10 + sx, 7, 'j'); g.e(10 + sx, 10, 3, 3.2, 'YyQ').r(7 + sx, 12, 7, 1, 'Q').px(10 + sx, 14, 'q'); g.px(9 + sx, 9, 'Y'); g.o('k'); })), BT);
  // a bell rope hanging to the floor, a red-and-white sally on it
  R('prop_bt_rope', one(6, 40, g => { for (let y = 0; y < 38; y++) g.px(3, y, y & 1 ? 'c' : 'C'); g.r(1, 22, 4, 9, 'RrR'); g.r(1, 24, 4, 1, 'C').r(1, 27, 4, 1, 'C'); g.l(3, 31, 2, 38, 'c'); g.o('k'); }), BT);
  R('prop_bt_candles', one(14, 16, g => { g.r(1, 12, 12, 4, 'Wwh'); [[3, 5, 7], [6, 3, 9], [9, 6, 6], [11, 8, 4]].forEach(([x, y, l]) => { g.r(x, y, 2, l, 'Cc'); g.px(x, y - 1, 'F'); }); g.o('k'); }),
    BT, { flame: [{ x: -3, y: -12 }, { x: 0, y: -14, size: 1 }, { x: 3, y: -11 }], light: ['#ffb060', 34, .5] });
  R('prop_bt_bellpile', one(20, 12, g => { g.e(6, 7, 5, 4, 'YyQ').r(1, 9, 10, 2, 'Q'); g.e(14, 8, 4, 3.4, 'yQq').r(10, 10, 8, 1, 'q'); g.p([[9, 2], [13, 4], [11, 6]], 'Q'); g.px(4, 5, 'Y'); g.d(15, 1, 'gv'); g.o('k'); }), BT);
  R('prop_bt_vinepot', one(14, 22, g => { g.r(3, 14, 8, 7, 'BbN'.replace('N', 'n')).r(2, 13, 10, 2, 'B'); g.e(7, 8, 6, 6, 'Ggv'); g.e(4, 5, 3, 3, 'Gg').e(10, 6, 2.5, 3, 'gv'); g.l(2, 12, 0, 20, 'g').l(12, 12, 13, 18, 'v'); g.o('k'); }), BT);

  // ================================================================ THE BRICKWORKS
  const BW = { k: '#140606', x: '#060303',
    B: '#e46a4a', b: '#a83226', n: '#5e1410', m: '#3a0a08',                 // brick
    S: '#bcc4ce', s: '#7a8290', t: '#4e5662', u: '#262a30',                 // steel
    W: '#a07040', w: '#6a4422', h: '#3a2210', A: '#dccc9a', L: '#fff0c0', l: '#ffb070' };
  R('prop_bw_bricks', one(20, 16, g => { g.r(1, 13, 18, 3, 'Wwh'); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) g.r(2 + c * 5 + (r & 1 ? 2 : 0) - (r & 1 && c === 2 ? 2 : 0), 3 + r * 2.5, 4, 2, r & 1 ? 'bn' : 'Bb'); g.o('k'); }), BW);
  R('prop_bw_barrow', one(20, 14, g => { g.p([[2, 3], [15, 3], [13, 9], [4, 9]], 'b').l(2, 3, 15, 3, 'B'); g.r(5, 2, 8, 2, 'Bb'); g.l(15, 4, 19, 1, 'W').l(13, 8, 18, 12, 'w'); g.e(5, 11, 2.4, 2.4, 'sut').px(5, 11, 'S'); g.o('k'); }), BW);
  R('prop_bw_valve', one(16, 22, g => { g.r(7, 10, 2, 12, 'st').r(5, 19, 6, 3, 'stu'); g.e(8, 7, 6, 6, 'Sst'); g.e(8, 7, 4, 4, 'u'); g.l(8, 2, 8, 12, 'S').l(3, 7, 13, 7, 'S'); g.e(8, 7, 1.4, 1.4, 'B'); g.o('k'); }), BW);
  R('prop_bw_lamp', one(10, 28, g => { g.r(4, 8, 2, 20, 'st').r(2, 25, 6, 3, 'stu'); g.r(1, 1, 8, 8, 'stu'); g.r(2, 2, 6, 6, 'L'); g.l(2, 4, 7, 4, 'u').l(4, 2, 4, 7, 'u'); g.o('k'); }), BW, { glow: 'L' });

  // ================================================================ THE BUBBLE BASIN
  const BB = { k: '#06081a', x: '#02030a',
    Y: '#fff4c0', y: '#f6d868', Q: '#dcae2e', q: '#865c0e', z: '#563806',    // gold
    C: '#d4ecff', c: '#80b4f4', B: '#4480dc', b: '#1e4a9c', n: '#0e2560',    // blue
    T: '#f4d49a', t: '#b67a34', r: '#6e3e18' };
  const ball = (g, x, y, r, blue) => g.e(x, y, r, r, blue ? 'cBb' : 'Qqz').px(Math.round(x - r * .4), Math.round(y - r * .4), blue ? 'C' : 'Y');
  R('prop_bb_stalk', one(16, 30, g => { g.l(5, 12, 4, 29, 'q').l(11, 6, 10, 29, 'Q').l(8, 18, 8, 29, 'q'); g.r(2, 27, 12, 3, 'Qqz'); ball(g, 5, 9, 3.5, 1); ball(g, 11, 4, 3, 0); ball(g, 8, 15, 2.6, 1); g.o('k'); }), BB);
  R('prop_bb_stalk2', one(12, 24, g => { g.l(6, 8, 6, 23, 'Q').l(7, 8, 7, 23, 'q'); g.r(2, 21, 8, 3, 'Qqz'); ball(g, 6, 5, 4.2, 1); ball(g, 9, 13, 2, 0); g.o('k'); }), BB);
  R('prop_bb_lattice', one(22, 18, g => { for (let i = 0; i < 4; i++) { g.l(1 + i * 5, 17, 6 + i * 5, 2, 'Q'); g.l(6 + i * 5, 17, 1 + i * 5, 2, 'q'); } g.l(1, 17, 21, 17, 'Q').l(3, 2, 21, 2, 'y'); g.o('k'); }), BB);
  R('prop_bb_lamp', one(12, 30, g => { g.r(5, 10, 2, 20, 'Qq').r(2, 27, 8, 3, 'Qqz'); g.e(6, 6, 5, 5, 'YyQ'); g.e(6, 6, 3, 3, 'Y'); g.p([[3, 1], [6, -1], [9, 1]], 'Q'); g.o('k'); }), BB, { glow: 'Yy' });

  // ================================================================ THE BURIAL BOG
  const BG = { k: '#0a0c08', x: '#020302',
    W: '#8a7a5a', w: '#5a4c34', h: '#342a1c', d: '#1e180e',                // old wood
    S: '#b0b8aa', s: '#707a70', t: '#3a423c',                               // stone
    M: '#40662a', m: '#1c3414', G: '#a0f0c8', g: '#40b080', e: '#e8fff4',    // moss, ghost light
    I: '#4a4e48', N: '#8a9a6a', n: '#4a5a34' };
  R('prop_bog_tree', one(30, 42, g => { g.p([[13, 41], [17, 41], [16, 20], [14, 20]], 'w'); g.l(15, 22, 6, 10, 'w', 'h').l(6, 10, 2, 4, 'h').l(6, 10, 9, 3, 'h'); g.l(15, 18, 24, 8, 'w', 'h').l(24, 8, 28, 6, 'h').l(24, 8, 22, 1, 'h');
    g.l(15, 26, 22, 22, 'h').l(15, 30, 9, 27, 'h'); g.r(10, 39, 10, 3, 'hd'); g.l(14, 41, 15, 21, 'W'); g.d(20, 30, 'nN'); g.o('k'); }), BG);
  R('prop_bog_tree2', one(22, 34, g => { g.p([[9, 33], [13, 33], [12, 14], [10, 14]], 'w'); g.l(11, 16, 3, 6, 'w', 'h').l(11, 14, 18, 3, 'w', 'h').l(18, 3, 21, 5, 'h').l(3, 6, 1, 1, 'h'); g.r(6, 31, 10, 3, 'hd'); g.l(10, 33, 11, 15, 'W'); g.o('k'); }), BG);
  R('prop_bog_cross', one(12, 22, g => { g.r(5, 2, 2, 20, 'Wwh').r(1, 7, 10, 2, 'Wwh'); g.r(3, 20, 6, 2, 'hd'); g.px(5, 3, 'M').px(9, 8, 'm'); g.o('k'); }), BG);
  R('prop_bog_lantern', one(10, 30, g => { g.r(4, 6, 2, 24, 'wh').l(5, 4, 9, 4, 'w'); g.l(8, 4, 8, 7, 'I'); g.r(6, 8, 4, 6, 'ItI'.slice(0, 3)); g.r(7, 9, 2, 4, 'G'); g.px(7, 9, 'e'); g.r(2, 28, 6, 2, 'hd'); g.o('k'); }), BG, { glow: 'Ge', flame: { x: 3, y: -19, cols: ['#40f090', '#e8fff4', '#80ffc0'] } });
  R('prop_bog_post', one(8, 16, g => { g.r(2, 1, 4, 15, 'Wwh'); g.r(2, 1, 4, 1, 'd'); g.r(1, 12, 6, 2, 'n'); g.px(3, 6, 'M'); g.o('k'); }), BG);
  R('prop_bog_reeds', one(14, 16, g => { [[2, 4], [5, 1], [8, 3], [11, 6]].forEach(([x, y], i) => { g.l(x, 15, x + (i & 1 ? 1 : -1), y, i & 1 ? 'N' : 'n'); if (i & 1) g.r(x, y, 2, 4, 'wh'); }); g.o('k'); }), BG);

  // ================================================================ THE SUN QUARRY
  const SQ = { k: '#1a0c04', x: '#080402',
    Y: '#fff0b4', y: '#f4ca78', A: '#e0a44a', a: '#c27e30', s: '#9a5e20', z: '#704214',   // sandstone
    W: '#b87a30', w: '#784616', h: '#361a08',                                          // wood
    T: '#a4acb8', t: '#585f6a', u: '#262a32', F: '#ffd060', f: '#ff8020',
    B: '#5a90f2', b: '#1240a8' };
  R('prop_sq_torch', one(10, 32, g => { g.r(4, 10, 2, 22, 'Wwh').r(2, 29, 6, 3, 'whh'); g.p([[1, 6], [9, 6], [7, 10], [3, 10]], 't').l(1, 6, 9, 6, 'T'); g.r(3, 4, 4, 2, 'f'); g.o('k'); }), SQ, { flame: { x: 0, y: -27, size: 2 } });
  R('prop_sq_urn', one(14, 18, g => { g.e(7, 11, 6, 6, 'Aas'); g.r(4, 2, 6, 4, 'Aas').r(3, 1, 8, 2, 'y'); g.r(2, 10, 10, 1, 'z').r(2, 13, 10, 1, 'b'); g.r(4, 16, 6, 2, 'sz'); g.o('k'); }), SQ);
  R('prop_sq_urn2', one(12, 16, g => { g.e(6, 9, 5, 6, 'aszA'.slice(0, 3)); g.r(4, 1, 4, 3, 'as'); g.l(1, 6, 0, 10, 'a').l(11, 6, 12, 10, 'a'); g.r(2, 8, 8, 1, 'B'); g.o('k'); }), SQ);
  R('prop_sq_scaffold', one(26, 40, g => { for (const x of [2, 23]) g.r(x, 1, 2, 39, 'Wwh'); for (const y of [4, 16, 28]) { g.r(1, y, 25, 2, 'Wwh'); } g.l(4, 6, 23, 15, 'w').l(4, 18, 23, 27, 'w');
    g.r(6, 25, 8, 3, 'Aa').r(14, 13, 6, 3, 't'); g.o('k'); }), SQ);
  R('prop_sq_drum', one(22, 14, g => { g.r(2, 4, 18, 8, 'Aas'); g.e(11, 4, 9, 2.6, 'yA'); for (let x = 4; x < 20; x += 3) g.l(x, 6, x, 11, 's'); g.p([[3, 4], [7, 1], [9, 4]], 'a'); g.o('k'); }), SQ);

  // ================================================================ THE DOWNPOUR TEMPLE
  const DP = { k: '#140810', x: '#040206',
    R: '#e47274', r: '#a6303c', q: '#5a1420', B: '#70a6cc', b: '#2a5e8c', n: '#14304e',
    L: '#ff7484', l: '#ba121e', W: '#e8ffff', w: '#40b8d0', Y: '#fff0a0', y: '#f0c840', Q: '#c0901c', C: '#f4ead0', c: '#c8b896' };
  const font = (red) => one(16, 16, g => { g.r(2, 9, 12, 6, red ? 'Rrq' : 'Bbn'); g.e(8, 9, 7, 3, red ? 'Rrq' : 'Bbn'); g.e(8, 8.5, 5, 2, red ? 'Ll' : 'Ww'); g.r(6, 13, 4, 3, red ? 'rq' : 'bn'); g.px(6, 8, red ? 'L' : 'W'); g.o('k'); });
  R('prop_dp_fontR', font(1), DP, { glow: 'L' }); R('prop_dp_fontB', font(0), DP, { glow: 'W' });
  R('prop_dp_brazier', one(12, 18, g => { g.l(3, 8, 1, 17, 'Q').l(9, 8, 11, 17, 'Q').l(6, 8, 6, 17, 'y'); g.e(6, 6, 5.5, 2.4, 'yQ'); g.r(2, 4, 8, 2, 'q'); g.o('k'); }), DP, { flame: { x: 0, y: -14, size: 2, cols: ['#ff5060', '#ffe0e0', '#ff8090'] } });
  R('prop_dp_candle', one(8, 14, g => { g.r(2, 4, 4, 9, 'Cc'); g.r(1, 12, 6, 2, 'yQ'); g.px(3, 4, 'C'); g.o('k'); }), DP, { flame: { x: 0, y: -12 }, light: ['#ffc080', 22, .35] });

  // ================================================================ PERMAFROST PLANTATION
  const GH = { k: '#0e1410', x: '#040604',
    G: '#a0e070', g: '#44a030', v: '#185a16', O: '#ffa030', o: '#c86010', P: '#ff6090', Y: '#ffd040',
    T: '#cc7e42', t: '#904a22', u: '#4a2210', W: '#ffffff', w: '#c6d6e6', s: '#7a90a8', I: '#a0aab4', i: '#5a6470', L: '#fff0b0', B: '#3a5a8a', r: '#c02020', h: '#5c3e20' };
  const pot = g => { g.r(4, 15, 8, 6, 'Ttu'); g.r(3, 14, 10, 2, 'T'); };
  R('prop_gh_fern', one(16, 22, g => { pot(g); [[-6, -4], [-3, -7], [0, -8], [3, -7], [6, -4]].forEach(([dx, dy], i) => g.l(8, 14, 8 + dx, 14 + dy, i & 1 ? 'g' : 'G').l(8, 13, 8 + dx * .8, 13 + dy, 'v')); g.o('k'); }), GH);
  R('prop_gh_citrus', one(16, 28, g => { pot(g.r ? g : g); g.r(7, 8, 2, 7, 'h'); g.e(8, 7, 7, 6, 'Ggv'); [[5, 5], [10, 4], [8, 9], [12, 8], [4, 9]].forEach(([x, y]) => g.px(x, y, 'O').px(x + 1, y, 'o')); g.o('k'); }), GH);
  R('prop_gh_pot', one(14, 16, g => { g.r(3, 9, 8, 6, 'Ttu').r(2, 8, 10, 2, 'T'); g.e(7, 6, 5, 3.5, 'Ggv'); g.px(5, 4, 'P').px(9, 5, 'Y').px(7, 3, 'P'); g.o('k'); }), GH);
  R('prop_gh_lamp', one(10, 30, g => { g.r(4, 8, 2, 22, 'Ii').r(2, 27, 6, 3, 'Iii'.slice(0, 2)); g.r(1, 1, 8, 7, 'Ii'); g.r(2, 2, 6, 5, 'L'); g.o('k'); }), GH, { glow: 'L' });
  R('prop_gh_snowman', one(16, 24, g => { g.e(8, 18, 6.5, 5.5, 'Wws'); g.e(8, 9, 5, 4.5, 'Wws'); g.e(8, 3, 3.5, 3, 'Wws'); g.px(7, 2, 'k').px(9, 2, 'k').p([[8, 3], [4, 4], [8, 4]], 'O'); g.r(4, 6, 8, 2, 'r'); g.l(3, 10, 0, 7, 'h').l(13, 10, 15, 6, 'h'); g.o('k'); }), GH);
  R('prop_gh_sled', one(20, 10, g => { g.r(2, 3, 15, 3, 'Tth'.replace('h', 'u')); g.l(1, 8, 17, 8, 'I').l(17, 8, 19, 5, 'I').l(4, 6, 4, 8, 'i').l(14, 6, 14, 8, 'i'); g.o('k'); }), GH);
  R('prop_gh_post', one(10, 32, g => { g.r(4, 8, 2, 24, 'Bi').r(2, 29, 6, 3, 'Bi'); g.e(5, 5, 4, 4, 'WwL'.slice(0, 2)); g.r(1, 0, 8, 2, 'w'); g.o('k'); }), GH, { glow: 'W' });

  // ================================================================ PALACE DULAIT
  const IC = { k: '#2a1418', x: '#0a0608',
    C: '#f4c870', c: '#dca048', d: '#b87a2a', e: '#8a5014',                // cone
    S: '#ffc0c4', s: '#ff7a84', t: '#e03a4a', u: '#b01a2c',                // strawberry
    P: '#d0f4b4', p: '#a0dc84', q: '#6cbc56', Q: '#46963a',                // pistachio
    H: '#9a6634', h: '#7a4a22', j: '#5e3416', J: '#42220e',                // chocolate
    W: '#ffffff', w: '#e8e8ee', v: '#b8b8c2', V: '#8a8a92', R: '#ff3040', B: '#8fd8f8', b: '#4a90c8', N: '#a08cbc', n: '#5a4a70', Y: '#fff0a0', y: '#ffd040' };
  const cone = (g, x, y, h) => { g.p([[x - 4, y], [x + 4, y], [x, y + h]], 'c'); for (let i = 1; i < h; i += 3) g.l(x - 3 + i * .3, y + i, x + 3 - i * .3, y + i, 'd'); g.l(x - 3, y + 1, x, y + h - 1, 'C'); };
  const scoopS = (g, x, y, r, fl) => g.e(x, y, r, r * .9, fl === 0 ? 'Sst' : fl === 1 ? 'Pqp'.slice(0, 1) + 'pq' : 'Hhj');
  R('prop_ic_cone', one(14, 26, g => { cone(g, 7, 11, 14); scoopS(g, 7, 9, 5, 0); scoopS(g, 6, 4, 4, 1); g.px(6, 0, 'R').px(5, 6, 'W').px(9, 8, 'y').px(4, 9, 'B'); g.o('k'); }), IC);
  R('prop_ic_sundae', one(16, 22, g => { g.r(5, 17, 6, 2, 'wv').r(7, 13, 2, 4, 'w'); g.p([[1, 8], [15, 8], [12, 13], [4, 13]], 'B'); g.l(1, 8, 15, 8, 'W'); scoopS(g, 5, 7, 4, 2); scoopS(g, 11, 7, 4, 1); scoopS(g, 8, 4, 4, 0); g.e(8, 0, 1.6, 1.6, 'Rt'); g.o('k'); }), IC);
  R('prop_ic_cart', one(28, 34, g => { g.r(4, 18, 20, 10, 'wvV'); g.r(4, 21, 20, 2, 's'); g.e(8, 30, 3, 3, 'VVk'.slice(0, 2)).e(20, 30, 3, 3, 'Vv'); g.l(14, 4, 14, 18, 'V');
    g.p([[0, 7], [14, 0], [28, 7]], 'S'); for (let i = 0; i < 4; i++) g.p([[i * 7, 7], [14, 0], [i * 7 + 3.5, 7]], 'W'); g.r(7, 14, 5, 4, 'P').r(13, 14, 5, 4, 'S').r(19, 14, 3, 4, 'H'); g.o('k'); }), IC);
  R('prop_ic_sign', one(14, 24, g => { g.l(4, 14, 2, 23, 'h').l(10, 14, 12, 23, 'h'); g.r(0, 0, 14, 15, 'Hhj'); g.r(1, 1, 12, 13, 'J'); g.d(3, 3, 'SS.PP'); g.d(3, 6, 'HH.SS'); g.d(3, 9, 'PP.HH'); g.r(4, 12, 6, 1, 'w'); g.o('k'); }), IC);

  // ================================================================ THE CITY OF LOCKS
  const LC = { k: '#100c08', x: '#040302',
    Y: '#fff0a0', y: '#f0c840', Q: '#c0901c', q: '#7a5010', I: '#76808e', i: '#424a58', j: '#1e222c', L: '#ffe9a0', l: '#ffc860',
    R: '#f06a50', r: '#b02020', G: '#68d060', g: '#1e8a2a', B: '#6a92f4', b: '#2044b8', M: '#f070d4', P: '#ffd090', w: '#5e3a1c' };
  R('prop_lc_lamp', one(12, 34, g => { g.r(5, 10, 2, 24, 'ij').r(3, 31, 6, 3, 'ij'); g.p([[1, 4], [11, 4], [9, 10], [3, 10]], 'Q'); g.r(3, 5, 6, 4, 'L'); g.p([[3, 4], [6, 0], [9, 4]], 'y'); g.px(6, -1, 'Y'); g.o('k'); }), LC, { glow: 'Ll' });
  R('prop_lc_padlock', one(16, 18, g => { g.e(8, 5, 5, 5, 'Iij'); g.e(8, 5, 3, 3, '.'); g.r(1, 7, 14, 10, 'YyQ'); g.e(8, 11, 1.6, 1.6, 'k'); g.r(7, 12, 2, 3, 'k'); g.o('k'); }), LC);
  R('prop_lc_keys', one(14, 20, g => { g.r(6, 0, 2, 4, 'Ii'); g.e(7, 6, 4, 3, 'Iij'); [[3, 'Yy'], [7, 'Qq'], [11, 'Yy']].forEach(([x, c], i) => { g.e(x, 10, 1.8, 1.8, c); g.l(x, 12, x, 18, c[0]); g.px(x + 1, 16 + (i & 1), c[1]).px(x + 1, 18, c[1]); }); g.o('k'); }), LC);
  R('prop_lc_flowers', one(16, 14, g => { g.r(1, 8, 14, 5, 'Qqw'.slice(0, 3)); [[3, 'R'], [6, 'M'], [9, 'P'], [12, 'B']].forEach(([x, c]) => { g.l(x, 8, x, 4, 'g'); g.e(x, 3, 1.6, 1.6, c); }); g.o('k'); }), LC);

  // ================================================================ THE PIER
  const PR = { k: '#0a0c10', x: '#020306',
    Y: '#f0cc30', y: '#c8a010', Q: '#8a6c08', S: '#8e96a0', s: '#666e78', t: '#454b54', u: '#2a2e34', L: '#ffe0a0', l: '#ffb050',
    R: '#d84a30', r: '#8a1c12', W: '#f0f0f0', w: '#a0a0a8', B: '#2a72b0', b: '#123a66', G: '#34904a', D: '#5c4630', d: '#3e2e20', O: '#e88024', o: '#a85212' };
  R('prop_pr_lamp', one(14, 48, g => { g.r(6, 6, 2, 42, 'st').r(4, 45, 6, 3, 'stu'); g.l(7, 6, 1, 3, 's').l(7, 6, 13, 3, 's'); g.r(0, 2, 4, 3, 'L').r(10, 2, 4, 3, 'L'); g.o('k'); }), PR, { glow: 'L' });
  R('prop_pr_crate', one(16, 16, g => { g.r(1, 3, 14, 12, 'Ddd'); g.l(1, 3, 14, 14, 'd').l(14, 3, 1, 14, 'd'); g.r(1, 3, 14, 1, 'D').r(1, 8, 14, 1, 'd'); g.o('k'); }), PR);
  R('prop_pr_drums', one(18, 16, g => { [[2, 'Bbu'.slice(0, 2)], [10, 'Rr']].forEach(([x, c]) => { g.r(x, 4, 7, 11, c); g.e(x + 3.5, 4, 3.5, 1.4, c[0]); g.l(x, 8, x + 6, 8, 'u').l(x, 12, x + 6, 12, 'u'); }); g.o('k'); }), PR);
  R('prop_pr_forklift', one(26, 24, g => { g.r(8, 10, 14, 9, 'YyQ'); g.r(10, 2, 9, 9, 'u'); g.l(10, 2, 19, 2, 'Y'); g.l(10, 2, 10, 10, 'Y').l(19, 2, 19, 10, 'Y'); g.r(4, 2, 2, 18, 's').r(0, 17, 8, 2, 'S'); g.e(11, 20, 3, 3, 'ut').e(19, 20, 3, 3, 'ut'); g.r(14, 5, 3, 3, 'w'); g.o('k'); }), PR);
  R('prop_pr_ring', one(12, 12, g => { g.e(6, 6, 5, 5, 'RrO'.slice(0, 2)); g.e(6, 6, 2.4, 2.4, '.'); for (const [x, y] of [[6, 1], [1, 6], [11, 6], [6, 11]]) g.px(x, y, 'W'); g.o('k'); }), PR);
  // the quay crane: two A-frame legs, the machinery house, the boom out over the water (to screen-left), a spreader on its cables
  R('prop_pr_crane', one(84, 132, g => {
    g.l(52, 131, 60, 40, 'Y', 'y').l(74, 131, 64, 40, 'Y', 'y'); g.l(30, 131, 44, 40, 'y', 'Q').l(46, 131, 48, 40, 'y', 'Q');
    for (let y = 120; y > 50; y -= 14) { g.l(53 + (131 - y) * .07, y, 73 - (131 - y) * .09, y, 'y'); g.l(53 + (131 - y) * .07, y, 73 - (131 - y) * .09, y - 12, 'Q'); g.l(31 + (131 - y) * .12, y, 46 + (131 - y) * .02, y, 'Q'); }
    g.r(36, 30, 40, 12, 'YyQ'); g.r(52, 14, 22, 17, 'WwS'.slice(0, 3)); g.r(54, 17, 6, 4, 'B').r(62, 17, 6, 4, 'B'); g.r(70, 6, 3, 9, 'R');
    g.r(0, 34, 40, 4, 'Yy'); g.l(0, 34, 36, 30, 'Q'); for (let x = 2; x < 38; x += 5) g.l(x, 34, x + 3, 37, 'Q');
    g.l(54, 14, 8, 34, 'u').l(54, 14, 30, 34, 'u');
    g.l(10, 38, 10, 70, 's').l(14, 38, 14, 70, 's'); g.r(4, 70, 16, 3, 'Yy'); g.r(5, 73, 14, 10, 'Bbu'.slice(0, 2)); g.l(5, 76, 18, 76, 'b');
    g.o('k'); }), PR, { glow: 'B' });

  // ================================================================ THE SEEDBED
  const SB = { k: '#06100c', x: '#020403',
    G: '#8ae0c4', g: '#4ab496', h: '#1e705a', j: '#0c3a30', E: '#a0ff80', e: '#3ad040', W: '#fff4dc', w: '#d8ccaa', v: '#9a8e74', M: '#c83444', m: '#6a0a14', T: '#66766e', D: '#0a0204' };
  const eyeball = (g, x, y, r) => { g.e(x, y, r, r, 'Www'.slice(0, 2) + 'v'); g.e(x - .5, y, r * .55, r * .55, 'Ee'); g.e(x - .8, y, r * .25, r * .25, 'D'); g.px(Math.round(x - r * .4), Math.round(y - r * .4), 'W'); };
  R('prop_sb_eyestalk', [0, 1].map(f => S(12, 26, g => { g.l(6, 25, 5 + f, 9, 'h', 'j').l(7, 25, 6 + f, 9, 'g'); g.e(6, 24, 4, 2, 'gh'); eyeball(g, 5 + f, 6, 4.5); g.o('k'); })), SB, { fps: .6 });
  R('prop_sb_eyestalk2', [0, 1].map(f => S(16, 20, g => { g.l(4, 19, 3, 8, 'h').l(11, 19, 12 - f, 5, 'h'); g.e(8, 18, 6, 2.4, 'gh'); eyeball(g, 3, 6, 3); eyeball(g, 12 - f, 3, 3); g.o('k'); })), SB, { fps: .4 });
  R('prop_sb_fang', one(12, 18, g => { g.p([[2, 17], [10, 17], [7, 2], [5, 0]], 'w').p([[2, 17], [6, 17], [5, 1]], 'W'); g.r(0, 15, 12, 3, 'Mm'); g.o('k'); }), SB);
  R('prop_sb_sac', one(14, 16, g => { g.e(7, 9, 6, 6, 'Ggh'); g.e(6, 8, 3, 3, 'G'); g.px(5, 6, 'W'); g.l(7, 3, 6, 0, 'T').l(9, 4, 12, 1, 'T'); g.o('k'); }), SB, { glow: 'Gg' });

  // ================================================================ THE SHADOW VILLAGE
  const SV = { k: '#02040a', x: '#010206',
    L: '#fff0b0', l: '#ffc860', I: '#20283a', i: '#141a26', j: '#06080e', B: '#344a90', b: '#1a2a5e', n: '#0c1430', G: '#1e4c58', g: '#0c2630', T: '#06161e', W: '#90b0ff' };
  R('prop_sv_lamp', one(14, 46, g => { g.r(6, 10, 2, 36, 'Ii').r(4, 41, 6, 5, 'Iij'); g.r(5, 18, 4, 2, 'I'); g.p([[2, 3], [12, 3], [10, 10], [4, 10]], 'i'); g.r(4, 4, 6, 5, 'L'); g.l(7, 4, 7, 8, 'l'); g.p([[3, 3], [7, 0], [11, 3]], 'I'); g.o('k'); }), SV, { glow: 'Ll' });
  R('prop_sv_binbox', one(12, 16, g => { g.r(1, 3, 10, 12, 'Bbn'); g.r(0, 2, 12, 2, 'B'); g.l(3, 5, 3, 13, 'n').l(6, 5, 6, 13, 'n').l(9, 5, 9, 13, 'n'); g.r(5, 0, 2, 2, 'b'); g.o('k'); }), SV);
  R('prop_sv_bench', one(20, 12, g => { g.r(1, 2, 18, 2, 'Bb').r(1, 6, 18, 2, 'Bb'); g.l(3, 8, 3, 11, 'I').l(16, 8, 16, 11, 'I').l(2, 4, 2, 7, 'i').l(17, 4, 17, 7, 'i'); g.o('k'); }), SV);
  R('prop_sv_booth', one(14, 32, g => { g.r(1, 2, 12, 30, 'Bbn'); g.r(3, 6, 8, 18, 'W'); g.l(3, 12, 10, 12, 'b').l(3, 18, 10, 18, 'b').l(7, 6, 7, 23, 'b'); g.r(2, 2, 10, 3, 'L'); g.o('k'); }), SV, { glow: 'WL' });
  R('prop_sv_tree', one(24, 40, g => { g.r(11, 24, 3, 16, 'Ti'); g.e(12, 14, 10, 11, 'Ggg'.slice(0, 2) + 'T'); g.e(8, 9, 5, 5, 'G'); g.e(16, 18, 5, 5, 'gT'); g.o('k'); }), SV);

  // ================================================================ THE SHARDWORKS
  const SH = { k: '#04101a', x: '#02060a',
    C: '#e8faff', c: '#a0dcf8', d: '#58b0e0', e: '#2a80b8', f: '#145080', R: '#ff8890', r: '#f03040', q: '#7a0a10', S: '#8ab0c4', s: '#3a6078', t: '#1a3046', L: '#d0f4ff' };
  const xtal = (g, x, y, w, h, red) => { g.p([[x, y + h], [x + w, y + h], [x + w, y + w * .6], [x + w / 2, y], [x, y + w * .6]], red ? 'r' : 'd'); g.p([[x, y + h], [x + w / 2, y + h], [x + w / 2, y], [x, y + w * .6]], red ? 'R' : 'c'); g.l(x + w / 2, y + 1, x + w / 2, y + h, red ? 'q' : 'e'); };
  R('prop_sh_cluster', one(16, 20, g => { xtal(g, 5, 1, 5, 18); xtal(g, 1, 8, 4, 11); xtal(g, 10, 6, 5, 13); g.o('k'); }), SH);
  R('prop_sh_cluster2', one(14, 14, g => { xtal(g, 2, 3, 4, 10); xtal(g, 7, 0, 5, 13); g.o('k'); }), SH);
  R('prop_sh_red', one(16, 22, g => { xtal(g, 5, 0, 6, 21, 1); xtal(g, 1, 9, 4, 12, 1); xtal(g, 11, 7, 4, 14, 1); g.o('k'); }), SH, { glow: 'Rr' });
  R('prop_sh_cart', one(22, 18, g => { g.p([[1, 6], [21, 6], [18, 14], [4, 14]], 's').l(1, 6, 21, 6, 'S'); xtal(g, 5, 0, 4, 7); xtal(g, 10, 1, 4, 6); xtal(g, 14, 2, 3, 5); g.e(6, 15, 2.4, 2.4, 'st').e(16, 15, 2.4, 2.4, 'st'); g.o('k'); }), SH);
  R('prop_sh_lamp', one(10, 30, g => { g.r(4, 10, 2, 20, 'St').r(2, 27, 6, 3, 'St'); g.p([[5, 0], [9, 5], [5, 11], [1, 5]], 'c'); g.p([[5, 0], [5, 11], [1, 5]], 'C'); g.o('k'); }), SH, { glow: 'Cc' });

  // ================================================================ THE TORMENT PITS
  const TP = { k: '#140404', x: '#060101',
    W: '#fffaf0', w: '#f0e6d0', c: '#c0b090', R: '#e04040', r: '#b81c24', q: '#7a0c14', I: '#7e7e88', i: '#4a4a54', j: '#24242a', B: '#a8141c', b: '#4a0008', O: '#ff7a10', Y: '#ffc040', h: '#3a2a20' };
  const candles = (spec) => one(20, 20, g => { spec.forEach(([x, y, l, red]) => { g.r(x, 19 - l, 2, l, red ? 'Rrq'.slice(0, 2) : 'wc'); g.px(x, 19 - l, red ? 'R' : 'W'); g.px(x + (l % 2), 19 - l + 2, red ? 'r' : 'c'); g.px(x - 1, 19 - l + 3, red ? 'q' : 'c'); }); g.r(0, 18, 20, 2, 'cw'.slice(0, 1) + 'h'); g.o('k'); });
  const fl = list => list.map(([x, l]) => ({ x: x - 10 + .5, y: -l - 1 }));
  const C1 = [[3, 2, 9, 0], [6, 2, 13, 1], [9, 2, 7, 0], [12, 2, 11, 1], [15, 2, 5, 0]], C2 = [[4, 2, 6, 1], [8, 2, 14, 0], [12, 2, 9, 0], [15, 2, 4, 1]], C3 = [[2, 2, 5, 0], [5, 2, 8, 1], [9, 2, 16, 1], [13, 2, 10, 0], [16, 2, 6, 0]];
  R('prop_tp_candles', candles(C1), TP, { flame: fl(C1.map(c => [c[0], c[2]])), light: ['#ffb060', 36, .55] });
  R('prop_tp_candles2', candles(C2), TP, { flame: fl(C2.map(c => [c[0], c[2]])), light: ['#ffb060', 32, .5] });
  R('prop_tp_candles3', candles(C3), TP, { flame: fl(C3.map(c => [c[0], c[2]])), light: ['#ffb060', 38, .55] });
  R('prop_tp_candelabra', one(20, 40, g => { g.r(9, 10, 2, 30, 'Iij'.slice(0, 2)).r(5, 37, 10, 3, 'Iij'); g.l(1, 10, 19, 10, 'I').l(1, 10, 1, 6, 'I').l(19, 10, 19, 6, 'I').l(10, 10, 10, 4, 'I');
    for (const x of [1, 10, 19]) g.r(x - 1, x === 10 ? 0 : 2, 2, 4, 'wc'); g.px(4, 12, 'w').px(16, 13, 'w'); g.o('k'); }), TP, { flame: [{ x: -9, y: -38 }, { x: 0, y: -42 }, { x: 9, y: -38 }], light: ['#ffb060', 40, .55] });
  R('prop_tp_maiden', one(16, 34, g => { g.e(8, 8, 6, 7, 'Iij'); g.r(2, 8, 12, 25, 'Iij'); g.l(8, 3, 8, 32, 'j'); g.px(6, 7, 'k').px(10, 7, 'k').r(6, 11, 4, 1, 'k'); for (let y = 14; y < 32; y += 4) g.px(3, y, 'B').px(12, y + 2, 'B'); g.l(9, 20, 9, 33, 'B'); g.o('k'); }), TP);
  R('prop_tp_cage', one(18, 32, g => { g.l(9, 0, 9, 4, 'i'); g.e(9, 6, 7, 3, 'Ii'); for (let x = 3; x <= 15; x += 3) g.l(x, 6, x, 29, 'I'); g.r(1, 28, 16, 3, 'Iij'); g.r(5, 18, 7, 2, 'w').px(6, 16, 'w').px(10, 15, 'c'); g.o('k'); }), TP);
  R('prop_tp_brazier', one(16, 20, g => { g.l(3, 9, 1, 19, 'i').l(13, 9, 15, 19, 'i').l(8, 9, 8, 19, 'j'); g.e(8, 7, 7.5, 3, 'Iij'); g.e(8, 6, 6, 2, 'OY'); g.o('k'); }), TP, { flame: { x: 0, y: -16, size: 2 } });

  // ================================================================ THE WOODEN FORTRESS
  const FS = { k: '#1a0804', x: '#060202',
    W: '#f0f0f4', w: '#c8c8d0', v: '#9a9aa6', u: '#6a6a76', Y: '#fff0a0', y: '#f0c840', Q: '#c0901c', q: '#7a5010', T: '#e0802c', t: '#a24a12', h: '#5a2408',
    C: '#fff8e8', c: '#f0e0c0', R: '#c02e30', r: '#76101a', D: '#2a1a14', E: '#ff4040', e: '#ffa030' };   // e: ember eye-glow (the fortress palette has no blues)
  // a wagon wheel slung on a rope, candles stuck on it at odd angles, wax running off
  R('prop_fs_chandelier', one(30, 24, g => { g.l(15, 0, 15, 9, 'q'); g.l(15, 9, 4, 14, 'q').l(15, 9, 26, 13, 'q'); g.e(15, 15, 13, 3.2, 'tth'.slice(0, 2) + 'h'); g.e(15, 14.6, 10, 1.8, '.');
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; g.l(15, 15, 15 + Math.cos(a) * 12, 15 + Math.sin(a) * 3, 'h'); } g.e(15, 15, 2, 1.2, 'q');
    [[3, 7, 0], [8, 5, 1], [14, 6, 0], [20, 4, 1], [26, 7, 0]].forEach(([x, l, lean]) => { g.r(x - 1 + lean, 14 - l, 2, l, 'Cc'); g.px(x - 1, 15, 'c').px(x, 16, 'c'); }); g.o('k'); }), FS,
    { flame: [[3, 7, 0], [8, 5, 1], [14, 6, 0], [20, 4, 1], [26, 7, 0]].map(([x, l, lean]) => ({ x: x - 15 + lean, y: -9 - l })), light: ['#ffc070', 60, .6, .4] });
  // little skulls with different faces, on stubby posts
  const skull = (eyes, mouth) => one(12, 16, g => { g.r(5, 11, 2, 5, 'th').r(3, 14, 6, 2, 'th'); g.e(6, 5, 5, 5, 'Wwv'); g.r(3, 8, 6, 3, 'wv'); g.d(2, 4, eyes[0]); g.d(2, 5, eyes[1]); g.d(3, 9, mouth); g.o('k'); });
  R('prop_fs_skull_a', skull(['.xx.xx.'.slice(0, 7), '.xx.xx.'], 'x.x.x'), FS);          // plain stare
  R('prop_fs_skull_b', skull(['x.x.x.x', '.x...x.'], '.xxx.'), FS);                       // grin
  R('prop_fs_skull_c', skull(['.xx....', '.xx.xx.'], 'xxxxx'), FS);                        // wink, gritted teeth
  R('prop_fs_skull_d', skull(['xx...xx', '.xx.xx.'], '.x.x.'), FS);                        // angry brows
  R('prop_fs_candles', one(16, 12, g => { g.r(0, 9, 16, 3, 'th'); [[2, 6], [6, 8], [10, 5], [13, 7]].forEach(([x, l]) => g.r(x, 9 - l, 2, l, 'Cc')); g.o('k'); }), FS,
    { flame: [[2, 6], [6, 8], [10, 5], [13, 7]].map(([x, l]) => ({ x: x - 8 + .5, y: -l - 3 })), light: ['#ffb060', 30, .45] });
  R('prop_fs_rack', one(18, 26, g => { g.r(1, 4, 16, 2, 'th').r(1, 22, 16, 3, 'th').l(2, 4, 2, 24, 'h').l(15, 4, 15, 24, 'h'); [[4, 'v'], [8, 'w'], [12, 'v']].forEach(([x, c]) => { g.l(x, 1, x, 21, c); g.r(x - 1, 14, 3, 1, 'Q'); }); g.o('k'); }), FS);
  // a flag made of a red blanket with a brown patch sewn on, a skull daubed on it, nailed to a crooked stick
  R('prop_fs_banner', one(14, 34, g => { g.l(5, 0, 7, 34, 'h').l(6, 0, 8, 34, 't'); g.p([[7, 3], [13, 4], [12, 20], [9, 24], [7, 22]], 'R').p([[7, 3], [9, 3], [9, 22], [7, 22]], 'r'); g.r(10, 14, 3, 4, 'T');
    g.e(10, 9, 2, 2, 'w'); g.px(9, 9, 'k').px(11, 9, 'k'); g.o('k'); }), FS);
  // support braces leaning on the walls: a | post with a \ strut, two crossed planks
  R('prop_fs_brace', one(16, 34, g => { g.r(2, 1, 3, 33, 'thh'.slice(0, 2)); g.l(4, 4, 14, 33, 't', 'h'); g.r(1, 31, 14, 3, 'th'); g.px(3, 6, 'w').px(12, 29, 'w'); g.o('k'); }), FS);
  R('prop_fs_brace2', one(18, 26, g => { g.l(1, 25, 16, 2, 'T', 't').l(2, 2, 17, 25, 'h', 't'); g.r(0, 23, 18, 3, 'th'); g.px(9, 13, 'w'); g.o('k'); }), FS);
  R('prop_fs_ladder', one(12, 36, g => { g.l(2, 0, 1, 35, 't').l(9, 1, 10, 35, 'h'); for (let y = 4; y < 35; y += 5) g.l(1 + (y % 3 === 0 ? 1 : 0), y, 10, y + (y % 2 ? 1 : -1), 'T'); g.o('k'); }), FS);
  R('prop_fs_bucket', one(12, 14, g => { g.p([[1, 4], [11, 4], [10, 13], [2, 13]], 't').l(1, 4, 11, 4, 'T'); g.l(2, 7, 10, 7, 'u').l(2, 11, 10, 11, 'u'); g.l(1, 4, 6, -1, 'u').l(6, -1, 11, 4, 'u'); g.o('k'); }), FS);
  R('prop_fs_candles2', one(10, 16, g => { g.r(1, 13, 8, 3, 'th'); g.r(2, 3, 3, 10, 'Cc').r(6, 7, 2, 6, 'Cc'); g.px(1, 8, 'c').px(1, 9, 'c').px(5, 11, 'c').px(8, 12, 'c'); g.o('k'); }), FS,
    { flame: [{ x: -2, y: -14 }, { x: 2, y: -10 }], light: ['#ffb060', 28, .45] });

  // ================================================================ MONSTERS: PALACE DULAIT (they all hold ice cream; cold)
  // the scooper: a soda jerk in a paper hat holding a huge cone up like a torch (caster: drops freezing circles)
  R('ic_scooper', F(18, 26, 3, (g, f) => { const b = f === 1 ? 1 : 0, up = f === 2 ? -3 : 0;
    g.r(5, 20 - b, 3, 6, 'VV').r(10, 20 + b, 3, 6, 'VV'); g.r(4, 11, 10, 10, 'wvV'); g.r(4, 15, 10, 1, 's'); g.e(9, 7, 4, 4, 'ScS'.slice(0, 1) + 'cd'); g.r(5, 2, 8, 3, 'Ww'); g.r(5, 4, 8, 1, 's'); g.px(7, 7, 'k').px(10, 7, 'k').r(8, 9, 2, 1, 'u');
    cone(g, 2, 11 + up, 7); g.e(2, 9 + up, 3, 2.6, 'Bb'); if (f === 2) { g.px(0, 4, 'B').px(4, 3, 'W').px(2, 2, 'B'); } g.o('k'); }), IC, { glow: 'B' });
  // a cone on legs: hops at you (swarm)
  R('ic_cone', F(12, 16, 2, (g, f) => { const s = f ? 1 : 0; cone(g, 6, 6 - s, 9); g.e(6, 4 - s, 4.5, 3.6, f ? 'Pqp'.slice(0, 1) + 'pq' : 'Sst'); g.px(4, 5 - s, 'k').px(7, 5 - s, 'k'); g.l(4, 14 - s, 3, 15, 'e').l(8, 14 - s, 9, 15, 'e'); g.o('k'); }), IC);
  // the sundae: a walking glass of ice cream that lobs scoops (freezing puddles)
  R('ic_sundae', F(20, 24, 3, (g, f) => { const b = f === 1 ? 1 : 0; g.r(8, 18, 4, 4, 'w').r(5, 21, 10, 2, 'wv'); g.l(7, 22, 5, 23 + b, 'V').l(13, 22, 15, 23 - b, 'V');
    g.p([[2, 10], [18, 10], [14, 18], [6, 18]], 'B'); g.l(2, 10, 18, 10, 'W'); scoopS(g, 6, 9, 4, 2); scoopS(g, 14, 9, 4, 1); scoopS(g, 10, 5, 4.5, 0); g.e(10, 0, 1.6, 1.6, 'Rt');
    g.px(8, 13, 'k').px(12, 13, 'k'); if (f === 2) g.e(2, 4, 2.4, 2.2, 'Pq'); g.o('k'); }), IC);
  // a popsicle with a scowl: shoots shards of ice
  R('ic_popsicle', F(12, 22, 3, (g, f) => { const s = f === 1 ? 1 : 0; g.r(3, 1, 7, 15, 'BbB'.slice(0, 2) + 'n'); g.r(3, 1, 7, 3, 'P'); g.r(5, 16, 2, 6 - s, 'C'); g.px(5, 7, 'k').px(8, 7, 'k').l(4, 5, 6, 6, 'k').l(9, 5, 7, 6, 'k').r(5, 10, 3, 1, 'k');
    if (f === 2) g.px(1, 4, 'W').px(0, 6, 'B'); g.o('k'); }), IC, { glow: 'B' });

  // ================================================================ MONSTERS: THE WOODEN FORTRESS (skulls)
  // a winged skull (swarm, flying): flapping bat wings
  R('fs_skull', F(18, 14, 2, (g, f) => { const w = f ? -2 : 2; g.p([[1, 5 + w], [5, 4], [5, 8]], 'h').p([[17, 5 + w], [13, 4], [13, 8]], 'h').l(1, 5 + w, 4, 9, 't').l(17, 5 + w, 14, 9, 't');
    g.e(9, 6, 4.5, 4.5, 'Wwv'); g.r(6, 9, 6, 3, 'wv'); g.px(7, 5, 'x').px(8, 5, 'x').px(10, 5, 'x').px(11, 5, 'x').px(7, 6, 'E').px(11, 6, 'E'); g.d(7, 10, 'x.x.x'.slice(0, 5)); g.o('k'); }), FS, { glow: 'E', fly: 9 });
  // the skull caller: a hooded priest with a skull for a face, a staff topped by a skull (summoner)
  R('fs_skullcaller', F(20, 28, 3, (g, f) => { const b = f === 1 ? 1 : 0, up = f === 2 ? -2 : 0; g.p([[4, 27], [16, 27], [14, 10], [6, 10]], 'r').p([[4, 27], [10, 27], [9, 10], [6, 10]], 'R');
    g.e(10, 8, 5, 5.5, 'rRr'.slice(0, 2) + 'D'); g.e(10, 9, 3.2, 3.6, 'Wwv'); g.px(9, 8, 'x').px(11, 8, 'x').px(9, 9, 'e').r(9, 11, 3, 1, 'x');
    g.l(3, 26, 3, 4 + up, 'h'); g.e(3, 3 + up, 2.4, 2.4, 'Wwv'); g.px(2, 3 + up, 'x').px(4, 3 + up, 'x'); if (f === 2) { g.px(0, 0, 'e').px(6, 1, 'e'); } g.l(5, 26 - b, 5, 27, 'h'); g.o('k'); }), FS, { glow: 'e' });
  // big tanky skulls, each with its own face (they share one body; the map's monster table names them all)
  const bigSkull = (eyes, mouth, brow) => F(28, 30, 2, (g, f) => { const s = f ? 1 : 0; g.r(8, 25 - s, 4, 5, 'th').r(16, 25 + s, 4, 5, 'th');
    g.e(14, 12, 12, 11.5, 'Wwv'); g.r(6, 17, 16, 7, 'wvu'.slice(0, 2) + 'u'); g.l(6, 21, 22, 21, 'u'); eyes(g); mouth(g); if (brow) brow(g);
    g.p([[13, 15], [15, 15], [14, 17]], 'x'); for (let x = 3; x <= 25; x += 4) g.px(x, 2 + (x % 8 === 3 ? 1 : 0), 'v'); g.o('k'); });
  const ROUND = g => { g.e(9, 10, 3, 3.4, 'x').e(19, 10, 3, 3.4, 'x').px(9, 10, 'E').px(19, 10, 'E'); };
  R('fs_bigskull_grin', bigSkull(ROUND, g => { for (let x = 8; x <= 20; x += 2) g.r(x, 19, 1, 3, 'x'); g.l(8, 18, 20, 18, 'x'); }), FS, { glow: 'E' });
  R('fs_bigskull_scream', bigSkull(g => { g.e(9, 9, 3, 4, 'x').e(19, 9, 3, 4, 'x'); g.px(9, 10, 'e').px(19, 10, 'e'); }, g => { g.e(14, 20, 4, 3.4, 'x'); g.r(11, 17, 6, 1, 'w'); }), FS, { glow: 'e' });
  R('fs_bigskull_wink', bigSkull(g => { g.l(6, 10, 12, 10, 'x').l(6, 11, 12, 11, 'x'); g.e(19, 10, 3, 3.4, 'x').px(19, 10, 'E'); }, g => { g.l(9, 19, 19, 20, 'x').l(17, 20, 20, 18, 'x'); }), FS, { glow: 'E' });
  R('fs_bigskull_angry', bigSkull(ROUND, g => { g.r(9, 19, 11, 2, 'x'); for (let x = 9; x < 20; x += 2) g.px(x, 19, 'w'); }, g => { g.l(5, 6, 12, 8, 'x').l(23, 6, 16, 8, 'x'); }), FS, { glow: 'E' });
  R('fs_bigskull_sad', bigSkull(g => { g.e(9, 11, 3, 3, 'x').e(19, 11, 3, 3, 'x').px(9, 12, 'e').px(19, 12, 'e'); g.px(8, 15, 'e').px(8, 16, 'e'); }, g => { g.l(10, 20, 18, 20, 'x').px(9, 21, 'x').px(19, 21, 'x'); }, g => { g.l(6, 8, 11, 6, 'x').l(22, 8, 17, 6, 'x'); }), FS, { glow: 'e' });
})();
