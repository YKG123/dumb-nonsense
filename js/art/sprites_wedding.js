// Lanternwitch — ACT 8B "The Wedding" sprites (B-side): his statue guards and bats, siege soldiers, sky pirates, butlers and
// vampiresses, living books, wedding guests; the Best Man, the bride (Amarelle in her gown), the groom (the vampire lord in white
// tails); props. Painter: js/art/paint.js. Sprites face LEFT, light from the upper-left.
(function () {
  const LW = window.LW, { S, F } = LW.Paint;
  const PAL = {
    k: '#120c10', z: '#060406', W: '#ffffff',
    m: '#f4d0b0', n: '#d0a080', o: '#8a6048', M: '#e8e4f0', N: '#b8b0c8',   // skin / vampire pallor
    r: '#ff5a6a', R: '#c01e30', Q: '#5a0c18',            // blood crimson
    s: '#e0e0e8', S: '#9090a0', T: '#484858',            // stone / steel
    b: '#c8d8f0', B: '#7890b8', C: '#384868',            // snow / winter blue
    f: '#c89a60', F: '#8a5a30', w: '#40280c',            // wood
    d: '#f8d050', D: '#a07010', e: '#5a3a08',            // gold
    p: '#ffd0e0', P: '#e04878', q: '#6a1030',            // rose
    g: '#fff8e0', G: '#d0c098', H: '#6a5a38',            // paper
    i: '#1e1e26', I: '#3a3a46', j: '#5a5a68',            // black tailcoat
    a: '#6a40a0', A: '#3a1a6a', l: '#40b060', L: '#1a6a30', x: '#ff9040', X: '#fff4a0', E: '#ff3030', O: '#e8f4ff', Y: '#000010'
  };
  const reg = (id, frames, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal: PAL }, extra || {}));
  const hum = (g, f, o) => { const s = f ? 1 : 0, L = o.leg || 'ii', Bd = o.body;
    g.r(5 - s, 16, 3, 7, L).r(9 + s, 16, 3, 7, L[1] + L[1]).d(4 - s, 22, o.shoe || 'zz').d(9 + s, 22, o.shoe || 'zz');
    g.p([[4, 9], [12, 8], [13, 17], [4, 17]], Bd[1]).rim(Bd);
    if (o.robe) g.p([[3, 14], [14, 14], [15, 23], [2, 23]], o.robe[1]).rim(o.robe);
    g.l(5, 10, o.armX !== undefined ? o.armX : 1, (o.armY || 13) + s, o.arm || Bd[1], 1).l(12, 10, 14, 15, Bd[2], 1);
    g.e(7, 5.5, 3.4, 3.6, o.skin || 'mno'); if (o.hair) g.e(7.6, 3.4, 3.6, 2.2, o.hair).px(10, 5, o.hair[1]); };
  const eyes = (g, x, y, c = 'z', gap = 2) => g.px(x, y, c).px(x + gap, y, c);

  // ===================================================================================== Monument
  reg('statueguard', F(18, 28, 2, (g, f) => { hum(g, f, { body: 'sST', leg: 'ST', skin: 'sST', armX: 0, armY: 11, shoe: 'TT' }); g.e(7, 4.4, 4, 4.4, 'sST').p([[5, 0], [7, -4], [9, 0]], 'S').r(13, 8, 4, 10, 'sST').l(0, 11 + (f ? 1 : 0), -2, 1, 'S').o('T'); g.px(5, 5, 'E').px(8, 5, 'E'); }), { glow: 'E' });
  reg('batswarm', F(18, 12, 2, (g, f) => { for (const [x, y] of [[4, 4], [10, 3], [14, 7], [7, 8]]) { if (f) g.p([[x, y], [x - 4, y - 3], [x - 2, y + 1]], 'i').p([[x, y], [x + 4, y - 3], [x + 2, y + 1]], 'i'); else g.p([[x, y], [x - 4, y + 2], [x - 2, y - 1]], 'i').p([[x, y], [x + 4, y + 2], [x + 2, y - 1]], 'i'); g.e(x, y, 1.4, 1.4, 'I').px(x, y - 1, 'E'); } }), { fly: 9, glow: 'E' });
  reg('bloodknight', F(22, 28, 2, (g, f) => { const s = f ? 1 : 0; g.r(6 - s, 19, 4, 9, 'iI').r(12 + s, 19, 4, 9, 'II').p([[3, 7], [19, 6], [19, 20], [3, 20]], 'R').rim('rRQ').r(6, 9, 10, 10, 'iIj').rim('jIi');
    g.e(10, 4, 4.6, 4.6, 'jIi').r(6, 3, 9, 2, 'E').l(4, 9, -1, 18 + s, 'R', 1).l(-1, 18, -3, 4, 'S').p([[-4, 4], [-3, 0], [-2, 4]], 's').o('k'); }), { glow: 'E' });
  reg('thrallzealot', F(16, 25, 2, (g, f) => { hum(g, f, { body: 'RQk', leg: 'QQ', skin: 'MNo', robe: 'RQk', armX: 0, armY: 8 }); g.e(7.5, 3, 4.4, 3, 'Q').e(-1, 6 + (f ? 1 : 0), 2, 2, 'r').o(); g.px(5, 6, 'E').px(8, 6, 'E'); }), { glow: 'Er' });
  reg('wedgargoyle', F(22, 22, 2, (g, f) => { const s = f ? 1 : 0; g.p([[11, 8], [1, 1 + s * 3], [4, 10]], 'S').p([[11, 8], [21, 1 + s * 3], [18, 10]], 'T').e(11, 13, 5, 5, 'sST').rim('sST').e(9, 7, 3.6, 3.4, 'sST').p([[7, 4], [6, 0], [9, 3]], 'S').p([[11, 4], [13, 0], [12, 4]], 'S');
    g.l(8, 17, 6 - s, 22, 'T').l(14, 17, 16 + s, 22, 'T').o('k'); g.px(7, 7, 'E').px(10, 7, 'E').d(7, 9, 'WTW'); }), { glow: 'E' });
  // ===================================================================================== Winter Siege
  reg('wintersoldier', F(16, 25, 2, (g, f) => { hum(g, f, { body: 'BCk', leg: 'CC', skin: 'mno', armX: 0, armY: 11 }); g.e(7.5, 3, 4.2, 2.8, 'bBC').r(3, 5, 9, 1, 'b').l(0, 11 + (f ? 1 : 0), -2, 2, 'S').p([[-3, 2], [-2, -2], [-1, 2]], 's').r(12, 8, 3, 8, 'RQ').o(); eyes(g, 5, 6); }));
  reg('siegebowman', F(18, 25, 2, (g, f) => { hum(g, f, { body: 'BCk', leg: 'CC', skin: 'mno', armX: 0, armY: 11 }); g.e(7.5, 3, 4.2, 2.8, 'TSk').l(0, 11, -5, 11, 'F').l(-4, 8, -4, 14, 'w').l(-4, 8, 0, 11, 'S').l(-4, 14, 0, 11, 'S').o(); eyes(g, 5, 6); }));
  reg('oilpot', F(18, 25, 2, (g, f) => { hum(g, f, { body: 'FwF', leg: 'CC', skin: 'mno', armX: 1, armY: 9 }); g.e(-1, 8 + (f ? 1 : 0), 3, 2.6, 'TSk').p([[-3, 6], [-1, 2], [1, 6]], 'x').o(); eyes(g, 5, 6); }), { glow: 'x' });
  reg('warhound', F(20, 14, 2, (g, f) => { const s = f ? 1 : 0; g.e(11, 7, 7, 3.6, 'jIi').rim('jIi').r(6 - s, 9, 2, 5, 'I').r(9 + s, 9, 2, 5, 'I').r(13 - s, 9, 2, 5, 'i').r(16 + s, 9, 2, 5, 'i').e(3.6, 5, 3, 2.6, 'jIi').r(4, 6, 8, 2, 'R').p([[1, 5], [-1, 7], [2, 7]], 'I').p([[3, 3], [3, 0], [5, 3]], 'i').o('k'); g.px(2, 4, 'E'); }), { glow: 'E' });
  reg('siegeogre', F(30, 36, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(7 - s, 25, 6, 11, 'bB').r(17 + s, 25, 6, 11, 'BC').p([[3, 9], [27, 8], [25, 26], [5, 26]], 'B').rim('bBC').r(6, 12, 18, 12, 'FwF').l(4, 12, -2, 24 + s, 'B', 1).l(-4, 24 + s, 4, 30 + s, 'F', 1).r(-6, 28 + s, 6, 5, 'TS');
    g.l(26, 12, 30, 23 - s, 'C', 1).e(15, 5, 6, 5, 'bBC').p([[11, 1], [12, -3], [14, 1]], 'O').o('k'); g.px(12, 5, 'E').px(18, 5, 'E').d(12, 8, 'WzzzW'); }), { glow: 'E' });
  // ===================================================================================== Armada
  reg('skypirate', F(16, 25, 2, (g, f) => { hum(g, f, { body: 'rRQ', leg: 'ii', skin: 'MNo', armX: 0, armY: 11 }); g.p([[3, 3], [12, 3], [13, 1], [7, -2], [2, 1]], 'i').px(7, 0, 'W').l(0, 11, -3, 6, 'S').o(); g.px(5, 6, 'E').r(8, 5, 2, 2, 'z'); }), { glow: 'E' });
  reg('deckgunner', F(22, 16, 2, (g, f) => { g.r(2, 8, 18, 6, 'fFw').rim('fFw').e(5, 14, 2.4, 2.4, 'wF').e(17, 14, 2.4, 2.4, 'wF').p([[0, 4], [14, 3], [14, 9], [0, 8]], 'T').rim('STi').e(0, 6, 1.6, 2.4, 'z').o('k'); if (f) g.d(-3, 4, 'x X x'); }), { glow: 'xX' });
  reg('harpoonist', F(18, 25, 2, (g, f) => { hum(g, f, { body: 'CBk', leg: 'ii', skin: 'mno', armX: 0, armY: 11 }); g.e(7.5, 3, 4.2, 2.6, 'C').l(0, 11, -6, 9, 'F').p([[-8, 8], [-6, 7], [-6, 11]], 'S').o(); eyes(g, 5, 6); }));
  reg('cloudray', F(28, 14, 2, (g, f) => { g.p([[0, 7], [10, 2 + (f ? 2 : 0)], [18, 3 + (f ? 2 : 0)], [28, 8], [18, 11 - (f ? 2 : 0)], [10, 12 - (f ? 2 : 0)]], 'b').rim('ObB').l(18, 7, 28, 7, 'B').o('C'); g.px(5, 6, 'X').l(19, 7, 23, 5 + (f ? 4 : 0), 'X'); }), { fly: 9, glow: 'X' });
  reg('boatswain', F(18, 26, 2, (g, f) => { hum(g, f, { body: 'iIk', leg: 'ii', skin: 'MNo', armX: 0, armY: 9 }); g.p([[2, 3], [13, 3], [11, -1], [4, -1]], 'i').r(4, 2, 9, 1, 'd').l(0, 9, -2, 4, 'd').e(-2, 3, 1.4, 1.4, 'd').o(); g.px(5, 6, 'E').px(8, 6, 'E').d(4, 12, 'd d'); }), { glow: 'E' });
  // ===================================================================================== Balcony
  reg('butler', F(16, 25, 2, (g, f) => { hum(g, f, { body: 'iIk', leg: 'ii', skin: 'MNo', armX: 0, armY: 9 }); g.r(6, 9, 4, 5, 'W').px(8, 9, 'z').e(7.6, 3, 3.6, 1.8, 'i').r(-4, 9 + (f ? 1 : 0), 6, 1, 'S').e(-1, 8 + (f ? 1 : 0), 2, 1.4, 'S').o(); g.px(5, 6, 'E').px(8, 6, 'E'); }), { glow: 'E' });
  reg('vampiress', F(16, 26, 2, (g, f) => { const s = f ? 1 : 0; g.p([[4, 9], [12, 8], [15, 25 - s], [1, 25 + s]], 'R').rim('rRQ').p([[4, 9], [12, 8], [11, 13], [5, 13]], 'i');
    g.e(8, 5, 3.4, 3.6, 'MNo').p([[4, 3], [12, 2], [14, 12], [11, 6]], 'i').l(5, 10, 1, 13 + s, 'M', 1).o('k'); g.px(6, 5, 'E').px(9, 5, 'E').d(7, 7, 'R'); }), { glow: 'E' });
  reg('windwraith', F(16, 22, 2, (g, f) => { const s = f ? 1 : 0; g.p([[3, 6], [12, 5], [16, 21 - s], [9, 17], [5, 21 + s], [0, 16]], 'b').rim('ObB').e(7, 4.6, 3.6, 4, 'ObB').o('C'); g.px(5, 4, 'C').px(8, 4, 'C'); for (let i = 0; i < 3; i++) g.l(-2 - i, 8 + i * 4, 2, 8 + i * 4, 'O'); }), { fly: 8 });
  reg('waiterbat', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'iIk', leg: 'ii', skin: 'jIi', armX: 1, armY: 8 }); g.p([[5, 2], [4, -2], [7, 1]], 'I').p([[9, 2], [11, -2], [10, 2]], 'I').r(6, 9, 4, 4, 'W').r(-4, 7 + (f ? 1 : 0), 7, 1, 'd').e(-1, 6 + (f ? 1 : 0), 1.4, 1.2, 'R').o(); g.px(5, 6, 'E').px(8, 6, 'E'); }), { glow: 'E' });
  // ===================================================================================== Library
  reg('bookwyrm', F(28, 16, 2, (g, f) => { const s = f ? 1 : 0; for (let x = 6; x < 27; x++) g.e(x, 9 + Math.sin(x * .4 + s * 2) * 2, 2.4, 2.2, 'gGH'); for (let x = 7; x < 26; x += 2) g.l(x, 7 + Math.sin(x * .4 + s * 2) * 2, x, 11 + Math.sin(x * .4 + s * 2) * 2, 'H');
    g.p([[0, 6], [8, 3], [9, 12], [1, 11]], 'R').rim('rRQ').o('k'); g.px(3, 6, 'X').d(0, 9, 'g g'); }), { glow: 'X' });
  reg('flyingbook', F(16, 12, 2, (g, f) => { if (!f) g.p([[8, 6], [0, 2], [1, 9]], 'R').p([[8, 6], [16, 2], [15, 9]], 'Q'); else g.p([[8, 6], [0, 8], [2, 11]], 'R').p([[8, 6], [16, 8], [14, 11]], 'Q');
    g.p([[8, 6], [2, 3 + f * 5], [3, 8 + f * 2]], 'g').p([[8, 6], [14, 3 + f * 5], [13, 8 + f * 2]], 'G').o('k'); g.px(7, 5, 'E').px(9, 5, 'E'); }), { fly: 7, glow: 'E' });
  reg('librarian', F(16, 26, 2, (g, f) => { hum(g, f, { body: 'aAk', leg: 'AA', skin: 'MNo', hair: 'SjS', robe: 'aAk', armX: 0, armY: 9 }); g.r(-3, 6 + (f ? 1 : 0), 4, 5, 'RQ').r(-2, 6 + (f ? 1 : 0), 2, 4, 'g').r(4, 5, 6, 1, 'd').o(); g.px(5, 6, 'E').px(8, 6, 'E'); }), { glow: 'E' });
  reg('inkling', F(14, 16, 2, (g, f) => { const s = f ? 1 : 0; g.p([[2, 15], [1, 8], [4, 2], [7, 0], [10, 2], [13, 8], [12, 15], [9, 13 - s], [7, 15], [5, 13 + s]], 'Y').rim('jYY').o('k'); g.px(5, 6, 'W').px(8, 6, 'W').px(4, 4, 'j'); }), { glow: 'W' });
  reg('tomeguardian', F(28, 34, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(7 - s, 24, 6, 10, 'fF').r(16 + s, 24, 6, 10, 'Fw').r(4, 6, 20, 19, 'R').rim('rRQ').r(6, 8, 16, 15, 'g').l(14, 8, 14, 22, 'G'); for (let y = 10; y < 22; y += 2) g.l(7, y, 12, y, 'H').l(16, y, 21, y, 'H');
    g.l(4, 12, -1, 22 + s, 'R', 1).l(24, 12, 28, 21 - s, 'Q', 1).r(8, 0, 12, 6, 'd').rim('dDe').o('k'); g.e(11, 3, 1.4, 1.4, 'E').e(17, 3, 1.4, 1.4, 'E'); }), { glow: 'E' });
  // ===================================================================================== wedding guests
  reg('dancer', F(16, 25, 2, (g, f) => { const s = f ? 1 : 0; g.p([[4, 9], [12, 8], [16, 24], [0, 24]], 'a').rim('aAk').l(4 + s * 6, 15, 12 - s * 6, 24, 'A'); g.e(8, 5, 3.4, 3.6, 'MNo').e(8.6, 3, 3.6, 2, 'i').l(5, 10, 0, 6 - s * 2, 'M', 1).l(12, 10, 16, 6 + s * 2, 'M', 1).o('k'); g.px(6, 5, 'E').px(9, 5, 'E'); }), { glow: 'E' });
  reg('noblevamp', F(18, 26, 2, (g, f) => { hum(g, f, { body: 'iIk', leg: 'ii', skin: 'MNo', armX: 0, armY: 11 }); g.p([[2, 8], [14, 7], [17, 24], [0, 24]], 'R').p([[4, 9], [12, 8], [12, 17], [4, 17]], 'i').r(6, 8, 4, 3, 'W').e(7.6, 2.8, 3.6, 1.8, 'i');
    g.l(0, 11, -3, 3, 'S').p([[-4, 3], [-3, -1], [-2, 3]], 's').o(); g.px(5, 6, 'E').px(8, 6, 'E'); }), { glow: 'E' });
  reg('cupid', F(16, 16, 2, (g, f) => { const s = f ? 1 : 0; g.p([[8, 6], [0, 1 + s * 3], [3, 8]], 'O').p([[8, 6], [16, 1 + s * 3], [13, 8]], 'b').e(8, 9, 3.4, 4, 'mno').e(8, 4, 3, 3, 'mno').e(8.6, 2, 3, 1.6, 'd').r(6, 11, 4, 2, 'W');
    g.l(3, 9, 3, 15, 'D').l(3, 9, 0, 12, 'D').l(3, 15, 0, 12, 'D').l(0, 12, 5, 12, 'P').o('k'); g.px(7, 4, 'z').px(9, 4, 'z'); }), { fly: 8 });
  reg('bridesmaid', F(16, 25, 2, (g, f) => { const s = f ? 1 : 0; g.p([[4, 9], [12, 8], [15, 24 - s], [1, 24 + s]], 'p').rim('WpP'); g.e(8, 5, 3.4, 3.6, 'mno').e(8.6, 3, 3.8, 2.2, 'F').l(5, 10, 1, 13 + s, 'm', 1).e(0, 13 + s, 2, 2, 'pPq').o('k'); eyes(g, 6, 5); }));
  reg('organist', F(26, 30, 2, (g, f) => { g.r(2, 10, 22, 20, 'iIk').rim('jIi'); for (let x = 4; x < 23; x += 3) g.r(x, 0, 2, 12, 'dDe'); g.r(4, 18, 18, 3, 'W'); for (let x = 5; x < 22; x += 2) g.px(x, 18, 'z'); g.o('k'); if (f) g.d(4, -3, 'a  A  a  A'); g.px(12, 24, 'E'); }), { glow: 'aAE' });

  // ===================================================================================== bosses
  // The Best Man: a willowy vampire duellist in a burgundy frock coat with a boutonniere, a rapier, a folded speech in his pocket
  reg('boss_bestman', F(30, 42, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    g.r(10 - s, 26, 4, 15, 'ii').r(16 + s, 26, 4, 15, 'II').d(9 - s, 41, 'zzzzz').d(16 + s, 41, 'zzzzz');
    g.p([[7, 10], [23, 9], [26, 34], [4, 34]], 'Q').rim('RQk').p([[11, 10], [19, 9], [18, 24], [12, 24]], 'i').r(13, 10, 4, 4, 'W').e(10, 14, 1.6, 1.6, 'P').r(19, 18, 3, 2, 'g');
    if (!atk) g.l(8, 12, 3, 22 + s, 'Q', 1).l(3, 22 + s, -4, 24 + s, 'S'); else g.l(8, 12, 0, 8, 'Q', 1).l(0, 8, -9, 4, 'S').px(-9, 4, 'W');
    g.e(15, 5, 4, 4.6, 'MNo').p([[11, 3], [19, 2], [21, 10], [18, 5]], 'i').o('k'); g.px(13, 5, 'E').px(16, 5, 'E').d(14, 8, 'W W'); }), { glow: 'E' });
  // the bride: Amarelle, goddess of love, in a rose-gold gown with a long train and a veil of rose petals
  reg('boss_bride', F(28, 40, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    g.p([[9, 14], [19, 13], [27, 39 - s], [1, 39 + s]], 'W').rim('WpP'); for (let i = 0; i < 6; i++) g.e(4 + i * 4, 36 + (i & 1), 1.6, 1.2, 'p'); g.p([[10, 14], [18, 13], [17, 22], [11, 22]], 'p').l(10, 22, 18, 22, 'd');
    if (!atk) g.l(11, 15, 6, 24 + s, 'm', 1).e(5, 25 + s, 3, 3, 'pPq'); else g.l(11, 15, 4, 6, 'm', 1).e(3, 4, 2.6, 2.6, 'P').d(0, 0, 'p P p');
    g.l(17, 15, 21, 23 - s, 'm', 1).e(14, 8, 3.6, 4, 'mno').p([[9, 5], [19, 5], [24, 28], [20, 18], [19, 9], [10, 9], [9, 22], [6, 26]], 'd').p([[8, 4], [20, 4], [26, 34 - s], [14, 30], [3, 34 + s]], 'O');
    g.p([[10, 4], [12, 1], [14, 4], [16, 1], [18, 4]], 'P').o('k'); g.px(12, 8, 'q').px(16, 8, 'q').px(14, 10, 'P'); }), { light: ['#ff90c0', 40, .4] });
  // the groom: the vampire lord in white tails and a blood-red cravat, his crimson-lined black cape, a rose in his lapel, fangs bared
  reg('boss_groom', F(40, 54, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    g.p([[8, 14], [32, 13], [39, 52 - s], [1, 52 + s]], 'i').p([[10, 15], [30, 14], [35, 50], [5, 50]], 'R').rim('rRQ');   // the cape, crimson lining
    g.r(14 - s, 34, 5, 18, 'W').r(21 + s, 34, 5, 18, 'O').d(13 - s, 52, 'zzzzzz').d(21 + s, 52, 'zzzzzz');
    g.p([[12, 14], [28, 13], [27, 36], [13, 36]], 'W').rim('WOM').l(20, 15, 20, 35, 'M').p([[17, 14], [23, 14], [20, 20]], 'R').e(15, 20, 1.6, 1.6, 'P').px(15, 19, 'l');
    if (!atk) g.l(12, 16, 6, 30 + s, 'W', 1).e(6, 31 + s, 2, 2, 'MNo'); else { g.l(12, 16, 4, 6, 'W', 1).e(4, 5, 2.4, 2.4, 'MNo'); g.p([[0, 0], [8, 0], [6, -6], [2, -6]], 'R'); }
    g.l(28, 16, 34, 30 - s, 'O', 1).e(34, 31 - s, 2, 2, 'MNo');
    g.e(20, 8, 5, 5.6, 'MNo').p([[15, 6], [20, 1], [25, 6], [24, 3], [20, 3], [16, 3]], 'i').p([[14, 10], [12, 4], [16, 7]], 'i').o('k');
    g.px(18, 8, 'E').px(22, 8, 'E').d(19, 11, 'WzW'); }), { glow: 'E' });

  // ===================================================================================== props
  reg('prop_weddingcake', [S(18, 28, g => { for (let i = 0; i < 4; i++) { const w = 16 - i * 3.6, y = 24 - i * 6; g.r(9 - w / 2, y - 5, w, 6, 'WON').l(9 - w / 2, y - 5, 9 + w / 2, y - 5, 'p'); } g.r(7, -1, 4, 4, 'MNo').px(8, 0, 'E').px(9, 0, 'E').r(5, 25, 8, 3, 'd').o('N'); })], { r: .4 });
  reg('prop_giftpile', [S(18, 14, g => { g.r(0, 6, 8, 8, 'pPq').l(4, 6, 4, 13, 'd').r(8, 8, 9, 6, 'bBC').l(12, 8, 12, 13, 'd').r(4, 1, 7, 6, 'WON').l(7, 1, 7, 6, 'R').o('k'); g.d(2, 5, 'dd').d(11, 7, 'dd'); })], { r: .4 });
  reg('prop_stakes', [S(18, 14, g => { for (let i = 0; i < 4; i++) g.p([[2 + i * 4, 14], [4 + i * 4, 1 + (i & 1) * 2], [6 + i * 4, 14]], 'f').l(2, 10, 16, 8, 'w'); g.rim('fFw').o('k'); })], { r: .35 });
  reg('prop_cannon', [S(20, 12, g => { g.r(2, 6, 14, 5, 'fFw').rim('fFw').e(5, 11, 2.4, 2.4, 'wF').e(14, 11, 2.4, 2.4, 'wF').p([[0, 3], [15, 2], [15, 7], [0, 6]], 'T').rim('STi').e(0, 4.5, 1.2, 1.6, 'z').o('k'); })], { r: .35 });
  // ---- the Armada's big pieces, painted per pixel: a full square-rigged MAST (three yards, billowing striped sails, a crow's nest,
  // a crimson pennant, rigging down to the rails) that stands on each ship's mast post, and a heavy bronze deck GUN on a carriage
  { const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - .47), hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const R = { cream: ['#5a4a3a', '#8a7a62', '#bcae92', '#e4dac4', '#fff8ec'].map(hx), red: ['#3a0810', '#6a0c18', '#9a1424', '#c82030', '#e85060'].map(hx), wood: ['#1e120a', '#3a2412', '#5a3a1e', '#7a522a', '#9a6c3a'].map(hx),
      gold: ['#5a3a08', '#a07010', '#d8a828', '#ffe070'].map(hx), iron: ['#0a0a0e', '#1c1c24', '#34343e', '#50505c', '#70707e'].map(hx), bronze: ['#22160a', '#4a3418', '#76582a', '#a8843e', '#d8b464'].map(hx) };
    const paint = (W, H, fn, fr = 1) => { const out = []; for (let f = 0; f < fr; f++) { const c = LW.mk(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), D = im.data;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const r = fn(x + .5, y + .5, f); if (!r) continue; const cols = R[r[0]], t = Math.max(0, Math.min(.999, r[1] + BY[(y & 3) * 4 + (x & 3)] * .14)), rgb = cols[Math.floor(t * cols.length)], q = (y * W + x) * 4; D[q] = rgb[0]; D[q + 1] = rgb[1]; D[q + 2] = rgb[2]; D[q + 3] = 255; }
      const O = D.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const q = (y * W + x) * 4; if (O[q + 3]) continue; if (O[q + 7] || O[q - 1] || O[q + W * 4 + 3] || O[q - W * 4 + 3]) { D[q] = 14; D[q + 1] = 8; D[q + 2] = 10; D[q + 3] = 255; } }
      g.putImageData(im, 0, 0); out.push(c); } return out; };
    const seg = (x, y, ax, ay, bx, by, r) => { const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) < r; };
    const MW = 84, MH = 176, cx = 42, base = 175;
    const sails = [[34, 64, 27, 31], [72, 116, 33, 37], [122, 150, 29, 31]];   // [top y, bottom y, half width at top, at bottom]
    LW.Sprites.regCanvas('prop_shipmast', paint(MW, MH, (x, y, f) => { const dx = x - cx, wave = f ? 1 : 0;
      // pennant from the masthead, rippling
      if (y > 2 && y < 12 && dx > 1 && dx < 26 && Math.abs(y - 6 - Math.sin(dx * .35 + wave * 1.5) * 1.6) < 3.2 - dx * .1) return ['red', .55 + .2 * Math.sin(dx * .35 + wave * 1.5)];
      if (Math.abs(dx) < 6 && y > 18 && y < 25) return ['wood', y < 20 ? .8 : .45 - dx * .03];   // crow's nest
      for (const [t, b, w0, w1] of sails) { const fy = (y - t) / (b - t); if (fy < -.02 || fy > 1.15) continue; const hw = w0 + (w1 - w0) * Math.min(1, fy), u = dx / hw; if (Math.abs(u) > 1) continue;
        const bulge = 1 - u * u, bot = b + 5 * bulge; if (y > bot) continue;
        if (y < t + 2) return ['wood', .6];   // the yard
        const stripe = Math.floor((dx + 60) / 7) % 2, sh = .35 + .45 * bulge - u * .12 + (fy - .5) * .1;
        if (Math.hypot(dx, y - (t + b) / 2) < (b - t) * .18 && b - t > 40) return ['gold', .3 + .5 * bulge];   // his crest on the mainsail
        return [stripe ? 'red' : 'cream', sh + (Math.abs(fr7(dx)) < .1 ? -.12 : 0)]; }
      if (Math.abs(dx) < 2.2 && y > 2 && y < base - 2) return ['wood', .55 - dx * .12];   // the mast
      for (const [t, b, w0, w1] of sails) for (const sg of [-1, 1]) if (seg(x, y, cx + sg * (w1 + 1), b + 1, cx + sg * 40, base - 1, .6)) return ['wood', .2];   // rigging to the rails
      return null; }, 2), { fps: 1.2 });
    function fr7(v) { return (v + 60) / 7 - Math.floor((v + 60) / 7) - .5; }
    LW.Sprites.regCanvas('prop_biggun', paint(46, 34, (x, y) => { // a long bronze cannon on a red-and-gold carriage, muzzle to the left
      if (Math.hypot(x - 12, y - 27) < 5.5 || Math.hypot(x - 33, y - 27) < 5.5) { const d = Math.hypot(x - (x < 22 ? 12 : 33), y - 27); return d < 1.6 ? ['gold', .8] : ['wood', d > 4.4 ? .25 : .5 + (fr7(Math.atan2(y - 27, x - (x < 22 ? 12 : 33)) * 4) > 0 ? .1 : -.1)]; }
      if (x > 8 && x < 40 && y > 17 && y < 26) return y < 19 ? ['gold', .7] : ['red', .55 - (y - 19) * .04];
      const ty = 12 + (x - 2) * .1, r = 4.6 - (x < 8 ? 0 : (x - 8) * -.02); if (x > 1 && x < 44 && Math.abs(y - ty) < r) { const v = (y - ty) / r; if (x < 4) return ['iron', .1]; return ['bronze', .55 - v * .35 + (Math.abs(x - 10) < 1 || Math.abs(x - 30) < 1 ? .25 : 0)]; }
      if (Math.hypot(x - 44, y - 16) < 3) return ['bronze', .5];
      return null; }), { r: .5 });
  }
  // ---- airship screws: a three-bladed propeller spinning in the plane across the ship's axis, a faint blur disc, a brass hub, and the
  // iron engine nacelle running from the hub toward the bow. Four headings (ship along world x / y, bow + / -); the hub is the anchor.
  { const SW = 64, SH = 64, HX = 32, HY = 32, RAD = 1.05, NF = 6;
    const col = { blade: ['#3a2412', '#9a6c3a', '#c89048', '#ffe070'], hub: ['#6a4a08', '#d0a020', '#ffe070'], nac: ['#1c1c24', '#34343e', '#50505c', '#70707e'], band: ['#76582a', '#d8b464'], blur: '#e4e8f2' };
    for (const al of [1, 0]) for (const bs of [1, -1]) { const frames = [];
      const e1x = al ? -16 : 16, ax = (al ? 16 : -16) * bs, ay = 8 * bs;   // e1 = the disc's horizontal (across the ship), a = toward the bow
      for (let f = 0; f < NF; f++) { const c = LW.mk(SW, SH), g = c.getContext('2d'), th0 = f / NF * Math.PI * 2 / 3, M = new Uint8Array(SW * SH);
        const px = (x, y, cl, solid = 1) => { if (x < 0 || y < 0 || x >= SW || y >= SH) return; g.fillStyle = cl; g.fillRect(x, y, 1, 1); if (solid) M[y * SW + x] = 1; };
        // the nacelle: a short iron cylinder with a brass band, hub -> 0.9 tile toward the bow
        const nac = () => { const L = 1.15, ex = ax * L, ey = ay * L; for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const dx = x + .5 - HX, dy = y + .5 - HY, t = Math.max(0, Math.min(1, (dx * ex + dy * ey) / (ex * ex + ey * ey))), d = Math.hypot(dx - t * ex, dy - t * ey), rr = 4.4 - t * 1.6;
            if (d < rr) { const sh = Math.max(0, Math.min(3, Math.floor((1 - (dy - t * ey) / rr) * 1.6 + .4))); px(x, y, Math.abs(t - .45) < .07 ? col.band[(dy - t * ey) < 0 ? 1 : 0] : col.nac[sh]); } } };
        const blades = () => { for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const dx = x + .5 - HX, dy = y + .5 - HY, a = dx / e1x, b = (8 * a - dy) / 16;   // screen = a * e1 + b * (0, -16)
            const rr = Math.hypot(a, b); if (rr > RAD) continue; const phi = Math.atan2(b, a);
            if (rr < .12) { px(x, y, col.hub[rr < .06 ? 2 : 1]); continue; }
            let on = false, lit = 0; for (let k = 0; k < 3; k++) { let dd = phi - th0 - k * Math.PI * 2 / 3; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); const wdt = .42 - rr * .3; if (Math.abs(dd) < wdt) { on = true; lit = dd > 0 ? 1 : 0; } }
            if (on) px(x, y, col.blade[rr > RAD - .16 ? 3 : 1 + lit]);
            else if (rr > RAD - .07 || ((x + y + f) % 3 === 0 && (x & 1))) px(x, y, col.blur, 0); } };   // blur: the tip circle + sparse dither
        if (ay < 0) { nac(); blades(); } else { blades(); nac(); }   // the nacelle in front of the disc when it points at the viewer
        // dark outline round the solid parts
        const id = g.getImageData(0, 0, SW, SH); for (let y = 1; y < SH - 1; y++) for (let x = 1; x < SW - 1; x++) { const i = y * SW + x; if (M[i]) continue; if (M[i - 1] || M[i + 1] || M[i - SW] || M[i + SW]) { const q = i * 4; id.data[q] = 14; id.data[q + 1] = 8; id.data[q + 2] = 10; id.data[q + 3] = 255; } }
        g.putImageData(id, 0, 0); frames.push(c); }
      LW.Sprites.regCanvas('prop_screw_' + (al ? 'x' : 'y') + (bs > 0 ? 'p' : 'n'), frames, { oy: SH - HY - 1, fps: 16 }); } }
  reg('prop_rope', [S(10, 6, g => { g.e(5, 3, 5, 3, 'fF').e(5, 3, 3, 1.8, 'F').e(5, 3, 1.4, .8, 'w'); })]);
  reg('prop_readinglamp', [S(10, 16, g => { g.l(5, 6, 5, 15, 'D').r(2, 14, 6, 2, 'D').p([[1, 6], [5, 2], [9, 6]], 'l').rim('lLk').o('k'); g.px(5, 7, 'X'); })], { glow: 'lX' });
  reg('prop_bookstack', [S(10, 12, g => { const C = ['RQ', 'lL', 'bC', 'dD', 'aA']; for (let i = 0; i < 5; i++) g.r(1 + (i & 1), 10 - i * 2, 8 - (i & 1), 2, C[i]); g.o('k'); })]);
  reg('prop_globe', [S(12, 18, g => { g.e(6, 6, 5, 5, 'bBC').e(4, 5, 2, 2.6, 'l').e(8, 8, 1.6, 1.2, 'l').l(1, 6, 11, 6, 'D').l(6, 11, 6, 15, 'D').r(2, 15, 8, 3, 'fFw').o('k'); })], { r: .3 });
  reg('prop_giltchair', [S(8, 12, g => { g.r(1, 0, 6, 6, 'R').rim('dDe').r(0, 6, 8, 2, 'dDe').l(1, 8, 1, 12, 'D').l(6, 8, 6, 12, 'D').o('k'); })]);
  reg('prop_whiteroses', [S(12, 10, g => { g.e(6, 7, 6, 3, 'L'); for (const [x, y] of [[3, 5], [6, 4], [9, 5], [4.5, 7], [7.5, 7]]) g.e(x, y, 1.8, 1.6, 'WON'); g.o('k'); })]);
})();
