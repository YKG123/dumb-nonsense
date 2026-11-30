// Lanternwitch — MAP-ONLY signature areas, sprites: the Esports Arena, the Mahjong Parlour, the Carpet Emporium.
// The three YAKUMAN (Mahjong Parlour rulers): Big Three Dragons, Big Four Winds, Thirteen Orphans; living tiles, dice, riichi sticks;
// the props of all three places. Painter: js/art/paint.js. Sprites face LEFT, light from the upper-left.
(function () {
  const LW = window.LW, { S, F } = LW.Paint;
  const PAL = {
    k: '#1a1410', x: '#0a0608',
    W: '#fffcf0', I: '#f0e6cc', i: '#c8bc9c', j: '#8a7e64',          // tile ivory
    G: '#3aa060', g: '#1e7040', H: '#0e4024',                        // tile back green
    R: '#ff3a30', r: '#b01414', q: '#5a0808',                        // red ink / lacquer red
    V: '#30c050', v: '#147028',                                      // green ink (hatsu)
    B: '#3a5ae0', b: '#18288a', n: '#0c1440',                        // blue ink
    Y: '#ffe070', y: '#d0a030', Q: '#7a5410',                        // gold
    J: '#8af0c0', T: '#2aa078', K: '#0c4a38',                        // jade dragon
    F: '#ff8a40', C: '#8fd8f8', L: '#f8ec70', P: '#b88ae8',          // element accents
    s: '#f0c8a8', o: '#b07858',                                      // skin
    a: '#d0d4e0', A: '#7a7e94', z: '#2e3040',                        // steel
    w: '#e8f4ff', c: '#9cc0ec', d: '#4a6aa8',                        // wind
    e: '#e83aa0', E: '#8a1a60', m: '#40e8f0', M: '#147a8a',          // neon pink / cyan
    t: '#a06a3a', u: '#6a4220', h: '#3a2410',                        // wood
    p: '#e8d0a0', l: '#9a8a6a',                                      // paper / sand
    N: '#d4503a', O: '#283682', U: '#ecc458', X: '#e2d2ae', Z: '#145248'   // wool
  };
  const reg = (id, frames, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal: PAL }, extra || {}));
  const one = (w, h, fn) => [S(w, h, fn)];

  // ---------------------------------------------------------------- mahjong glyphs (7 wide; '#' = ink)
  const GLY = {
    chun: ['   #   ', '#######', '#  #  #', '#######', '   #   ', '   #   ', '   #   '],
    hatsu: ['## # ##', '  ###  ', '#######', ' # # # ', '## # ##', ' #   # ', '#  #  #'],
    ton: ['   #   ', '#######', ' ##### ', ' # # # ', ' ##### ', '  ###  ', '# # # #'],
    nan: ['   #   ', '#######', '   #   ', '#######', '# # # #', '# ### #', '#  #  #'],
    sha: ['#######', '  # #  ', '#######', '# # # #', '# # ###', '#     #', '#######'],
    pei: [' #  #  ', ' #  # #', ' #  ## ', '##  #  ', ' #  #  ', ' #  # #', '##  ###'],
    pin: ['  ###  ', ' #   # ', '#  #  #', '# ### #', '#  #  #', ' #   # ', '  ###  '],
    sou: [' #   # ', ' #   # ', ' #   # ', '  # #  ', ' #   # ', ' #   # ', ' #   # '],
    man: ['#######', '       ', ' ##### ', ' # # # ', ' ##### ', '#  #  #', '# # # #'] };
  const ink = (g, x, y, gl, c) => GLY[gl].forEach((row, j) => g.d(x, y + j, row.replace(/ /g, ' ').replace(/#/g, c)));
  // a standing tile: green back slab behind, ivory face, a glyph. (x, y) = face top-left, face w x h
  const tile = (g, x, y, w, h, gl, c, frame) => { g.r(x + 1, y + 1, w + 1, h + 1, 'GgH'); g.r(x, y, w, h, 'WIi');
    if (gl === 'haku') { g.r(x + 2, y + 2, w - 4, h - 4, frame || 'B'); g.r(x + 3, y + 3, w - 6, h - 6, 'I'); }
    else if (gl) ink(g, x + ((w - 7) >> 1), y + ((h - 7) >> 1), gl, c); };
  // a small tile (6x8) with a coloured mark only (too small for glyphs)
  const chip = (g, x, y, c, c2) => { g.r(x + 1, y + 1, 6, 8, 'gH'); g.r(x, y, 6, 8, 'WIi'); g.r(x + 2, y + 2, 2, 4, c); if (c2) g.px(x + 3, y + 3, c2); };

  // ================================================================ YAKUMAN (Mahjong Parlour rulers)
  // DAISANGEN — Big Three Dragons: the three dragon tiles (red Chun, green Hatsu, white Haku) stood up in a triangle, a jade
  // dragon coiling through them; attacking, the tiles flare and the dragon rears with its jaws open
  reg('boss_daisangen', F(60, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    const body = []; for (let t = 0; t <= 1.0001; t += .025) body.push([6 + t * 46, 56 - t * 34 + Math.sin(t * 8 + f * .8) * 5]);
    // the coil behind, the three tiles stood in front of it (all three glyphs must read), the head rearing over the top
    body.forEach(([x, y]) => g.e(x, y, 4, 3.4, 'JTK')); body.forEach(([x, y], i) => { if (i % 3 === 0) g.px(x, y + 2, 'Y'); });
    tile(g, 21, 2 - s + (atk ? -2 : 0), 15, 19, 'haku', 'B', 'B');
    tile(g, 1, 30 + s, 15, 19, 'chun', atk ? 'F' : 'R');
    tile(g, 42, 36 - s, 15, 19, 'hatsu', atk ? 'J' : 'V');
    // the head at the top of the coil (facing left): snout, horns, whiskers, mane
    const [hx, hy] = body[body.length - 1]; g.e(hx - 2, hy - 6, 6, 4.5, 'JTK').p([[hx - 12, hy - 7], [hx - 4, hy - 9], [hx - 4, hy - 3], [hx - 12, hy - 4]], 'T');
    g.l(hx, hy - 10, hx + 5, hy - 17, 'Y').l(hx + 3, hy - 9, hx + 9, hy - 14, 'y').l(hx - 12, hy - 5, hx - 18, hy - 1 + s, 'Y').l(hx - 11, hy - 6, hx - 17, hy - 10 - s, 'y');
    g.px(hx - 5, hy - 8, 'R').px(hx - 4, hy - 8, 'R');
    if (atk) g.p([[hx - 13, hy - 3], [hx - 5, hy - 3], [hx - 9, hy + 2]], 'q').d(hx - 12, hy - 3, 'W W W');
    for (let i = 0; i < 4; i++) g.px(hx + 4 + i * 2, hy - 4 + (i & 1), 'R');   // mane
    g.o('k'); }), { glow: 'RFVJY', light: ['#ff8040', 52, .4] });

  // SUUSHII — Big Four Winds: a storm spirit with a furious face inside a whirl of cloud, its wind-bag looped over its head, the four
  // wind tiles (East South West North) circling it; attacking, the bag bursts open and the tiles fly wide
  reg('boss_suushii', F(62, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2, sp = atk ? 4 : 0;
    // the wind bag arching over the head
    for (let a = 3.3; a < 6.2; a += .08) g.e(31 + Math.cos(a) * 20, 20 + Math.sin(a) * 15, 2.6, 2.6, 'wcd');
    // cloud body: a stack of puffs turning
    [[31, 40, 13, 10], [20, 46, 9, 7], [42, 46, 9, 7], [31, 52, 11, 7], [24, 32, 8, 7], [38, 32, 8, 7]].forEach(([x, y, rx, ry], i) => g.e(x + (i & 1 ? s : -s), y, rx, ry, 'wcd'));
    for (let a = 0; a < 6.283; a += .5) g.px(31 + Math.cos(a + f) * 9, 42 + Math.sin(a + f) * 5, 'd');   // the swirl inside
    // the face: blue skin, white wild brows, bared teeth
    g.e(31, 30, 7, 7, 'cdn').l(24, 24, 29, 26, 'W').l(38, 24, 33, 26, 'W').px(27, 28, 'L').px(35, 28, 'L').px(28, 28, 'x').px(34, 28, 'x');
    g.r(27, 33, 9, 2 + (atk ? 2 : 0), 'q').d(27, 33, 'W W W W W');
    // the four wind tiles at the compass points (they swing a little each frame; fly wide when attacking)
    const T = [['ton', 46 + sp, 4 - sp + s], ['nan', 47 + sp, 40 + sp - s], ['sha', 2 - sp, 40 + sp + s], ['pei', 2 - sp, 4 - sp - s]];
    T.forEach(([gl, x, y]) => tile(g, x, y, 11, 13, gl, gl === 'pei' ? 'B' : 'b'));
    if (atk) for (let i = 0; i < 5; i++) g.l(10 + i * 10, 58, 4 + i * 10, 61, 'w');
    g.o('k'); }), { glow: 'Lw', light: ['#a0d0ff', 56, .4] });

  // KOKUSHI MUSOU — Thirteen Orphans: a lone armoured warrior laced in lamellar of ivory tiles, a gold crescent on the helmet, a halo
  // of the thirteen orphan tiles behind; attacking, the sword comes up over the head
  reg('boss_kokushi', F(54, 64, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    // the halo of 13 small tiles (each a different mark)
    const M = [['r', 0], ['V', 0], ['B', 0], ['R', 'W'], ['v', 'W'], ['b', 'W'], ['x', 0], ['x', 'W'], ['A', 0], ['A', 'W'], ['B', 'R'], ['V', 'R'], ['R', 'V']];
    for (let i = 0; i < 13; i++) { const a = Math.PI * (1.05 + i / 12 * .9) + (s ? .03 : 0), x = 26 + Math.cos(a) * 24 - 3, y = 24 + Math.sin(a) * 20 - 4; chip(g, x, y, M[i][0], M[i][1] || null); }
    // legs + armoured skirt of tiles
    g.r(19 - s, 46, 5, 14, 'zx').r(29 + s, 46, 5, 14, 'zx').d(17 - s, 59, 'kkkkkk').d(29 + s, 59, 'kkkkkk');
    for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) g.r(15 + c * 5 + (r ? 2 : 0), 40 + r * 4, 4, 5, 'WIi');
    // torso: lamellar of tiles laced in red
    g.p([[15, 22], [37, 22], [35, 41], [17, 41]], 'z'); for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) g.r(16 + c * 4, 23 + r * 4, 3, 3, r === 1 ? 'IIi' : 'WIi');
    g.l(16, 27, 35, 27, 'r').l(16, 35, 35, 35, 'r');
    // shoulder plates
    g.r(8, 21, 9, 7, 'aAz').r(35, 21, 9, 7, 'aAz');
    // helmet with the gold crescent, the face mask
    g.e(26, 15, 7, 7, 'aAz').r(19, 15, 15, 3, 'Az').p([[16, 8], [20, 11], [26, 6], [32, 11], [36, 8], [33, 4], [26, 3], [19, 4]], 'y').rim('YyQ');
    g.r(22, 16, 9, 4, 'q').px(23, 17, 'L').px(28, 17, 'L');
    // arms + the sword (low guard, or raised over the head)
    if (!atk) { g.l(12, 28, 8, 40 + s, 'z', 1).l(8, 40 + s, -2, 56, 'a').l(9, 41 + s, -1, 57, 'A').r(6, 38 + s, 4, 3, 'Q'); g.l(40, 28, 42, 40, 'z', 1); }
    else { g.l(12, 26, 14, 10, 'z', 1).l(14, 10, 40, -2, 'a').l(14, 11, 40, -1, 'A').r(12, 8, 4, 4, 'Q'); g.l(40, 28, 20, 12, 'z', 1); }
    g.o('k'); }), { glow: 'L', light: ['#b88ae8', 44, .35] });

  // ================================================================ mahjong monsters
  // a living tile: hops at you on stubby legs, glaring out of its own face (2 walk frames)
  reg('mj_tile', F(14, 18, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(3 - s, 14, 2, 3, 'k').r(9 + s, 14, 2, 3, 'k'); tile(g, 1, 1 - s, 10, 13, 'pin', 'B'); g.px(4, 3 - s, 'R').px(7, 3 - s, 'R').l(3, 2 - s, 5, 3 - s, 'k').l(8, 3 - s, 10, 2 - s, 'k'); g.o('k'); }));
  // a die from the autotable: rolls at you and bursts
  reg('mj_dice', F(12, 12, 2, (g, f) => { g.r(1, 2, 10, 9, 'WIi'); g.p([[1, 2], [4, 0], [12, 0], [11, 2]], 'I');
    if (!f) g.px(3, 4, 'R').px(6, 6, 'R').px(9, 8, 'R'); else g.px(3, 4, 'x').px(9, 4, 'x').px(3, 8, 'x').px(9, 8, 'x').px(6, 6, 'R'); g.o('k'); }), { glow: 'R' });
  // a riichi stick: the thousand-point bar, floating and shooting
  reg('mj_stick', F(18, 10, 2, (g, f) => { const s = f ? 1 : 0; g.r(1, 3 + s, 16, 3, 'WIi').e(9, 4.5 + s, 1.6, 1.6, 'R'); g.px(4, 4 + s, 'x').px(14, 4 + s, 'x'); if (f) g.l(0, 8, 17, 8, 'Y'); g.o('k'); }), { glow: 'RY', fly: 7, light: ['#ff4040', 20, .35] });

  // ================================================================ props: the Esports Arena
  reg('prop_es_camera', one(16, 24, g => { g.l(8, 12, 2, 23, 'z').l(8, 12, 14, 23, 'z').l(8, 12, 8, 23, 'A');
    g.r(3, 4, 11, 8, 'aAz').r(0, 6, 4, 4, 'zx').px(1, 7, 'm').r(12, 2, 3, 3, 'z').px(11, 5, 'R'); g.o('k'); }), { glow: 'Rm' });
  reg('prop_es_bannerR', one(12, 26, g => { g.r(1, 24, 10, 2, 'Az'); g.r(2, 1, 8, 23, 'RrQ'); g.e(6, 8, 3, 3, 'YyQ'); g.r(3, 14, 6, 1, 'W').r(3, 17, 6, 1, 'W').r(3, 20, 4, 1, 'W'); g.o('k'); }));
  reg('prop_es_bannerB', one(12, 26, g => { g.r(1, 24, 10, 2, 'Az'); g.r(2, 1, 8, 23, 'BbO'); g.p([[6, 4], [9, 9], [6, 12], [3, 9]], 'm'); g.r(3, 14, 6, 1, 'W').r(3, 17, 6, 1, 'W').r(3, 20, 4, 1, 'W'); g.o('k'); }), { glow: 'm' });
  reg('prop_es_light', one(12, 28, g => { g.l(6, 10, 1, 27, 'A').l(6, 10, 11, 27, 'A').l(6, 8, 6, 27, 'z'); g.r(2, 1, 8, 8, 'aAz').e(4, 5, 2, 2, 'WL'); g.o('k'); }), { glow: 'WL', light: ['#ffffff', 40, .4] });
  reg('prop_es_fridge', one(14, 24, g => { g.r(1, 1, 12, 22, 'zxx'); g.r(2, 3, 10, 18, 'M'); for (let y = 5; y < 20; y += 4) for (let x = 3; x < 11; x += 2) g.px(x, y, (x + y) % 3 ? 'L' : 'e'); g.r(1, 1, 12, 2, 'e'); g.o('k'); }), { glow: 'MLe', light: ['#40e8f0', 30, .45] });
  reg('prop_es_merch', one(20, 18, g => { g.l(1, 2, 19, 2, 'A').l(1, 2, 1, 17, 'A').l(19, 2, 19, 17, 'A');
    [['RrQ', 3], ['BbO', 8], ['eE', 13]].forEach(([c, x]) => { g.p([[x, 3], [x + 4, 3], [x + 5, 6], [x + 4, 6], [x + 4, 12], [x, 12], [x, 6], [x - 1, 6]], c[1] || c[0]).rim(c.length > 2 ? c : c + 'x'); }); g.o('k'); }));
  // stage deco (on the esports_stage landmark): gaming chairs (red team / blue team), the trophy
  reg('prop_es_chairR', one(10, 14, g => { g.r(2, 0, 6, 8, 'RrQ').r(3, 1, 4, 5, 'x').r(1, 8, 8, 2, 'rQ').l(5, 10, 5, 12, 'z').d(2, 13, 'zzzzzz'); g.o('k'); }));
  reg('prop_es_chairB', one(10, 14, g => { g.r(2, 0, 6, 8, 'BbO').r(3, 1, 4, 5, 'x').r(1, 8, 8, 2, 'bn').l(5, 10, 5, 12, 'z').d(2, 13, 'zzzzzz'); g.o('k'); }));
  reg('prop_es_trophy', one(14, 22, g => { g.r(3, 18, 8, 4, 'zx'); g.r(5, 14, 4, 4, 'yQ'); g.e(7, 7, 6, 7, 'YyQ').r(1, 0, 12, 2, 'Y'); g.l(0, 3, 1, 8, 'y').l(13, 3, 12, 8, 'y'); g.px(5, 5, 'W'); g.o('k'); }), { glow: 'YW', light: ['#ffe070', 34, .5] });

  // ================================================================ props: the Mahjong Parlour
  reg('prop_mj_lantern', one(12, 26, g => { g.l(6, 0, 6, 25, 'h').r(3, 24, 6, 2, 'h'); g.e(6, 9, 5, 6, 'RrQ').r(4, 2, 4, 2, 'y').r(4, 15, 4, 2, 'y'); g.l(1, 9, 11, 9, 'q').l(6, 4, 6, 14, 'q'); g.l(6, 17, 6, 20, 'y'); g.o('k'); }), { glow: 'Rr', light: ['#ff7040', 36, .5] });
  reg('prop_mj_cat', one(12, 14, g => { g.r(1, 11, 10, 3, 'rq'); g.e(6, 8, 4, 3.5, 'WIi').e(6, 4, 3.6, 3.2, 'WIi').p([[3, 2], [4, -1], [5, 2]], 'I').p([[7, 2], [8, -1], [9, 2]], 'I');
    g.l(9, 6, 10, 1, 'I').px(10, 0, 'I').px(5, 4, 'x').px(7, 4, 'x').px(6, 5, 'R').r(4, 7, 4, 1, 'R').e(6, 9, 1.4, 1.4, 'Y'); g.o('k'); }), { glow: 'Y' });
  reg('prop_mj_bamboo', one(10, 20, g => { g.r(2, 14, 7, 6, 'BbO'); [[4, 2], [6, 0], [5, 4]].forEach(([x, y], i) => { g.l(x, y, x, 14, i & 1 ? 'V' : 'v'); g.px(x, y + 4, 'G').px(x, y + 8, 'G'); g.l(x, y + 2, x + (i & 1 ? 3 : -3), y, 'V'); }); g.o('k'); }));
  reg('prop_mj_board', one(16, 24, g => { g.l(3, 16, 1, 23, 'h').l(12, 16, 14, 23, 'h'); g.r(0, 0, 16, 17, 'ttu').r(1, 1, 14, 15, 'x');
    for (let r = 0; r < 5; r++) { g.r(2, 2 + r * 3, 2, 2, r ? 'p' : 'Y'); g.r(5, 2 + r * 3, 5 + ((r * 7) % 4), 1, 'p'); g.r(12, 2 + r * 3, 2, 1, r < 2 ? 'R' : 'p'); } g.o('k'); }), { glow: 'pYR' });
  reg('prop_mj_vend', one(14, 24, g => { g.r(1, 1, 12, 22, 'rrq'); g.r(2, 3, 10, 11, 'x'); for (let y = 4; y < 13; y += 3) for (let x = 3; x < 11; x += 2) g.px(x, y, (x * y) % 3 ? 'W' : 'm'); g.r(2, 16, 10, 3, 'p').r(4, 20, 6, 2, 'x'); g.o('k'); }), { glow: 'Wmp', light: ['#ffd0a0', 26, .4] });
  reg('prop_mj_bigtile', [S(22, 28, g => { tile(g, 1, 1, 18, 24, 'chun', 'R'); g.o('k'); }), S(22, 28, g => { tile(g, 1, 1, 18, 24, 'hatsu', 'V'); g.o('k'); }), S(22, 28, g => { tile(g, 1, 1, 18, 24, 'haku', 'B', 'B'); g.o('k'); })], { glow: 'RVB', fps: .6, light: ['#ffe0a0', 50, .45] });
  reg('prop_mj_chair', one(10, 14, g => { g.r(2, 0, 7, 8, 'qrq').r(1, 8, 9, 2, 'rq').l(2, 10, 2, 13, 'h').l(8, 10, 8, 13, 'h'); g.o('k'); }));

  // ================================================================ props: the Carpet Emporium
  // rolled rugs stood on end in a bundle (each roll a different wool)
  reg('prop_rug_roll', one(14, 26, g => { [['NrQ', 1, 3], ['OnB', 5, 0], ['UyQ', 9, 4]].forEach(([c, x, y]) => { g.r(x, y + 2, 4, 23 - y, c); g.e(x + 2, y + 2, 2, 1.4, 'X'); g.px(x + 2, y + 2, c[2]); }); g.o('k'); }));
  // a carpet thrown over a display stand, its fringe hanging
  reg('prop_rug_stand', one(18, 22, g => { g.l(2, 6, 2, 21, 'h').l(15, 6, 15, 21, 'h'); g.r(0, 4, 18, 13, 'NrQ'); g.r(2, 6, 14, 9, 'O'); g.p([[9, 7], [13, 10], [9, 13], [5, 10]], 'U'); g.px(9, 10, 'N');
    for (let x = 0; x < 18; x += 2) g.l(x, 17, x, 19, 'X'); g.o('k'); }));
  reg('prop_lantern_brass', one(10, 26, g => { g.l(5, 0, 5, 25, 'Q').r(2, 24, 6, 2, 'Q'); g.p([[5, 4], [9, 10], [7, 17], [3, 17], [1, 10]], 'y').rim('YyQ'); for (let y = 8; y < 16; y += 2) for (let x = 3; x < 8; x += 2) g.px(x, y, 'L'); g.p([[5, 1], [7, 4], [3, 4]], 'y'); g.o('k'); }), { glow: 'L', light: ['#ffc060', 34, .5] });
  reg('prop_samovar', one(10, 16, g => { g.r(2, 13, 6, 3, 'yQ'); g.e(5, 9, 4, 4, 'YyQ').r(3, 2, 4, 3, 'yQ').e(5, 1, 2, 1, 'Y').l(9, 8, 11, 10, 'y').l(1, 7, -1, 7, 'Q'); g.o('k'); }));
  reg('prop_cushions', one(16, 9, g => { g.e(4, 5, 4, 3, 'NrQ').e(11, 5, 4.5, 3, 'OnB').e(8, 3, 3.5, 2.4, 'UyQ'); g.px(4, 5, 'U').px(11, 5, 'U'); g.o('k'); }));
  reg('prop_rug_pile', one(18, 13, g => { [['NrQ', 9], ['OnB', 6], ['ZTK', 3], ['UyQ', 0]].forEach(([c, y], i) => { g.r(i & 1 ? 0 : 1, y + 1, 16 + (i & 1), 3, c); for (let x = 2; x < 16; x += 4) g.px(x, y + 2, 'X'); }); g.o('k'); }));
})();
