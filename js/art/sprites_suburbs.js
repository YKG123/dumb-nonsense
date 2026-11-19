// Lanternwitch — ACT 4 "The Darkened Suburbs" sprites: street things, cat maids & crypt cats, factory machines, fire-elemental office staff,
// bosses, props (incl. the giant extruded letters, also used in stone for the act 5 Alphabet Ruins). Painter: js/art/paint.js.
(function () {
  const LW = window.LW, { S, F } = LW.Paint;
  const PAL = {
    k: '#120e18', z: '#06050a', W: '#ffffff',
    a: '#3a3048', b: '#5a4a6a', c: '#86749a',            // night-grey ghoul skin
    e: '#f2c9a4', E: '#c08a6c',                          // living skin
    m: '#e8e0e8', n: '#a898b0', o: '#584868',            // pale undead / maid apron
    s: '#c0c4d0', t: '#7a7e94', T: '#40425a',            // steel
    B: '#141420', C: '#262838', A: '#3c3e58',            // black dress / suit
    f: '#8a6a52', F: '#5a4038', g: '#33252e',            // wood / leather
    y: '#ffe08a', Y: '#ff9a40', O: '#d85a28', P: '#a02810', // fire
    r: '#ee3a4a', R: '#9c1c32', Q: '#50122a',            // red
    p: '#f070a0', q: '#40b0ff', h: '#ffe040', H: '#60d060', // factory paint: pink, blue, yellow, green
    i: '#6080ff', I: '#2840c0', j: '#101860',            // ink blue
    d: '#e0b860', D: '#94703a', G: '#5a4020',            // gold / sand (sphinx)
    w: '#f0e8d8', V: '#b0a490', v: '#706458',            // bandage / paper
    x: '#b88ae8', X: '#ead8ff', l: '#c8ffd0'             // shadow glow / eye glint
  };
  const reg = (id, frames, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal: PAL }, extra || {}));
  const hum = (g, f, o) => {
    const s = f ? 1 : 0, L = o.leg || 'TT', Bd = o.body;
    g.r(5 - s, 16, 3, 7, L).r(9 + s, 16, 3, 7, L[1] + L[1]).d(4 - s, 22, o.shoe || 'ggg').d(9 + s, 22, o.shoe || 'ggg');
    g.p([[4, 9], [12, 8], [13, 17], [4, 17]], Bd[1]).rim(Bd);
    g.l(5, 10, o.armX !== undefined ? o.armX : 1, (o.armY || 13) + s, Bd[1], 1).l(12, 10, 14, 15, Bd[2], 1);
    g.e(7, 5.5, 3.4, 3.6, o.skin || 'cba');
  };
  const catEars = (g, x, y, c) => g.p([[x, y + 2], [x + 1, y - 2], [x + 3, y + 1]], c).p([[x + 4, y + 1], [x + 6, y - 2], [x + 7, y + 2]], c);

  // ===================================================================================== Lost Subdivision
  reg('streetghoul', F(16, 23, 2, (g, f) => { hum(g, f, { body: 'tTT', leg: 'CC', skin: 'cba' }); g.r(4, 13, 9, 1, 'C').o();
    g.px(5, 5, 'X').px(7, 5, 'X').d(5, 7, 'zRz').px(10, 11, 'R'); }));
  reg('skinwalker', F(26, 22, 2, (g, f) => {
    const L = f ? [5, 11, 16, 22] : [7, 9, 18, 20];
    g.l(L[1], 12, L[1] - 1, 21, 'a', 1).l(L[3], 12, L[3] + 1, 21, 'a', 1).e(14, 10, 8, 4, 'cba').e(21, 9, 3.4, 4, 'cba').l(L[0], 12, L[0] - 2, 21, 'b', 1).l(L[2], 12, L[2] + 1, 21, 'b', 1);
    g.e(6.5, 7, 4.4, 4.4, 'wVv').p([[3, 4], [2, -1], [6, 3]], 'V').p([[8, 3], [11, -1], [10, 5]], 'V').rim('cba').o();
    g.px(5, 7, 'z').px(8, 7, 'z').px(5, 6, 'x').d(4, 10, 'vzv');
  }), { glow: 'x' });
  reg('porchmoth', F(16, 12, 2, (g, f) => {
    if (!f) g.p([[7, 6], [0, 0], [1, 9]], 'w').p([[9, 6], [16, 0], [15, 9]], 'V'); else g.p([[7, 6], [1, 3], [2, 11]], 'w').p([[9, 6], [15, 3], [14, 11]], 'V');
    g.e(8, 6.5, 1.8, 3.4, 'VvF').o('F'); g.px(3, 4, 'v').px(13, 4, 'v').px(7, 3, 'y').px(9, 3, 'y').l(7, 2, 5, 0, 'F').l(9, 2, 11, 0, 'F');
  }), { fly: 9, glow: 'y' });
  reg('nightdog', F(22, 14, 2, (g, f) => {
    const L = f ? [4, 9, 13, 18] : [6, 8, 15, 17];
    g.r(L[1], 8, 2, 6, 'CC').r(L[3], 8, 2, 6, 'CC').e(12.5, 6.5, 6.6, 3.4, 'ACB').e(6, 5.5, 3.8, 3.4, 'ACB').e(2.8, 7, 2.6, 2, 'ACB').r(L[0], 8, 2, 6, 'AC').r(L[2], 8, 2, 6, 'AC');
    g.p([[5, 3], [6, 0], [8, 3]], 'A').l(18, 5, 21, 2, 'C').o('z'); g.px(4, 5, 'y').px(5, 5, 'y').px(1, 8, 'w').px(3, 8, 'w');
  }), { glow: 'y' });
  reg('neighbour', F(16, 26, 2, (g, f) => {
    const s = f ? 1 : 0; g.r(5, 19, 3, 7, 'CC').r(9, 19, 3, 7, 'CC').d(4, 25, 'ggg').d(9, 25, 'ggg');
    g.p([[4, 9], [12, 9], [13, 20], [3, 20]], 'n').rim('mno').l(8, 9, 8, 19, 'o');
    g.l(4, 10, 0, 18 + s, 'n', 1).l(12, 10, 15, 18 - s, 'o', 1).e(8, 5, 3.6, 4.2, 'mno').o();
    g.px(6, 5, 'z').px(9, 5, 'z').d(6, 7, 'zzzz').px(0, 19 + s, 'm');
  }));
  // ===================================================================================== Sascha Manor / Kitty Crypt
  const maid = (g, f, o = {}) => { const s = f ? 1 : 0;
    g.r(5 - s, 18, 2, 5, 'mn').r(9 + s, 18, 2, 5, 'nn').d(4 - s, 22, 'BB').d(9 + s, 22, 'BB');
    g.p([[5, 9], [11, 9], [14, 19], [2, 19]], 'B').rim('ACB').p([[6, 11], [10, 11], [11, 19], [5, 19]], 'm').rim('mno').d(2, 19, 'm m m m m m');
    g.l(5, 10, o.armX !== undefined ? o.armX : 2, (o.armY || 14) + s, 'B', 1).l(11, 10, 13, 15, 'C', 1);
    g.e(8, 5.5, 3.4, 3.6, 'mno'); catEars(g, 4.5, 1.6, 'B'); g.d(5, 2, 'mmmmmm');
  };
  reg('catmaid', F(16, 23, 2, (g, f) => { maid(g, f); g.p([[13, 16], [16, 12 - (f ? 1 : 0)], [15, 17]], 'B').o(); g.px(6, 5, 'r').px(9, 5, 'r').d(7, 7, 'zz').px(1, 14 + (f ? 1 : 0), 'm'); }));
  reg('platemaid', F(16, 23, 2, (g, f) => { maid(g, f, { armX: 1, armY: 9 }); g.e(0.5, 8 + (f ? 1 : 0), 2.4, 1, 'WsT').o(); g.px(6, 5, 'r').px(9, 5, 'r').d(7, 7, 'zz'); }));
  reg('dustbunny', F(13, 11, 2, (g, f) => {
    g.e(6.5, 6.5 + (f ? .5 : 0), 6, 4.4 - (f ? .5 : 0), 'nno').rim('mno'); for (let k = 0; k < 7; k++) g.px(1 + k * 2, (k & 1) ? 2 : 1, 'n');
    g.p([[3, 3], [2, -1], [5, 2]], 'n').p([[7, 2], [9, -1], [9, 3]], 'n').o('o'); g.px(4, 6, 'r').px(8, 6, 'r');
  }));
  reg('feral', F(17, 11, 2, (g, f) => {
    const L = f ? [3, 6, 10, 13] : [4, 5, 11, 12];
    g.r(L[1], 7, 1, 4, 'C').r(L[3], 7, 1, 4, 'C').e(9, 5.5, 5.4, 2.6, 'ACB').e(4, 4.5, 2.8, 2.6, 'ACB').r(L[0], 7, 1, 4, 'A').r(L[2], 7, 1, 4, 'A');
    catEars(g, 1.5, 1.6, 'A'); g.l(14, 5, 17, 1 + (f ? 1 : 0), 'C').o('z'); g.px(3, 4, 'H').px(5, 4, 'H').d(2, 6, 'm m');
  }), { glow: 'H' });
  reg('cryptcat', F(22, 17, 2, (g, f) => {
    const u = f ? 1 : 0; g.l(6, 10, 3, 16, 'A', 1).l(15, 10, 18, 16, 'A', 1).e(12, 8, 7, 4, 'mno').e(5, 6 - u, 3.6, 3.4, 'mno');
    catEars(g, 1.5, 2.6 - u, 'n'); for (let x = 9; x < 18; x += 2) g.l(x, 5, x, 11, 'o'); g.l(18, 7, 22, 2, 'n').o('B');
    g.px(4, 6 - u, 'H').px(6, 6 - u, 'H').d(3, 8 - u, 'zzz');
  }), { glow: 'H' });
  reg('catmummy', F(15, 22, 2, (g, f) => {
    g.p([[3, 7], [11, 7], [13, 21], [1, 21]], 'w').rim('wVv'); for (let y = 8; y < 21; y += 2) g.l(2, y + (y % 4 ? 1 : 0), 12, y, 'V');
    g.e(7, 4.5, 3.6, 3.6, 'wVv'); catEars(g, 3.5, .6, 'V'); g.l(3, 9, 0, 13 + (f ? 1 : 0), 'w', 1).o('v');
    g.px(5, 4, 'x').px(8, 4, 'x').d(6, 6, 'v').e(0, 14 + (f ? 1 : 0), 1.4, 1.4, 'X');
  }), { glow: 'xX', light: ['#b88ae8', 16, .3] });
  reg('sphinxguard', F(26, 30, 2, (g, f) => {
    const s = f ? 1 : 0;
    g.r(7 - s, 21, 5, 9, 'dD').r(14 + s, 21, 5, 9, 'DD').d(6 - s, 29, 'GGGGGG').d(14 + s, 29, 'GGGGGG');
    g.e(13, 14, 9, 8.6, 'dDG').rim('dDG').r(6, 19, 14, 3, 'qq').e(4.5, 16 + s, 3.6, 5.4, 'dDG');
    g.l(4, 20 + s, 2, 0 + s, 's').p([[0, 1 + s], [2, -2 + s], [4, 1 + s]], 's').e(10, 6, 4.6, 4.6, 'dDG');
    g.p([[5, 4], [7, 0], [13, 0], [15, 4], [15, 11], [13, 6], [7, 6], [5, 11]], 'q').rim('qqI'); catEars(g, 6.5, -.2, 'q').o();
    g.px(8, 6, 'h').px(11, 6, 'h').d(9, 8, 'GG');
  }), { glow: 'h' });
  // ===================================================================================== Letter Factory / Assembly Line
  const LETCOL = { p: 'pr', q: 'qi', h: 'hd', H: 'Hh', r: 'rR' };
  reg('letterling', F(14, 16, 2, (g, f) => {
    const ch = 'pqhHr'[(f * 3) % 5]; const sh = LETCOL[ch][1];
    // a little capital A on legs
    g.p([[1, 13], [6, 0], [8, 0], [13, 13], [10, 13], [9, 9], [5, 9], [4, 13]], ch).p([[6, 6], [7, 3], [8, 6]], '.').l(9, 9, 11, 13, sh).l(5, 9, 9, 9, sh).o();
    g.px(5, 4, 'z').px(8, 4, 'z').l(3, 14, 2 + (f ? 1 : 0), 16, 'T').l(11, 14, 12 - (f ? 1 : 0), 16, 'T');
  }));
  reg('pressbot', F(28, 32, 2, (g, f) => {
    const s = f ? 1 : 0;
    g.r(7 - s, 23, 5, 9, 'tT').r(16 + s, 23, 5, 9, 'TT').d(6 - s, 31, 'TTTTTTT').d(15 + s, 31, 'TTTTTTT');
    g.r(4, 8, 20, 16, 'stT').rim('stT').r(6, 10, 16, 5, 'h').l(6, 12, 21, 12, 'B').r(9, 17, 10, 4, 'BB');
    g.r(8, 0, 12, 8, 'tT').rim('stT').r(3, 4 + s * 2, 4, 3, 'tT').r(0, 7 + s * 2, 7, 4, 'hhD').o();
    g.px(11, 3, 'r').px(16, 3, 'r').d(10, 18, 'Y Y Y').d(7, 22, 'q p h H');
  }));
  reg('welder', F(16, 23, 2, (g, f) => { hum(g, f, { body: 'qiI', leg: 'TT', skin: 'tTT', armX: 0, armY: 11 });
    g.r(4, 2, 7, 6, 'TTB').r(5, 4, 5, 2, 'B').o(); g.px(6, 5, 'h').px(8, 5, 'h').l(0, 11 + (f ? 1 : 0), -1, 9 + (f ? 1 : 0), 's').px(-1, 8 + (f ? 1 : 0), f ? 'W' : 'y'); }), { light: ['#ffd080', 14, .4], glow: 'Wy' });
  reg('inkblot', F(18, 14, 2, (g, f) => {
    g.e(9, 9, 8.6, 4.6 + (f ? .4 : 0), 'iIj').rim('iIj'); for (const [x, y] of [[2, 12], [15, 12], [4, 6], [13, 5]]) g.e(x, y, 1.6, 1.4, 'iIj');
    g.e(9, 5, 3, 3.4 - (f ? .6 : 0), 'iIj').o('j'); g.px(7, 5, 'W').px(10, 5, 'W').d(8, 8, 'jjj');
  }));
  reg('forkbot', F(28, 22, 2, (g, f) => {
    g.r(8, 6, 16, 11, 'hhD').rim('hdD').r(14, 0, 9, 7, 'B').l(14, 0, 23, 0, 'T').r(15, 1, 7, 5, 'C');
    g.l(6, 2, 6, 17, 'T').l(4, 2, 4, 17, 't').l(0, 15, 6, 15, 's').l(0, 17, 6, 17, 's');
    g.e(11, 18, 2.6, 2.6, 'TTB').e(21, 18, 2.6, 2.6, 'TTB').o(); g.px(16, 3, 'r').px(19, 3, 'r').px(9, 9, 'Y').d(10, 13, f ? 'B B B' : ' B B ');
  }), { glow: 'Y' });
  // ===================================================================================== Netsu Networks (fire elementals in office wear)
  const flameHead = (g, cx, cy, f) => { g.p([[cx - 4, cy + 3], [cx - 3, cy - 3], [cx - 1, cy - 1], [cx, cy - 5 - f], [cx + 2, cy - 1], [cx + 4, cy - 4 + f], [cx + 4, cy + 3]], 'Y').e(cx, cy + 1, 3.4, 3, 'yYO'); };
  reg('flameclerk', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'ACB', leg: 'BB', skin: 'yYO' }); flameHead(g, 7, 5, f); g.r(7, 9, 2, 6, 'r').r(6, 9, 4, 1, 'w').o('P');
    g.px(5, 6, 'P').px(8, 6, 'P').d(5, 8, 'OO'); }), { glow: 'yY', light: ['#ff8a40', 18, .4] });
  reg('emberintern', F(12, 14, 2, (g, f) => {
    g.p([[1, 13], [2, 6], [4, 8], [6, 1 - f], [8, 7], [10, 4 + f], [11, 13]], 'Y').e(6, 10, 4.4, 3.4, 'yYO').r(3, 11, 6, 2, 'qi').o('P'); g.px(4, 9, 'P').px(7, 9, 'P');
  }), { glow: 'yY' });
  reg('firewall', F(26, 26, 2, (g, f) => {
    for (let y = 2; y < 24; y += 4) for (let x = (y % 8 ? 0 : 3); x < 26; x += 6) g.r(x, y + 4, 5, 3, 'rRQ');
    g.r(0, 6, 26, 20, 'R').rim('rRQ'); for (let y = 6; y < 26; y += 4) g.l(0, y, 25, y, 'Q'); for (let y = 6; y < 26; y += 8) for (let x = 3; x < 26; x += 6) g.l(x, y, x, y + 3, 'Q');
    for (let x = 1; x < 26; x += 4) g.p([[x, 6], [x + 1.5, 1 - ((x + f * 3) % 5)], [x + 3, 6]], 'Y');
    g.o('P'); g.e(13, 14, 4, 3, 'yYO').px(11, 14, 'P').px(15, 14, 'P');
  }), { glow: 'yY' });
  reg('heatsink', F(16, 22, 2, (g, f) => {
    g.p([[4, 7], [12, 7], [14, 21], [2, 21]], 's').rim('stT'); for (let y = 9; y < 21; y += 2) g.l(3, y, 13, y, 'T');
    flameHead(g, 8, 4, f); g.l(3, 9, 0, 6 + (f ? 1 : 0), 's', 1).px(0, 5 + (f ? 1 : 0), 'y').o('P'); g.px(6, 5, 'P').px(9, 5, 'P');
  }), { glow: 'yY', fly: 4 });
  reg('pyrotech', F(16, 23, 2, (g, f) => { hum(g, f, { body: 'qiI', leg: 'BB', skin: 'yYO', armX: 1, armY: 10 }); flameHead(g, 7, 5, f);
    g.r(6, 10, 4, 3, 'w').r(-1, 8 + (f ? 1 : 0), 3, 4, 'TT').o('P'); g.px(-1, 9 + (f ? 1 : 0), 'H').px(5, 6, 'P').px(8, 6, 'P'); }), { glow: 'yYH' });

  // ===================================================================================== bosses
  // Head Maid Pellucia: tall, immaculate, a feather duster like a spear, ears flat back
  reg('headmaid', F(28, 42, 3, (g, f) => {
    const s = f === 1 ? 1 : 0, atk = f === 2;
    g.p([[9, 17], [19, 17], [26, 41], [2, 41]], 'B').rim('ACB').p([[10, 20], [18, 20], [20, 40], [8, 40]], 'm').rim('mno');
    for (let x = 3; x < 26; x += 3) g.px(x, 40, 'm');
    g.e(14, 10, 5.6, 6, 'mno'); g.p([[8, 6], [10, -1], [13, 5]], 'B').p([[15, 5], [18, -1], [20, 6]], 'B'); g.d(9, 5, 'mmmmmmmmmm').d(9, 6, 'n n n n n');
    if (!atk) g.l(9, 19, 3, 30 + s, 'B', 1).l(3, 30 + s, 2, 12 + s, 'f').e(2, 10 + s, 2.4, 3, 'wVv');
    else g.l(9, 19, 1, 14, 'B', 1).l(1, 14, -1, 28, 'f').e(-1, 30, 2.4, 3, 'wVv');
    g.l(19, 19, 23, 28, 'C', 1).o(); g.px(11, 10, 'r').px(16, 10, 'r').d(12, 13, 'QQQ').d(12, 22, 'RR');
  }));
  // Lady Sascha: vampire countess in a black gown, huge cat ears, tail lashing, red eyes; pounce frame
  reg('boss_sascha', F(36, 50, 3, (g, f) => {
    const s = f === 1 ? 1 : 0, atk = f === 2;
    g.p([[12, 18], [24, 18], [33, 49], [3, 49]], 'B').rim('ACB'); for (let x = 4; x < 33; x += 5) g.p([[x, 50], [x + 2, 46], [x + 4, 50]], '.');
    g.p([[15, 20], [21, 20], [22, 32], [14, 32]], 'R').rim('rRQ').l(30, 40, 35, 30 - s, 'B').l(35, 30 - s, 34, 22 - s, 'B');
    g.e(18, 11, 5.6, 6.2, 'mno'); g.p([[11, 8], [12, -2], [17, 6]], 'B').p([[19, 6], [24, -2], [25, 8]], 'B').px(13, 2, 'r').px(23, 2, 'r');
    g.p([[12, 9], [14, 4], [22, 4], [24, 9], [24, 16], [22, 9], [14, 9], [12, 16]], 'B');
    if (!atk) { g.l(12, 20, 6, 32 + s, 'B', 1).e(5.5, 33 + s, 1.6, 1.6, 'mno').l(24, 20, 29, 30 - s, 'C', 1); }
    else { g.l(12, 20, 2, 12, 'B', 1).l(24, 20, 34, 12, 'C', 1).d(0, 10, 'mmm').d(-1, 11, 'n n').d(33, 10, 'mmm').d(33, 11, 'n n'); }
    g.o(); g.px(15, 11, 'r').px(16, 11, 'W').px(20, 11, 'r').px(21, 11, 'W').d(17, 14, 'mQm').px(17, 15, 'W').px(19, 15, 'W').d(16, 19, 'dRRd');
  }), { light: ['#ee3a4a', 30, .3] });
  // The Foreman: a stamping press on legs with a hard hat and a clipboard
  reg('foreman', F(32, 40, 3, (g, f) => {
    const s = f === 1 ? 1 : 0, atk = f === 2;
    g.r(8 - s, 30, 6, 10, 'tT').r(18 + s, 30, 6, 10, 'TT').d(6 - s, 39, 'TTTTTTTT').d(17 + s, 39, 'TTTTTTTT');
    g.r(4, 12, 24, 19, 'stT').rim('stT').r(6, 14, 20, 4, 'h').d(6, 15, 'B h B h B h B h B h ');
    g.r(10, atk ? 21 : 20, 12, atk ? 9 : 6, 'TTB').l(9, 19, 9, 30, 'B').l(22, 19, 22, 30, 'B');
    g.e(16, 7, 7, 5, 'stT').e(16, 4, 8.4, 3, 'hhD').r(9, 1, 14, 3, 'hhD').o();
    g.px(13, 7, 'r').px(19, 7, 'r').l(28, 16, 31, 24, 'f').r(29, 18, 4, 6, 'wVV').d(29, 20, 'v v').d(7, 27, 'p q h H r');
  }));
  // Netsu, Chief Executive Flame: a tall bonfire wearing a charcoal suit and a burning tie; arms of fire
  reg('boss_netsu', F(38, 54, 3, (g, f) => {
    const s = f === 1 ? 1 : 0, atk = f === 2;
    g.r(12 - s, 38, 5, 16, 'BC').r(21 + s, 38, 5, 16, 'CC').d(11 - s, 53, 'gggggg').d(20 + s, 53, 'gggggg');
    g.p([[9, 18], [29, 18], [30, 40], [8, 40]], 'C').rim('ACB').p([[16, 18], [22, 18], [19, 30]], 'w').p([[18, 20], [20, 20], [21, 32], [19, 35], [17, 32]], 'Y');
    for (let k = 0; k < 7; k++) { const x = 10 + k * 3, hh = 8 + ((k * 7 + s * 3) % 6); g.p([[x - 2, 18], [x, 18 - hh], [x + 3, 18]], k & 1 ? 'Y' : 'O'); }
    g.e(19, 12, 7, 6, 'yYO');
    if (!atk) { g.l(9, 20, 4, 34 + s, 'O', 1).e(4, 35 + s, 2.6, 2.6, 'yYO').l(29, 20, 34, 34 - s, 'O', 1).e(34, 35 - s, 2.6, 2.6, 'yYO'); }
    else { g.l(9, 20, 1, 8, 'O', 1).e(1, 6, 3.4, 3.4, 'yYO').p([[-1, 5], [1, -3], [3, 5]], 'Y').l(29, 20, 37, 8, 'O', 1).e(37, 6, 3.4, 3.4, 'yYO'); }
    g.o('P'); g.r(14, 10, 4, 2, 'B').r(20, 10, 4, 2, 'B').l(18, 11, 20, 11, 'B').px(15, 10, 'W').px(21, 10, 'W').d(16, 15, 'PPPPPP');
  }), { glow: 'yYOW', light: ['#ff8a40', 60, .6] });

  // ===================================================================================== props
  // giant extruded letters from the pixel font: (glyph, face ramp chars 'hi mid lo', side char, size per font cell)
  const FONT = LW.FONT || {};
  const bigLetter = (ch, face, side, cell = 4, depth = 4) => S(3 * cell + depth, 5 * cell + depth, g => {
    const gl = FONT[ch] || '111101111101101';
    for (let d = depth; d >= 1; d--) for (let j = 0; j < 15; j++) if (gl[j] === '1') g.r((j % 3) * cell + d, ((j / 3) | 0) * cell + d, cell, cell, side);
    for (let j = 0; j < 15; j++) if (gl[j] === '1') g.r((j % 3) * cell, ((j / 3) | 0) * cell, cell, cell, face[1]);
    g.rim(face).o();
  });
  const LETTERS = [['A', 'prr'], ['B', 'qii'], ['C', 'hdD'], ['Q', 'HhT'], ['R', 'rRQ'], ['S', 'pqI'], ['W', 'hHT'], ['Z', 'qIj']];
  LETTERS.forEach(([ch, cols], i) => reg('prop_letter' + i, [bigLetter(ch, cols[0] + cols[0] + cols[1], cols[2])], { r: .7 }));
  // the same letters weathered to grey granite (act 5, Alphabet Ruins / Sky Realm)
  const PALS = Object.assign({}, PAL, { a: '#3a3a48', b: '#5a5a6a', c: '#8a8a98', d: '#b4b4bc', D: '#24242e' });
  [['A', 0], ['E', 1], ['K', 2], ['M', 3], ['O', 4], ['R', 5], ['T', 6], ['X', 7]].forEach(([ch, i]) =>
    LW.Sprites.reg('prop_stoneletter' + i, { frames: [bigLetter(ch, 'dcb', 'a', 5, 5)], pal: PALS, r: .8 }));
  reg('prop_mailbox', [S(8, 16, g => { g.r(3, 6, 2, 10, 'fF').r(0, 0, 8, 6, 'qiI').rim('qiI').r(7, 1, 1, 3, 'r').o(); })], { r: .2 });
  reg('prop_picket', [S(24, 10, g => { for (let x = 0; x < 24; x += 3) g.p([[x, 3], [x + 1, 0], [x + 2, 3], [x + 2, 10], [x, 10]], 'w'); g.l(0, 4, 23, 4, 'V').l(0, 8, 23, 8, 'V').o('v'); })]);
  reg('prop_streetlamp', [S(12, 40, g => { g.r(5, 6, 2, 34, 'BC').l(6, 6, 2, 3, 'C').r(0, 1, 5, 3, 'AC').px(1, 4, 'y').px(2, 4, 'y').r(4, 37, 4, 3, 'BC').o(); })], { r: .2, light: ['#ffd890', 56, .6] });
  reg('prop_trashcan', [S(10, 13, g => { g.r(1, 2, 8, 11, 'tT').rim('stT').e(5, 2, 5, 1.6, 'stT').l(3, 4, 3, 12, 'T').l(6, 4, 6, 12, 'T').o(); })], { r: .3 });
  reg('prop_hydrant', [S(8, 11, g => { g.r(2, 2, 4, 9, 'rRQ').e(4, 2, 2.4, 1.6, 'rRQ').r(0, 5, 8, 2, 'rRQ').o(); })], { r: .2 });
  reg('prop_vase', [S(10, 16, g => { g.e(5, 10, 4.6, 5.4, 'qiI').r(3, 2, 4, 4, 'qiI').e(5, 2, 3, 1, 'qiI').rim('qiI').o(); g.d(2, 10, 'wwwww').d(3, 12, 'w w'); })], { r: .3 });
  reg('prop_clock', [S(12, 34, g => { g.r(1, 6, 10, 28, 'fFg').rim('fFg').e(6, 5, 6, 5, 'fFg').e(6, 6, 4, 3.4, 'wVV').r(4, 16, 4, 12, 'g').l(6, 18, 6, 25, 'd').e(6, 25, 1.6, 1.6, 'dDG').o(); g.l(6, 6, 6, 4, 'B').l(6, 6, 8, 6, 'B'); })], { r: .35 });
  reg('prop_catbed', [S(16, 8, g => { g.e(8, 5, 8, 3, 'rRQ').e(8, 4, 5.4, 1.8, 'pRQ').o(); })]);
  reg('prop_catstatue', [S(12, 24, g => { g.r(0, 19, 12, 5, 'DDG').e(6, 13, 4, 6, 'dDG').e(6, 5, 3.4, 3.4, 'dDG'); g.p([[3, 3], [3, -1], [5, 2]], 'D').p([[7, 2], [9, -1], [9, 3]], 'D').o(); g.px(5, 5, 'q').px(7, 5, 'q').l(9, 15, 11, 9, 'D'); })], { r: .4 });
  reg('prop_press', [S(26, 34, g => { g.r(1, 0, 4, 34, 'tT').r(21, 0, 4, 34, 'tT').r(0, 0, 26, 6, 'stT').r(4, 8, 18, 8, 'hhD').rim('hdD').l(13, 6, 13, 8, 'T').r(2, 26, 22, 8, 'TTB').o(); g.d(5, 28, 'p q h H r p').d(7, 10, 'B B B B B'); })], { r: 1 });
  reg('prop_conveyor', [S(30, 10, g => { g.r(0, 2, 30, 4, 'TTB'); for (let x = 1; x < 30; x += 3) g.l(x, 2, x, 5, 'C'); g.e(1, 4, 2, 2.4, 'tT').e(29, 4, 2, 2.4, 'tT').l(4, 6, 4, 10, 'T').l(26, 6, 26, 10, 'T').o(); g.r(8, 0, 4, 2, 'p').r(18, 0, 4, 2, 'h'); })]);
  reg('prop_desk', [S(20, 13, g => { g.p([[0, 4], [4, 0], [20, 0], [16, 4]], 'F').rim('fFg').r(0, 4, 16, 2, 'F').l(1, 6, 1, 13, 'F').l(15, 6, 15, 13, 'F').r(7, -3, 6, 4, 'B').r(8, -2, 4, 2, 'q').o(); })], { r: .5, light: ['#60a0ff', 16, .25] });
  reg('prop_cooler', [S(8, 18, g => { g.r(1, 7, 6, 11, 'wVV').e(4, 3.5, 3.4, 3.6, 'qiI').o(); g.px(2, 3, 'W').px(2, 10, 'r').px(5, 10, 'q'); })], { r: .25 });
  reg('prop_officeplant', [S(12, 20, g => { g.r(3, 14, 6, 6, 'Vvg').l(6, 14, 6, 6, 'F'); for (let k = 0; k < 6; k++) g.l(6, 9 + k, 1 + k * 2, 2 + (k % 3) * 2, 'H'); g.o(); })], { r: .3 });
})();
