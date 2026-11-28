// Lanternwitch — ACT 5B "The Beast King" sprites (B-side): Highland oddities (weresheep, kelpie, haggis...), beastfolk, London
// werewolves in waistcoats and helmets, slum scavengers, drain things, the gym pack, the hockey team; the Mudlord, the Alpha
// Trainer, Brock the Beast King; props. Painter: js/art/paint.js. Sprites face LEFT, light from the upper-left.
(function () {
  const LW = window.LW, { S, F } = LW.Paint;
  const PAL = {
    k: '#16120e', z: '#080606', W: '#ffffff',
    a: '#b0a088', b: '#7e6e58', c: '#4a3e30',            // grey-brown wolf fur
    d: '#e8e0d0', e: '#b8ae9c', f: '#7a7262',            // pale fur / wool
    g: '#90e050', G: '#50a020', v: '#204810',            // toxic green / juice
    h: '#c8ccd0', H: '#8a9098', T: '#3c4046',            // steel / grey
    i: '#c8e4f0', I: '#7aacc8', j: '#3a6478',            // water / ice
    m: '#f0c8a0', n: '#c49470', o: '#7a5236',            // skin
    p: '#d098d0', P: '#9a5a9a', q: '#5a2e5a',            // heather / violet
    r: '#ff5a50', R: '#c82838', Q: '#6a1020',            // red
    s: '#3a5aa0', S: '#24407a', t: '#142650',            // navy (police / jerseys)
    u: '#e0a040', U: '#a06818', w: '#5a3a14',            // tan / tartan gold / leather
    x: '#6a8a48', X: '#3e5a2a', y: '#fff080', Y: '#ff9a30', // moss green / glow
    l: '#a08060', L: '#6a5038', M: '#3a2a1a',            // mud / earth
    N: '#2a2a30', O: '#e8e8f0', A: '#ffd8a0', E: '#ff3030'  // black cloth / white / eye amber / eye red
  };
  const reg = (id, frames, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal: PAL }, extra || {}));
  // a WEREWOLF, 18 wide x 26 tall: digitigrade legs, hunched torso, long snout, ears; o.fur (3 chars), o.top (clothing over the torso),
  // o.hat(g) / o.held(g, s) callbacks for the outfit
  const wolf = (g, f, o) => { const s = f ? 1 : 0, Fu = o.fur || 'abc';
    g.p([[5 - s, 16], [8 - s, 16], [7 - s, 21], [9 - s, 25], [5 - s, 25], [4 - s, 21]], Fu[1]).p([[10 + s, 16], [13 + s, 16], [12 + s, 21], [14 + s, 25], [10 + s, 25], [9 + s, 21]], Fu[2]);
    g.p([[4, 8], [13, 7], [15, 17], [4, 17]], o.top ? o.top[1] : Fu[1]).rim(o.top || Fu);
    g.l(5, 9, o.armX !== undefined ? o.armX : 1, (o.armY || 15) + s, Fu[1], 1).l(13, 9, 16, 15 - s, Fu[2], 1).px(o.armX !== undefined ? o.armX - 1 : 0, (o.armY || 15) + s + 1, 'd');
    g.e(8, 5, 4, 3.6, Fu).p([[5, 5], [0, 6], [0, 8], [5, 8]], Fu[1]).p([[7, 3], [8, -2], [10, 2]], Fu[2]).p([[10, 3], [12, -1], [13, 3]], Fu[2]);
    if (o.hat) o.hat(g, s); if (o.held) o.held(g, s); g.o('k'); g.px(5, 4, o.eye || 'A').px(0, 6, 'z').d(1, 8, 'O O'); };

  // ===================================================================================== Highlands
  reg('weresheep', F(16, 16, 2, (g, f) => { const s = f ? 1 : 0; for (const [x, y, r] of [[9, 7, 4.6], [13, 8, 3.6], [6, 9, 3.6], [10, 4, 3]]) g.e(x, y, r, r * .8, 'Ode'); g.rim('Ode');
    g.e(3.6, 6, 2.6, 2.4, 'NNk').l(5, 12, 4 - s, 16, 'N').l(8, 12, 8 + s, 16, 'N').l(12, 12, 12 - s, 16, 'N').l(14, 11, 15 + s, 15, 'N').o('f'); g.px(2, 5, 'E').px(4, 5, 'E').d(1, 8, 'O O'); }), { glow: 'E' });
  reg('highlandbull', F(30, 22, 2, (g, f) => { const s = f ? 1 : 0;
    g.e(17, 10, 11, 6, 'uUw').rim('uUw'); for (let i = 0; i < 9; i++) g.l(8 + i * 2.4, 6, 7 + i * 2.4, 15, 'U');
    g.r(9 - s, 14, 3, 7, 'U').r(13 + s, 14, 3, 7, 'U').r(20 - s, 14, 3, 7, 'w').r(24 + s, 14, 3, 7, 'w').e(5, 8, 4.4, 4, 'uUw').p([[2, 3], [5, 5], [6, 6]], 'u');
    g.l(3, 4, -1, 1, 'd').l(-1, 1, -2, -2, 'd').l(7, 4, 10, 0, 'd').l(10, 0, 11, -3, 'd').o('k'); g.d(1, 9, 'kk').px(3, 6, 'z'); }));
  reg('kelpie', F(26, 22, 2, (g, f) => { const s = f ? 1 : 0;
    g.e(15, 10, 9, 4.6, 'iIj').rim('iIj').r(8 - s, 13, 2, 8, 'I').r(11 + s, 13, 2, 8, 'I').r(18 - s, 13, 2, 8, 'j').r(21 + s, 13, 2, 8, 'j').e(5, 5, 3.6, 3, 'iIj').l(7, 6, 9, 9, 'I', 1);
    for (let i = 0; i < 6; i++) g.l(7 + i * 1.4, 2 + i, 6 + i * 1.4, 7 + i, i & 1 ? 'x' : 'X'); g.l(24, 9, 27, 14 + s, 'X', 1).o('j'); g.px(4, 4, 'y').d(1, 7, 'j'); }), { glow: 'y' });
  reg('haggis', F(14, 12, 2, (g, f) => { const s = f ? 1 : 0; g.e(7, 6, 6, 4.6, 'nol').rim('nol'); for (let x = 2; x < 13; x += 3) g.l(x, 3, x + 1, 9, 'L');
    g.l(4, 10, 3 - s, 12, 'M').l(7, 10, 7 + s, 12, 'M').l(10, 10, 10 - s, 12, 'M').r(2, 4, 3, 2, 'uR').o('M'); g.px(3, 5, 'z').px(5, 5, 'z'); g.p([[11, 1], [13, -2], [13, 2]], 'R'); }));
  reg('piper', F(18, 25, 2, (g, f) => { const s = f ? 1 : 0;
    g.p([[4, 14], [13, 14], [15, 24], [2, 24]], 'R').rim('rRQ'); for (let x = 3; x < 15; x += 3) g.l(x, 14, x, 24, 'U'); g.l(3, 19, 15, 19, 'U');   // the kilt
    g.p([[4, 7], [13, 6], [13, 15], [4, 15]], 'h').rim('OhH').e(7, 4, 3.4, 3.6, 'OhH').l(5, 1, 9, 0, 'H').e(14, 10, 3.4, 3, 'RQ');
    g.l(13, 8, 16, 2 - s, 'w').l(14, 8, 18, 4 - s, 'w').l(12, 10, 4, 12, 'w').o('k'); g.d(5, 3, 'z z').d(5, 6, 'zz'); g.px(4, 3, 'y'); }), { glow: 'y', fly: 3 });
  reg('moorwolf', F(24, 16, 2, (g, f) => { const s = f ? 1 : 0;
    g.e(13, 8, 8, 4, 'abc').rim('abc').r(7 - s, 10, 2, 6, 'b').r(10 + s, 10, 2, 6, 'b').r(16 - s, 10, 2, 6, 'c').r(19 + s, 10, 2, 6, 'c').e(4, 6, 3.6, 2.8, 'abc');
    g.p([[1, 6], [-2, 8], [2, 8]], 'b').p([[3, 3], [4, 0], [6, 3]], 'b').l(21, 6, 24, 3 + s, 'b', 1).o('k'); g.px(2, 5, 'A'); }), { glow: 'A' });
  // ===================================================================================== Scarland beastfolk
  reg('hyenaman', F(18, 26, 2, (g, f) => { wolf(g, f, { fur: 'uUw', armX: 0, armY: 12 }); g.d(5, 10, 'w w w').d(7, 13, 'w w'); }));
  reg('boarman', F(22, 26, 2, (g, f) => { const s = f ? 1 : 0; g.r(6 - s, 18, 4, 7, 'nol').r(13 + s, 18, 4, 7, 'ol').d(5 - s, 25, 'kkkk').d(13 + s, 25, 'kkkk');
    g.e(11, 13, 8, 7, 'nol').rim('nol').l(4, 10, 0, 16 + s, 'n', 1).e(5, 6, 4.6, 4, 'nol').e(1.4, 8, 2, 1.8, 'pP').p([[2, 9], [0, 6], [3, 8]], 'O').p([[7, 3], [9, -1], [10, 3]], 'o');
    g.l(7, 3, 17, 4, 'M', 1).o('k'); g.px(4, 5, 'E').px(1, 8, 'q'); }), { glow: 'E' });
  reg('ratman', F(14, 18, 2, (g, f) => { const s = f ? 1 : 0; g.r(4 - s, 12, 2, 5, 'H').r(8 + s, 12, 2, 5, 'H').e(7, 9, 4, 4.4, 'hHT').rim('hHT').e(4, 4, 3.4, 2.8, 'hHT');
    g.p([[1, 4], [-1, 5], [2, 6]], 'p').e(5, 1, 1.6, 1.8, 'p').l(11, 12, 14, 17 - s, 'p').l(3, 9, 0, 11 + s, 'H').o('T'); g.px(3, 3, 'E'); }), { glow: 'E' });
  reg('werebear', F(28, 32, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(7 - s, 22, 6, 9, 'LM').r(16 + s, 22, 6, 9, 'MM').d(6 - s, 31, 'kkkkkkk').d(16 + s, 31, 'kkkkkkk');
    g.e(14, 16, 11, 10, 'lLM').rim('lLM').e(14, 18, 6, 6, 'nol').l(4, 12, -1, 22 + s, 'L', 1).l(24, 12, 28, 21 - s, 'M', 1).d(-3, 23 + s, 'O O O');
    g.e(9, 6, 6, 5.4, 'lLM').e(4.6, 3, 2, 2, 'L').e(13, 2, 2, 2, 'L').e(5, 8, 2.6, 2, 'nol').o('k'); g.px(7, 6, 'E').px(3, 8, 'z').d(3, 10, 'O O'); }), { glow: 'E' });
  reg('packshaman', F(18, 26, 2, (g, f) => { wolf(g, f, { fur: 'def', top: 'pPq', armX: 0, armY: 10, held: (g, s) => g.l(0, 10 + s, 0, 25, 'w').e(0, 1 + s, 2, 2, 'O').px(0, 1 + s, 'E') });
    g.d(6, 11, 'O O').d(5, 14, 'O O O'); }), { glow: 'E' });
  reg('wolfpup', F(14, 10, 2, (g, f) => { const s = f ? 1 : 0; g.e(8, 5, 4.6, 2.6, 'abc').rim('abc').e(3, 3, 2.6, 2.2, 'abc').p([[2, 1], [3, -1], [4, 1]], 'b');
    g.l(5, 7, 4 - s, 10, 'b').l(7, 7, 7 + s, 10, 'b').l(10, 7, 10 - s, 10, 'c').l(12, 4, 14, 2 + s, 'b').o('k'); g.px(2, 3, 'A').px(0, 4, 'z'); }), { glow: 'A' });
  // ===================================================================================== London
  reg('gentwolf', F(18, 28, 2, (g, f) => { wolf(g, f, { fur: 'abc', top: 'RQk', armX: 0, armY: 12,
    hat: (g) => g.r(5, -4, 7, 5, 'NN').r(3, 0, 11, 1, 'N').r(5, -1, 7, 1, 'R'), held: (g, s) => g.l(0, 12 + s, -1, 25, 'N').px(-1, 11 + s, 'u') }); g.d(7, 9, 'O').l(8, 8, 8, 15, 'u').px(10, 11, 'u'); }));
  reg('bobbywolf', F(18, 30, 2, (g, f) => { wolf(g, f, { fur: 'abc', top: 'stN', armX: 0, armY: 11,
    hat: (g) => g.e(9, -1, 3.6, 4.6, 'stN').r(5, 2, 9, 1, 'N').px(9, -3, 'u'), held: (g, s) => g.l(0, 11 + s, -2, 18 + s, 'N') }); g.d(6, 10, 'u u u').d(6, 13, 'u u'); }));
  reg('sweep', F(16, 24, 2, (g, f) => { const s = f ? 1 : 0; g.r(5 - s, 16, 3, 7, 'NN').r(9 + s, 16, 3, 7, 'NN').p([[4, 9], [12, 8], [13, 17], [4, 17]], 'T').rim('HTN');
    g.e(7, 5.5, 3.4, 3.6, 'nol').r(4, 1, 8, 2, 'NN').r(3, 3, 10, 1, 'N').l(5, 10, 1, 7 + s, 'T', 1).l(1, 7 + s, -1, -2, 'w').e(-1, -3, 2.4, 2, 'N').o('k');
    g.px(5, 5, 'O').px(7, 5, 'O').d(4, 7, 'NNN'); }));
  reg('lamplighter', F(16, 26, 2, (g, f) => { const s = f ? 1 : 0; g.r(5 - s, 18, 3, 7, 'NN').r(9 + s, 18, 3, 7, 'NN').p([[4, 9], [12, 8], [14, 19], [3, 19]], 'X').rim('xXN');
    g.e(7, 5.5, 3.4, 3.6, 'mno').r(4, 1, 8, 2, 'X').r(3, 3, 10, 1, 'X').l(5, 10, 1, 9 + s, 'X', 1).l(1, 9 + s, -1, -3, 'w').e(-1, -4, 1.6, 1.6, 'yY').o('k'); g.px(5, 5, 'z').px(7, 5, 'z'); }), { glow: 'yY' });
  reg('stonewolf', F(22, 18, 2, (g, f) => { const s = f ? 1 : 0;
    g.e(12, 9, 8, 4.6, 'hHT').rim('hHT').r(7 - s, 12, 2, 6, 'H').r(10 + s, 12, 2, 6, 'H').r(15 - s, 12, 2, 6, 'T').r(18 + s, 12, 2, 6, 'T').e(4, 6, 3.6, 3, 'hHT');
    g.p([[1, 6], [-2, 8], [2, 8]], 'H').p([[3, 3], [4, 0], [6, 3]], 'H').p([[10, 5], [14, -2], [17, 5]], 'H').l(19, 7, 22, 3, 'H', 1).o('k'); g.px(2, 5, 'y').l(12, 9, 14, 11, 'T'); }), { glow: 'y' });
  // ===================================================================================== Slums
  reg('slumrat', F(14, 8, 2, (g, f) => { const s = f ? 1 : 0; g.e(7, 4, 4.6, 2.6, 'bcM').rim('bcM').e(2.6, 3.4, 2.2, 1.8, 'bcM').e(4, 1, 1, 1.2, 'p').l(11, 4, 14, 2 + s, 'p').l(5, 6, 4 - s, 8, 'c').l(9, 6, 9 + s, 8, 'c').o('k'); g.px(2, 3, 'E'); }), { glow: 'E' });
  reg('feraldog', F(20, 14, 2, (g, f) => { const s = f ? 1 : 0;
    g.e(11, 7, 7, 3.6, 'uUw').rim('uUw').r(6 - s, 9, 2, 5, 'U').r(9 + s, 9, 2, 5, 'U').r(13 - s, 9, 2, 5, 'w').r(16 + s, 9, 2, 5, 'w').e(3.6, 5, 3, 2.6, 'uUw').p([[1, 5], [-1, 7], [2, 7]], 'U').p([[3, 3], [3, 0], [5, 3]], 'w').l(18, 6, 20, 2 + s, 'U').o('k');
    g.px(2, 4, 'E').d(5, 6, 'w w'); }), { glow: 'E' });
  reg('scavenger', F(16, 24, 2, (g, f) => { const s = f ? 1 : 0; g.r(5 - s, 16, 3, 7, 'LM').r(9 + s, 16, 3, 7, 'MM').p([[4, 9], [12, 8], [13, 17], [4, 17]], 'X').rim('xXk');
    g.r(11, 7, 5, 9, 'lLM').e(7, 5.5, 3.4, 3.6, 'nol').e(7, 4, 4.4, 2.6, 'jI').r(3, 6, 8, 3, 'h').l(5, 10, 1, 9 + s, 'X', 1).l(1, 9 + s, -3, 6 + s, 'L').o('k'); g.px(5, 5, 'z').px(7, 5, 'z'); }));
  reg('mudling', F(18, 22, 2, (g, f) => { const s = f ? 1 : 0; g.e(9, 14, 7.4, 7, 'lLM').rim('lLM').e(8, 6, 5, 5, 'lLM').l(3, 11, 0, 18 + s, 'L', 1).l(15, 11, 18, 17 - s, 'M', 1);
    for (const [x, y, c] of [[6, 16, 'h'], [12, 12, 'R'], [9, 19, 'j'], [5, 9, 'u']]) g.px(x, y, c); g.o('k'); g.e(6, 6, 1.2, 1.4, 'y').e(10, 6, 1.2, 1.4, 'y'); }), { glow: 'y' });
  reg('trashgolem', F(28, 30, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(6 - s, 22, 6, 8, 'TH').r(16 + s, 22, 6, 8, 'HT').r(3, 8, 22, 15, 'lLM').rim('lLM').r(5, 10, 6, 5, 'sS').r(14, 12, 8, 4, 'rR').e(9, 18, 3, 3, 'HT').r(18, 17, 4, 5, 'xX');
    g.e(14, 4, 6, 4.4, 'hHT').l(3, 12, -2, 22 + s, 'H', 1).l(25, 12, 28, 21 - s, 'T', 1).r(-4, 21 + s, 5, 4, 'uU').o('k'); g.e(11, 4, 1.4, 1.4, 'y').e(17, 4, 1.4, 1.4, 'y'); }), { glow: 'y' });
  // ===================================================================================== Drain
  reg('drainrunner', F(18, 26, 2, (g, f) => { wolf(g, f, { fur: 'HTk', armX: -1, armY: 16 }); g.d(5, 10, 'G G').l(4, 13, 13, 12, 'G'); }), { glow: 'A' });
  reg('sewergator', F(32, 16, 2, (g, f) => { const s = f ? 1 : 0;
    g.e(18, 8, 12, 4.6, 'xXv').rim('xXv'); for (let x = 9; x < 29; x += 3) g.p([[x, 4], [x + 1, 1], [x + 2, 4]], 'X'); g.p([[0, 8], [8, 5], [8, 11]], 'x').l(1, 9, 7, 9, 'v');
    g.r(9 - s, 11, 3, 5, 'X').r(14 + s, 11, 3, 5, 'X').r(21 - s, 11, 3, 5, 'v').r(26 + s, 11, 3, 5, 'v').p([[29, 7], [34, 9], [29, 10]], 'X').o('k'); g.px(7, 5, 'y').d(1, 10, 'O O O'); }), { glow: 'y' });
  reg('drainslime', F(16, 14, 2, (g, f) => { const s = f ? 1 : 0; g.e(8, 9, 7.4, 4.6 + s * .5, 'gGv').rim('gGv').e(4, 5 - s, 2.6, 3, 'gGv').o('v'); g.px(6, 8, 'z').px(10, 8, 'z').px(3, 4, 'O').px(12, 10, 'x'); }), { glow: 'gG' });
  reg('pipewolf', F(18, 26, 2, (g, f) => { wolf(g, f, { fur: 'abc', top: 'uUw', armX: 0, armY: 10, held: (g, s) => g.l(0, 10 + s, -3, 4 + s, 'H', 'T') }); }));
  // ===================================================================================== the Den (gym)
  reg('gymwolf', F(20, 28, 2, (g, f) => { wolf(g, f, { fur: 'abc', top: 'OhH', armX: 0, armY: 13, held: (g, s) => g.r(-3, 12 + s, 5, 2, 'T').e(-3, 13 + s, 1.6, 2.4, 'N').e(2, 13 + s, 1.6, 2.4, 'N') });
    g.e(5, 10, 2.6, 2.2, 'a').e(12, 10, 2.6, 2.2, 'a'); }));
  reg('proteinbro', F(30, 34, 2, (g, f) => { const s = f ? 1 : 0;
    g.p([[8 - s, 22], [13 - s, 22], [12 - s, 33], [7 - s, 33]], 'b').p([[17 + s, 22], [22 + s, 22], [22 + s, 33], [17 + s, 33]], 'c').r(6, 20, 18, 4, 'sS');
    g.p([[2, 8], [28, 7], [24, 22], [6, 22]], 'a').rim('abc').e(15, 14, 7, 5, 'abc').e(4, 11, 4.4, 5.6, 'abc').e(26, 11, 4.4, 5.6, 'bc').e(2, 19 + s, 3.6, 3.4, 'abc').e(28, 18 - s, 3.4, 3.4, 'bc');
    g.e(14, 4, 4.4, 4, 'abc').p([[11, 4], [6, 5], [6, 7], [11, 7]], 'b').p([[13, 1], [14, -3], [16, 1]], 'c').o('k'); g.px(11, 3, 'E').d(6, 7, 'O O').l(10, 13, 20, 13, 'b').d(9, 9, 'X X X'); }), { glow: 'E' });
  reg('labwolf', F(18, 28, 2, (g, f) => { wolf(g, f, { fur: 'abc', top: 'OhH', armX: 0, armY: 10, held: (g, s) => g.r(-2, 6 + s, 3, 6, 'gG').r(-2, 4 + s, 3, 2, 'h').px(-1, 3 + s, 'H') }); g.r(5, 4, 7, 2, 'iI'); g.l(12, 9, 12, 17, 'h'); }), { glow: 'gG' });
  reg('juicehound', F(22, 15, 2, (g, f) => { const s = f ? 1 : 0;
    g.e(12, 7, 8.4, 4.6, 'abc').rim('abc').e(9, 7, 4, 3.6, 'abc').r(6 - s, 10, 3, 5, 'b').r(10 + s, 10, 3, 5, 'b').r(15 - s, 10, 2, 5, 'c').r(18 + s, 10, 2, 5, 'c').e(4, 5, 3.4, 3, 'abc');
    g.p([[1, 5], [-2, 7], [2, 7]], 'b').p([[3, 2], [3, -1], [5, 2]], 'c').o('k'); for (const [x, y] of [[8, 4], [13, 5], [16, 7]]) g.l(x, y, x + 1, y + 3, 'g'); g.px(2, 4, 'g'); }), { glow: 'g' });
  reg('spotter', F(18, 26, 2, (g, f) => { wolf(g, f, { fur: 'def', top: 'rRQ', armX: 0, armY: 9, held: (g, s) => g.r(-2, 5 + s, 3, 4, 'O').px(-1, 4 + s, 'r') }); g.r(5, 3, 7, 1, 'r'); }));
  // ===================================================================================== the hockey team
  const jersey = (g, n) => { g.d(6, 11, n); g.l(4, 14, 13, 14, 'O'); };
  reg('hockeywolf', F(20, 28, 2, (g, f) => { wolf(g, f, { fur: 'abc', top: 'rRQ', armX: 0, armY: 14, hat: (g) => g.e(9, 2, 4.4, 2.8, 'hHT').r(5, 4, 7, 1, 'T'),
    held: (g, s) => g.l(0, 14 + s, -2, 25, 'w').l(-2, 25, -5, 25, 'w') }); jersey(g, 'OO'); }));
  reg('enforcerwolf', F(26, 32, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(6 - s, 21, 5, 10, 'bc').r(15 + s, 21, 5, 10, 'cc').d(5 - s, 31, 'TTTTTT').d(15 + s, 31, 'TTTTTT').p([[2, 8], [24, 7], [22, 22], [4, 22]], 'R').rim('rRQ').d(8, 12, 'O O O').l(4, 17, 22, 17, 'O');
    g.l(3, 10, -1, 18 + s, 'R', 1).e(-1, 19 + s, 2.4, 2.4, 'N').l(23, 10, 26, 18 - s, 'Q', 1).e(26, 19 - s, 2.4, 2.4, 'N');
    g.e(12, 4, 5, 4.4, 'abc').p([[9, 4], [4, 5], [4, 7], [9, 7]], 'b').e(12, 1, 4.6, 2.6, 'hHT').o('k'); g.px(9, 3, 'E').d(4, 7, 'O O'); }), { glow: 'E' });
  reg('goaliewolf', F(26, 28, 2, (g, f) => { const s = f ? .5 : 0;
    g.r(4, 14, 7, 13, 'OhH').r(14, 14, 7, 13, 'OhH').l(4, 18, 10, 18, 'R').l(14, 18, 20, 18, 'R').p([[3, 6], [23, 5], [22, 16], [4, 16]], 'R').rim('rRQ').e(3, 10 + s, 4, 4.4, 'OhH').r(19, 7, 6, 8, 'OhH');
    g.e(13, 3, 5, 4.6, 'OhH').l(10, 2, 10, 6, 'T').l(12, 2, 12, 6, 'T').l(14, 2, 14, 6, 'T').o('k'); g.px(11, 4, 'E').px(13, 4, 'E'); }), { glow: 'E' });

  // ===================================================================================== bosses
  // the Mudlord: a heaving hill of brown mud stuck with junk (tyres, a fridge door, signs), glowing eyes, mud arms
  reg('mudlord', F(44, 40, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    g.e(22, 26, 19, 13 + s, 'lLM').rim('lLM').e(22, 14, 12, 10, 'lLM').e(14, 30, 4, 4, 'T').e(14, 30, 2, 2, 'M').r(27, 24, 6, 8, 'OhH').r(30, 14, 5, 3, 'rR').l(8, 20, 12, 36, 'H').r(6, 18, 5, 3, 'uU');
    if (!atk) g.l(5, 22, -1, 33 + s, 'L', 1).l(39, 22, 44, 32 - s, 'M', 1); else g.l(5, 22, -1, 6, 'L', 1).l(39, 22, 45, 6, 'M', 1).e(-1, 5, 3, 3, 'lLM').e(45, 5, 3, 3, 'lLM');
    g.o('k'); g.e(17, 12, 2, 2, 'y').e(26, 12, 2, 2, 'y').d(18, 18, atk ? 'zzzzzzz' : 'z z z').px(20, 4, 'j').px(32, 34, 'j'); }), { glow: 'y' });
  // the Alpha Trainer: a huge grey wolf in a red tracksuit with a whistle, a weight plate under each arm
  reg('alphatrainer', F(36, 42, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    g.p([[10 - s, 26], [16 - s, 26], [14 - s, 41], [9 - s, 41]], 'R').p([[20 + s, 26], [26 + s, 26], [26 + s, 41], [21 + s, 41]], 'Q').d(8 - s, 41, 'OOOOOO').d(20 + s, 41, 'OOOOOO');
    g.p([[5, 11], [31, 10], [28, 27], [8, 27]], 'R').rim('rRQ').l(18, 11, 18, 26, 'O').l(6, 13, 9, 25, 'O').l(30, 12, 27, 25, 'O');
    if (!atk) { g.l(6, 13, 1, 26 + s, 'R', 1).e(0, 27 + s, 4, 4, 'TNk').e(0, 27 + s, 1.4, 1.4, 'H'); } else { g.l(6, 13, 0, 4, 'R', 1).e(-1, 2, 4, 4, 'TNk').e(-1, 2, 1.4, 1.4, 'H'); }
    g.l(30, 13, 35, 26 - s, 'Q', 1).e(35, 27 - s, 4, 4, 'TNk');
    g.e(18, 6, 6, 5, 'hHT').p([[14, 6], [7, 7], [7, 10], [14, 10]], 'H').p([[15, 2], [16, -4], [19, 2]], 'T').p([[20, 2], [23, -3], [24, 3]], 'T').o('k');
    g.px(14, 5, 'A').d(7, 10, 'O O O').l(13, 11, 20, 14, 'u').e(20, 14.4, 1.2, 1, 'u'); }), { glow: 'A' });
  // BROCK, THE BEAST KING: an enormous juiced werewolf, veins, a gold chain and a captain's jersey (C), a hockey stick like a club
  reg('boss_beastking', F(52, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    g.p([[13 - s, 38], [21 - s, 38], [18 - s, 52], [22 - s, 59], [12 - s, 59], [11 - s, 50]], 'b').p([[29 + s, 38], [37 + s, 38], [38 + s, 50], [40 + s, 59], [30 + s, 59], [32 + s, 52]], 'c');
    g.p([[4, 14], [48, 12], [42, 40], [10, 40]], 'R').rim('rRQ').d(20, 20, 'OOO').d(19, 21, 'O').d(19, 22, 'O').d(20, 23, 'OOO').l(10, 32, 42, 32, 'O').l(10, 34, 42, 34, 'O');   // jersey with the C
    g.e(6, 18, 7, 8, 'abc').e(46, 17, 6.6, 8, 'bc').l(16, 14, 26, 24, 'y').l(36, 14, 26, 24, 'y').e(26, 24, 2, 2, 'yY');   // shoulders, gold chain
    if (!atk) { g.l(5, 22, 0, 36 + s, 'a', 1).e(0, 37 + s, 3.6, 3.6, 'abc').l(0, 34, -3, 58, 'w', 'w').l(-3, 58, -10, 58, 'w', 'w'); }
    else { g.l(5, 20, 2, 6, 'a', 1).e(2, 5, 3.6, 3.6, 'abc').l(2, 4, -6, -6, 'w', 'w').l(-6, -6, -10, -2, 'w', 'w'); }
    g.l(47, 22, 51, 35 - s, 'c', 1).e(51, 36 - s, 3.4, 3.4, 'bc');
    g.e(25, 7, 8.6, 7.4, 'abc').p([[19, 7], [8, 8], [8, 13], [19, 13]], 'b').p([[22, 2], [23, -6], [27, 1]], 'c').p([[29, 1], [33, -5], [34, 3]], 'c').o('k');
    g.e(20, 5, 1.6, 1.4, 'E').d(9, 13, 'O O O O').l(14, 8, 19, 6, 'c').l(6, 18, 8, 26, 'Q').l(46, 16, 45, 24, 'Q'); }), { glow: 'EyY' });

  // ===================================================================================== props
  reg('prop_haybale', [S(14, 10, g => { g.r(0, 2, 14, 8, 'uUw').rim('yuU'); for (let x = 2; x < 13; x += 3) g.l(x, 2, x, 9, 'U'); g.l(0, 5, 14, 5, 'w').o('w'); })], { r: .4 });
  reg('prop_haycart', [S(26, 18, g => { g.r(2, 6, 22, 6, 'wMw').rim('Lwk').e(12, 4, 10, 4, 'uUw').rim('yuU').e(6, 14, 3.4, 3.4, 'Mw').e(19, 14, 3.4, 3.4, 'Mw').px(6, 14, 'u').px(19, 14, 'u').l(24, 9, 28, 11, 'w').o('k'); })], { r: .6 });
  reg('prop_silo_s', [S(18, 40, g => { g.r(2, 8, 14, 32, 'hHT').rim('OhH').e(9, 8, 7, 7, 'RQ'); for (let y = 12; y < 40; y += 4) g.l(2, y, 15, y, 'H'); g.o('k'); })]);
  reg('prop_wolfsign', [S(14, 18, g => { g.l(7, 8, 7, 18, 'w').r(0, 0, 14, 9, 'uUw').rim('yuU').d(2, 3, 'R R R').d(3, 5, 'RRRRR').o('k'); })]);
  reg('prop_thistle', [S(8, 10, g => { g.l(4, 4, 4, 10, 'X').l(4, 7, 1, 5, 'x').l(4, 7, 7, 5, 'x').e(4, 3, 2, 1.6, 'pP').e(4, 4.4, 1.6, 1, 'x'); })]);
  // long PLAID BANNERS streaming from a tall pole: a swallow-tailed pennant waving in the wind (8 frames). The tartan is laid out in
  // cloth coordinates, so the checks ride the wave. Pole at the sprite's centre column (anchor = bottom centre), cloth flies right.
  const TART = { r: { base: 'rRQ', band: 'sSt', cross: 'N', line: 'y' }, g: { base: 'xXv', band: 'sSt', cross: 'N', line: 'y' },
    y: { base: 'yuU', band: 'xXv', cross: 'R', line: 'R' }, b: { base: 'sSt', band: 'xXv', cross: 'N', line: 'r' } };
  const plaidBanner = T => F(87, 64, 8, (g, f) => {
    const P = 43, L = 42, TW = Math.PI * 2, WL = 22;
    g.l(P, 2, P, 64, 'l', 'L').r(P - 2, 61, 6, 3, 'hHT');   // pole + stone foot
    for (let u = 0; u < L; u++) { const t = u / L, amp = .5 + 4.2 * t, ph = TW * (u / WL - f / 8), off = amp * Math.sin(ph), sl = amp * Math.cos(ph) * TW / WL + 4.2 / L * Math.sin(ph);
      const w = 14 - 6 * t, cy = 10 + off + t * 3;   // droops a little toward the tail
      for (let v = 0; v < w; v++) { const tail = t > .82 ? (t - .82) / .18 : 0; if (tail && Math.abs(v + .5 - w / 2) < tail * w * .45) continue;   // swallowtail
        const bu = u % 7 < 2, bv = (v + 1) % 7 < 2, ln = u % 7 === 4 || (v + 1) % 7 === 4, sh = sl > .4 ? 2 : sl < -.4 ? 0 : 1;
        g.px(P + 1 + u, Math.round(cy - w / 2 + v), bu && bv ? T.cross : bu || bv ? T.band[sh] : ln ? T.line : T.base[sh]); } }
    g.o('k'); g.e(P + .5, 1, 1.8, 1.8, 'yuU');   // gilt finial
  });
  for (const k of 'rgyb') reg('prop_plaidbanner_' + k, plaidBanner(TART[k]), { fps: 8 });
  reg('prop_cask', [S(12, 14, g => { g.e(6, 7, 5.6, 7, 'YuU'); for (const x of [3, 6, 9]) g.l(x, 1, x, 13, 'U'); g.l(1, 3, 11, 3, 'T').l(0, 10, 12, 10, 'T').e(6, 1, 4, 1.2, 'uU').o('k'); g.px(4, 6, 'y'); })], { r: .3 });
  reg('prop_lolltree', [S(14, 22, g => { g.l(7, 10, 7, 22, 'w', 'M'); g.e(7, 7, 6.4, 6.8, 'xXv').rim('xXv'); g.px(5, 4, 'g').px(4, 6, 'x').px(9, 9, 'v').o('k'); })]);
  reg('prop_cloud', [S(46, 16, g => { for (const [x, y, r] of [[8, 10, 6], [17, 7, 8], [28, 8, 7.5], [37, 10, 6.4], [22, 11, 6], [13, 12, 5]]) g.e(x, y, r, r * .78, 'Ode'); g.rim('Ode').o('f'); })]);
  reg('prop_standingstone', [S(12, 26, g => { g.p([[3, 25], [1, 8], [4, 1], [8, 0], [11, 6], [10, 25]], 'H').rim('hHT').l(5, 6, 6, 20, 'T').d(4, 10, 'p p').o('k'); g.px(7, 14, 'x').px(3, 19, 'x'); })], { r: .35 });
  reg('prop_packtotem', [S(12, 28, g => { g.l(6, 6, 6, 28, 'w', 'M').e(6, 5, 4, 4, 'def').p([[3, 2], [3, -2], [5, 1]], 'e').p([[8, 1], [9, -2], [9, 2]], 'e').px(4, 4, 'z').px(8, 4, 'z').d(4, 7, 'OOOOO').l(2, 14, 10, 18, 'R').l(2, 18, 10, 14, 'R').o('k'); })], { r: .3 });
  reg('prop_gaslamp', [S(10, 34, g => { g.l(5, 8, 5, 33, 'N').r(3, 31, 5, 3, 'N').l(3, 10, 7, 10, 'N').p([[2, 2], [8, 2], [7, 8], [3, 8]], 'y').l(5, 2, 5, 8, 'N').p([[1, 2], [5, -1], [9, 2]], 'N').o('k'); g.px(4, 4, 'O'); })], { glow: 'yYO' });
  reg('prop_postbox', [S(10, 18, g => { g.r(1, 3, 8, 15, 'rRQ').rim('rRQ').e(5, 3, 4, 2.4, 'rRQ').r(2, 7, 6, 1, 'N').r(3, 10, 4, 2, 'y').o('k'); })], { r: .25 });
  reg('prop_phonebox', [S(14, 30, g => { g.r(1, 4, 12, 26, 'rRQ').rim('rRQ').p([[0, 4], [7, 0], [14, 4]], 'R'); for (let y = 8; y < 24; y += 4) for (let x = 3; x < 12; x += 3) g.r(x, y, 2, 3, 'iI'); g.r(3, 5, 8, 2, 'N').o('k'); })], { r: .35 });
  reg('prop_trashbag', [S(12, 10, g => { g.e(6, 6, 5.4, 4, 'TNk').e(6, 2, 1.4, 1.6, 'N').l(5, 1, 7, 1, 'H').px(4, 5, 'H').o('k'); })], { r: .3 });
  reg('prop_tire', [S(12, 8, g => { g.e(6, 4, 6, 3.4, 'TNk').e(6, 4, 3, 1.6, 'M').o('k'); })]);
  // slum props: a blue plastic water drum, a rooftop water tank on its stand, a satellite dish, a charcoal cooking pot
  reg('prop_waterdrum', [S(10, 13, g => { g.r(1, 2, 8, 10, 'IsS').r(1, 4, 8, 1, 'S').r(1, 9, 8, 1, 'S').e(5, 2, 4, 1.4, 'iIs').o('k'); })], { r: .3 });
  reg('prop_rooftank', [S(14, 16, g => { g.l(3, 10, 3, 16, 'T').l(11, 10, 11, 16, 'T').l(3, 14, 11, 12, 'H'); g.r(1, 2, 12, 9, 'NNk').e(7, 2, 6, 1.6, 'TNk').r(1, 5, 12, 1, 'T').o('k'); })]);
  reg('prop_roofdish', [S(12, 12, g => { g.e(6, 5, 5, 4.4, 'OhH').e(6, 5, 2.4, 2, 'hH').l(6, 5, 9, 1, 'T').px(9, 1, 'N').l(5, 9, 5, 12, 'T').o('k'); })]);
  reg('prop_cookpot', [S(12, 10, g => { g.l(1, 9, 3, 4, 'L').l(11, 9, 9, 4, 'L').e(6, 6, 4, 3, 'TNk').e(6, 4, 3.4, 1, 'YyY').px(4, 9, 'Y').px(7, 9, 'r').o('k'); })], { glow: 'yY' });
  reg('prop_clothesline', [S(26, 20, g => { g.l(1, 2, 1, 20, 'w').l(25, 2, 25, 20, 'w').l(1, 3, 25, 4, 'H'); for (const [x, c] of [[4, 'rR'], [9, 'sS'], [14, 'uU'], [19, 'pP']]) g.r(x, 4, 4, 6, c); g.o('k'); })]);
  reg('prop_drainlamp', [S(12, 12, g => { g.r(1, 2, 10, 7, 'TNk').r(2, 3, 8, 5, 'iO').l(2, 5, 9, 5, 'H').l(6, 3, 6, 7, 'H').o('k'); })], { glow: 'iO' });
  reg('prop_dumbbells', [S(16, 8, g => { g.l(2, 4, 14, 4, 'h').e(2, 4, 2, 3, 'TNk').e(14, 4, 2, 3, 'TNk').o('k'); })]);
  reg('prop_shaker', [S(6, 10, g => { g.r(1, 2, 4, 8, 'gGv').r(1, 0, 4, 2, 'N').o('k'); })]);
  reg('prop_syringes', [S(14, 8, g => { for (let i = 0; i < 3; i++) g.l(1 + i * 4, 7, 4 + i * 4, 1, 'h').l(2 + i * 4, 6, 3 + i * 4, 4, 'g'); g.o('k'); })]);
  reg('prop_juicevat', [S(16, 18, g => { g.e(8, 12, 7, 6, 'hHT').r(1, 6, 14, 6, 'hHT').e(8, 6, 7, 2.6, 'gGv').l(3, 18, 3, 16, 'T').l(13, 18, 13, 16, 'T').o('k'); g.px(6, 5, 'O'); })], { r: .4, glow: 'gG' });
  reg('prop_hockeynet', [S(20, 14, g => { g.r(1, 0, 18, 2, 'rR').l(1, 0, 1, 13, 'R').l(18, 0, 18, 13, 'R'); for (let x = 3; x < 18; x += 2) g.l(x, 2, x - 1, 12, 'h'); for (let y = 4; y < 13; y += 2) g.l(2, y, 17, y, 'h'); g.o('k'); })], { r: .45 });
  reg('prop_iceresurfacer', [S(28, 18, g => { g.r(2, 4, 24, 10, 'sSt').rim('sSt').r(4, 0, 8, 6, 'iI').r(16, 6, 8, 6, 'O').e(6, 15, 3, 3, 'N').e(22, 15, 3, 3, 'N').r(0, 13, 28, 2, 'h').o('k'); })], { r: .6 });
  reg('prop_puck', [S(4, 3, g => { g.e(2, 1.5, 2, 1.4, 'N'); })]);
})();
