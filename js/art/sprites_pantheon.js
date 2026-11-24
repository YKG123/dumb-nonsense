// Lanternwitch — ACT 6B "The Pantheon" sprites (B-side): sleep things, grove spirits, wine revellers, garden creatures, drowned
// city folk, temple guardians, storm creatures; Somna, Vintus, Mareth, Vorrun the Storm Father; Amarelle (portrait); props.
// Painter: js/art/paint.js. Sprites face LEFT, light from the upper-left.
(function () {
  const LW = window.LW, { S, F } = LW.Paint;
  const PAL = {
    k: '#14101a', z: '#08060a', W: '#ffffff',
    m: '#f4d0b0', n: '#d0a080', o: '#8a6048',            // skin
    r: '#ff6a4a', R: '#c01e1e', Q: '#5a0a0a',            // poppy red
    p: '#e0c0ff', P: '#a080e0', q: '#4a3080',            // dream violet
    g: '#80d060', G: '#3a8a30', v: '#14401a',            // leaf green
    d: '#ffe890', D: '#e0a830', e: '#6a4a10',            // gold
    c: '#f0f0e8', h: '#c4c4bc', H: '#8a8a84',            // white bark / marble
    a: '#d0a0e0', A: '#8a2a6a', w: '#3a0a2a',            // wine
    s: '#a0e0e8', S: '#40a0b0', t: '#104050',            // sea
    b: '#c0f0ff', B: '#60b0ff', C: '#2050a0',            // spirit / storm blue
    y: '#fff4a0', Y: '#f8ec70', X: '#ffffff',            // lightning
    f: '#c09c64', F: '#8e6e42', j: '#5a4428',            // sandstone
    l: '#c8d0e0', L: '#7684a0', T: '#343e56',            // cloud / stone grey
    u: '#ff80a8', U: '#e04878', i: '#40c0a0', I: '#105a60', // rose / peacock
    x: '#ffb030', O: '#c05010', N: '#2a1a10', E: '#ff3030', K: '#3a3020', Z: '#c0b0e0'
  };
  const reg = (id, frames, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal: PAL }, extra || {}));
  const hum = (g, f, o) => { const s = f ? 1 : 0, L = o.leg || 'nn', Bd = o.body;
    g.r(5 - s, 16, 3, 7, L).r(9 + s, 16, 3, 7, L[1] + L[1]).d(4 - s, 22, o.shoe || 'NN').d(9 + s, 22, o.shoe || 'NN');
    g.p([[4, 9], [12, 8], [13, 17], [4, 17]], Bd[1]).rim(Bd);
    if (o.robe) g.p([[3, 14], [14, 14], [15, 23], [2, 23]], o.robe[1]).rim(o.robe);
    g.l(5, 10, o.armX !== undefined ? o.armX : 1, (o.armY || 13) + s, o.arm || (o.skin || 'mno')[1], 1).l(12, 10, 14, 15, Bd[2], 1);
    g.e(7, 5.5, 3.4, 3.6, o.skin || 'mno'); if (o.hair) g.e(7.6, 3.4, 3.6, 2.2, o.hair).px(10, 5, o.hair[1]); };
  const eyes = (g, x, y, c = 'z', gap = 2) => g.px(x, y, c).px(x + gap, y, c);

  // ===================================================================================== Poppy Field
  reg('poppysprite', F(14, 14, 2, (g, f) => { const s = f ? 1 : 0; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + s * .3; g.e(7 + Math.cos(a) * 3, 6 + Math.sin(a) * 3, 2.6, 2.2, 'rRQ'); }
    g.e(7, 6, 1.8, 1.8, 'z').l(7, 9, 7, 14, 'G').o('Q'); g.px(6, 5, 'Y').px(8, 5, 'Y'); }), { fly: 6, glow: 'Y' });
  reg('sleepwalker', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'pPq', leg: 'pP', skin: 'mno', armX: -1, armY: 9, shoe: 'pp' }); g.e(7, 2.6, 4, 2.4, 'pPq').px(11, 0, 'c'); g.l(-1, 10, -2, 9, 'm').o(); g.d(5, 6, 'zz z').d(6, 8, 'Q'); }));
  reg('dreammoth', F(20, 14, 2, (g, f) => { const s = f ? 1 : 0; if (!s) g.e(5, 5, 5, 4, 'pPq').e(15, 5, 5, 4, 'pPq'); else g.e(5, 7, 5, 3, 'pPq').e(15, 7, 5, 3, 'pPq');
    g.e(5, 5 + s * 2, 2, 1.6, 'b').e(15, 5 + s * 2, 2, 1.6, 'b').e(10, 7, 1.8, 5, 'qz').l(9, 2, 7, -1, 'q').l(11, 2, 13, -1, 'q').o('k'); g.px(9, 4, 'Y').px(11, 4, 'Y'); }), { fly: 8, glow: 'bY' });
  reg('sandman', F(18, 24, 2, (g, f) => { hum(g, f, { body: 'dDe', leg: 'DD', skin: 'dDe', robe: 'dDe', armX: 1, armY: 10 }); g.e(7.5, 2.8, 4.4, 2.4, 'qPq').px(11, 0, 'd').r(-2, 9 + (f ? 1 : 0), 4, 5, 'eNe').d(-2, 7 + (f ? 1 : 0), 'd d').o(); g.d(5, 6, 'P P'); }), { glow: 'P' });
  reg('lullaby', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'pPq', leg: 'pp', skin: 'mno', hair: 'cHc', robe: 'pPq', armX: 0, armY: 8 }); g.l(0, 8, -2, 6, 'm').e(-3, 4 + (f ? 1 : 0), 2, 2.4, 'dDe').l(-3, 2, -1, 8, 'e').o(); eyes(g, 5, 6, 'q'); g.d(-6, f ? 0 : 2, 'b b'); }), { fly: 3, glow: 'b' });
  // ===================================================================================== Sacred Grove
  reg('dryad', F(16, 25, 2, (g, f) => { hum(g, f, { body: 'gGv', leg: 'hH', skin: 'hcH', hair: 'dDe', robe: 'gGv', armX: 0, armY: 9 }); g.e(8, 2, 5, 2.4, 'dDe').px(3, 1, 'D').px(13, 2, 'D').l(0, 9, -2, 6, 'h').o(); eyes(g, 5, 6, 'G'); }));
  reg('treant', F(28, 34, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(7 - s, 24, 6, 10, 'hHk').r(16 + s, 24, 6, 10, 'HHk').p([[5, 8], [23, 8], [22, 26], [6, 26]], 'h').rim('chH').l(9, 10, 10, 25, 'H').l(16, 9, 15, 25, 'H');
    g.l(6, 11, 0, 22 + s, 'h', 1).l(0, 22 + s, -3, 26, 'H').l(22, 11, 27, 20 - s, 'H', 1); for (const [x, y, r] of [[8, 4, 5.4], [16, 2, 6], [22, 6, 4.4], [13, 7, 5]]) g.e(x, y, r, r * .8, 'dDe'); g.rim('ddD').o('k');
    g.e(10, 15, 1.4, 1.6, 'b').e(16, 15, 1.4, 1.6, 'b').d(11, 19, 'kkkk'); }), { glow: 'b' });
  reg('spiritwisp', F(12, 16, 2, (g, f) => { const s = f ? 1 : 0; g.e(6, 6, 4.4, 4.4, 'XbB').p([[3, 9], [6, 16 - s], [9, 9]], 'B').p([[4, 9], [6, 13 + s], [8, 9]], 'b'); g.px(5, 5, 'C').px(7, 5, 'C'); }), { fly: 9, glow: 'XbB' });
  reg('druid', F(16, 26, 2, (g, f) => { hum(g, f, { body: 'gGv', leg: 'GG', skin: 'mno', robe: 'gGv', armX: 0, armY: 10 }); g.e(7.5, 2.6, 4.6, 3, 'gGv').p([[4, 1], [3, -2], [6, 0]], 'e').p([[11, 1], [12, -2], [9, 0]], 'e').l(0, 10, 0, 25, 'e').e(0, 9 + (f ? 1 : 0), 1.6, 1.6, 'b').o(); g.e(7, 7.5, 2.4, 1.6, 'c'); eyes(g, 5, 5); }), { glow: 'b' });
  reg('thornling', F(12, 12, 2, (g, f) => { const s = f ? 1 : 0; g.e(6, 7, 4.4, 4, 'gGv'); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + s * .4; g.l(6 + Math.cos(a) * 4, 7 + Math.sin(a) * 4, 6 + Math.cos(a) * 6.4, 7 + Math.sin(a) * 6, 'v'); } g.o('k'); g.px(4, 6, 'E').px(7, 6, 'E'); }), { glow: 'E' });
  reg('stagspirit', F(26, 26, 2, (g, f) => { const s = f ? 1 : 0;
    g.e(15, 13, 9, 4.6, 'XbB').rim('XbB').r(8 - s, 16, 2, 9, 'b').r(11 + s, 16, 2, 9, 'b').r(18 - s, 16, 2, 9, 'B').r(21 + s, 16, 2, 9, 'B').e(5, 8, 3.6, 3, 'XbB').l(7, 9, 9, 12, 'b', 1);
    g.l(5, 5, 2, -1, 'd').l(2, -1, 0, -3, 'd').l(3, 1, 0, 1, 'd').l(6, 5, 9, -1, 'd').l(9, -1, 12, -3, 'd').l(8, 1, 11, 2, 'd').o('C'); g.px(4, 7, 'C'); }), { glow: 'XbBd' });
  // ===================================================================================== Vineyard
  reg('reveller', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'chH', leg: 'mn', skin: 'mno', armX: 0, armY: 8, shoe: 'oo' }); g.l(4, 9, 12, 16, 'A').e(7, 2.4, 4.4, 2, 'gGv').px(3, 3, 'A').px(11, 3, 'a');
    g.r(-2, 5 + (f ? 1 : 0), 3, 3, 'aA').o(); g.d(5, 6, 'z z').d(5, 8, 'AA'); }));
  reg('satyr', F(18, 24, 2, (g, f) => { const s = f ? 1 : 0; g.p([[4 - s, 15], [8 - s, 15], [7 - s, 19], [9 - s, 23], [5 - s, 23], [4 - s, 19]], 'F').p([[10 + s, 15], [14 + s, 15], [13 + s, 19], [15 + s, 23], [11 + s, 23], [10 + s, 19]], 'j').d(4 - s, 23, 'zz').d(11 + s, 23, 'zz');
    g.p([[4, 8], [12, 7], [13, 16], [4, 16]], 'm').rim('mno').l(5, 9, 0, 11 + s, 'n', 1).e(7, 5, 3.4, 3.6, 'mno').e(7.6, 2.6, 3.6, 2, 'K').l(5, 2, 2, -2, 'H').l(9, 2, 11, -2, 'H').l(0, 11 + s, -2, 2, 'e').o(); eyes(g, 5, 5); }));
  reg('maenad', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'aAw', leg: 'mn', skin: 'mno', hair: 'KjK', robe: 'aAw', armX: 0, armY: 8 }); g.l(0, 8, -1, 23, 'e').e(-1, 4 + (f ? 1 : 0), 2, 3, 'gGv').px(-1, 2, 'a').o(); eyes(g, 5, 6); }));
  reg('grapeslime', F(14, 13, 2, (g, f) => { const s = f ? 1 : 0; for (const [x, y] of [[4, 8], [8, 8], [11, 8], [6, 5], [10, 5], [8, 2]]) g.e(x, y + s * .4, 2.6, 2.4, 'aAw'); g.rim('aAw').l(8, 0, 9, -2, 'G').o('w'); g.px(6, 7, 'z').px(9, 7, 'z').px(5, 4, 'X'); }));
  reg('amphoragolem', F(26, 32, 2, (g, f) => { const s = f ? 1 : 0;
    g.r(7 - s, 24, 5, 8, 'fF').r(15 + s, 24, 5, 8, 'Fj').e(13, 15, 9, 10, 'xOj').rim('xOj').r(9, 2, 8, 5, 'xOj').l(4, 12, -1, 22 + s, 'O', 1).l(22, 12, 26, 21 - s, 'j', 1).l(8, 4, 4, 9, 'O').l(18, 4, 22, 9, 'O');
    g.l(5, 14, 21, 14, 'z').l(5, 18, 21, 18, 'z').d(8, 15, 'd z d z d z d').o('k'); g.e(10, 9, 1.4, 1.4, 'aA').e(16, 9, 1.4, 1.4, 'aA'); }));
  // ===================================================================================== High Gardens
  reg('gardennymph', F(16, 25, 2, (g, f) => { hum(g, f, { body: 'uUA', leg: 'mn', skin: 'mno', hair: 'dDe', robe: 'cuh', armX: 0, armY: 8 }); g.e(8, 2.4, 4.4, 1.6, 'gGv').px(4, 2, 'u').px(9, 1, 'p').px(12, 3, 'd').o(); g.d(-3, f ? 4 : 6, 'u p'); eyes(g, 5, 6); }), { fly: 3 });
  reg('peacock', F(24, 22, 2, (g, f) => { const s = f ? 1 : 0; for (let i = 0; i < 9; i++) { const a = -2.6 + i * .32; g.l(15, 14, 15 + Math.cos(a) * 9, 14 + Math.sin(a) * 9, 'i').e(15 + Math.cos(a) * 9, 14 + Math.sin(a) * 9, 1.4, 1.4, 'IdI'); }
    g.e(10, 14, 4, 4, 'BCi').rim('bBC').l(8, 11, 5, 3, 'B', 1).e(5, 3, 2, 2, 'BC').l(3, 3, 1, 4, 'x').l(9, 18, 8 - s, 22, 'x').l(12, 18, 12 + s, 22, 'x').o('k'); g.px(4, 2, 'X'); }));
  reg('topiarybeast', F(28, 26, 2, (g, f) => { const s = f ? 1 : 0;
    g.e(16, 13, 10, 7, 'gGv').rim('gGv').e(6, 8, 5, 5, 'gGv').p([[3, 4], [4, 0], [6, 4]], 'G').r(8 - s, 18, 4, 7, 'G').r(13 + s, 18, 4, 7, 'G').r(20 - s, 18, 4, 7, 'v').r(24 + s, 16, 3, 8, 'v');
    for (let i = 0; i < 12; i++) g.px(4 + ((i * 7) % 22), 6 + ((i * 5) % 14), i % 3 ? 'g' : 'u'); g.o('k'); g.px(4, 7, 'E').d(1, 10, 'X X'); }), { glow: 'E' });
  reg('beeswarm', F(14, 12, 2, (g, f) => { for (let i = 0; i < 6; i++) { const x = 2 + ((i * 5 + f * 3) % 11), y = 2 + ((i * 3 + f * 2) % 8); g.e(x, y, 1.4, 1, 'dDe').px(x, y, 'z').px(x - 1, y - 1, 'X'); } }), { fly: 7 });
  reg('bloomkeeper', F(16, 26, 2, (g, f) => { hum(g, f, { body: 'gGv', leg: 'GG', skin: 'mno', robe: 'gGv', armX: 0, armY: 11 }); g.e(7.5, 2, 5.6, 2.2, 'uUA').p([[4, 1], [7.5, -3], [11, 1]], 'u').l(0, 11, -2, 25, 'e').e(-2, 9 + (f ? 1 : 0), 2.4, 2.4, 'uUA').o(); eyes(g, 5, 6); }));
  // ===================================================================================== Sunken City
  reg('merfolk', F(18, 24, 2, (g, f) => { const s = f ? 1 : 0; g.p([[4, 14], [12, 14], [14, 20], [17, 24 - s], [12, 22], [8, 23 + s], [4, 20]], 'S').rim('sSt').d(6, 16, 's s s').d(7, 19, 's s');
    g.p([[4, 7], [12, 6], [12, 15], [4, 15]], 'i').rim('sit').l(5, 8, 0, 10 + s, 'i', 1).l(0, 10 + s, -3, 1, 'H').p([[-4, 2], [-3, -2], [-2, 2]], 'h').e(7, 4, 3.4, 3.6, 'sit').e(7.6, 2, 3.6, 2, 'tSt').o('k'); eyes(g, 5, 4, 'Y'); }), { glow: 'Y' });
  reg('drownedpriest', F(16, 25, 2, (g, f) => { hum(g, f, { body: 'sSt', leg: 'SS', skin: 'sSt', robe: 'sSt', armX: 0, armY: 9 }); g.e(7.5, 2.6, 4.4, 3, 'tSt').l(0, 9, 0, 24, 'H').e(0, 7 + (f ? 1 : 0), 2, 2, 'b').d(5, 14, 'g g').d(9, 19, 'g').o(); eyes(g, 5, 6, 'b'); }), { glow: 'b' });
  reg('crabknight', F(28, 26, 2, (g, f) => { const s = f ? 1 : 0;
    g.e(15, 14, 10, 7, 'rRQ').rim('rRQ').e(15, 11, 6, 3, 'xOQ').e(3, 9 - s, 4, 3.4, 'rRQ').e(27, 10 + s, 3.4, 3, 'RQ').l(4, 13, 0, 18, 'R', 1).p([[0, 7], [-2, 4], [3, 6]], 'r');
    for (const x of [7, 11, 19, 23]) g.l(x, 19, x + (x < 15 ? -2 : 2) + (x % 2 ? s : -s), 25, 'R'); g.r(10, 2, 9, 6, 'hHT').r(12, 4, 5, 1, 'z').o('k'); g.px(13, 5, 'Y').px(16, 5, 'Y'); }), { glow: 'Y' });
  reg('siren', F(18, 24, 2, (g, f) => { const s = f ? 1 : 0; g.p([[4, 14], [12, 14], [14, 20], [17, 24 - s], [12, 22], [8, 23 + s], [4, 20]], 'P').rim('pPq'); g.p([[4, 7], [12, 6], [12, 15], [4, 15]], 'm').rim('mno');
    g.e(7, 4, 3.4, 3.6, 'mno').p([[3, 2], [12, 1], [14, 15], [10, 12], [11, 4]], 'S').l(5, 8, 1, 6 + s, 'm', 1).o('k'); g.d(5, 4, 'P P').d(5, 6, 'R'); g.d(-3, f ? 2 : 4, 'p  p'); }), { glow: 'p' });
  reg('stormeel', F(26, 10, 2, (g, f) => { const s = f ? 1 : 0; for (let x = 2; x < 25; x++) g.e(x, 5 + Math.sin(x * .45 + s * 2) * 2, 2.2, 2, 'BCk'); g.rim('bBC').o('k'); g.px(2, 4, 'Y').px(1, 6, 'X'); if (f) g.d(6, 0, 'Y Y Y Y'); }), { glow: 'YX', light: ['#f8ec70', 14, .3] });
  // ===================================================================================== Ziggurat
  reg('templeguard', F(18, 26, 2, (g, f) => { hum(g, f, { body: 'dDe', leg: 'nn', skin: 'nno', armX: 0, armY: 10, shoe: 'jj' }); g.r(4, 0, 8, 4, 'dDe').p([[8, 0], [9, -4], [10, 0]], 'R').r(13, 7, 4, 9, 'fFj').rim('dfF').l(0, 10, -2, 1, 'e').p([[-3, 1], [-2, -3], [-1, 1]], 'h').o(); eyes(g, 5, 6); }));
  reg('sunpriest', F(16, 26, 2, (g, f) => { hum(g, f, { body: 'xOe', leg: 'xx', skin: 'nno', robe: 'xOe', armX: 0, armY: 8 }); g.e(7.5, 1.8, 5, 2.6, 'dDe'); for (let i = 0; i < 5; i++) g.l(7.5, 1, 3 + i * 2.2, -3, 'd'); g.e(-1, 6 + (f ? 1 : 0), 2.4, 2.4, 'yx').o(); eyes(g, 5, 6); }), { glow: 'yx' });
  reg('stonelion', F(26, 20, 2, (g, f) => { const s = f ? 1 : 0;
    g.e(15, 10, 9, 5, 'fFj').rim('fFj').r(8 - s, 13, 3, 7, 'F').r(12 + s, 13, 3, 7, 'F').r(18 - s, 13, 3, 7, 'j').r(22 + s, 13, 3, 7, 'j').e(6, 7, 5.4, 5.6, 'dDe').e(5, 8, 3.4, 3, 'fFj');
    g.l(23, 8, 26, 4 + s, 'F').e(26, 3 + s, 1.4, 1.4, 'D').o('k'); g.px(3, 7, 'i').d(1, 10, 'zz'); }), { glow: 'i' });
  reg('serpent', F(28, 14, 2, (g, f) => { const s = f ? 1 : 0; for (let x = 4; x < 27; x++) g.e(x, 8 + Math.sin(x * .4 + s * 2) * 2.4, 2.4, 2.2, 'gGv'); g.e(3, 6, 3.4, 2.8, 'gGv').p([[3, 3], [6, -1], [8, 4]], 'd').rim('gGv').o('k'); g.px(2, 5, 'E').l(0, 7, -2, 8, 'R'); for (let x = 7; x < 26; x += 3) g.px(x, 7 + Math.sin(x * .4 + s * 2) * 2.4, 'd'); }), { glow: 'E' });
  reg('idol', F(16, 24, 2, (g, f) => { g.r(2, 12, 12, 12, 'fFj').rim('fFj').e(8, 8, 6, 6, 'dDe').rim('ddD').p([[4, 4], [8, -2], [12, 4]], 'D').d(4, 16, 'j j j j').o('k'); g.e(6, 7, 1.4, 1.4, f ? 'y' : 'x').e(10, 7, 1.4, 1.4, f ? 'y' : 'x').d(6, 10, 'OOOO'); }), { glow: 'yxO' });
  // ===================================================================================== Hurricane
  reg('stormling', F(16, 20, 2, (g, f) => { const s = f ? 1 : 0; for (const [x, y, r] of [[8, 8, 6], [5, 12, 4], [11, 12, 4], [8, 4, 4]]) g.e(x, y, r, r * .8, 'lLT'); g.rim('lLT').o('k');
    g.l(8, 14, 6, 17, 'Y').l(6, 17, 9, 17, 'Y').l(9, 17, 7 - s, 20, 'Y'); g.px(6, 7, 'Y').px(10, 7, 'Y'); }), { fly: 8, glow: 'Y' });
  reg('thunderbird', F(22, 14, 2, (g, f) => { if (!f) g.p([[10, 7], [0, 0], [4, 8]], 'B').p([[12, 7], [22, 0], [18, 8]], 'C'); else g.p([[10, 7], [1, 12], [6, 8]], 'B').p([[12, 7], [21, 12], [16, 8]], 'C');
    g.e(11, 7, 4, 2.4, 'bBC').e(6, 6, 2.2, 2, 'bBC').p([[3, 6], [5, 5], [5, 7]], 'd').l(15, 7, 20, 10, 'Y').o('k'); g.px(5, 5, 'X'); }), { fly: 10, glow: 'YX' });
  reg('hailsprite', F(14, 16, 2, (g, f) => { g.p([[7, 0], [12, 5], [10, 13], [4, 13], [2, 5]], 'l').rim('XlL').l(7, 1, 7, 12, 'X').o('T'); g.px(5, 6, 'C').px(9, 6, 'C'); g.d(1, f ? 14 : 15, 'l  l  l'); }), { fly: 7, glow: 'X' });
  reg('cloudgiant', F(30, 36, 2, (g, f) => { const s = f ? 1 : 0;
    for (const [x, y, r] of [[15, 20, 11], [9, 26, 6], [21, 26, 6], [15, 10, 8], [6, 14, 5], [24, 14, 5]]) g.e(x, y + (r < 7 ? s * .5 : 0), r, r * .85, 'lLT'); g.rim('XlL');
    g.e(15, 8, 4, 3, 'T').o('k'); g.e(12, 8, 1.4, 1.4, 'Y').e(18, 8, 1.4, 1.4, 'Y').l(10, 30, 8, 34, 'Y').l(20, 30, 22, 34, 'Y'); }), { glow: 'YX' });

  // ===================================================================================== bosses
  // Somna: a sleepy god floating cross-legged on a cloud of poppies, a nightcap, a giant moon pillow, lidded eyes
  reg('boss_somna', F(38, 40, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    for (const [x, y, r] of [[19, 34, 12], [10, 32, 7], [28, 32, 7]]) g.e(x, y, r, r * .55, 'pPq'); for (let i = 0; i < 10; i++) g.e(6 + i * 2.8, 31 + (i % 3), 1.6, 1.4, 'rRQ');
    g.p([[11, 18], [27, 17], [30, 30], [8, 30]], 'P').rim('pPq').e(19, 12, 6.4, 6.6, 'mno').e(19, 6, 7, 4, 'qPq').p([[24, 5], [33, 12 + s], [30, 6]], 'q').e(33, 13 + s, 2, 2, 'c');
    g.e(30, 22, 5, 4, 'dDe').p([[30, 18], [35, 22], [30, 26], [33, 22]], 'k');   // the crescent-moon pillow
    if (!atk) g.l(12, 20, 8, 27, 'P', 1); else g.l(12, 20, 5, 12, 'P', 1).e(4, 11, 3, 3, 'bBC').d(1, 6, 'z Z z');
    g.o('k'); g.l(15, 12, 18, 12, 'q').l(21, 12, 24, 12, 'q').e(19, 15.4, 1.6, 1.2, atk ? 'z' : 'o'); }), { light: ['#c0a0ff', 40, .35] });
  // Vintus: an enormous jolly god of wine: purple-flushed, a crown of vine leaves, a toga stained red, a goblet the size of a barrel
  reg('boss_vintus', F(42, 44, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    g.r(13 - s, 34, 6, 9, 'mn').r(23 + s, 34, 6, 9, 'nn').d(12 - s, 43, 'NNNNNNN').d(23 + s, 43, 'NNNNNNN');
    g.e(21, 24, 14, 13, 'mno').rim('mno').p([[8, 16], [34, 14], [35, 36], [7, 36]], 'c').rim('chH').l(9, 17, 33, 35, 'A').e(16, 28, 3, 2, 'A').e(27, 22, 2, 1.6, 'A');
    if (!atk) { g.l(9, 20, 4, 30 + s, 'm', 1).r(-2, 26 + s, 7, 8, 'dDe').e(1.5, 26 + s, 3.4, 1.2, 'A'); } else { g.l(9, 20, 3, 10, 'm', 1).r(-3, 3, 7, 8, 'dDe').p([[-4, 3], [3, 3], [0, 9]], 'A').d(-5, 0, 'a A a'); }
    g.l(33, 20, 38, 29 - s, 'n', 1).e(38, 30 - s, 2.4, 2.4, 'mno');
    g.e(21, 9, 6.6, 6.4, 'mno').e(21, 12, 4, 2, 'A').e(21, 3.6, 8, 2.6, 'gGv').px(14, 4, 'a').px(28, 3, 'a').px(16, 2, 'A').o('k');
    g.d(18, 8, 'z  z').e(15, 10, 1.6, 1.2, 'u').e(27, 10, 1.6, 1.2, 'u').d(18, 13, s ? 'zzzz' : ' zz '); }));
  // Mareth: the sea goddess rising from a pillar of water, coral crown, long sea-green hair, a trident
  reg('boss_mareth', F(36, 52, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    g.p([[8, 51], [12, 30], [24, 30], [28, 51]], 'S').rim('sSt'); for (let y = 32; y < 51; y += 3) g.l(10 + (y % 6), y, 26 - (y % 6), y + 1, 's');
    g.p([[11, 14], [25, 13], [26, 32], [10, 32]], 'i').rim('sit').d(12, 16, 'd d d d d');
    g.e(18, 8, 5.4, 5.6, 'sit').p([[11, 4], [26, 3], [30, 30 - s], [24, 26], [25, 10]], 'I').p([[12, 3], [15, -3], [17, 2], [19, -4], [21, 2], [24, -2], [25, 3]], 'u');
    if (!atk) g.l(11, 16, 5, 26 + s, 'i', 1).l(4, 6, 4, 46, 'd').p([[1, 6], [2, 0], [4, 5], [5, -1], [6, 5], [7, 0], [8, 6]], 'D');
    else g.l(11, 16, 3, 9, 'i', 1).l(-4, 18, 14, -6, 'd').p([[11, -6], [15, -10], [16, -4]], 'D').d(-2, 14, 's  s  s');
    g.o('k'); g.px(16, 7, 'Y').px(20, 7, 'Y').l(17, 10, 19, 10, 'U'); }), { glow: 'Y', light: ['#40c0c0', 40, .35] });
  // VORRUN, THE STORM FATHER: a colossal grey-bearded god in a storm-cloud cloak, lightning crackling in one fist, eyes of white fire
  reg('boss_stormgod', F(56, 64, 3, (g, f) => { const s = f === 1 ? 1 : 0, atk = f === 2;
    for (const [x, y, r] of [[28, 56, 18], [14, 54, 9], [42, 54, 9], [28, 46, 16]]) g.e(x, y + (r < 10 ? s : 0), r, r * .5, 'lLT'); g.rim('XlL');
    g.p([[12, 18], [44, 16], [48, 48], [8, 48]], 'T').rim('LTk').p([[20, 18], [36, 17], [37, 42], [19, 42]], 'C').rim('BCk').l(28, 18, 28, 41, 'd');
    g.e(28, 10, 7.4, 7.6, 'mno').p([[20, 12], [36, 11], [34, 30], [28, 34], [22, 30]], 'l').rim('XlL').e(28, 4, 8.4, 3.6, 'lLT');   // the great beard
    for (let i = 0; i < 4; i++) g.l(23 + i * 3, 16, 22 + i * 3.2, 30, 'L');
    if (!atk) { g.l(13, 20, 6, 36 + s, 'T', 1).e(5, 37 + s, 3.6, 3.6, 'mno').l(5, 33, 2, 28, 'Y').l(2, 28, 6, 24, 'Y').l(6, 24, 3, 18, 'X'); }
    else { g.l(13, 20, 4, 6, 'T', 1).e(3, 5, 3.6, 3.6, 'mno'); g.l(3, 1, -2, -8, 'X').l(-2, -8, 4, -12, 'Y').l(4, -12, 0, -20, 'X').l(4, 1, 9, -6, 'Y').l(9, -6, 6, -12, 'X'); }
    g.l(43, 20, 50, 34 - s, 'T', 1).e(50, 35 - s, 3.4, 3.4, 'mno').o('k');
    g.e(25, 9, 1.6, 1.2, 'X').e(31, 9, 1.6, 1.2, 'X').l(22, 7, 26, 7, 'H').l(30, 7, 34, 7, 'H'); }), { glow: 'XY', light: ['#c0d0ff', 60, .45] });

  // ===================================================================================== npcs (portraits)
  // Amarelle, goddess of love: rose-gold hair, a crown of roses, a pale pink gown, heart-shaped hair ornament
  reg('npc_amarelle', F(18, 28, 2, (g, f) => { const s = f ? 1 : 0;
    g.p([[4, 11], [13, 10], [17, 27], [1, 27]], 'u').rim('cuU').l(8, 12, 8, 26, 'U').l(5, 12, 2, 18 + s, 'm', 1).l(12, 12, 14, 17, 'm', 1);
    g.e(8.5, 6, 3.6, 4, 'mno').p([[4, 3], [13, 3], [15, 18], [12, 12], [12, 5], [5, 5], [4, 14], [2, 16]], 'D').p([[5, 2], [7, 0], [9, 2], [11, 0], [13, 2]], 'U').px(9, 1, 'u').o('k');
    g.px(7, 6, 'A').px(10, 6, 'A').px(8, 8, 'U'); }), { glow: 'u' });

  // ===================================================================================== props
  // a sampan of the floating market: a long low wooden boat heaped with fruit, a vendor in a conical straw hat at the stern oar
  reg('prop_sampan', [0, 1].map(k => S(32, 18, g => { const hx = k ? 6 : 24;
    g.p([[0, 9], [32, 9], [28, 15], [4, 15]], 'F').p([[0, 9], [32, 9], [31, 11], [1, 11]], 'f').l(0, 9, -1, 7, 'F').l(32, 9, 33, 7, 'F').l(4, 14, 28, 14, 'j');
    for (let i = 0; i < 9; i++) g.e(8 + (i % 5) * 3 + (i > 4 ? 1.5 : 0), 8 - (i > 4 ? 2 : 0), 1.7, 1.5, ['x', 'g', 'R', 'd', 'u', 'Y', 'g', 'x', 'R'][i]);   // mangoes, limes, dragonfruit, bananas
    g.r(hx - 1, 3, 3, 6, 'BBC').e(hx, 2, 1.4, 1.4, 'mno').p([[hx - 5, 1], [hx, -3], [hx + 5, 1]], 'd').l(hx - 5, 1, hx + 5, 1, 'D');   // the vendor + non la
    g.l(hx + 2, 4, k ? hx - 6 : hx + 8, 16, 'j'); g.o('k'); })), { fps: 1 });
  reg('prop_fruitstall', [S(22, 18, g => { g.r(1, 9, 20, 9, 'fFj').p([[0, 9], [11, 2], [22, 9]], 'R'); g.rim('rRQ'); for (let i = 0; i < 6; i++) g.e(3 + i * 3.2, 9, 1.6, 1.4, ['x', 'g', 'R', 'd', 'x', 'u'][i]); g.o('k'); })], { r: .5 });
  reg('prop_bigpoppy', [S(12, 16, g => { g.l(6, 6, 6, 16, 'G').l(6, 11, 9, 9, 'G'); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; g.e(6 + Math.cos(a) * 2.6, 4 + Math.sin(a) * 2, 2.4, 2, 'rRQ'); } g.e(6, 4, 1.4, 1.4, 'z').o('Q'); })]);
  reg('prop_sleepstone', [S(14, 18, g => { g.p([[2, 17], [1, 6], [7, 0], [13, 5], [12, 17]], 'L').rim('lLT').e(7, 8, 3, 2.4, 'pP').l(5, 8, 9, 8, 'q').d(5, 13, 'z Z').o('k'); })], { r: .35 });
  reg('prop_whitetree', [S(26, 46, g => { g.r(11, 20, 4, 26, 'chH').rim('Xch'); for (let y = 24; y < 46; y += 5) g.l(11, y, 13, y, 'H'); g.l(13, 22, 6, 14, 'c', 1).l(13, 22, 20, 13, 'h', 1);
    for (const [x, y, r] of [[8, 11, 7], [18, 10, 7.6], [13, 5, 7], [13, 15, 6]]) g.e(x, y, r, r * .8, 'dDe'); g.rim('ddD').o('e'); g.px(10, 8, 'y').px(17, 6, 'y'); })]);
  reg('prop_groveshrine', [S(16, 18, g => { g.r(2, 8, 12, 10, 'LT').rim('lLT').p([[0, 9], [8, 2], [16, 9]], 'G').rim('gGv').r(6, 11, 4, 5, 'b').px(8, 12, 'X').o('k'); })], { glow: 'bX' });
  reg('prop_spiritlight', F(8, 10, 3, (g, f) => { g.e(4, 4 + (f === 1 ? -1 : f === 2 ? 1 : 0), 3, 3, 'XbB').px(4, 8, 'b'); }), { fly: 10, glow: 'XbB' });
  reg('prop_goldfern', [S(12, 8, g => { for (let i = 0; i < 5; i++) g.l(6, 8, 1 + i * 2.5, 1 + Math.abs(2 - i), 'D'); g.l(6, 8, 6, 2, 'd'); })]);
  reg('prop_amphora', [S(10, 16, g => { g.e(5, 9, 4.4, 5.6, 'xOj').rim('xOj').r(3, 1, 4, 3, 'xO').l(2, 2, 1, 6, 'O').l(8, 2, 9, 6, 'O').l(1, 10, 9, 10, 'z').o('k'); })], { r: .3 });
  reg('prop_grapevine', [S(14, 14, g => { g.l(7, 14, 7, 3, 'N').l(1, 3, 13, 3, 'N'); for (const [x, y] of [[3, 5], [10, 6], [6, 8]]) { g.e(x, y, 2, 2.6, 'aAw'); } g.e(3, 2, 2.4, 1.6, 'gGv').e(11, 2, 2.4, 1.6, 'gGv').o('k'); })]);
  reg('prop_wisteria', [S(14, 22, g => { for (let i = 0; i < 5; i++) { const x = 2 + i * 2.6, len = 10 + (i * 7 % 9); for (let y = 0; y < len; y++) g.px(x + Math.sin(y * .7 + i) * .6, y, y % 3 ? 'P' : 'p'); g.e(x, 0, 1.6, 1.2, 'gGv'); } g.l(0, 0, 14, 0, 'N'); })], { fly: 18 });
  reg('prop_flowerpot', [S(12, 14, g => { g.p([[2, 7], [10, 7], [9, 13], [3, 13]], 'x').rim('xOj').e(6, 4, 5, 3.6, 'gGv'); for (const [x, y, c] of [[3, 3, 'u'], [7, 2, 'p'], [9, 4, 'd'], [5, 5, 'U']]) g.px(x, y, c); g.o('k'); })], { r: .25 });
  reg('prop_stormpillar', [S(10, 30, g => { g.r(2, 4, 6, 26, 'TLk').rim('LTk'); for (let y = 6; y < 28; y += 5) g.l(3, y, 6, y + 2, 'B'); g.e(5, 3, 3.6, 3, 'bBC').o('k'); })], { r: .3, glow: 'bB' });
})();
