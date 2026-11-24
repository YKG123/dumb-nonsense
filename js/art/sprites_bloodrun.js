// Lanternwitch — ACT 3B "Blood Run" sprites (B-side, daylight): alley thugs, restaurant cooks and dumplings, brewery hallucinations,
// laundry monsters, washroom horrors, cafeteria food, hospital staff; the Lion Dance, the Pink Elephant, the Chief of Surgery;
// the thrall npcs Neve and Gil; props. Painter: js/art/paint.js. Sprites face LEFT, light from the upper-left.
(function () {
  const LW = window.LW, { S, F } = LW.Paint;
  const PAL = {
    k: '#1a1418', z: '#0a080a', W: '#ffffff',
    m: '#f4d0b0', n: '#d0a080', o: '#8a6048',            // skin
    r: '#ff5a50', R: '#c82838', Q: '#6a1020',            // red / blood
    b: '#8ac8f0', B: '#4a88c0', C: '#24507a',            // blue scrubs / uniform
    g: '#90e0b0', G: '#40a070', v: '#1c5838',            // green scrubs / jello
    c: '#f4f4f0', h: '#c8ccd0', H: '#8a9098',            // white coat / enamel / chrome
    d: '#f8d470', D: '#c09030', e: '#6a4a10',            // gold
    j: '#6a88b8', J: '#3a5080', K: '#1c2848',            // denim
    f: '#a0703a', F: '#6a4424', w: '#3a2414',            // leather / wood
    l: '#b0b0b8', L: '#6a6a74', T: '#383840',            // grey / steel
    p: '#ffb0d8', P: '#e060a0', q: '#8a2a5a',            // pink
    y: '#ffc060', Y: '#f08a30', a: '#a04c14',            // orange / flame
    i: '#e8f4ff', I: '#a8d0f0', x: '#5a88b0',            // suds / glass
    t: '#bce8d8', u: '#6aa890',                          // mint
    N: '#d8d0ec', M: '#8a80a8',                          // lint
    E: '#fff0d8', A: '#e0c890', Z: '#a08850',            // dough / beer foam
    U: '#3a2a20', V: '#e8c060', O: '#5ac8f0', s: '#2a80c0', X: '#fff4a0'   // hair: dark, blonde, Neve's blue (+ shade); glow
  };
  const reg = (id, frames, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal: PAL }, extra || {}));
  // a person, 16 wide x 24 tall: legs, torso (shaded 'hml'), arms, head; o.hair / o.hat / o.armX,armY (the reaching arm)
  const hum = (g, f, o) => {
    const s = f ? 1 : 0, L = o.leg || 'JK', Bd = o.body;
    g.r(5 - s, 16, 3, 7, L).r(9 + s, 16, 3, 7, L[1] + L[1]).d(4 - s, 22, o.shoe || 'www').d(9 + s, 22, o.shoe || 'www');
    g.p([[4, 9], [12, 8], [13, 17], [4, 17]], Bd[1]).rim(Bd);
    if (o.apron) g.r(5, 11, 6, 7, o.apron);
    g.l(5, 10, o.armX !== undefined ? o.armX : 1, (o.armY || 13) + s, o.arm || Bd[1], 1).l(12, 10, 14, 15, o.arm2 || Bd[2], 1);
    g.e(7, 5.5, 3.4, 3.6, o.skin || 'mno');
    if (o.hair) g.e(7.6, 3.4, 3.6, 2.2, o.hair).px(10, 5, o.hair[1]);
  };
  const eyes = (g, x, y, c = 'z', gap = 2) => g.px(x, y, c).px(x + gap, y, c);

  // ===================================================================================== The Hideout
  reg('thug', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'lLT', leg: 'JK', skin: 'nno', armX: 0, armY: 11 }); g.e(7, 3.6, 3.6, 2, 'LLT');
    g.l(0, 11 + (f ? 1 : 0), -2, 2, 'f', 1).o(); eyes(g, 5, 6); g.l(5, 8, 8, 8, 'o'); }));
  reg('lookout', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'rRQ', leg: 'JK', skin: 'mno', armX: 1, armY: 9 }); g.r(4, 1, 8, 2, 'RRQ').r(1, 2, 5, 1, 'R');
    g.l(1, 9, -1, 6, 'F').l(-1, 6, -2, 8, 'L').l(-1, 6, 0, 8, 'L').o(); eyes(g, 5, 6); }));
  reg('bloodfence', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'fFw', leg: 'TT', skin: 'mno', armX: 1, armY: 14 });
    g.p([[3, 15], [13, 15], [14, 21], [2, 21]], 'F').rim('fFw').r(-1, 12 + (f ? 1 : 0), 4, 5, 'rRQ').px(0, 11 + (f ? 1 : 0), 'c').o(); g.r(4, 2, 8, 2, 'ww'); g.r(3, 4, 10, 1, 'w'); eyes(g, 5, 6); }));
  reg('alleycat', F(16, 11, 2, (g, f) => { const s = f ? 1 : 0;
    g.e(8, 6, 5, 2.8, 'lLT').e(3, 4, 2.6, 2.4, 'lLT').p([[1, 2], [1, -1], [3, 2]], 'L').p([[4, 2], [5, -1], [6, 2]], 'L').l(13, 5, 16, 1 + s * 2, 'L');
    g.l(5, 8, 4 - s, 10, 'T').l(7, 8, 7 + s, 10, 'T').l(10, 8, 10 - s, 10, 'T').l(12, 8, 12 + s, 10, 'T').o(); g.px(2, 4, 'd').px(4, 4, 'd'); }), { glow: 'd' });
  // ===================================================================================== Golden Lotus restaurant
  reg('cleaver', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'chH', leg: 'TT', skin: 'mno', apron: 'hH', armX: 1, armY: 9 });
    g.r(4, 0, 7, 3, 'chH').r(5, -1, 5, 1, 'c').l(1, 9, 0, 7, 'w').r(-3, 3 + (f ? 1 : 0), 4, 4, 'lLT').o(); eyes(g, 5, 6); }));
  reg('wokmaster', F(18, 24, 2, (g, f) => { hum(g, f, { body: 'chH', leg: 'TT', skin: 'nno', apron: 'RR', armX: 1, armY: 12 });
    g.r(4, 1, 7, 2, 'chH').e(-1, 12, 4, 2, 'TTL').l(3, 12, 1, 12, 'w');
    const fl = f ? [[-3, 9], [-1, 6], [1, 9]] : [[-4, 10], [-2, 5], [0, 10]]; g.p(fl, 'Y').p([[fl[0][0] + 1, 10], [fl[1][0], fl[1][1] + 2], [fl[2][0] - 1, 10]], 'y').o(); eyes(g, 5, 6); }), { glow: 'yY', light: ['#ff9040', 18, .3] });
  reg('dumpling', F(14, 12, 2, (g, f) => { g.e(7, 7 + (f ? .5 : 0), 6.4, 4.6 - (f ? .4 : 0), 'EAZ').rim('EAZ');
    for (let x = 3; x <= 11; x += 2) g.l(x, 3, 7, 1, 'A'); g.p([[5, 2], [7, -1], [9, 2]], 'E').o('Z'); g.l(3, 6, 5, 7, 'z').l(11, 6, 9, 7, 'z').px(4, 7, 'z').px(9, 7, 'z').d(6, 9, 'Q'); }));
  reg('liondancer', F(24, 20, 2, (g, f) => { const s = f ? 1 : 0;
    g.p([[9, 8], [24, 7], [23, 15], [9, 15]], 'R').rim('rRQ').d(10, 9, 'd d d d d d d').d(11, 13, 'Y Y Y Y Y Y');
    g.r(11 - s, 15, 3, 4, 'YY').r(19 + s, 15, 3, 4, 'YY').d(10 - s, 19, 'ww').d(19 + s, 19, 'ww');
    g.e(6, 7, 6.6, 6, 'dDe').rim('dDe').e(6, 3, 6, 2.6, 'rRQ').e(2.4, 9, 2.6, 2.2, 'rRQ').o();
    g.e(4, 6, 1.6, 1.6, 'c').e(8, 6, 1.6, 1.6, 'c').px(4, 6, 'z').px(8, 6, 'z').d(1, 11, 'cccc').d(1, 12, 'RQQR').p([[2, -1], [4, 1], [0, 1]], 'c'); }));
  // ===================================================================================== Delirium brewery
  reg('brewer', F(18, 24, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(5 - s, 17, 3, 6, 'FF').r(10 + s, 17, 3, 6, 'ww').d(4 - s, 22, 'www').d(10 + s, 22, 'www');
    g.e(9, 13, 6.6, 6, 'jJK').rim('jJK').r(5, 10, 8, 9, 'fF').l(6, 10, 6, 7, 'f').l(11, 10, 11, 7, 'f');
    g.l(4, 11, 1, 13 + s, 'm', 1).r(-2, 11 + s, 4, 5, 'chH').r(-1, 10 + s, 2, 2, 'E').px(2, 13 + s, 'H').e(8, 5, 3.6, 3.6, 'mno').e(8.6, 2.6, 4, 1.6, 'UU').o();
    eyes(g, 6, 5); g.d(6, 7, 'rr').px(5, 6, 'r'); }));
  reg('pinkelephant', F(20, 15, 2, (g, f) => { const s = f ? 1 : 0;
    g.e(11, 8, 6.6, 4.6, 'pPq').rim('pPq').e(5, 6, 3.8, 3.6, 'pPq').e(8, 5 - s, 3, 3.4 + s, 'pPq').l(2, 7, 0, 11 + s, 'P', 1);
    g.l(8, 12, 8, 14, 'P').l(14, 12, 14 - s, 14, 'P').l(17, 7, 20, 5, 'q').o('q'); g.px(4, 5, 'z').px(4, 4, 'W'); g.d(14, 4, 'dd'); }), { fly: 6 });
  reg('barrel', F(16, 16, 2, (g, f) => { const s = f ? 1 : 0;
    g.e(8, 8, 7, 7.4, 'fFw').rim('fFw'); for (const y of [3, 12]) g.l(2, y, 14, y, 'L'); g.l(4 + s * 3, 1, 4 + s * 3, 15, 'F').l(10 + s * 3, 1, 10 + s * 3, 15, 'F');
    g.o('w'); g.l(3, 6, 6, 7, 'z').l(10, 7, 13, 6, 'z').px(4, 8, 'c').px(11, 8, 'c').d(6, 10, 'zzzz').d(5, -1, 'E A E'); }));
  reg('foamling', F(14, 13, 2, (g, f) => { const s = f ? 1 : 0;
    for (const [x, y, r] of [[5, 8, 4.4], [9, 7 - s, 4.6], [7, 4, 3.6], [11, 10, 3]]) g.e(x, y, r, r * .86, 'EAZ'); g.rim('EAZ').o('Z');
    g.px(5, 6, 'z').px(8, 6, 'z').d(6, 9, 'Y').px(3, 2, 'E').px(12, 3, 'E'); }));
  // ===================================================================================== Spin Cycle laundromat
  reg('lintbeast', F(28, 22, 2, (g, f) => { const s = f ? 1 : 0;
    for (const [x, y, r] of [[8, 13, 7], [17, 11, 8], [13, 7, 6.6], [22, 15, 5.4], [5, 16, 5]]) g.e(x, y + (r > 6 ? s * .5 : 0), r, r * .85, 'NMk'); g.rim('NMk');
    for (let i = 0; i < 14; i++) { const x = 3 + ((i * 7) % 22), y = 4 + ((i * 5) % 14); g.px(x, y, i % 3 ? 'M' : 'p'); }
    g.r(4 - s, 19, 3, 3, 'MM').r(19 + s, 19, 3, 3, 'MM').o(); g.e(7, 10, 1.6, 1.6, 'c').e(12, 9, 1.6, 1.6, 'c').px(7, 10, 'z').px(12, 9, 'z').d(8, 13, 'zzz'); }));
  reg('sock', F(12, 15, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(5, 0, 5, 9, 'chH').p([[5, 8], [10, 8], [10, 12], [6 - s, 14], [1 - s, 14], [1 - s, 11], [5, 11]], 'c').rim('chH');
    for (const y of [2, 5]) g.l(5, y, 9, y, 'R'); g.px(1 - s, 13, 'R').px(2 - s, 13, 'R').o(); g.px(7, 3, 'z').px(9, 3, 'z'); }));
  reg('suds', F(16, 16, 2, (g, f) => { const s = f ? 1 : 0;
    for (const [x, y, r] of [[6, 10, 4.6], [11, 9 - s, 4], [8, 5, 3.6], [12, 13, 2.6], [3, 6, 2.2]]) g.e(x, y, r, r, 'iIx'); g.rim('iIx').o('x');
    for (const [x, y] of [[5, 8], [10, 7], [7, 3]]) g.px(x, y, 'W'); g.px(6, 11, 'z').px(9, 11, 'z').d(7, 13, 'xx'); }));
  reg('flatiron', F(18, 14, 2, (g, f) => { const s = f ? 1 : 0;
    g.p([[0, 11], [5, 4], [16, 4], [17, 11]], 'l').rim('lLT').r(1, 11, 16, 2, 'Y').l(7, 4, 9, 0, 'T', 1).l(9, 0, 15, 0, 'T', 1).l(15, 0, 15, 4, 'T').o();
    g.px(5, 7, 'r').px(8, 7, 'r').d(3 + s, 13, 'y y y y'); g.p([[12, -2 - s], [13, -5 - s], [14, -2 - s]], 'i'); }), { glow: 'Yy', light: ['#ff8a40', 14, .3] });
  reg('dryersheet', F(16, 19, 2, (g, f) => { const s = f ? 1 : 0;
    g.p([[2, 2], [14, 0], [15, 16 - s], [11, 13 + s], [8, 17 - s], [4, 13 + s], [1, 17 - s]], 'c').rim('ciN').l(4, 2, 13, 1, 'N').o('M');
    g.e(5, 6, 1, 1.4, 'z').e(9, 6, 1, 1.4, 'z').d(5, 10, 'MMM').px(12, 4, 'p').px(3, 12, 'b'); }), { fly: 6 });
  // ===================================================================================== Public washroom (the janitorial staff)
  reg('janitor', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'bBC', leg: 'BC', skin: 'nno', armX: 0, armY: 10 }); g.r(4, 1, 7, 2, 'CK').r(2, 2, 4, 1, 'C');
    g.l(0, 10 + (f ? 1 : 0), -2, 21, 'f').r(-4, 20, 5, 3, 'hH').d(-4, 23, 'h h').px(10, 11, 'c').o(); eyes(g, 5, 6); g.l(5, 8, 8, 8, 'o'); }));
  reg('sprayer', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'gGv', leg: 'BC', skin: 'mno', armX: 1, armY: 10 }); g.r(3, 4, 7, 3, 'c').r(4, 1, 7, 2, 'gG');
    g.r(-2, 8 + (f ? 1 : 0), 3, 5, 'tu').r(-2, 6 + (f ? 1 : 0), 2, 2, 'g').px(-3, 6 + (f ? 1 : 0), 'v').o(); g.px(5, 3, 'i').px(7, 3, 'i').d(-6, 6, f ? 'i i' : ' i '); }));
  reg('mopbucket', F(18, 24, 2, (g, f) => { hum(g, f, { body: 'yYa', leg: 'BC', skin: 'nno', armX: 1, armY: 14 }); g.r(4, 1, 7, 2, 'U');
    g.r(-3, 13 + (f ? 1 : 0), 6, 5, 'yYa').r(-2, 12 + (f ? 1 : 0), 4, 1, 'I').l(0, 3, 0, 13, 'f').r(-1, 1, 3, 3, 'h').o(); eyes(g, 5, 6); }));
  reg('scrubber', F(22, 18, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(2, 6, 18, 8, 'yYa').rim('yYa').r(4, 3, 8, 4, 'lLT').l(14, 6, 18, 0, 'T', 1).r(16, -1, 5, 2, 'T').e(5, 15, 2.6, 2.4, 'T').e(17, 15, 2.6, 2.4, 'T').o();
    g.e(1, 15, 3, 1.4, s ? 'iIx' : 'Ix').d(6, 8, 'z z z').px(8, 4, 'r').d(0, 17, s ? 'i  i' : ' ii '); }));
  reg('headcustodian', F(24, 30, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(6 - s, 20, 5, 9, 'BC').r(13 + s, 20, 5, 9, 'CC').d(5 - s, 29, 'wwwwww').d(13 + s, 29, 'wwwwww');
    g.p([[3, 9], [21, 8], [21, 21], [3, 21]], 'B').rim('bBC').r(6, 12, 12, 9, 'C').l(4, 10, 0, 20 + s, 'B', 1).l(20, 10, 23, 19 - s, 'C', 1);
    g.e(0, 21 + s, 2.4, 2.4, 'nno').e(23, 20 - s, 2, 2, 'nno').e(-1, 24 + s, 3, 2.4, 'dDe').e(-1, 24 + s, 1.6, 1.2, '.');
    g.e(11, 4.6, 4.6, 4.6, 'nno').e(11, 1.6, 5, 1.8, 'CK').r(5, 1, 3, 1, 'C').o(); eyes(g, 9, 5); g.l(8, 8, 13, 8, 'U').l(8, 7, 13, 7, 'U'); g.px(15, 13, 'd'); }));
  // ===================================================================================== Cafeteria
  reg('lunchlady', F(18, 24, 2, (g, f) => { hum(g, f, { body: 'tuu', leg: 'TT', skin: 'mno', apron: 'cH', armX: 1, armY: 10 });
    g.e(7.5, 3, 4.4, 2.6, 'hhH').l(1, 10, -1, 3, 'l').e(-1, 3 + (f ? 1 : 0), 2.2, 1.6, 'lLT').px(-1, 2 + (f ? 1 : 0), 'A').o(); eyes(g, 5, 6); g.d(6, 8, 'R'); }));
  reg('jello', F(15, 14, 2, (g, f) => { const s = f ? 1 : 0;
    g.p([[1, 4 + s], [10, 2 + s], [14, 5 + s], [14, 13], [4, 13], [1, 11]], 'g').rim('gGv').l(10, 2 + s, 10, 12, 'G').o('v');
    g.px(4, 7, 'W').px(5, 6, 'W').px(5, 8, 'z').px(8, 8, 'z').d(6, 10, 'v'); }), { glow: 'W' });
  reg('jellocube', F(9, 9, 2, (g, f) => { g.r(0, 1 + (f ? 1 : 0), 8, 7 - (f ? 1 : 0), 'gGv').o('v'); g.px(2, 3, 'W').px(3, 5, 'z').px(5, 5, 'z'); }));
  reg('mysterymeat', F(26, 22, 2, (g, f) => { const s = f ? 1 : 0;
    g.e(13, 12, 11.5, 8.4, 'fFw').rim('fFw'); for (let i = 0; i < 9; i++) g.e(4 + i * 2.2, 9 + ((i * 5) % 7), 1.4, 1, i % 2 ? 'R' : 'n');
    g.r(5 - s, 19, 4, 3, 'FF').r(17 + s, 19, 4, 3, 'FF').p([[2, 6], [9, 3], [16, 5]], 'A').l(1, 10, -1, 16 + s, 'F', 1).o('w');
    g.e(6, 11, 1.6, 2, 'c').e(10, 11, 1.4, 1.8, 'c').px(6, 11, 'z').px(10, 12, 'z').d(5, 15, 'zzzzz').d(6, 16, 'c c'); }));
  reg('vendbot', F(16, 26, 2, (g, f) => { g.r(1, 0, 14, 22, 'RQQ').rim('rRQ').r(3, 2, 8, 14, 'iIx'); for (let y = 4; y < 16; y += 3) g.d(4, y, 'd Y g'); g.r(11, 3, 3, 8, 'T').d(12, 4, 'XrX').r(3, 18, 8, 2, 'z');
    g.r(3 - (f ? 1 : 0), 22, 3, 4, 'LT').r(10 + (f ? 1 : 0), 22, 3, 4, 'LT').o(); g.d(5, 7, 'z z'); }), { glow: 'X', light: ['#a0e0ff', 16, .3] });
  // ===================================================================================== St. Clement hospital
  reg('nurse', F(16, 25, 2, (g, f) => { hum(g, f, { body: 'bBC', leg: 'bB', skin: 'mno', hair: 'VDV', armX: 1, armY: 10, shoe: 'cc' });
    g.r(5, 0, 6, 2, 'c').px(8, 0, 'R').l(1, 10, -1, 8, 'm').r(-3, 5 + (f ? 1 : 0), 3, 5, 'iI').px(-2, 4 + (f ? 1 : 0), 'H').o(); eyes(g, 5, 6); }));
  reg('orderly', F(22, 30, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(6 - s, 20, 4, 9, 'cH').r(12 + s, 20, 4, 9, 'HH').d(5 - s, 29, 'TTTTT').d(12 + s, 29, 'TTTTT');
    g.p([[3, 9], [19, 8], [19, 21], [3, 21]], 'c').rim('chH').l(4, 10, 0, 19 + s, 'c', 1).l(18, 10, 21, 18 - s, 'h', 1).e(0, 20 + s, 2, 2, 'nno').e(21, 19 - s, 2, 2, 'nno');
    g.e(10, 5, 4.4, 4.6, 'nno').e(10, 1.6, 4, 1.6, 'U').o(); eyes(g, 8, 5); g.l(7, 8, 11, 8, 'o'); }));
  reg('patient', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'tuu', leg: 'nn', skin: 'tuu', armX: -1, armY: 9, shoe: 'cc' });
    g.d(5, 11, 'b b b').d(6, 14, 'b b').l(14, 4, 14, 21, 'L').r(13, 2, 3, 4, 'iI').l(13, 6, 9, 10, 'h').o(); g.px(5, 6, 'R').px(7, 6, 'R').d(5, 8, 'zz'); }), { glow: 'R' });
  reg('surgeon', F(15, 21, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(4 - s, 14, 3, 6, 'gG').r(8 + s, 14, 3, 6, 'GG').d(3 - s, 20, 'cc').d(8 + s, 20, 'cc').p([[3, 7], [11, 6], [12, 15], [3, 15]], 'G').rim('gGv');
    g.l(4, 8, 0, 10 + s, 'g', 1).l(0, 10 + s, -2, 9 + s, 'l').e(6, 4, 3, 3.2, 'mno').r(3, 1, 7, 2, 'gG').r(3, 5, 7, 2, 'c').o(); g.px(5, 4, 'z').px(7, 4, 'z'); }));
  reg('defibot', F(18, 18, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(3, 4, 12, 10, 'chH').rim('chH').r(5, 6, 8, 4, 'v').d(6, 7, f ? 'XX  X' : 'X  XX').px(13, 12, 'R').l(4, 14, 3, 17, 'L').l(13, 14, 14, 17, 'L');
    g.l(3, 9, -1, 6 - s, 'T').r(-3, 4 - s, 4, 3, 'YaY').l(15, 9, 18, 6 + s, 'T').r(16, 4 + s, 4, 3, 'YaY').o(); if (f) g.d(0, 2, 'X X').d(17, 2, 'X'); }), { glow: 'X', light: ['#f8ec70', 14, .3] });
  reg('guard', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'BCK', leg: 'KK', skin: 'nno', armX: 0, armY: 12 });
    g.r(4, 1, 7, 2, 'CK').r(2, 2, 4, 1, 'K').px(10, 10, 'd').l(0, 12 + (f ? 1 : 0), -3, 12 + (f ? 1 : 0), 'T').px(-3, 11 + (f ? 1 : 0), 'X').o(); eyes(g, 5, 6); }), { glow: 'X' });

  // ===================================================================================== bosses
  // The Lion Dance: a great red-and-gold lion head with a fringed body draped over two dancers (two pairs of legs)
  reg('liondance', F(42, 32, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    g.p([[14, 12], [42, 10], [41, 25], [14, 25]], 'R').rim('rRQ'); for (let x = 15; x < 41; x += 3) g.l(x, 24, x, 27, x % 2 ? 'd' : 'Y'); g.d(16, 13, 'd d d d d d d d d d d d').d(17, 18, 'Y Y Y Y Y Y Y Y Y Y Y');
    for (const lx of [18, 24, 31, 37]) g.r(lx + ((lx & 1) ? s : -s), 25, 3, 6, 'YY').d(lx - 1, 31, 'www');
    const hy = atk ? -3 : 0; g.e(9, 11 + hy, 10, 9, 'dDe').rim('dDe').e(9, 4 + hy, 9, 4, 'rRQ').e(2, 14 + hy, 4, 3.4, 'rRQ').p([[4, -1 + hy], [7, -6 + hy], [9, 0 + hy]], 'c').o();
    g.e(5, 10 + hy, 2.6, 2.4, 'c').e(12, 10 + hy, 2.6, 2.4, 'c').px(5, 10 + hy, 'z').px(12, 10 + hy, 'z').d(5, 7 + hy, 'zzz   zzz');
    g.d(0, 16 + hy, atk ? 'cccccc' : 'cccc').d(0, 17 + hy, atk ? 'RQQQQR' : 'RQQR').d(0, 18 + hy, atk ? 'cccccc' : '').p([[16, 3 + hy], [20, -2 + hy], [19, 5 + hy]], 'g'); }));
  // The Pink Elephant: huge, round, pink and grinning, ears like sails, a brewery bow tie; a little see-through at the edges
  reg('pinkelephant_big', F(42, 38, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    g.e(25, 21, 15, 11.5, 'pPq').rim('pPq').r(14 - s, 28, 6, 9, 'pPq').r(30 + s, 28, 6, 9, 'Pq').d(13 - s, 36, 'qqqqqqq').d(29 + s, 36, 'qqqqqqq');
    g.e(16, 9, 8, 9 + s, 'pPq').e(12, 15, 8, 8, 'pPq').rim('pPq');
    if (!atk) g.l(6, 18, 3, 26, 'P', 1).l(3, 26, 1, 32, 'P', 1).l(1, 32, 4, 34, 'P'); else g.l(6, 16, 1, 9, 'P', 1).l(1, 9, -1, 1, 'P', 1).d(-3, -2, 'c E c').d(-2, -3, 'E E');
    g.d(9, 22, 'cc').d(16, 22, 'cc').o('q'); g.e(9, 12, 1.8, 2, 'c').px(9, 12, 'z').px(8, 11, 'W').d(15, 21, 'zzzz').r(20, 18, 2, 3, 'Q').p([[18, 17], [24, 15], [24, 21]], 'd').p([[20, 18], [16, 15], [16, 21]], 'D');
    g.px(30, 12, 'W').px(36, 20, 'W').px(22, 30, 'W'); }), { light: ['#f080b8', 32, .3] });
  // The Chief of Surgery: a tall, gaunt surgeon in a blood-spotted white coat, mask and head mirror, a giant syringe of blood
  reg('boss_chiefsurgeon', F(40, 54, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    g.r(14 - s, 36, 5, 17, 'gG').r(22 + s, 36, 5, 17, 'GG').d(13 - s, 53, 'TTTTTT').d(22 + s, 53, 'TTTTTT');
    g.p([[11, 14], [29, 13], [33, 44], [8, 44]], 'c').rim('chH').l(20, 14, 20, 43, 'H').r(14, 15, 12, 9, 'gG');
    for (const [x, y] of [[13, 30], [26, 26], [16, 38], [30, 40], [11, 41]]) g.e(x, y, 1.3, 1, 'R');
    g.l(29, 16, 33, 30 - s, 'c', 1).e(34, 31 - s, 2, 2, 'iI');
    if (!atk) { g.l(12, 16, 6, 30 + s, 'c', 1).e(5, 31 + s, 2, 2, 'iI'); g.r(1, 18 + s, 3, 18, 'iI').r(1, 22 + s, 3, 13, 'RQ').l(2, 36 + s, 2, 42 + s, 'l').r(0, 16 + s, 5, 2, 'l'); }
    else { g.l(12, 16, 4, 9, 'c', 1).e(3, 8, 2, 2, 'iI'); g.p([[-1, 2], [3, -1], [10, 12], [7, 14]], 'i').p([[1, 4], [4, 2], [9, 11], [7, 12]], 'R').l(-1, 0, -4, -4, 'l'); }
    g.e(20, 8, 5.6, 6.4, 'mno').r(15, 9, 11, 5, 'gG').r(14, 1, 12, 4, 'gG').e(17, 3, 2.4, 2.4, 'lLT').px(17, 3, 'W').o();
    g.px(17, 7, 'z').px(22, 7, 'z').l(16, 6, 18, 6, 'o').l(21, 6, 23, 6, 'o'); }), { light: ['#ff4050', 24, .25] });

  // ===================================================================================== npcs (B-side camps)
  // Neve: the maid thrall. Blue hair in a long braid, black dress, white apron and frills, a feather duster.
  reg('npc_neve', F(18, 28, 2, (g, f) => { const s = f ? 1 : 0;
    g.p([[4, 11], [13, 10], [16, 25], [1, 25]], 'T').rim('LTk').p([[5, 12], [11, 12], [12, 24], [4, 24]], 'c').rim('chH').d(3, 25, 'c c c c c c c');
    g.r(5, 25, 2, 3, 'k').r(10, 25, 2, 3, 'k');
    g.l(5, 12, 2, 18 + s, 'T', 1).l(2, 18 + s, 1, 9 + s, 'w').e(1, 7 + s, 2, 2.4, 'pPq').l(12, 12, 14, 17, 'T', 1);
    g.e(8.5, 6, 3.6, 4, 'mno').e(9, 3.6, 4.4, 3, 'Os').l(12, 5, 14, 16, 'O', 1).px(14, 17, 's').r(5, 1, 8, 1, 'c').o();
    g.px(7, 6, 's').px(9, 6, 's').px(8, 8, 'R'); }));
  // Gil: the shop thrall. A gangly goth in a too-big black hoodie, pale, bite marks, a cash box.
  reg('npc_gil', F(16, 26, 2, (g, f) => { hum(g, f, { body: 'TLk', leg: 'Tk', skin: 'chH', hair: 'zUz', armX: 2, armY: 14 });
    g.r(-1, 13 + (f ? 1 : 0), 5, 4, 'dDe').px(1, 13 + (f ? 1 : 0), 'z').o(); g.px(5, 6, 'R').px(7, 6, 'R').px(9, 8, 'Q').px(10, 9, 'Q'); }));

  // ===================================================================================== props
  reg('prop_couch', [S(26, 16, g => { g.r(1, 5, 24, 8, 'jJK').rim('jJK').r(0, 3, 4, 10, 'jJK').r(22, 3, 4, 10, 'JK').r(4, 6, 8, 3, 'j').r(13, 6, 8, 3, 'j').l(4, 9, 21, 9, 'K').d(2, 13, 'w                    w').o(); })], { r: .6 });
  reg('prop_tv', [S(16, 16, g => { g.r(1, 0, 14, 10, 'TLT').r(3, 2, 10, 6, 'x').l(3, 2, 8, 2, 'I').r(5, 10, 6, 1, 'T').r(2, 11, 12, 4, 'fFw').o(); g.px(12, 8, 'r'); })], { r: .4, glow: 'xI', light: ['#a8d0f0', 22, .3] });
  reg('prop_washer', [S(14, 16, g => { g.r(0, 2, 14, 14, 'chH').rim('chH').r(0, 0, 14, 3, 'hH').e(7, 9, 4, 4, 'Hl').e(7, 9, 2.8, 2.8, 'iIx').px(6, 8, 'W').d(2, 1, 'T T').px(11, 1, 'g').o('H'); })], { r: .45 });
  reg('prop_dryer', [S(14, 16, g => { g.r(0, 2, 14, 14, 'chH').rim('chH').r(0, 0, 14, 3, 'hH').e(7, 9, 4.4, 4.4, 'TL').e(7, 9, 3, 3, 'yY').px(6, 8, 'X').d(2, 1, 'T T').o('H'); })], { r: .45, glow: 'yYX' });
  reg('prop_dumpster', [S(24, 16, g => { g.r(1, 4, 22, 11, 'GGv').rim('gGv').p([[0, 4], [24, 4], [22, 0], [2, 0]], 'v').l(3, 7, 3, 14, 'v').l(20, 7, 20, 14, 'v').d(3, 15, 'z                z').o('k'); g.d(8, 8, 'T T T'); })], { r: .6 });
  reg('prop_bloodcooler', [S(14, 12, g => { g.r(0, 2, 14, 10, 'chH').rim('chH').r(0, 0, 14, 3, 'rRQ').r(4, 5, 6, 3, 'R').l(7, 5, 7, 7, 'c').l(5, 6, 9, 6, 'c').o('H'); })], { r: .4 });
  reg('prop_redlantern', [S(12, 22, g => { g.l(6, 0, 6, 5, 'T').r(4, 5, 4, 1, 'd').e(6, 11, 5.4, 5.6, 'rRQ').rim('rRQ').l(6, 6, 6, 16, 'R').r(4, 16, 4, 1, 'd').l(5, 17, 5, 21, 'Y').l(7, 17, 7, 20, 'Y').o('Q'); g.px(4, 9, 'X'); })], { glow: 'rX', fly: 14 });
  reg('prop_wok', [S(14, 12, g => { g.r(1, 6, 12, 6, 'TLT').e(7, 6, 6, 2, 'L').e(7, 6, 4.4, 1.4, 'a').l(13, 5, 15, 3, 'w').p([[4, 5], [6, 0], [8, 4], [10, 1], [11, 5]], 'Y').p([[5, 5], [7, 2], [9, 5]], 'y').o(); })], { glow: 'yY' });
  reg('prop_fortunecat', [S(12, 16, g => { g.e(6, 11, 5, 5, 'cHh').e(6, 5, 4.4, 4, 'cHh').p([[2, 3], [2, -1], [5, 2]], 'c').p([[7, 2], [10, -1], [10, 3]], 'c').r(0, 1, 2, 6, 'cH').px(0, 0, 'c').o('H');
    g.px(4, 5, 'z').px(8, 5, 'z').px(6, 6, 'r').r(4, 9, 4, 3, 'dDe').r(3, 14, 6, 2, 'R'); })], { r: .3 });
  reg('prop_cask', [S(14, 16, g => { g.e(7, 9, 6.4, 7, 'fFw').rim('fFw').l(1, 4, 13, 4, 'L').l(1, 13, 13, 13, 'L').l(7, 2, 7, 16, 'F').o('w'); g.e(7, 9, 1, 1, 'z'); })], { r: .4 });
  reg('prop_hops', [S(14, 14, g => { g.p([[2, 13], [1, 4], [4, 1], [10, 1], [13, 4], [12, 13]], 'A').rim('EAZ').d(3, 0, 'Z  Z').o('Z'); g.e(7, 7, 2.2, 2.4, 'gGv').px(6, 6, 'g'); })], { r: .35 });
  reg('prop_laundrycart', [S(16, 16, g => { g.r(1, 3, 14, 8, 'lLT').l(1, 11, 2, 15, 'L').l(14, 11, 13, 15, 'L').px(2, 15, 'z').px(13, 15, 'z');
    for (const [x, y, c] of [[4, 3, 'p'], [8, 2, 'b'], [11, 3, 'c'], [6, 1, 'y']]) g.e(x, y, 2.6, 2, c); g.o(); })], { r: .35 });
  reg('prop_detergent', [S(10, 13, g => { g.r(1, 3, 8, 10, 'YYa').rim('yYa').r(3, 0, 4, 3, 'bB').r(2, 6, 6, 4, 'c').px(4, 7, 'B').px(5, 8, 'B').o(); })]);
  reg('prop_sockpile', [S(14, 8, g => { for (const [x, y, c] of [[3, 5, 'chH'], [7, 4, 'rRQ'], [11, 5, 'bBC'], [6, 6, 'pPq'], [9, 3, 'NMk']]) g.e(x, y, 3, 2, c); g.o(); })]);
  reg('prop_sink', [S(14, 14, g => { g.r(0, 3, 14, 4, 'chH').rim('chH').e(7, 4, 4.6, 1.6, 'iI').l(7, 0, 7, 3, 'l').l(7, 0, 9, 0, 'l').r(5, 7, 4, 7, 'hH').o('H'); })], { r: .35 });
  reg('prop_toilet', [S(12, 14, g => { g.r(6, 0, 6, 6, 'chH').e(5, 8, 5, 3, 'chH').e(5, 7.6, 3.4, 1.8, 'i').r(3, 10, 5, 4, 'hH').o('H'); })], { r: .3 });
  reg('prop_wetfloor', [S(10, 14, g => { g.p([[5, 0], [9, 13], [1, 13]], 'y').rim('yYa').d(4, 6, 'z').d(3, 9, 'zzz').o('a'); })]);
  reg('prop_cafchair', [S(8, 11, g => { g.r(1, 0, 6, 5, 'YYa').r(0, 5, 8, 2, 'yY').l(1, 7, 1, 10, 'L').l(6, 7, 6, 10, 'L').o('a'); })]);
  reg('prop_tray', [S(12, 7, g => { g.r(0, 2, 12, 4, 'Ya').e(3, 3, 2, 1, 'g').e(7, 3, 1.6, 1, 'f').r(9, 2, 2, 2, 'c').o('a'); })]);
  reg('prop_ivstand', [S(8, 26, g => { g.l(4, 2, 4, 23, 'l').l(1, 2, 7, 2, 'l').r(1, 3, 3, 6, 'iI').r(1, 6, 3, 3, 'R').l(2, 9, 2, 13, 'R').d(1, 24, 'l l l').o('T'); })], { glow: 'R' });
  reg('prop_wheelchair', [S(16, 16, g => { g.e(9, 11, 5, 5, 'T').e(9, 11, 3.6, 3.6, '.').r(5, 4, 8, 6, 'bBC').r(11, 0, 3, 8, 'BC').l(2, 9, 6, 9, 'L').e(3, 14, 1.6, 1.6, 'T').o(); })], { r: .3 });
  reg('prop_gurney', [S(26, 12, g => { g.r(0, 2, 26, 4, 'chH').rim('chH').r(1, 1, 5, 2, 'c').l(2, 6, 2, 10, 'L').l(23, 6, 23, 10, 'L').px(2, 11, 'z').px(23, 11, 'z').l(3, 8, 22, 8, 'L').o('H'); g.px(15, 3, 'R'); })], { r: .5 });
})();
