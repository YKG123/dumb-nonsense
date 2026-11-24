// Lanternwitch — ACT 7B "The Prison Break" sprites (B-side): rune prison wardens, salt creatures, ossuary bones, trench ghosts, star
// things, word-processor monsters, shades; the Rune Warden, the Living Cursor, the Jailer of Shadows; inmates Shiv + Old Mott; props.
// Painter: js/art/paint.js. Sprites face LEFT, light from the upper-left.
(function () {
  const LW = window.LW, { S, F } = LW.Paint;
  const PAL = {
    k: '#120e16', z: '#060408', W: '#ffffff',
    m: '#f4d0b0', n: '#d0a080', o: '#8a6048',
    j: '#2c7a6a', J: '#165046', K: '#082e28',            // jade stone
    r: '#ffd060', R: '#e09a20', Q: '#5a2a04',            // rune amber
    b: '#c8baa0', B: '#8e7e68', C: '#54483a',            // bone
    s: '#ffffff', S: '#cacbd4', T: '#8a8c9a',            // salt
    u: '#5e4830', U: '#3a2a1a', V: '#72583c',            // mud / khaki
    a: '#827652', A: '#504830',                          // army drab
    g: '#c0d0ff', G: '#6080c0', H: '#203060',            // star blue
    d: '#f0c860', D: '#a8741c',                          // brass
    p: '#c0a8f0', P: '#6a48a0', q: '#20123e', Y: '#000000', // shadow violet / ink
    c: '#dfdfdf', e: '#a0a0a0', f: '#606060',            // word grey
    l: '#0000ff', L: '#000080', x: '#ff0000', X: '#ffff80', w: '#ff80ff',
    i: '#e0c8ff', O: '#f87c30', E: '#ff3030', N: '#3a3a3e', h: '#70f0a0'
  };
  const reg = (id, frames, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal: PAL }, extra || {}));
  const hum = (g, f, o) => { const s = f ? 1 : 0, L = o.leg || 'NN', Bd = o.body;
    g.r(5 - s, 16, 3, 7, L).r(9 + s, 16, 3, 7, L[1] + L[1]).d(4 - s, 22, o.shoe || 'kk').d(9 + s, 22, o.shoe || 'kk');
    g.p([[4, 9], [12, 8], [13, 17], [4, 17]], Bd[1]).rim(Bd);
    if (o.robe) g.p([[3, 14], [14, 14], [15, 23], [2, 23]], o.robe[1]).rim(o.robe);
    g.l(5, 10, o.armX !== undefined ? o.armX : 1, (o.armY || 13) + s, o.arm || Bd[1], 1).l(12, 10, 14, 15, Bd[2], 1);
    g.e(7, 5.5, 3.4, 3.6, o.skin || 'mno'); if (o.hair) g.e(7.6, 3.4, 3.6, 2.2, o.hair).px(10, 5, o.hair[1]); };
  const eyes = (g, x, y, c = 'z', gap = 2) => g.px(x, y, c).px(x + gap, y, c);

  // ===================================================================================== Rune prison
  reg('runewarden', F(18, 26, 2, (g, f) => { hum(g, f, { body: 'jJK', leg: 'JK', skin: 'jJK', armX: 0, armY: 11 }); g.e(7, 4.6, 4, 4.4, 'jJK').r(4, 4, 7, 2, 'z').px(6, 5, 'r').px(9, 5, 'r');
    g.d(6, 11, 'r R r').l(0, 11 + (f ? 1 : 0), -2, 2, 'D').p([[-3, 2], [-2, -3], [-1, 2]], 'r').o(); }), { glow: 'r' });
  reg('chaingolem', F(28, 32, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(6 - s, 22, 6, 10, 'JK').r(16 + s, 22, 6, 10, 'KK').p([[3, 8], [25, 7], [23, 23], [5, 23]], 'j').rim('jJK').e(14, 4, 6, 5, 'jJK');
    for (let y = 9; y < 23; y += 3) g.e(14 + ((y / 3) & 1 ? 1 : -1), y, 2, 1.4, 'DQ'); g.l(3, 12, -2, 24 + s, 'D', 1).l(25, 12, 29, 22 - s, 'Q', 1).e(-2, 25 + s, 2.4, 2.4, 'Dd').o('k');
    g.e(11, 4, 1.4, 1.4, 'r').e(17, 4, 1.4, 1.4, 'r'); }), { glow: 'r' });
  reg('sigileye', F(16, 16, 2, (g, f) => { g.p([[8, 0], [15, 4], [15, 12], [8, 16], [1, 12], [1, 4]], 'J').rim('jJK').e(8, 8, 4.4, 3, 'W').e(8, 8, 2.2, 2.4, f ? 'r' : 'R').px(8, 8, 'z').o('k'); g.d(2, 1, 'r'); g.d(13, 14, 'r'); }), { fly: 6, glow: 'rR' });
  reg('shackled', F(16, 22, 2, (g, f) => { const s = f ? 1 : 0; g.p([[3, 6], [12, 5], [14, 21], [10, 18 - s], [7, 21], [2, 18]], 'P').rim('pPq').e(7, 4.6, 3.6, 4, 'pPq');
    g.e(2, 12 + s, 2, 1.4, 'D').e(13, 12, 2, 1.4, 'D').l(2, 13 + s, -1, 21, 'D').o('q'); g.px(5, 4, 'W').px(8, 4, 'W'); }), { fly: 5, glow: 'W' });
  reg('runeimp', F(12, 14, 2, (g, f) => { const s = f ? 1 : 0; g.e(6, 8, 4.4, 4.4, 'jJK').p([[2, 5], [1, 0], [4, 4]], 'J').p([[10, 5], [11, 0], [8, 4]], 'J').l(3, 12, 2 - s, 14, 'K').l(8, 12, 9 + s, 14, 'K').o('k'); g.px(4, 7, 'r').px(7, 7, 'r').d(4, 10, 'RRR'); }), { glow: 'r' });
  // ===================================================================================== Salt flat
  reg('saltelemental', F(22, 26, 2, (g, f) => { const s = f ? 1 : 0; for (const [x, y, r] of [[11, 14, 7], [11, 6, 4.6], [5, 12, 3.4], [17, 12, 3.4], [8, 22, 3], [14, 22, 3]]) g.e(x, y + (y > 18 ? s * .5 : 0), r, r * .9, 'sST');
    for (let i = 0; i < 6; i++) g.p([[3 + i * 3, 10 + (i % 2) * 6], [4 + i * 3, 7 + (i % 2) * 6], [5 + i * 3, 10 + (i % 2) * 6]], 'W'); g.o('T'); g.px(9, 6, 'G').px(13, 6, 'G'); }), { glow: 'G' });
  reg('brineshrimp', F(14, 8, 2, (g, f) => { const s = f ? 1 : 0; for (let x = 2; x < 12; x++) g.e(x, 4 + Math.sin(x * .6 + s) * .8, 1.6, 1.6, 'wx'); g.l(1, 3, -1, 0, 'x').l(1, 4, -2, 3, 'x').l(12, 4, 14, 2 + s * 2, 'w').o('k'); g.px(2, 3, 'z'); }));
  reg('mirage', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'sST', leg: 'ST', skin: 'sST', armX: 0, armY: 10 }); for (let y = 0; y < 24; y += 2) g.l(-1 + (y % 4 ? 1 : 0), y, 15, y, f ? 'S' : 'T'); g.o('T'); eyes(g, 5, 5, 'O'); }), { glow: 'O', fly: 2 });
  reg('saltstrider', F(26, 26, 2, (g, f) => { const s = f ? 1 : 0; g.e(14, 10, 7, 4, 'sST').rim('sST').e(5, 8, 3, 2.6, 'sST');
    for (const [x, l] of [[8, -1], [11, 1], [17, -1], [20, 1]]) g.l(x, 12, x + l * 2 + (x % 2 ? s : -s) * 2, 25, 'T'); g.l(2, 8, -1, 9, 'T').o('k'); g.px(4, 7, 'E'); }), { glow: 'E' });
  reg('sunbleached', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'bBC', leg: 'bB', skin: 'bBC', armX: 0, armY: 9 }); g.r(4, 7, 8, 1, 'C').r(5, 10, 6, 1, 'C').r(5, 13, 6, 1, 'C');
    g.l(0, 4, 0, 16, 'u').l(0, 4, -2, 10, 'u').l(0, 16, -2, 10, 'u').l(-2, 10, 0, 10, 'S').o('k'); g.px(5, 5, 'z').px(8, 5, 'z'); }));
  // ===================================================================================== Ossuary
  reg('bonegolem', F(28, 32, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(7 - s, 22, 5, 10, 'bB').r(16 + s, 22, 5, 10, 'BC').p([[3, 7], [25, 6], [23, 23], [5, 23]], 'B').rim('bBC'); for (let y = 9; y < 23; y += 3) g.l(6, y, 22, y, 'b');
    for (const [x, y] of [[8, 12], [14, 15], [19, 11], [11, 19]]) g.e(x, y, 2, 2, 'bB').px(x - 1, y, 'z').px(x + 1, y, 'z');
    g.e(14, 4, 5, 4.4, 'bBC').l(3, 11, -2, 22 + s, 'b', 1).l(25, 11, 28, 21 - s, 'B', 1).o('k'); g.px(12, 4, 'E').px(16, 4, 'E').d(12, 7, 'zzzzz'); }), { glow: 'E' });
  reg('skullswarm', F(14, 10, 2, (g, f) => { for (const [x, y] of [[3, 4], [8, 3], [11, 7], [6, 7]]) { g.e(x, y + (f ? (x & 1) : 0), 2.4, 2.2, 'bBC').px(x - 1, y, 'z').px(x + 1, y, 'z'); } g.o('k'); }), { fly: 5 });
  reg('bonepriest', F(16, 26, 2, (g, f) => { hum(g, f, { body: 'NNk', leg: 'NN', skin: 'bBC', robe: 'NNk', armX: 0, armY: 10 }); g.e(7.5, 3, 4.6, 3.4, 'NNk').l(0, 10, 0, 25, 'b').e(0, 8 + (f ? 1 : 0), 2, 2, 'bBC').px(0, 8, 'E').o(); g.px(6, 6, 'E').px(9, 6, 'E'); }), { glow: 'E' });
  reg('ribcrawler', F(20, 14, 2, (g, f) => { const s = f ? 1 : 0; g.e(11, 7, 7, 4, 'C'); for (let x = 5; x < 18; x += 2) g.l(x, 3, x - 1 + s, 12, 'b'); g.l(4, 7, 18, 7, 'B').e(3, 6, 2.6, 2.4, 'bBC').o('k'); g.px(2, 6, 'E'); }), { glow: 'E' });
  reg('ossuarist', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'uUk', leg: 'UU', skin: 'mno', armX: 1, armY: 13 }); g.e(7.5, 2.6, 4.4, 2.4, 'U').r(-2, 12 + (f ? 1 : 0), 5, 4, 'bBC').px(-1, 13 + (f ? 1 : 0), 'z').o(); eyes(g, 5, 6); }));
  // ===================================================================================== Trench (ranged)
  reg('rifleghost', F(18, 24, 2, (g, f) => { hum(g, f, { body: 'aAU', leg: 'AU', skin: 'SST', armX: 0, armY: 12 }); g.e(7.5, 2.4, 4.6, 1.8, 'A').l(0, 12, -5, 10, 'U').l(-5, 10, -6, 10, 'N').l(1, 12, 3, 14, 'U').o('k'); g.px(5, 5, 'h').px(8, 5, 'h'); }), { glow: 'h', fly: 2 });
  reg('grenadier', F(18, 24, 2, (g, f) => { hum(g, f, { body: 'aAU', leg: 'AU', skin: 'SST', armX: 1, armY: 7 }); g.e(7.5, 2.4, 4.6, 1.8, 'A').e(0, 5 + (f ? 1 : 0), 1.6, 1.8, 'N').l(0, 3, 0, 1, 'f').d(5, 12, 'N N N').o('k'); g.px(5, 5, 'h').px(8, 5, 'h'); }), { glow: 'h', fly: 2 });
  reg('gascloud', F(20, 16, 2, (g, f) => { const s = f ? 1 : 0; for (const [x, y, r] of [[7, 8, 5], [13, 7, 5.6], [10, 4, 4], [16, 10, 3.6], [4, 11, 3.4]]) g.e(x, y + s * .5, r, r * .8, 'hgG'.replace('g', 'a').replace('G', 'A')); g.o('U'); g.px(8, 7, 'z').px(12, 7, 'z'); }), { fly: 4 });
  reg('wirecrawler', F(16, 12, 2, (g, f) => { const s = f ? 1 : 0; g.e(8, 6, 5, 3.6, 'NfN'); for (let i = 0; i < 8; i++) g.l(3 + i * 1.5, 3, 4 + i * 1.5 + s, 9, 'e'); for (const x of [3, 7, 11]) g.l(x, 9, x - 1 + s * 2, 12, 'f'); g.o('k'); g.px(3, 5, 'E'); }), { glow: 'E' });
  reg('trenchbrute', F(24, 30, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(6 - s, 20, 5, 9, 'AU').r(13 + s, 20, 5, 9, 'UU').d(5 - s, 29, 'kkkkkk').d(13 + s, 29, 'kkkkkk').p([[3, 8], [21, 7], [21, 21], [3, 21]], 'a').rim('aAU').r(5, 10, 14, 9, 'N');
    g.l(4, 10, 0, 19 + s, 'a', 1).l(20, 10, 23, 18 - s, 'A', 1).e(11, 4, 5, 4.4, 'NfN').r(7, 3, 8, 2, 'h').o('k'); }), { glow: 'h' });
  // ===================================================================================== Planetarium
  reg('starsprite', F(12, 12, 2, (g, f) => { const r = f ? 5 : 4; g.p([[6, 6 - r], [7, 5], [6 + r, 6], [7, 7], [6, 6 + r], [5, 7], [6 - r, 6], [5, 5]], 'g').e(6, 6, 1.6, 1.6, 'W').o('G'); }), { fly: 8, glow: 'gW' });
  reg('orbitdrone', F(18, 18, 2, (g, f) => { g.e(9, 9, 4, 4, 'dDk').rim('dDk').e(9, 9, 2, 2, 'g'); for (let i = 0; i < 3; i++) { const a = i * 2.09 + f * .5; g.e(9 + Math.cos(a) * 7, 9 + Math.sin(a) * 4, 1.6, 1.6, 'gGH'); } g.o('k'); }), { fly: 8, glow: 'g' });
  reg('astronomer', F(16, 26, 2, (g, f) => { hum(g, f, { body: 'HGq', leg: 'HH', skin: 'mno', robe: 'HGq', armX: 0, armY: 8 }); g.p([[4, 3], [8, -4], [11, 3]], 'H').d(6, 0, 'g').d(8, -2, 'W').l(0, 8, -4, 4, 'D').l(-4, 4, -5, 3, 'd').o(); g.r(5, 5, 5, 1, 'D'); eyes(g, 5, 6); g.d(4, 16, 'g  W  g'); }), { glow: 'gW' });
  reg('constellation', F(24, 26, 2, (g, f) => { const s = f ? 1 : 0, P2 = [[12, 2], [8, 6], [16, 6], [6, 12], [18, 12], [10, 14], [14, 14], [7, 24 - s], [17, 24 + s - 1], [2, 16], [22, 17]];
    for (const [a, b] of [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 6], [5, 7], [6, 8], [3, 9], [4, 10]]) g.l(P2[a][0], P2[a][1], P2[b][0], P2[b][1], 'G');
    for (const [x, y] of P2) g.e(x, y, 1.4, 1.4, 'W'); g.px(11, 2, 'r'); }), { glow: 'GW', fly: 2 });
  reg('meteorite', F(20, 16, 2, (g, f) => { g.e(6, 9, 5.4, 5, 'fNk').rim('efN').p([[10, 5], [20, 1 + f], [19, 8], [11, 12]], 'O').p([[10, 7], [18, 4 + f], [11, 10]], 'r').o('k'); g.px(4, 7, 'O').px(7, 11, 'O'); }), { glow: 'Or' });
  // ===================================================================================== Microsoft Word
  reg('squiggle', F(16, 8, 2, (g, f) => { for (let x = 0; x < 16; x++) { const y = 4 + Math.round(Math.sin((x + f * 2) * .9) * 2); g.px(x, y, 'x').px(x, y + 1, 'x'); } g.px(1, 3, 'W').px(2, 3, 'z'); }));
  reg('clipart', F(18, 22, 2, (g, f) => { const s = f ? 1 : 0; g.e(9, 9, 7, 7, 'X').rim('Xd'.replace('d', 'd') + 'D').l(4, 16, 3 - s, 22, 'k').l(14, 16, 15 + s, 22, 'k').l(2, 9, -2, 6 + s, 'k').l(16, 9, 20, 6 - s, 'k').o('k'); g.e(6, 7, 1.4, 1.6, 'z').e(12, 7, 1.4, 1.6, 'z').p([[5, 11], [13, 11], [9, 14]], 'z'); }));
  reg('autocorrect', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'ceF'.replace('F', 'f'), leg: 'ff', skin: 'cef', armX: 0, armY: 9 }); g.r(3, 1, 9, 7, 'c').rim('Wcf').d(4, 3, 'L L L').d(5, 5, 'x x').l(0, 9, -3, 6, 'L').o('k'); }));
  reg('fontgolem', F(28, 32, 2, (g, f) => { const s = f ? 1 : 0; g.r(5 - s, 22, 6, 10, 'zk').r(17 + s, 22, 6, 10, 'zk').r(3, 2, 22, 21, 'f').rim('efk').p([[6, 19], [14, 4], [22, 19]], 'Y').p([[10, 19], [14, 10], [18, 19]], 'f').r(9, 14, 10, 2, 'Y');
    g.l(3, 10, -2, 20 + s, 'Y', 1).l(25, 10, 28, 19 - s, 'Y', 1).o('k'); g.px(10, 6, 'x').px(17, 6, 'x'); }), { glow: 'x' });
  reg('wordart', F(24, 14, 2, (g, f) => { const C = ['x', 'O', 'X', 'h', 'l', 'w']; for (let i = 0; i < 5; i++) { const x = 2 + i * 4.4, y = 7 + Math.sin(i * .9 + f) * 3; g.r(x, y - 4, 3, 7, C[i]).rim('W' + C[i] + 'L'); } g.o('k'); }), { glow: 'xOXhlw', fly: 4 });
  // ===================================================================================== Shadow realm
  reg('shade', F(14, 22, 2, (g, f) => { const s = f ? 1 : 0; g.p([[3, 5], [11, 4], [13, 21 - s], [9, 18], [6, 21 + s], [1, 18]], 'q').rim('pPq').e(7, 4.6, 3.6, 4, 'qYq').o('Y'); g.px(5, 4, 'W').px(8, 4, 'W').l(0, 9, -3, 7 + s, 'P'); }), { fly: 5, glow: 'W' });
  reg('voidblink', F(16, 16, 2, (g, f) => { g.p([[8, 0], [16, 8], [8, 16], [0, 8]], 'Y').rim('iPY'); g.e(8, 8, 3, 3, f ? 'W' : 'p').px(8, 8, 'Y'); }), { fly: 6, glow: 'iWp' });
  reg('gloomhound', F(20, 14, 2, (g, f) => { const s = f ? 1 : 0; g.e(11, 7, 7, 3.6, 'qYq').rim('PqY').r(6 - s, 9, 2, 5, 'q').r(9 + s, 9, 2, 5, 'q').r(13 - s, 9, 2, 5, 'Y').r(16 + s, 9, 2, 5, 'Y').e(3.6, 5, 3, 2.6, 'qYq').p([[1, 5], [-1, 7], [2, 7]], 'q').p([[3, 3], [3, 0], [5, 3]], 'P').o('Y'); g.px(2, 4, 'W'); g.l(18, 6, 21, 3 + s, 'P'); }), { glow: 'W' });
  reg('shadowcaster', F(16, 26, 2, (g, f) => { hum(g, f, { body: 'qYq', leg: 'YY', skin: 'qYq', robe: 'PqY', armX: 0, armY: 7 }); g.p([[3, 4], [8, -3], [12, 4]], 'q').e(-1, 5 + (f ? 1 : 0), 2.6, 2.6, 'ip').o('Y'); g.px(6, 5, 'W').px(8, 5, 'W'); }), { glow: 'ipW' });

  // ===================================================================================== bosses
  // the Rune Warden: a jade colossus whose body is a stack of rune-blocks, a ring of rune-keys at its belt, a lantern of amber fire
  reg('runekeeper', F(36, 44, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    g.r(9 - s, 30, 7, 13, 'jJK').r(20 + s, 30, 7, 13, 'JK').p([[5, 10], [31, 9], [28, 31], [8, 31]], 'j').rim('jJK'); for (let y = 12; y < 30; y += 5) for (let x = 8; x < 28; x += 5) g.d(x, y, 'r');
    g.e(18, 23, 9, 2, 'D'); for (let i = 0; i < 6; i++) g.e(10 + i * 3.2, 25, 1.2, 1.6, 'r');
    if (!atk) g.l(6, 12, 1, 26 + s, 'j', 1).e(1, 28 + s, 3, 3.4, 'DQ').e(1, 28 + s, 1.6, 2, 'r'); else g.l(6, 12, 0, 2, 'j', 1).e(0, 0, 3.4, 3.4, 'DQ').e(0, 0, 2, 2, 'r').d(-4, -4, 'r R r');
    g.l(30, 12, 35, 25 - s, 'J', 1).p([[12, 1], [24, 1], [26, 10], [10, 10]], 'J').rim('jJK').r(13, 5, 10, 2, 'z').o('k'); g.px(15, 6, 'r').px(20, 6, 'r'); }), { glow: 'r', light: ['#ffb040', 40, .35] });
  // the Living Cursor: a huge blinking I-beam text cursor with an arrow pointer riding it, a grey dialog box for a shield
  reg('boss_cursor', F(32, 48, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    g.r(14, 4, 4, 40, 'z').r(8, 2, 16, 4, 'z').r(8, 42, 16, 4, 'z').r(15, 5, 2, 38, s ? 'f' : 'Y');
    g.p([[22, 10], [22, 30], [26, 25], [29, 32], [31, 31], [28, 24], [33, 24]], 'W').o('z');
    if (atk) g.r(-2, 14, 14, 10, 'c').rim('Wcf').r(-2, 14, 14, 2, 'L').d(0, 19, 'xx').d(6, 21, 'ff');
    g.px(16, 20, 'x'); }), { light: ['#ffffff', 30, .3] });
  // the Jailer of Shadows: a towering robed silhouette of pure dark, no face but two white points, chains of shadow hanging off it,
  // a crown of black crystal with white rims, hands like spread night
  reg('boss_jailer', F(48, 64, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    g.p([[14, 14], [34, 13], [46, 63 - s], [36, 58], [28, 63], [20, 58], [12, 63], [2, 63 + s]], 'Y').rim('PqY');
    for (let i = 0; i < 4; i++) g.l(10 + i * 9, 30, 8 + i * 9 + (i & 1 ? s : -s), 56, 'P');
    g.e(24, 10, 8, 9, 'qYq').p([[16, 6], [18, -4], [21, 3], [24, -6], [27, 3], [30, -4], [32, 6]], 'Y').l(18, -4, 18, 2, 'i').l(24, -6, 24, 1, 'i').l(30, -4, 30, 2, 'i');
    if (!atk) { g.l(14, 18, 4, 36 + s, 'Y', 1).p([[0, 34 + s], [8, 34 + s], [6, 42 + s], [2, 42 + s]], 'q'); } else { g.l(14, 18, 0, 6, 'Y', 1).p([[-6, 0], [6, 0], [4, 8], [-4, 8]], 'q').d(-6, -3, 'p i p i'); }
    g.l(34, 18, 44, 34 - s, 'Y', 1).p([[40, 32 - s], [48, 32 - s], [46, 40 - s], [42, 40 - s]], 'q').o('Y');
    g.e(21, 10, 1.4, 1.4, 'W').e(27, 10, 1.4, 1.4, 'W'); }), { glow: 'Wi' });

  // ===================================================================================== npcs (the prison town)
  reg('npc_shiv', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'OOU', leg: 'OO', skin: 'nno', armX: 2, armY: 14 }); g.e(7.6, 2.6, 3.6, 1.6, 'U').r(-1, 13 + (f ? 1 : 0), 5, 4, 'uU').px(1, 13, 'd').o(); g.px(5, 6, 'z').px(8, 6, 'z').l(4, 8, 8, 9, 'o'); g.d(5, 12, 'f f'); }));
  reg('npc_mott', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'OOU', leg: 'OO', skin: 'mno', armX: 1, armY: 15 }); g.e(7, 9, 3.6, 3, 'S').e(7.6, 3, 3.6, 2, 'S').l(1, 15, 1, 24, 'u').o(); eyes(g, 5, 5); }));

  // ===================================================================================== props
  reg('prop_bunk', [S(22, 16, g => { g.r(1, 4, 20, 3, 'OU').r(1, 11, 20, 3, 'OU').l(1, 2, 1, 16, 'N').l(20, 2, 20, 16, 'N').r(2, 3, 5, 1, 'c').r(2, 10, 5, 1, 'c').o('k'); })], { r: .5 });
  reg('prop_runechain', [S(8, 22, g => { for (let y = 0; y < 22; y += 3) g.e(4 + (y % 6 ? 1 : 0), y + 1, 1.6, 1.4, 'dDQ'); g.e(4, 20, 2.4, 2, 'r'); })], { glow: 'r' });
  reg('prop_runebrazier', [S(12, 18, g => { g.r(3, 8, 6, 10, 'jJK').rim('jJK').e(6, 7, 5, 2, 'D').p([[2, 7], [6, -1], [10, 7]], 'R').p([[4, 7], [6, 2], [8, 7]], 'r').d(5, 12, 'r').o('k'); })], { glow: 'rR' });
  // salt flat set dressing: a harvester's salt cone (neat pointed heap), a big candelabra cactus (the cactus islands), a rusted-out
  // steam locomotive half sunk in the crust (the train graveyard)
  reg('prop_saltcone', [S(14, 14, g => { g.p([[1, 13], [7, 1], [13, 13]], 'S').p([[1, 13], [7, 1], [7, 13]], 's').l(7, 1, 7, 13, 'W').o('T'); })], { r: .3 });
  reg('prop_bigcactus', [S(18, 32, g => { g.r(7, 4, 5, 28, 'xXQ'.replace('xXQ', 'jJK')).r(1, 12, 4, 10, 'jJK').r(1, 20, 7, 3, 'jJK').r(14, 8, 4, 12, 'jJK').r(11, 17, 5, 3, 'jJK');
    for (let y = 6; y < 30; y += 3) g.px(9, y, 'J'); g.o('k'); })], { r: .35 });
  reg('prop_rustloco', [S(40, 22, g => { g.r(4, 8, 26, 10, 'OQU').r(28, 4, 9, 14, 'OQU').r(6, 2, 4, 6, 'QUk').e(9, 19, 3.4, 3.4, 'UQk').e(18, 19, 3.4, 3.4, 'UQk').e(27, 19, 3.4, 3.4, 'UQk');
    g.r(30, 6, 5, 4, 'NNk').p([[0, 18], [4, 12], [4, 18]], 'Q').l(4, 13, 30, 13, 'U').px(14, 10, 'O').px(20, 11, 'O'); g.o('k'); })], { r: .9 });
  reg('prop_saltmound', [S(16, 10, g => { g.e(8, 7, 7.4, 4, 'sST').rim('WsT').p([[5, 4], [6, 0], [7, 4]], 'W').p([[10, 4], [11, 1], [12, 4]], 'W').o('T'); })], { r: .35 });
  reg('prop_sandbags', [S(18, 10, g => { for (const [x, y] of [[3, 7], [8, 7], [13, 7], [5.5, 3], [10.5, 3]]) g.e(x, y, 3, 2, 'aAU'); g.rim('aAU').o('k'); })], { r: .4 });
  reg('prop_helmet', [S(8, 5, g => { g.e(4, 3, 4, 2.6, 'aAU').l(0, 4, 8, 4, 'A').o('k'); })]);
  reg('prop_shellcrate', [S(14, 12, g => { g.r(1, 3, 12, 8, 'uUk').rim('VuU').l(1, 7, 13, 7, 'U'); for (const x of [3, 6, 9]) g.e(x, 2, 1.2, 2, 'd'); g.o('k'); })], { r: .3 });
  reg('prop_orrery', F(24, 22, 2, (g, f) => { g.l(12, 10, 12, 22, 'D').r(8, 20, 9, 2, 'D').e(12, 9, 3, 3, 'dDQ');
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + f * .4, R = 4 + i * 2; g.e(12 + Math.cos(a) * R, 9 + Math.sin(a) * R * .45, 1.4 + (i & 1) * .6, 1.4 + (i & 1) * .6, ['g', 'O', 'h', 'w'][i]); } g.o('k'); }), { glow: 'dgOhw' });
  reg('prop_telescope', [S(18, 22, g => { g.l(9, 12, 4, 22, 'D').l(9, 12, 14, 22, 'D').l(9, 12, 9, 22, 'D').p([[2, 10], [15, 1], [17, 4], [4, 13]], 'd').rim('dDQ').e(16, 2.5, 1.6, 1.6, 'g').o('k'); })], { r: .3 });
  reg('prop_bigletter', [S(14, 18, g => { g.p([[1, 17], [6, 0], [8, 0], [13, 17], [10, 17], [7, 6], [4, 17]], 'Y').r(4, 11, 6, 2, 'Y').o('f'); })], { r: .4 });
  reg('prop_hourglass', [S(10, 16, g => { g.r(0, 0, 10, 2, 'f').r(0, 14, 10, 2, 'f').p([[1, 2], [9, 2], [5, 8]], 'c').p([[1, 14], [9, 14], [5, 8]], 'c').p([[3, 14], [7, 14], [5, 11]], 'd').l(5, 8, 5, 12, 'd').o('k'); })]);
  reg('prop_shadowspike', [S(12, 26, g => { g.p([[6, 0], [11, 25], [1, 25]], 'Y').l(6, 0, 1, 25, 'i').l(6, 0, 11, 25, 'P').o('Y'); })], { r: .3, glow: 'i' });
})();
