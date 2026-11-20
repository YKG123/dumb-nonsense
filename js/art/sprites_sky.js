// Lanternwitch — ACT 5 "The Sky Realm" sprites: harpies and sky things, weeping ghosts and pale demons, the ghast hive, the sky dungeon,
// Castle Flutia's poisoners, bosses, props. Painter: js/art/paint.js. Sprites face LEFT, light from the upper-left.
(function () {
  const LW = window.LW, { S, F } = LW.Paint;
  const PAL = {
    k: '#14121e', z: '#06050a', W: '#ffffff',
    a: '#b8a888', b: '#e0d0b0', c: '#f8f0e0',            // feathers / cream
    m: '#f0e8f0', n: '#b0a0b8', o: '#605068',            // pale demon / ghost skin
    s: '#c8d4e8', t: '#8090b0', T: '#404a68',            // cloud / sky stone
    i: '#e8f8ff', I: '#a8d8f8', j: '#5080b0',            // tears / cold
    r: '#ff6070', R: '#c01830', Q: '#600818',            // hive blood
    h: '#f0e0d0', H: '#c8b0a0', J: '#806860',            // honeycomb wax (pale)
    g: '#c0f070', G: '#60a030', v: '#204010',            // venom
    p: '#9a6ad8', P: '#5a3a8a', q: '#2a1a48',            // castle violet
    d: '#f0d070', D: '#b08428', e: '#5a4018',            // gold / brass
    f: '#8a6a52', F: '#5a4038', w: '#33252e',            // wood / leather
    l: '#9aa0b0', L: '#5a6070', K: '#2a2e3a',            // dungeon stone / iron
    y: '#f8ec70', Y: '#ffb040',                          // lightning / beak
    x: '#c8ffd8', X: '#fff4d0'                           // eye glints
  };
  const reg = (id, frames, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal: PAL }, extra || {}));
  const hum = (g, f, o) => {
    const s = f ? 1 : 0, L = o.leg || 'LL', Bd = o.body;
    g.r(5 - s, 16, 3, 7, L).r(9 + s, 16, 3, 7, L[1] + L[1]).d(4 - s, 22, o.shoe || 'www').d(9 + s, 22, o.shoe || 'www');
    g.p([[4, 9], [12, 8], [13, 17], [4, 17]], Bd[1]).rim(Bd);
    g.l(5, 10, o.armX !== undefined ? o.armX : 1, (o.armY || 13) + s, Bd[1], 1).l(12, 10, 14, 15, Bd[2], 1);
    g.e(7, 5.5, 3.4, 3.6, o.skin || 'mno');
  };
  const wings = (g, cx, cy, f, c1, c2, span = 9) => { if (!f) g.p([[cx - 1, cy], [cx - span, cy - 6], [cx - span + 2, cy + 1]], c1).p([[cx + 1, cy], [cx + span, cy - 6], [cx + span - 2, cy + 1]], c2);
    else g.p([[cx - 1, cy], [cx - span + 1, cy + 5], [cx - 3, cy + 2]], c1).p([[cx + 1, cy], [cx + span - 1, cy + 5], [cx + 3, cy + 2]], c2); };

  // ===================================================================================== Sky Realm
  reg('harpy', F(22, 18, 2, (g, f) => {
    wings(g, 11, 8, f, 'b', 'a', 11); g.e(11, 10, 3.4, 4.4, 'bac').rim('cba').e(10, 4.5, 2.8, 3, 'mno').p([[8, 2], [10, -1], [13, 3]], 'p');
    g.l(10, 14, 8, 17, 'Y').l(12, 14, 13, 17, 'Y').o(); g.px(9, 4, 'R').px(11, 4, 'R').px(7, 6, 'Y');
  }), { fly: 10 });
  reg('skyray', F(28, 14, 2, (g, f) => {
    g.p([[0, 7], [10, 2 + (f ? 2 : 0)], [18, 3 + (f ? 2 : 0)], [28, 8], [18, 11 - (f ? 2 : 0)], [10, 12 - (f ? 2 : 0)]], 't').rim('stT').l(18, 7, 28, 7, 'T').l(27, 7, 28, 4, 'T').o();
    g.px(5, 6, 'X').px(7, 6, 'I').l(8, 9, 15, 9, 'T').d(10, 5, 's s s');
    g.l(19, 7, 23, 5 + (f ? 4 : 0), 'y').l(23, 5 + (f ? 4 : 0), 27, 7, 'y');   // tail crackle
  }), { fly: 8, glow: 'Xy', light: ['#f8ec70', 14, .25] });
  reg('cloudling', F(20, 16, 2, (g, f) => {
    for (const [x, y, r] of [[6, 9, 5], [11, 6, 6], [15, 10, 4.4], [10, 11, 4.6]]) g.e(x, y + (f ? .5 : 0), r, r * .8, 'iIs');
    g.rim('isT').o('T'); g.px(8, 8, 'T').px(12, 8, 'T').d(9, 10, 'TT'); if (f) g.l(10, 14, 8, 17, 'y').l(8, 17, 10, 19, 'y');
  }), { fly: 7, glow: 'y' });
  reg('galecaller', F(16, 23, 2, (g, f) => { hum(g, f, { body: 'sts', leg: 'tT', skin: 'mno', armX: 0, armY: 9 }); wings(g, 8, 10, 1, 'b', 'a', 6);
    g.e(7, 2.6, 3.6, 1.4, 'IIj').o(); g.px(5, 5, 'j').px(7, 5, 'j').l(0, 9 + (f ? 1 : 0), -1, 3, 'f').e(-1, 2, 1.6, 1.6, 'iIj'); }));
  // ===================================================================================== Weeping Forest
  reg('weeper', F(14, 22, 2, (g, f) => {
    g.p([[3, 6], [11, 6], [13, 21], [9, 18 - (f ? 2 : 0)], [6, 21], [1, 18]], 'm').rim('mno').e(7, 5, 3.6, 4, 'mno').l(3, 9, 0, 14 + (f ? 1 : 0), 'n').o('o');
    g.d(5, 4, 'o o').l(5, 5, 5, 11, 'I').l(8, 5, 8, 12, 'I').d(5, 8, ' oo').px(5, 12, 'i').px(8, 13, 'i');
  }), { glow: 'iI' });
  reg('paledemon', F(18, 25, 2, (g, f) => {
    const s = f ? 1 : 0;
    g.l(6 - s, 17, 5 - s, 24, 'n', 1).l(11 + s, 17, 12 + s, 24, 'o', 1).p([[4, 8], [13, 7], [14, 18], [4, 18]], 'm').rim('mno');
    g.l(4, 9, 0, 16 + s, 'm', 1).l(0, 16 + s, -1, 19 + s, 'n').l(13, 9, 16, 16 - s, 'n', 1).e(8, 4.5, 3.6, 3.8, 'mno').p([[5, 2], [3, -2], [7, 1]], 'n').p([[9, 1], [11, -2], [11, 2]], 'o').o();
    g.px(6, 4, 'R').px(9, 4, 'R').l(6, 5, 6, 8, 'I').l(9, 5, 9, 9, 'I').d(7, 7, 'zz');
  }));
  reg('tearwisp', F(12, 16, 2, (g, f) => { g.p([[6, 0], [11, 9], [6, 15], [1, 9]], 'I').e(6, 10, 5, 5, 'iIj').o('j'); g.px(4, 9, 'j').px(7, 9, 'j').px(5 + (f ? 1 : 0), 12, 'W'); }), { fly: 8, glow: 'iIW' });
  reg('willowhusk', F(24, 30, 2, (g, f) => {
    g.r(9, 14, 6, 16, 'fFw').rim('fFw').l(9, 29, 6, 30, 'F').l(14, 29, 18, 30, 'F');
    g.e(12, 9, 11, 8, 'G').rim('gGv'); for (let x = 2; x < 23; x += 2) g.l(x, 10, x + (f ? 1 : 0), 22 + ((x * 7) % 5), x % 4 ? 'G' : 'v');
    g.o(); g.px(10, 18, 'x').px(13, 18, 'x').d(10, 21, 'www').l(10, 19, 10, 24, 'I');
  }), { glow: 'x' });
  // ===================================================================================== Ghast Hive
  reg('ghastdrone', F(16, 12, 2, (g, f) => { wings(g, 8, 5, f, 'i', 'I', 7); g.e(8, 7, 3.6, 3, 'mno').e(4.5, 7, 2, 2, 'mno').p([[10, 8], [15, 9], [11, 10]], 'R').o(); g.px(4, 6, 'r').d(3, 8, 'Q'); }), { fly: 8 });
  reg('ghast', F(28, 32, 2, (g, f) => {
    const s = f ? 1 : 0;
    g.r(8 - s, 23, 5, 9, 'no').r(15 + s, 23, 5, 9, 'oo').d(7 - s, 31, 'oooooo').d(15 + s, 31, 'oooooo');
    g.e(14, 15, 10, 9.6, 'mno').rim('mno').e(4.5, 17 + s, 3.6, 6, 'mno').e(4, 23 + s, 3, 2.6, 'mno').e(24, 17 - s, 3, 5, 'mno');
    g.e(10, 6, 5, 5.4, 'mno').o(); g.d(7, 5, 'R R').l(7, 6, 7, 11, 'R').l(10, 6, 10, 12, 'R').d(7, 9, ' zzz').d(14, 14, 'n n').d(16, 18, 'n');
  }));
  reg('hivenurse', F(16, 24, 2, (g, f) => {
    g.p([[4, 8], [12, 8], [14, 23], [2, 23]], 'h').rim('hHJ'); for (let y = 11; y < 23; y += 3) g.d(4, y, 'J J J J');
    wings(g, 8, 9, f, 'i', 'I', 7); g.e(8, 4.5, 3.4, 3.6, 'mno').r(5, 0, 6, 2, 'hHJ').o(); g.px(6, 4, 'R').px(9, 4, 'R').e(8, 15, 1.8, 1.8, 'r');
  }), { light: ['#ff8090', 18, .35] });
  reg('bloodspitter', F(20, 18, 2, (g, f) => {
    g.e(10, 11, 8.6, 6, 'mno').rim('mno').e(5, 6, 4, 4 + (f ? 1 : 0), 'mno').e(4, 7, 2, 2 + (f ? 1 : 0), 'RRQ').l(14, 15, 16, 18, 'o').l(7, 16, 6, 18, 'o').o();
    g.px(3, 4, 'z').px(6, 4, 'z').d(12, 9, 'n  n').px(4, 9 + (f ? 1 : 0), 'r');
  }));
  // ===================================================================================== Great Dungeon in the Sky
  reg('skyjailer', F(16, 24, 2, (g, f) => { hum(g, f, { body: 'lLK', leg: 'LK', skin: 'mno', armX: 0, armY: 11 }); g.r(4, 0, 7, 6, 'lLK').r(5, 3, 5, 1, 'z').o();
    g.l(0, 11 + (f ? 1 : 0), -1, 4, 'L').e(-1, 3, 1.6, 1.6, 'KLK').px(6, 3, 'y').px(8, 3, 'y').d(4, 13, 'dDd'); }), { glow: 'y' });
  reg('chainghost', F(16, 22, 2, (g, f) => {
    g.p([[3, 6], [12, 6], [15, 21], [10, 18 - (f ? 2 : 0)], [6, 21], [1, 18]], 'i').rim('WiI').e(7.5, 5, 3.6, 4, 'WiI');
    for (let k = 0; k < 6; k++) g.px(2 + k * 2, 12 + (k & 1), 'L').px(3 + k * 2, 12 + (k & 1), 'K'); g.o('j'); g.px(6, 5, 'j').px(9, 5, 'j').d(6, 8, 'jjj');
  }), { glow: 'WiI' });
  reg('windeye', F(18, 18, 2, (g, f) => {
    g.e(9, 9, 8, 8, 'lLK').rim('lLK'); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + (f ? .4 : 0); g.px(9 + Math.cos(a) * 9, 9 + Math.sin(a) * 9, 'y'); }
    g.e(8, 8.5, 4.4, 4, 'XXi').e(7, 8, 2, 2.2, 'j').px(6, 7, 'W').o();
  }), { fly: 6, glow: 'yXW' });
  reg('gargolet', F(20, 18, 2, (g, f) => {
    wings(g, 10, 6, f, 'L', 'K', 9); g.e(10, 11, 5, 5, 'lLK').rim('lLK').e(6, 7, 3.4, 3.2, 'lLK').p([[4, 4], [3, 1], [6, 3]], 'L').p([[7, 3], [9, 0], [9, 4]], 'K');
    g.l(8, 15, 6, 18, 'K').l(12, 15, 14, 18, 'K').o(); g.px(5, 7, 'y').px(7, 7, 'y').d(4, 9, 'zz');
  }), { glow: 'y' });
  // ===================================================================================== Castle Flutia
  reg('flutist', F(16, 23, 2, (g, f) => { hum(g, f, { body: 'pPq', leg: 'qq', skin: 'eDe', armX: 0, armY: 8 }); g.r(4, 1, 7, 2, 'pPq').p([[10, 1], [14, -3], [13, 2]], 'g');
    g.l(-1, 7 + (f ? 1 : 0), 6, 7 + (f ? 1 : 0), 'd').o(); g.px(5, 5, 'z').px(7, 5, 'z').d(-1, 5 + (f ? 1 : 0), f ? 'y y' : ' y'); }), { glow: 'y' });
  reg('toadguard', F(22, 22, 2, (g, f) => {
    const s = f ? 1 : 0;
    g.e(6 - s, 19, 4, 2.6, 'gGv').e(16 + s, 19, 4, 2.6, 'gGv').e(11, 12, 8.6, 7, 'gGv').rim('gGv').e(11, 14, 6, 4, 'cbb');
    g.r(4, 7, 14, 3, 'pPq').e(7, 5, 4.4, 3.4, 'gGv').e(5, 3, 1.6, 1.6, 'dDe').e(9, 3, 1.6, 1.6, 'dDe').l(19, 4, 19, 18, 'L').p([[17, 4], [19, 0], [21, 4]], 'l').o();
    g.px(5, 3, 'z').px(9, 3, 'z').d(4, 7, 'vvvvv');
  }));
  reg('plagueknight', F(26, 32, 2, (g, f) => {
    const s = f ? 1 : 0;
    g.r(7 - s, 23, 5, 9, 'pP').r(15 + s, 23, 5, 9, 'PP').d(6 - s, 31, 'qqqqqq').d(14 + s, 31, 'qqqqqq');
    g.p([[4, 9], [22, 9], [22, 24], [4, 24]], 'p').rim('pPq').r(10, 10, 6, 13, 'gG').l(13, 10, 13, 22, 'G');
    g.e(4, 13 + s, 4, 4, 'pPq').l(2, 15 + s, 0, 2, 'L').p([[-2, 3], [0, -3], [2, 3]], 'l').e(13, 5, 5, 5, 'lLK').r(8, 4, 10, 2, 'z').p([[6, 6], [1, 9], [6, 8]], 'L').o();
    g.px(10, 4, 'g').px(14, 4, 'g').d(6, 26, 'G').d(19, 27, 'G');
  }), { glow: 'g', light: ['#90e040', 18, .25] });
  reg('venomspitter', F(18, 18, 2, (g, f) => {
    g.e(10, 11, 7.6, 6, 'gGv').rim('gGv').e(5, 6, 4, 3.6, 'gGv').e(3, 7 + (f ? 1 : 0), 2, 1.4, 'v');
    for (const [x, y] of [[9, 8], [13, 10], [11, 13]]) g.e(x, y, 1.4, 1.2, 'dDe'); g.o('v'); g.px(4, 5, 'R').px(6, 5, 'R');
  }));
  reg('mosquito', F(16, 12, 2, (g, f) => { wings(g, 9, 5, f, 'i', 'I', 7); g.e(10, 7, 3.6, 2, 'KLK').e(5.5, 6, 2, 1.8, 'KLK').l(4, 6, 0, 8, 'K').l(9, 9, 7, 12, 'K').l(12, 9, 13, 12, 'K').o(); g.e(13, 7, 2, 1.6, 'rRQ').px(5, 5, 'r'); }), { fly: 9 });

  // ===================================================================================== bosses
  // The Ghast Mother: an enormous pale demon queen hanging in a cradle of comb, weeping red, many arms
  // ghast egg (the Ghast Mother's brood): a waxy weeping sac with something curled inside. Hatches if left alone.
  reg('ghast_egg', F(14, 16, 2, (g, f) => {
    g.e(7, 9, 6, 6.6 + (f ? .4 : 0), 'chH').rim('chH').e(7, 9.5, 3.4, 3.8, 'nno').px(6, 8, 'R').px(8, 9, 'r').o();
    g.px(3, 6, 'i').px(4, 7, 'I').px(10, 12, 'i');
  }), { glow: 'r' });
  reg('boss_ghastmother', F(56, 58, 3, (g, f) => {
    const s = f === 1 ? 1 : 0, atk = f === 2;
    g.p([[8, 57], [12, 30], [44, 30], [48, 57]], 'H').rim('hHJ'); for (let y = 33; y < 57; y += 5) for (let x = 13 + (y % 2) * 3; x < 45; x += 6) g.e(x, y, 2.2, 1.8, 'RRQ');
    g.e(28, 26, 13, 12, 'mno').rim('mno').e(28, 12, 9, 9, 'mno');
    const arms = atk ? [[-1, 8], [57, 8], [3, 30], [53, 30]] : [[4, 34 + s], [52, 34 - s], [8, 44], [48, 44]];
    for (const [hx, hy] of arms) { const sx = hx < 28 ? 18 : 38; g.l(sx, 24, hx, hy, 'n', 1).e(hx, hy, 2.6, 2.2, 'mno'); }
    g.p([[20, 6], [18, -2], [24, 4]], 'n').p([[32, 4], [38, -2], [36, 6]], 'o').o();
    g.d(23, 11, 'RR  RR').l(24, 12, 23, 22, 'R').l(31, 12, 32, 22, 'R').l(25, 12, 25, 18, 'Q').d(25, 16, 'zzzzz').d(24, 17, 'zRRRRz').px(27, 19, 'r');
  }), { light: ['#ff6070', 40, .35] });
  // The Windwarden: armoured jailer with a ring of keys, cape whipping, a halberd crackling
  reg('windwarden', F(30, 40, 3, (g, f) => {
    const s = f === 1 ? 1 : 0, atk = f === 2;
    g.p([[8, 12], [22, 12], [29, 38 - s], [1, 38 + s]], 's').rim('isT');
    g.r(9 - s, 28, 5, 12, 'lL').r(16 + s, 28, 5, 12, 'LK').p([[7, 12], [23, 12], [22, 29], [8, 29]], 'l').rim('lLK').d(9, 20, 'dDdDdDdDdDdD');
    g.e(15, 7, 5.6, 5.6, 'lLK').r(11, 6, 8, 2, 'z').p([[15, 1], [17, -3], [19, 2]], 'I');
    if (!atk) g.l(7, 14, 3, 26 + s, 'l', 1).l(3, 2, 3, 38, 'f').p([[0, 5], [3, -2], [6, 5]], 's');
    else g.l(7, 14, 1, 8, 'l', 1).l(-3, 14, 9, -4, 'f').p([[7, -5], [11, -6], [9, -1]], 's').d(5, -3, 'y y').d(1, 2, 'y');
    g.e(23, 24, 2.4, 2.4, 'dDe').o(); g.px(12, 6, 'y').px(17, 6, 'y');
  }), { glow: 'y', light: ['#f8ec70', 26, .3] });
  // Baron Flutia: a plump, perfumed nobleman in violet and gold, a jewelled flute, a cloud of green around him
  reg('boss_flutia', F(32, 42, 3, (g, f) => {
    const s = f === 1 ? 1 : 0, atk = f === 2;
    g.r(10 - s, 32, 5, 10, 'qq').r(17 + s, 32, 5, 10, 'qq').d(9 - s, 41, 'wwwwww').d(17 + s, 41, 'wwwwww');
    g.e(16, 23, 11, 11, 'pPq').rim('pPq').p([[14, 13], [18, 13], [17, 33], [15, 33]], 'd').rim('dDe').d(11, 31, 'dDdDdDdDdD');
    g.e(16, 9, 5.4, 5.6, 'eDe').e(16, 4, 7, 2.6, 'pPq').p([[13, 2], [17, -4], [16, 2]], 'g').r(10, 11, 12, 3, 'c').o();
    if (!atk) g.l(7, 19, 3, 26 + s, 'p', 1).l(1, 22 + s, 9, 22 + s, 'd'); else g.l(7, 19, 3, 12, 'p', 1).l(-1, 10, 7, 10, 'd').d(-2, 6, 'y g y').d(0, 3, 'G y').px(-1, 9, 'y');
    g.px(14, 9, 'z').px(18, 9, 'z').d(15, 12, 'RR').px(25, 18, 'g').px(27, 25, 'G').px(4, 30, 'g');
  }), { light: ['#90e040', 30, .3] });

  // ===================================================================================== props
  reg('prop_cloud', [S(30, 12, g => { for (const [x, y, r] of [[7, 7, 6], [15, 5, 7], [23, 7, 6], [15, 8, 6]]) g.e(x, y, r, r * .6, 'isT'); g.rim('isT'); })]);
  reg('prop_skyflower', [S(10, 9, g => { g.l(5, 8, 5, 3, 'G').e(3, 3, 2, 1.6, 'd').e(7, 2, 2, 1.6, 'c').e(5, 1, 1.6, 1.4, 'p').px(5, 2, 'd'); })]);
  reg('prop_crystalspire', [S(12, 26, g => { g.p([[6, 0], [10, 8], [9, 25], [3, 25], [2, 8]], 'I').rim('iIj').l(6, 1, 6, 24, 'i').o('j'); })], { r: .35, light: ['#a8d8f8', 30, .4] });
  // procedural weeping willow: a drooping dome of hanging strands (baked on walls, like the gloamwood pines)
  const willow = seed => { const w = 34, h = 44, c = LW.mk(w, h), g = c.getContext('2d'), P = ['#0a140e', '#122016', '#1c3020', '#28422a', '#385632', '#4c6c3e'];
    g.fillStyle = '#2a1e18'; g.fillRect(16, h - 14, 3, 14); g.fillStyle = '#3a2c22'; g.fillRect(16, h - 14, 1, 14);
    for (let x = 1; x < w - 1; x++) { const dx = (x - w / 2) / (w / 2), top = Math.round(4 + dx * dx * 12 + LW.hash(seed, x) * 2), len = Math.round(20 + LW.hash(x, seed + 3) * 12 - Math.abs(dx) * 6);
      for (let y = top; y < Math.min(h - 4, top + len); y++) { const s = .7 - dx * .3 - (y - top) / len * .45 + (LW.hash(seed * 7 + x, y) - .5) * .3; g.fillStyle = P[Math.max(0, Math.min(5, Math.round(s * 5)))]; g.fillRect(x, y, 1, 1); } }
    return c; };
  [1, 2].forEach(s => LW.Sprites.regCanvas('prop_willow' + s, willow(s)));
  reg('prop_weepstone', [S(14, 18, g => { g.e(7, 10, 7, 8, 'mno').rim('mno').o('o'); g.d(4, 8, 'o  o').l(4, 9, 4, 16, 'I').l(7, 9, 8, 17, 'I').d(5, 13, 'oo'); })], { r: .4 });
  reg('prop_comb', [S(20, 18, g => { for (const [x, y] of [[4, 4], [11, 4], [7.5, 9], [14.5, 9], [4, 14], [11, 14], [18, 4], [18, 14]]) g.e(x, y, 3.6, 3.2, 'hHJ').e(x, y, 2, 1.6, 'RRQ'); g.o('J'); })], { r: .5 });
  reg('prop_bloodcell', [S(12, 10, g => { g.e(6, 5, 6, 4.6, 'hHJ').e(6, 5, 4, 3, 'rRQ').px(4, 4, 'W'); g.o('J'); })]);
  reg('prop_chains', [S(8, 22, g => { for (let y = 0; y < 22; y += 3) g.e(4 + (y % 6 ? 1 : 0), y + 1, 1.6, 1.4, 'lLK'); })]);
  reg('prop_cellbars', [S(20, 24, g => { g.r(0, 0, 20, 3, 'lLK').r(0, 21, 20, 3, 'lLK'); for (let x = 1; x < 20; x += 3) g.l(x, 3, x, 21, 'L'); g.o(); })], { r: .55 });
  reg('prop_banner_green', [S(10, 30, g => { g.l(5, 0, 5, 3, 'D').r(0, 3, 10, 22, 'gGv').p([[0, 25], [5, 30], [10, 25]], 'G').rim('gGv').o(); g.e(5, 13, 2.4, 3, 'd'); })]);
  reg('prop_cauldron', [S(16, 14, g => { g.e(8, 9, 8, 5, 'KLK').rim('lLK').e(8, 5, 7, 2, 'gGv').l(2, 13, 1, 14, 'K').l(14, 13, 15, 14, 'K').o(); g.px(6, 4, 'x').px(10, 5, 'x'); })], { r: .45, light: ['#90e040', 26, .45] });
  reg('prop_topiary', [S(14, 22, g => { g.r(4, 17, 6, 5, 'fFw').e(7, 10, 6, 7, 'gGv').rim('gGv').e(7, 3, 3, 3, 'gGv').o('v'); g.d(4, 9, 'd   d'); })], { r: .4 });
})();
