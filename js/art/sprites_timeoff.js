// Lanternwitch — ACT 4B "Time Off" sprites (B-side): beach, aquarium, golf, Christmas village, balloon festival, the rainbow road,
// grandma's house; the Mall Santa, the Balloon Dog, Cinder grown huge (the intervention) with Bram and Odile; the bat familiar and
// grandma (portraits); props. Painter: js/art/paint.js. Sprites face LEFT, light from the upper-left.
(function () {
  const LW = window.LW, { S, F } = LW.Paint;
  const PAL = {
    k: '#1a1418', z: '#0a080a', W: '#ffffff',
    m: '#f4d0b0', n: '#d0a080', o: '#8a6048',            // skin
    M: '#ff9a7a', N: '#e06048',                          // sunburn
    r: '#ff5a50', R: '#c82838', Q: '#6a1020',            // red
    b: '#8ac8f0', B: '#4a88c0', C: '#24507a',            // blue / water
    g: '#90e0b0', G: '#40a070', v: '#1c5838',            // green
    c: '#f4f4f0', h: '#c8ccd0', H: '#8a9098',            // white / grey
    d: '#f8d470', D: '#c09030', e: '#6a4a10',            // gold
    f: '#c89060', F: '#8a5a30', w: '#4a2c14',            // brown / wood / gingerbread
    l: '#b0b0b8', L: '#6a6a74', T: '#383840',            // steel
    p: '#ffb0d8', P: '#e060a0', q: '#8a2a5a',            // pink
    y: '#ffe070', Y: '#f08a30', a: '#a04c14',            // orange / flame
    i: '#e8f4ff', I: '#a8d0f0', x: '#5a88b0',            // ice / glass
    s: '#c0a0ff', S: '#8060d0', t: '#402880',            // violet
    u: '#80f0e0', U: '#30b0a0',                          // turquoise
    j: '#3a2a20', J: '#e8c060', K: '#c0c0c8',            // hair dark / blonde / grey
    X: '#fff4a0', O: '#ffffff', A: '#ff8040', E: '#ffd0a0'   // glow / flame core
  };
  const reg = (id, frames, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal: PAL }, extra || {}));
  const hum = (g, f, o) => {
    const s = f ? 1 : 0, L = o.leg || 'BC', Bd = o.body;
    g.r(5 - s, 16, 3, 7, L).r(9 + s, 16, 3, 7, L[1] + L[1]).d(4 - s, 22, o.shoe || 'ww').d(9 + s, 22, o.shoe || 'ww');
    g.p([[4, 9], [12, 8], [13, 17], [4, 17]], Bd[1]).rim(Bd);
    g.l(5, 10, o.armX !== undefined ? o.armX : 1, (o.armY || 13) + s, o.arm || (o.skinArm ? (o.skin || 'mno')[1] : Bd[1]), 1).l(12, 10, 14, 15, o.arm2 || Bd[2], 1);
    g.e(7, 5.5, 3.4, 3.6, o.skin || 'mno');
    if (o.hair) g.e(7.6, 3.4, 3.6, 2.2, o.hair).px(10, 5, o.hair[1]);
  };
  const eyes = (g, x, y, c = 'z', gap = 2) => g.px(x, y, c).px(x + gap, y, c);

  // ===================================================================================== Paradise
  reg('crab', F(16, 10, 2, (g, f) => { const s = f ? 1 : 0; g.e(8, 6, 5.4, 3, 'rRQ').rim('rRQ');
    g.e(2, 3 - s, 2.2, 1.8, 'rRQ').e(14, 3 + s, 2.2, 1.8, 'rRQ').l(3, 8, 1 - s, 10, 'R').l(6, 8, 5 + s, 10, 'R').l(10, 8, 11 - s, 10, 'R').l(13, 8, 15 + s, 10, 'R').o('Q'); g.px(6, 3, 'z').px(9, 3, 'z').l(6, 4, 6, 2, 'R').l(9, 4, 9, 2, 'R'); }));
  reg('seagull', F(18, 11, 2, (g, f) => { if (!f) g.p([[8, 5], [0, 1], [3, 6]], 'h').p([[10, 5], [18, 1], [15, 6]], 'c'); else g.p([[8, 5], [1, 9], [5, 6]], 'h').p([[10, 5], [17, 9], [13, 6]], 'c');
    g.e(9, 6, 4, 2.2, 'chH').e(4.6, 5, 2, 1.8, 'chH').p([[1, 5], [3, 4.5], [3, 6]], 'y').o('H'); g.px(4, 4, 'z'); }), { fly: 9 });
  reg('tourist', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'yYa', leg: 'MN', skin: 'MNo', armX: 0, armY: 11, skinArm: 1, shoe: 'bb' });
    for (const [x, y] of [[5, 10], [9, 12], [7, 15], [11, 9]]) g.px(x, y, 'r'); g.r(3, 1, 9, 2, 'f').r(5, 0, 5, 1, 'F').r(5, 5, 5, 1, 'z').o(); g.l(0, 11 + (f ? 1 : 0), -1, 9, 'c'); }));
  reg('jellyfish', F(14, 18, 2, (g, f) => { const s = f ? 1 : 0; g.e(7, 5, 6, 4.4 - s * .5, 'pPq').rim('pPq').e(7, 4, 3, 2, 'p');
    for (let x = 2; x <= 12; x += 2) g.l(x, 8, x + (x % 4 ? s : -s), 16 + (x % 4 ? 1 : 0), x % 4 ? 'P' : 's'); g.o('q'); g.px(5, 4, 'O'); }), { fly: 6, glow: 'pPs' });
  reg('coconutcrab', F(28, 20, 2, (g, f) => { const s = f ? 1 : 0; g.e(15, 11, 10, 6.4, 'YaQ').rim('YaQ').e(15, 9, 6, 3, 'w').rim('wFw');
    g.e(3, 6 - s, 3.6, 3, 'YaQ').e(26, 7 + s, 3, 2.6, 'aQ').l(1, 9 - s, -1, 5 - s, 'a', 1);
    for (const x of [6, 10, 19, 23]) g.l(x, 16, x + (x < 15 ? -2 : 2) + (x % 2 ? s : -s), 20, 'a'); g.o('Q'); g.px(10, 6, 'z').px(13, 6, 'z').l(10, 7, 10, 4, 'a').l(13, 7, 13, 4, 'a'); }));
  reg('lifeguard', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'rRQ', leg: 'mn', skin: 'mno', armX: 1, armY: 9, skinArm: 1, shoe: 'nn' });
    g.e(7.6, 3, 3.8, 2.2, 'JDJ').r(2, 1, 6, 1, 'c').l(1, 9, -1, 6, 'm').r(-3, 3 + (f ? 1 : 0), 4, 3, 'rRQ').px(-2, 4 + (f ? 1 : 0), 'c').o(); g.d(5, 5, 'zzz').d(8, 11, 'c+'.replace('+', 'c')); }));
  // ===================================================================================== Aquarium
  reg('penguin', F(12, 15, 2, (g, f) => { const s = f ? 1 : 0; g.e(6, 9, 5, 5.6, 'TLk').e(5, 10, 3, 4, 'cOh').e(6, 4, 3.6, 3.4, 'TLk');
    g.p([[1, 4], [-1, 5], [1, 6]], 'Y').l(1, 9 + s, -1, 12, 'T').d(3 - s, 15, 'YY').d(7 + s, 15, 'YY').o('k'); g.px(4, 3, 'O').px(4, 4, 'z'); }));
  reg('octopus', F(24, 22, 2, (g, f) => { const s = f ? 1 : 0; g.e(12, 7, 8, 7, 'sSt').rim('sSt');
    for (let i = 0; i < 6; i++) { const x = 4 + i * 3.2; g.l(x, 12, x + Math.sin(i + s * 2) * 3, 21, i % 2 ? 'S' : 's', 1); } g.o('t');
    g.e(8, 8, 2.2, 2.4, 'cO').e(15, 8, 2.2, 2.4, 'cO').px(8, 9, 'z').px(15, 9, 'z').px(5, 4, 'O'); }));
  reg('piranha', F(14, 10, 2, (g, f) => { const s = f ? 1 : 0; g.e(6, 5, 5.4, 4, 'lLT').rim('lLT').e(6, 7, 4, 2, 'rR').p([[11, 5], [14, 1 + s], [14, 9 - s]], 'L').o('T');
    g.px(3, 3, 'y').d(1, 6, 'O O').p([[5, 1], [8, -1], [9, 2]], 'L'); }), { fly: 5 });
  reg('eel', F(24, 10, 2, (g, f) => { const s = f ? 1 : 0; for (let x = 2; x < 23; x++) g.e(x, 5 + Math.sin(x * .5 + s * 2) * 2, 2.2, 2, 'yDe'); g.rim('yDe').o('e');
    g.px(2, 4, 'z').px(1, 6, 'Q'); if (f) g.d(8, 0, 'X X X'); }), { glow: 'X', light: ['#f8ec70', 14, .3] });
  reg('diver', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'TLk', leg: 'Tk', skin: 'mno', armX: 0, armY: 11, shoe: 'yy' });
    g.e(7, 5, 4, 4, 'lLT').e(6, 5.4, 2.4, 2.2, 'iIx').r(11, 8, 3, 7, 'Yaa').l(-3, 11 + (f ? 1 : 0), 4, 11 + (f ? 1 : 0), 'L').px(-4, 11 + (f ? 1 : 0), 'h').o(); g.px(5, 4, 'O'); }));
  reg('sharkman', F(24, 30, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(6 - s, 20, 5, 9, 'bB').r(13 + s, 20, 5, 9, 'BB').d(5 - s, 29, 'CCCCCC').d(13 + s, 29, 'CCCCCC');
    g.p([[3, 9], [21, 8], [21, 21], [3, 21]], 'x').rim('IxC').r(6, 12, 12, 8, 'c').l(4, 10, 0, 19 + s, 'x', 1).l(20, 10, 23, 18 - s, 'C', 1);
    g.e(11, 5, 6, 5, 'IxC').p([[11, 0], [14, -5], [16, 1]], 'x').p([[4, 7], [14, 7], [12, 10], [6, 10]], 'z').d(5, 7, 'O O O O').d(6, 9, 'O O O').o(); g.px(8, 3, 'z'); }));
  // ===================================================================================== Golf
  reg('golfer', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'pPq', leg: 'hH', skin: 'mno', armX: 1, armY: 10, shoe: 'cc' }); g.r(4, 1, 7, 2, 'cH').r(2, 2, 4, 1, 'c');
    g.l(1, 10, -2, 19 + (f ? -6 : 0), 'l').r(-4, 19 + (f ? -6 : 0), 3, 2, 'L').o(); eyes(g, 5, 6); }));
  const cartF = F(26, 22, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(2, 10, 22, 7, 'cOh').rim('chH').l(4, 2, 4, 10, 'L').l(20, 2, 20, 10, 'L').r(2, 0, 21, 3, 'gGv').r(5, 6, 6, 4, 'H').r(17, 4, 5, 6, 'wF');
    g.e(6, 18, 2.8, 2.8, 'TLT').e(20, 18, 2.8, 2.8, 'TLT').px(6, 18 + s, 'l').px(20, 18 - s, 'l').o(); g.px(2, 12, 'y').l(18, 3, 18, 0, 'l'); });
  reg('golfcart', cartF); reg('prop_golfcart_p', [cartF[0]], { r: .6 });
  reg('gopher', F(14, 14, 2, (g, f) => { const s = f ? 1 : 0; g.e(7, 13, 6, 1.6, 'wFw').e(7, 8 - s, 4, 5, 'fFw').rim('fFw').e(5, 9 - s, 2, 2, 'E').o('w');
    g.px(4, 6 - s, 'z').px(7, 6 - s, 'z').d(5, 9 - s, 'OO').p([[3, 3 - s], [4, 1 - s], [5, 3 - s]], 'F'); }));
  reg('caddie', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'cOh', leg: 'gG', skin: 'nno', armX: 1, armY: 13, shoe: 'cc' }); g.r(4, 1, 7, 2, 'gG');
    g.r(12, 6, 4, 14, 'wFw').l(13, 3, 13, 6, 'l').l(15, 2, 15, 6, 'l').r(-1, 12 + (f ? 1 : 0), 3, 4, 'bB').o(); eyes(g, 5, 6); }));
  reg('sprinkler', F(14, 14, 2, (g, f) => { g.r(4, 8, 6, 6, 'lLT').r(6, 4, 2, 4, 'L').e(7, 4, 2, 1, 'h').o();
    const d = f ? [[1, 2], [13, 2], [7, -1]] : [[2, 4], [12, 4], [4, 0], [10, 0]]; for (const [x, y] of d) g.px(x, y, 'b').px(x, y + 1, 'I'); }));
  // ===================================================================================== Christmas village
  reg('gingerbread', F(12, 14, 2, (g, f) => { const s = f ? 1 : 0; g.e(6, 3, 3, 3, 'fFw').p([[3, 5], [9, 5], [9, 10], [3, 10]], 'f').rim('fFw').l(3, 6, 0, 8 + s, 'f', 1).l(9, 6, 12, 8 - s, 'F', 1);
    g.l(4, 10, 2 - s, 14, 'f', 1).l(8, 10, 10 + s, 14, 'F', 1).o('w'); g.px(5, 2, 'z').px(7, 2, 'z').d(5, 4, 'OO').px(6, 7, 'r').px(6, 9, 'g'); }));
  reg('elf', F(14, 21, 2, (g, f) => { const s = f ? 1 : 0; g.r(4 - s, 14, 3, 6, 'rR').r(8 + s, 14, 3, 6, 'RR').d(2 - s, 20, 'GGG').d(8 + s, 20, 'GGG').p([[3, 7], [11, 6], [12, 15], [3, 15]], 'G').rim('gGv');
    g.r(3, 13, 9, 1, 'd').l(4, 8, 0, 10 + s, 'G', 1).e(-1, 10 + s, 2, 2, 'cOh').e(6, 4, 3, 3, 'mno').p([[3, 2], [10, 2], [12, -3]], 'G').px(12, -3, 'c').p([[2, 4], [0, 2], [3, 3]], 'm').o(); g.px(5, 4, 'z').px(7, 4, 'z'); }));
  reg('nutcracker', F(16, 26, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(5 - s, 17, 3, 8, 'cH').r(9 + s, 17, 3, 8, 'HH').d(4 - s, 25, 'zzzz').d(9 + s, 25, 'zzzz').p([[4, 9], [12, 8], [13, 18], [4, 18]], 'R').rim('rRQ').d(5, 10, 'd   d').d(5, 13, 'd   d').l(8, 9, 8, 17, 'd');
    g.r(4, 0, 7, 4, 'zz').r(4, 3, 7, 1, 'd').e(7.5, 6.5, 3.4, 3, 'mno').r(4, 8, 7, 2, 'c').l(4, 10, 0, 15 + s, 'R', 1).l(0, 15 + s, 0, 4, 'd').o(); g.px(6, 6, 'z').px(9, 6, 'z').d(6, 8, 'zzz'); }));
  reg('snowman', F(18, 24, 2, (g, f) => { g.e(9, 18, 7, 6, 'cOh').e(9, 10, 5.4, 4.6, 'cOh').e(9, 4, 4, 3.6, 'cOh').rim('Ohh').o('H');
    g.r(5, -1, 8, 2, 'zz').r(6, -4, 6, 3, 'zz').px(7, 3, 'z').px(10, 3, 'z').p([[5, 5], [1, 6], [5, 6]], 'Y').r(4, 7, 10, 2, f ? 'rR' : 'R').d(9, 10, 'z').d(9, 13, 'z');
    g.l(4, 10, 0, 6 + (f ? 2 : 0), 'w').l(14, 10, 18, 7, 'w'); }));
  reg('reindeer', F(26, 22, 2, (g, f) => { const s = f ? 1 : 0;
    g.e(15, 10, 9, 4.6, 'fFw').rim('fFw').r(8 - s, 13, 2, 8, 'F').r(11 + s, 13, 2, 8, 'F').r(18 - s, 13, 2, 8, 'w').r(21 + s, 13, 2, 8, 'w').e(5, 5, 3.6, 3, 'fFw').l(7, 6, 9, 9, 'F', 1);
    g.l(5, 2, 3, -2, 'E').l(3, -2, 1, -3, 'E').l(4, -1, 6, -4, 'E').l(7, 2, 9, -2, 'f').o('w'); g.px(4, 4, 'z').e(1.4, 6, 1.4, 1.2, 'r').px(1, 5, 'O'); }), { glow: 'r' });
  // ===================================================================================== Balloon festival
  reg('balloonanimal', F(18, 14, 2, (g, f) => { const s = f ? 1 : 0; for (const [x, y, rx, ry] of [[10, 6, 4.5, 2.4], [3.6, 4, 2.4, 2.2], [5, 1, 1, 1.8], [2.6, 1, 1, 1.8], [7, 10 - s, 1.3, 2.4], [13, 10 + s, 1.3, 2.4], [15.6, 4, 1.4, 1.2]]) g.e(x, y, rx, ry, 'pPq'); g.rim('pPq').o('q'); g.px(3, 3, 'z').px(9, 4, 'O').px(4, 3, 'O'); }), { fly: 6 });
  reg('clown', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'yYa', leg: 'bB', skin: 'cOh', armX: 0, armY: 11, shoe: 'rr' });
    g.d(5, 11, 'R b g'); g.d(6, 14, 'b R'); g.e(4.6, 4, 2.4, 2, 'rR').e(10.6, 4, 2.4, 2, 'rR').e(7.6, 2.6, 2, 1.4, 'gG').e(4.6, 6.4, 1, 1, 'r').l(0, 11, -3, 5, 'L').e(-3, 3, 2, 2.4, 'bB').o(); g.px(6, 5, 'z').px(8, 5, 'z').d(6, 7, 'RR'); }));
  reg('lanternspirit', F(14, 20, 2, (g, f) => { const s = f ? 1 : 0; g.e(7, 8, 5.4, 6.4, 'yYa').rim('XyY').l(7, 1, 7, 15, 'Y').r(4, 1, 6, 1, 'w').r(4, 15, 6, 1, 'w');
    g.l(5, 16, 4 - s, 20, 'Y').l(9, 16, 10 + s, 20, 'Y').o('a'); g.e(5, 7, 1, 1.4, 'z').e(9, 7, 1, 1.4, 'z').d(6, 10, 'aaa'); }), { glow: 'XyY', fly: 8 });
  reg('fireworker', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'tSs', leg: 'Tk', skin: 'mno', armX: 1, armY: 12 }); g.r(4, 1, 7, 2, 'RQ');
    g.r(-2, 6 + (f ? 1 : 0), 3, 7, 'rRQ').p([[-2, 6], [-1, 3], [1, 6]], 'd').l(0, 13, 0, 15, 'w').px(0, 15 + (f ? 0 : 1), 'X').o(); eyes(g, 5, 6); }), { glow: 'X' });
  reg('hotairballoon', F(24, 32, 2, (g, f) => { const s = f ? .4 : 0; g.e(12, 10, 11, 10.6 + s, 'rRQ').rim('rRQ');
    for (let i = 0; i < 5; i++) g.l(4 + i * 4, 1, 6 + i * 3, 19, i % 2 ? 'y' : 'd'); g.p([[5, 18], [19, 18], [15, 22], [9, 22]], 'R').l(9, 22, 9, 26, 'w').l(15, 22, 15, 26, 'w').r(8, 26, 9, 5, 'fFw').o('k');
    g.e(12, 23.5, 1.4, 1, f ? 'X' : 'y'); }), { glow: 'Xy', fly: 12 });
  // big tethered HOT-AIR BALLOONS for the launch field (painted per pixel): an envelope of vertical gores in two colours, lit from
  // inside by the burner (frame 1 = the burner roaring, the envelope glows warmer), the wicker basket, ropes down to the ground pegs
  { const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - .47), hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const SCHEMES = { red: [['#3a0a10', '#6a1420', '#a02434', '#d84050', '#ff7a80', '#ffc0b8'], ['#4a3008', '#8a5c10', '#d09a20', '#f8d050', '#fff0a0', '#fffae0']],
      blue: [['#0a1a3a', '#142c66', '#2448a0', '#3c6cd8', '#78a4ff', '#c4dcff'], ['#3a3a44', '#6a6a7a', '#a8a8b8', '#e0e0ea', '#ffffff', '#ffffff']],
      green: [['#0a2a14', '#145024', '#24803a', '#40b058', '#80e090', '#c8ffd0'], ['#4a1a3a', '#7a2a60', '#b04090', '#e070c0', '#ffb0e8', '#ffe0f8']],
      sun: [['#4a1a04', '#8a3808', '#d06010', '#ff9020', '#ffc060', '#fff0c0'], ['#3a0a2a', '#6a1450', '#a02478', '#d84aa8', '#ff90d8', '#ffd0f0']] };
    const WOOD = ['#2a1808', '#4a2c10', '#6e4620', '#966230'].map(hx), ROPE = hx('#d8c8a0'), FIRE = ['#ff6010', '#ffb030', '#fff0a0'].map(hx);
    for (const [nm, [A, B]] of Object.entries(SCHEMES)) { const RA = A.map(hx), RB = B.map(hx), W = 64, H = 104, cx = 32, cy = 34, rx = 28, ry = 32, frames = [];
      for (let f = 0; f < 2; f++) { const c = LW.mk(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), D = im.data, put = (x, y, rgb) => { const q = (y * W + x) * 4; D[q] = rgb[0]; D[q + 1] = rgb[1]; D[q + 2] = rgb[2]; D[q + 3] = 255; };
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x + .5, Y = y + .5;
          // envelope: an egg (round top, tapering to the skirt), gores by longitude
          const ny = (Y - cy) / ry, taper = ny > 0 ? 1 - ny * ny * .62 : Math.sqrt(Math.max(0, 1 - ny * ny)), hw = rx * (ny > 0 ? taper : taper), u = (X - cx) / Math.max(.01, hw);
          if (Y > cy - ry && Y < cy + ry * 1.12 && Math.abs(u) <= 1 && (ny <= 0 || hw > 5)) { const lon = Math.asin(Math.max(-1, Math.min(1, u))), gore = Math.floor((lon + 1.6) / .4) % 2, nz = Math.sqrt(Math.max(0, 1 - u * u));
            let L = .35 + .4 * nz - u * .18 - (ny < 0 ? ny * .12 : 0) + (f ? .1 : 0); if (ny > .7) L += .15 * (f ? 1.5 : 1);   // the glow from inside, near the mouth
            const t = Math.max(0, Math.min(.999, L + BY[(y & 3) * 4 + (x & 3)] * .14)), R = gore ? RB : RA; put(x, y, R[Math.floor(t * R.length)]); continue; }
          if (Y > 72 && Y < 78 && Math.abs(X - cx) < 7 - (Y - 72) * .3) { put(x, y, WOOD[2]); continue; }   // the skirt's load ring
          if (Y >= 86 && Y < 96 && Math.abs(X - cx) < 6) { const t = (Y - 86) / 10; put(x, y, WOOD[Math.min(3, Math.floor((1 - t) * 3 + (Math.floor(X) + Math.floor(Y)) % 2 * .6 - (X > cx ? .7 : 0)))] || WOOD[0]); continue; }   // wicker basket
          if (Y > 78 && Y < 86 && (Math.abs(X - cx + 5 - (Y - 78) * .1) < .6 || Math.abs(X - cx - 5 + (Y - 78) * .1) < .6)) { put(x, y, ROPE); continue; }   // suspension ropes
          if (Y > 79 && Y < 84 && Math.abs(X - cx) < (f ? 2.4 : 1.4)) { put(x, y, FIRE[Math.min(2, Math.floor((84 - Y) / 2) + (f ? 1 : 0))]); continue; }   // burner flame
          if (Y > 96 && Y < H && (Math.abs(X - (cx - 6 - (Y - 96) * 1.6)) < .6 || Math.abs(X - (cx + 6 + (Y - 96) * 1.6)) < .6)) { put(x, y, ROPE.map(v => v * .7 | 0)); continue; }   // tether ropes to the pegs
        }
        const O = D.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const q = (y * W + x) * 4; if (O[q + 3]) continue; if (O[q + 7] || O[q - 1] || O[q + W * 4 + 3] || O[q - W * 4 + 3]) { D[q] = 16; D[q + 1] = 10; D[q + 2] = 20; D[q + 3] = 255; } }
        g.putImageData(im, 0, 0); frames.push(c); }
      LW.Sprites.regCanvas('prop_bigballoon_' + nm, frames, { fps: 2.5, glow: true, light: ['#ffa040', 64, .55] }); } }
  // ===================================================================================== Arc-en-Ciel Avenue
  reg('unicorn', F(26, 22, 2, (g, f) => { const s = f ? 1 : 0;
    g.e(15, 10, 9, 4.6, 'cOh').rim('Och').r(8 - s, 13, 2, 8, 'h').r(11 + s, 13, 2, 8, 'h').r(18 - s, 13, 2, 8, 'H').r(21 + s, 13, 2, 8, 'H').e(5, 5, 3.6, 3, 'cOh').l(7, 6, 9, 9, 'h', 1);
    g.l(4, 2, 1, -4, 'd').px(1, -4, 'X'); for (let i = 0; i < 5; i++) g.l(8 + i, 4 + i, 6 + i, 8 + i, ['r', 'y', 'g', 'b', 's'][i]); g.l(24, 9, 27, 15 + s, 's', 1).o('H'); g.px(4, 4, 'z'); }), { glow: 'X' });
  reg('prismsprite', F(14, 16, 2, (g, f) => { const s = f ? 1 : 0; g.p([[7, 0], [13, 7], [7, 14], [1, 7]], 's').rim('OsS').l(7, 0, 7, 14, 'O').o('t');
    g.p([[0, 6 - s], [-3, 3], [-2, 8]], 'u').p([[14, 6 - s], [17, 3], [16, 8]], 'p'); g.px(5, 6, 'z').px(9, 6, 'z'); }), { fly: 8, glow: 'OsSup' });
  reg('cloudsheep', F(20, 16, 2, (g, f) => { const s = f ? 1 : 0; for (const [x, y, r] of [[8, 7, 4.4], [13, 6, 4.6], [10, 4, 3.6], [15, 9, 3.6], [6, 9, 3.4]]) g.e(x, y, r, r * .8, 'OcI'); g.rim('OcI');
    g.e(3, 7, 2.6, 2.4, 'TL').l(6, 11, 5 - s, 15, 'T').l(9, 11, 9 + s, 15, 'T').l(13, 11, 13 - s, 15, 'T').l(16, 11, 16 + s, 15, 'T').o('x'); g.px(2, 6, 'O').px(2, 7, 'z'); }));
  reg('rainbowslime', F(15, 12, 2, (g, f) => { const s = f ? 1 : 0; g.e(7.5, 8 - s * .5, 7, 4.6 + s * .5, 'sSt');
    for (let i = 0; i < 5; i++) g.l(2 + i * 2.6, 4 + s, 2 + i * 2.6, 12, ['r', 'y', 'g', 'b', 's'][i]); g.rim('OsS').o('t'); g.px(5, 7, 'z').px(9, 7, 'z').px(4, 5, 'O'); }), { glow: 'rygbs' });
  // ===================================================================================== Grandma's house
  reg('housecat', F(16, 11, 2, (g, f) => { const s = f ? 1 : 0; g.e(8, 6, 5, 2.8, 'YaQ').e(3, 4, 2.6, 2.4, 'YaQ').p([[1, 2], [1, -1], [3, 2]], 'a').p([[4, 2], [5, -1], [6, 2]], 'a').l(13, 5, 16, 1 + s * 2, 'Y');
    g.l(5, 8, 4 - s, 10, 'a').l(7, 8, 7 + s, 10, 'a').l(10, 8, 10 - s, 10, 'a').l(12, 8, 12 + s, 10, 'a').o('k'); g.px(2, 4, 'g').px(4, 4, 'g'); g.d(7, 5, 'a a'); }), { glow: 'g' });
  reg('yarngolem', F(26, 26, 2, (g, f) => { const s = f ? 1 : 0;
    g.e(13, 13, 10, 9.6, 'pPq').rim('pPq'); for (let i = 0; i < 6; i++) g.l(4 + i * 3, 5, 6 + i * 3, 21, 'P'); for (let i = 0; i < 4; i++) g.l(4, 8 + i * 4, 22, 9 + i * 4, 'p');
    g.r(6 - s, 21, 4, 5, 'pP').r(16 + s, 21, 4, 5, 'pP').l(4, 11, -1, 17 + s, 'P', 1).l(22, 11, 26, 18 - s, 'q', 1).l(-1, 17, -3, 22, 'l').o('q'); g.e(9, 11, 1.4, 1.6, 'z').e(16, 11, 1.4, 1.6, 'z'); }));
  reg('cuckoo', F(16, 20, 2, (g, f) => { g.p([[8, 0], [16, 5], [16, 16], [0, 16], [0, 5]], 'w').rim('FwF').e(8, 9, 3.6, 3.6, 'cOh').l(8, 9, 8, 7, 'z').l(8, 9, 10, 9, 'z').r(6, 1 + 2, 4, 2, 'z');
    if (f) g.l(8, 4, 3, 4, 'F').e(2, 4, 2, 1.6, 'y').px(1, 4, 'Y'); g.l(5, 16, 5, 20, 'd').l(11, 16, 11, 19, 'd').o('k'); }));
  reg('dustball', F(12, 10, 2, (g, f) => { const s = f ? 1 : 0; g.e(6, 6, 5, 3.6 + s * .4, 'hHL'); for (let i = 0; i < 8; i++) g.px(1 + i * 1.4, 2 + (i % 3), 'H'); g.p([[3, 3], [2, -1 + s], [4, 2]], 'h').p([[6, 3], [7, -1], [8, 2]], 'h').o('L'); g.px(4, 5, 'z').px(7, 5, 'z'); }));
  reg('porcelaindoll', F(14, 22, 2, (g, f) => { const s = f ? 1 : 0; g.p([[2, 9], [12, 9], [14, 21 - s], [0, 21 + s]], 'p').rim('OpP').r(4, 9, 6, 4, 'c').e(7, 5, 4, 4.4, 'cOh').e(7, 2, 4.6, 2.6, 'JDe');
    g.l(2, 10, -1, 15, 'c').o('H'); g.e(5.4, 5, 1, 1.2, 'x').e(8.6, 5, 1, 1.2, 'x').px(5, 5, 'z').px(9, 5, 'z').px(7, 7, 'R').l(6, 3, 5, 6, 'H'); }));
  // the intervention: Bram (cheerful coward merchant, with his pack) and Odile (blind archivist nun) — fight-sized
  reg('int_bram', F(18, 26, 2, (g, f) => { hum(g, f, { body: 'fFw', leg: 'FF', skin: 'mno', hair: 'KHK', armX: 0, armY: 10 });
    g.r(11, 6, 6, 12, 'wFw').r(12, 4, 4, 2, 'R').l(0, 10 + (f ? 1 : 0), -2, 7, 'm').e(-2, 6 + (f ? 1 : 0), 1.6, 1.6, 'gG').o(); g.e(7, 8, 3, 1.6, 'K'); eyes(g, 5, 5); }));
  reg('int_odile', F(18, 27, 2, (g, f) => { const s = f ? 1 : 0;
    g.p([[4, 9], [13, 8], [16, 26], [1, 26]], 'T').rim('LTk').r(5, 9, 7, 3, 'c').l(8, 12, 8, 25, 'd').l(4, 11, 0, 9 - s, 'T', 1).e(-1, 7 - s, 2.4, 2.4, 'yX').o();
    g.e(8.5, 5, 3.4, 3.6, 'mno').p([[4, 1], [13, 1], [14, 9], [3, 9]], 'T').e(8.5, 5.4, 2.8, 3, 'mno').r(6, 4, 5, 1, 'c'); }), { glow: 'yX', light: ['#fff0b0', 18, .3] });

  // ===================================================================================== bosses
  // The Mall Santa: a big red suit, a very fake beard, a sack of coal, a little sweaty
  reg('mallsanta', F(36, 40, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    g.r(10 - s, 30, 6, 9, 'rR').r(20 + s, 30, 6, 9, 'RR').d(9 - s, 39, 'zzzzzzz').d(20 + s, 39, 'zzzzzzz');
    g.e(18, 22, 12, 11, 'rRQ').rim('rRQ').r(6, 24, 24, 3, 'zz').r(16, 24, 4, 3, 'dDe').l(18, 12, 18, 33, 'O');
    g.e(30, 16, 6, 8, 'fFw').rim('fFw').l(32, 9, 30, 8, 'F');
    if (!atk) g.l(7, 15, 2, 24 + s, 'R', 1).e(2, 25 + s, 2.4, 2.4, 'cOh'); else g.l(7, 15, 0, 6, 'R', 1).e(-1, 5, 3, 3, 'T').px(-2, 4, 'Y');
    g.e(18, 9, 5.4, 5.6, 'mno').e(18, 13, 6.6, 4.6, 'cOh').e(19, 3, 6, 3, 'rRQ').l(24, 3, 28, 7, 'R').e(28, 8, 2, 2, 'cO').r(12, 5, 13, 2, 'cO').o();
    g.px(16, 8, 'z').px(20, 8, 'z').e(18, 10, 1.4, 1, 'M').d(15, 13, s ? 'zzzz' : ' zz ').px(25, 12, 'b'); }));
  // The Balloon Dog: a huge twisted pink balloon poodle, shiny, squeaky
  reg('balloondog', F(44, 36, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    for (const [x, y, rx, ry] of [[24, 16, 10, 5.4], [10, 9 - (atk ? 3 : 0), 5.6, 5], [12, 2 - (atk ? 3 : 0), 2.4, 4.4], [6, 2 - (atk ? 3 : 0), 2.4, 4.4], [16, 26 - s, 3, 6], [30, 26 + s, 3, 6], [38, 9, 3, 2.6], [41, 4, 2.4, 3]]) g.e(x, y, rx, ry, 'pPq');
    g.rim('pPq').o('q'); for (const [x, y] of [[8, 6], [20, 13], [13, -2], [36, 7]]) g.px(x, y - (y < 10 && atk ? 3 : 0), 'O').px(x + 1, y + 1 - (y < 10 && atk ? 3 : 0), 'O'); g.px(6, 8 - (atk ? 3 : 0), 'z').px(4, 11 - (atk ? 3 : 0), 'q'); }), { light: ['#ff90d0', 30, .25] });
  // Cinder, grown huge with fury: a towering flame with the familiar's face, the lantern's iron cage cracked open around her
  reg('boss_cinder', F(44, 54, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    const fl = (cx, cy, w, h, c) => g.p([[cx - w, cy], [cx - w * .7, cy - h * .5], [cx - w * .2, cy - h * (1.05 + s * .05)], [cx, cy - h * .7], [cx + w * .3, cy - h * (1 - s * .08)], [cx + w * .75, cy - h * .45], [cx + w, cy], [cx + w * .6, cy + h * .25], [cx - w * .6, cy + h * .25]], c);
    fl(22, 44, 19, 40, 'a'); fl(22, 44, 16, 34, 'Y'); fl(21, 44, 12, 27, 'y'); fl(20, 44, 7, 18, 'X'); g.e(21, 47, 13, 5, 'Y');
    if (atk) { fl(4, 24, 5, 14, 'Y'); fl(40, 24, 5, 14, 'Y'); fl(4, 24, 3, 9, 'X'); fl(40, 24, 3, 9, 'X'); }
    g.l(5, 46, 5, 30, 'T').l(38, 46, 38, 30, 'T').l(5, 30, 14, 20, 'T').l(38, 30, 30, 21, 'T').l(3, 50, 40, 50, 'T', 'L').l(8, 51, 8, 53, 'T').l(35, 51, 35, 53, 'T');   // the broken lantern cage
    g.e(16, 30, 3, 3.4, 'O').e(26, 30, 3, 3.4, 'O').px(16, 31, 'z').px(26, 31, 'z').l(12, 25, 19, 28, 'a').l(30, 25, 23, 28, 'a').d(17, 37, atk ? 'aaaaaaaa' : ' aaaaaa ').d(18, 38, atk ? 'a      a' : ''); }),
    { glow: 'XyYaO', light: ['#ff8a40', 70, .6] });

  // ===================================================================================== npcs (portraits)
  // the bat familiar: small, round, big ears, little fangs. Also flutters beside the witch (js/bside.js)
  reg('npc_bat', F(14, 10, 3, (g, f) => { const up = f === 0, mid = f === 1;
    if (up) g.p([[5, 5], [0, 0], [1, 4], [3, 3]], 'S').p([[9, 5], [14, 0], [13, 4], [11, 3]], 't');
    else if (mid) g.p([[5, 5], [0, 4], [2, 7]], 'S').p([[9, 5], [14, 4], [12, 7]], 't'); else g.p([[5, 5], [1, 9], [4, 7]], 'S').p([[9, 5], [13, 9], [10, 7]], 't');
    g.e(7, 5.5, 3.2, 3, 'sSt').p([[5, 3], [5, 0], [7, 3]], 'S').p([[8, 3], [9, 0], [10, 3]], 'S').o('k'); g.px(6, 5, 'r').px(8, 5, 'r').px(6, 7, 'O').px(8, 7, 'O'); }), { glow: 'r' });
  reg('npc_grandma', F(16, 23, 2, (g, f) => { hum(g, f, { body: 'pPq', leg: 'pP', skin: 'mno', hair: 'KhK', armX: 2, armY: 14, shoe: 'ww' });
    g.e(7.6, 1.6, 2.4, 1.8, 'KhK').r(4, 6, 2, 1, 'x').r(7, 6, 2, 1, 'x').px(6, 6, 'L').r(-1, 13 + (f ? 1 : 0), 5, 3, 'fFw').d(0, 12 + (f ? 1 : 0), 'w w').o(); }));

  // ===================================================================================== props
  reg('prop_departures', [S(26, 26, g => { g.l(4, 12, 4, 25, 'L').l(21, 12, 21, 25, 'L').r(0, 0, 26, 13, 'TLk').r(2, 2, 22, 9, 'z'); for (let y = 3; y < 10; y += 2) g.d(3, y, 'yyy yy  yyyy  yy'.slice(0, 20)); g.d(19, 3, 'gg').d(19, 7, 'rr').o(); })], { r: .5, glow: 'ygr', light: ['#ffe070', 34, .35] });
  reg('prop_gateseats', [S(24, 12, g => { for (let i = 0; i < 4; i++) g.r(1 + i * 6, 2, 5, 5, 'bBC').r(1 + i * 6, 6, 5, 2, 'B'); g.l(0, 8, 24, 8, 'L').l(2, 9, 2, 11, 'L').l(21, 9, 21, 11, 'L').o(); })], { r: .5 });
  const palm = (lean) => S(24, 36, g => { for (let y = 34; y > 10; y--) { const x = 12 + (34 - y) * lean * .1; g.e(x, y, 1.6, 1, (y & 1) ? 'f' : 'F'); }
    const tx = 12 + 24 * lean * .1; for (const [dx, dy] of [[-11, 4], [11, 3], [-7, -2], [7, -3], [-2, 6], [3, 6]]) g.l(tx, 10, tx + dx, 10 + dy, 'G', 1).l(tx + dx * .5, 9 + dy * .5, tx + dx, 11 + dy, 'v');
    g.e(tx, 11, 2, 1.6, 'w').o('v'); });
  reg('prop_palm', [palm(1)]); reg('prop_palm2', [palm(-1)]);
  reg('prop_umbrella', [S(20, 22, g => { g.l(10, 6, 10, 21, 'c').p([[0, 7], [10, 0], [20, 7]], 'r'); for (let x = 2; x < 19; x += 4) g.p([[x, 7 - Math.abs(10 - x) * .7 + 1], [x + 2, 7 - Math.abs(10 - x - 2) * .7 + 1], [x + 2, 7], [x, 7]], 'O'); g.rim('rRQ').o('Q'); g.r(4, 19, 12, 3, 'bB'); })]);
  reg('prop_sandcastle', [S(16, 14, g => { g.r(1, 7, 14, 7, 'EfF').r(1, 4, 4, 4, 'EfF').r(11, 4, 4, 4, 'EfF').r(6, 1, 4, 7, 'EfF').d(1, 3, 'E E    E E').d(6, 0, 'E  E').r(7, 10, 2, 4, 'F').l(8, -3, 8, 1, 'w').r(8, -3, 3, 2, 'r').o('F'); })]);
  reg('prop_fish', F(10, 6, 2, (g, f) => { g.e(4, 3, 3.6, 2, 'yYa').p([[7, 3], [10, f ? 0 : 1], [10, f ? 6 : 5]], 'Y').px(2, 2, 'z').o('a'); }), { glow: 'yYa' });
  reg('prop_fish2', F(10, 6, 2, (g, f) => { g.e(4, 3, 3.6, 2, 'bBC').p([[7, 3], [10, f ? 1 : 0], [10, f ? 5 : 6]], 'B').px(2, 2, 'z').l(3, 1, 3, 5, 'O').o('C'); }), { glow: 'bBO' });
  reg('prop_pine', [S(18, 32, g => { for (let i = 0; i < 5; i++) { const y = 4 + i * 5, w = 3 + i * 1.6; g.p([[9, y - 5], [9 + w, y + 2], [9 - w, y + 2]], i & 1 ? 'G' : 'v'); } g.r(8, 26, 2, 6, 'w').rim('gGv').o('v'); })]);
  reg('prop_oaktree', [S(26, 30, g => { g.r(11, 18, 4, 12, 'Fw').l(13, 18, 8, 13, 'F', 1).l(13, 18, 18, 12, 'F', 1); for (const [x, y, r] of [[8, 10, 7], [17, 9, 7.6], [13, 5, 6.4], [12, 13, 6]]) g.e(x, y, r, r * .8, 'gGv'); g.rim('gGv').o('v'); })]);
  reg('prop_golfball', [S(3, 3, g => { g.e(1.5, 1.5, 1.5, 1.5, 'O').px(2, 2, 'h'); })]);
  reg('prop_golfsign', [S(12, 14, g => { g.l(6, 5, 6, 14, 'w').r(0, 0, 12, 6, 'gGv').rim('gGv').d(2, 2, 'O OO O').o(); })]);
  reg('prop_xmaslamp', [S(10, 30, g => { g.l(5, 6, 5, 29, 'T').r(2, 28, 7, 2, 'T').r(2, 1, 7, 6, 'TLT').r(3, 2, 5, 4, 'y').p([[1, 1], [5, -2], [9, 1]], 'T').o('k'); g.l(1, 12, 9, 12, 'v').px(2, 12, 'r').px(5, 12, 'r').px(8, 12, 'r').e(5, 11, 2, 1, 'G'); })], { glow: 'yr' });
  reg('prop_presents', [S(16, 12, g => { g.r(0, 4, 7, 8, 'rRQ').l(3, 4, 3, 11, 'd').r(7, 6, 8, 6, 'gGv').l(11, 6, 11, 11, 'd').r(4, 0, 6, 5, 'bBC').l(7, 0, 7, 4, 'O').o(); g.d(2, 3, 'dd').d(10, 5, 'dd'); })]);
  reg('prop_snowman_prop', [S(12, 16, g => { g.e(6, 12, 5, 4, 'cOh').e(6, 6, 3.6, 3, 'cOh').o('H'); g.px(5, 5, 'z').px(7, 5, 'z').px(4, 6, 'Y').r(3, 8, 6, 1, 'r').r(4, 1, 4, 2, 'z'); })]);
  const lantern = c => S(10, 22, g => { g.l(5, 0, 5, 4, 'T').e(5, 11, 4.6, 6, c).rim(c).l(1, 8, 9, 8, c[2]).l(1, 14, 9, 14, c[2]).r(3, 4, 4, 1, 'w').r(3, 17, 4, 1, 'w').l(5, 18, 5, 21, c[1]).o('k'); });
  reg('prop_paperlantern_r', [lantern('EAa')], { fly: 14, glow: 'EAa' }); reg('prop_paperlantern_y', [lantern('XyY')], { fly: 16, glow: 'XyY' });
  reg('prop_paperlantern_p', [lantern('pPq')], { fly: 13, glow: 'pPq' }); reg('prop_paperlantern_b', [lantern('ibB')], { fly: 15, glow: 'ibB' });
  reg('prop_floatlantern', F(10, 8, 2, (g, f) => { g.r(1, 3, 8, 4, 'wFw').p([[2, 3], [5, -1 + f], [8, 3]], 'y').p([[3, 3], [5, 0 + f], [7, 3]], 'X').o('k'); }), { glow: 'Xy' });
  reg('prop_hotairballoon', [S(30, 46, g => { g.e(15, 14, 14, 14, 'rRQ').rim('rRQ'); for (let i = 0; i < 6; i++) g.l(3 + i * 5, 2, 7 + i * 3.4, 26, i % 2 ? 'y' : 'd');
    g.p([[6, 25], [24, 25], [19, 30], [11, 30]], 'R').l(11, 30, 11, 37, 'w').l(19, 30, 19, 37, 'w').r(10, 37, 11, 7, 'fFw').o('k'); g.e(15, 31, 2, 1.4, 'X').l(15, 44, 15, 46, 'w'); })], { glow: 'Xyd' });
  reg('prop_foodstall', [S(24, 22, g => { g.r(1, 10, 22, 12, 'fFw').r(3, 12, 18, 5, 'z').d(4, 13, 'y Y y Y y'); for (let x = 0; x < 24; x += 4) g.p([[x, 2], [x + 4, 2], [x + 4, 9], [x + 2, 11], [x, 9]], (x / 4) & 1 ? 'O' : 'r'); g.o('k'); })], { glow: 'yY' });
  reg('prop_rainbowpost', [S(8, 22, g => { const C = ['r', 'Y', 'y', 'g', 'b', 's']; for (let i = 0; i < 6; i++) g.r(3, 6 + i * 2.6, 2, 3, C[i]); g.e(4, 3, 3, 3, 'XyO').o('k'); })], { glow: 'XyOrYgbs' });
  reg('prop_armchair', [S(18, 16, g => { g.r(2, 6, 14, 7, 'rRQ').rim('rRQ').r(0, 3, 4, 10, 'rRQ').r(14, 3, 4, 10, 'RQ').r(4, 0, 10, 7, 'rRQ').d(5, 2, 'p  p  p').l(2, 13, 2, 15, 'w').l(15, 13, 15, 15, 'w').o('Q'); })], { r: .4 });
  reg('prop_cookiejar', [S(10, 12, g => { g.e(5, 7, 4.6, 4.6, 'iIx').e(5, 2, 3, 1.4, 'fFw').d(2, 6, 'f F f').d(3, 9, 'F f').o('x'); })]);
  reg('prop_yarnball', [S(7, 6, g => { g.e(3.5, 3, 3.4, 3, 'pPq').l(1, 2, 6, 4, 'q').l(2, 5, 5, 1, 'q').l(6, 5, 9, 6, 'p'); })]);
})();
