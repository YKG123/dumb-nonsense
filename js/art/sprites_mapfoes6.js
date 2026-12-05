// Lanternwitch — MAP RULERS for the campaign maps, batch 1 sprites (airport .. flesh). Data js/data/foes_maps6.js, text js/text/en_mapfoes.js.
// Painter: js/art/paint.js. Sprites face LEFT, light from the upper-left, 1px dark outline. Frames: 0/1 idle/walk, 2 attack.
// g.l(x0,y0,x1,y1,c,th): th is 1 (double width) or a second colour char, never a number > 1.
(function () {
  const LW = window.LW, { F } = LW.Paint;
  const R = (id, frames, pal, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal }, extra || {}));
  const cs = Math.cos, sn = Math.sin;
  const legs = (g, x, y, h, c, s) => { g.r(x, y, 3, h, c).r(x + 6, y, 3, h - s, c); };

  // THE LOST LUGGAGE: three unclaimed suitcases stacked on a baggage carousel, the middle one's zip a mouth, a tag for a tongue
  R('boss_luggage', F(56, 56, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, ty = at ? -2 : s;
    g.r(0, 48, 56, 6, 'Ggh'); for (let x = 2 + s * 2; x < 54; x += 5) g.l(x, 49, x, 52, 'h');
    g.r(4, 30, 46, 18, 'Bbv'); g.r(4, 38, 46, 1, 'v'); g.r(12, 30, 3, 18, 'v').r(38, 30, 3, 18, 'v'); g.r(12, 38, 3, 2, 'Y').r(38, 38, 3, 2, 'Y');
    g.r(10, 14 + ty, 34, 16, 'Uun');
    g.e(19, 19 + ty, 3, 3, 'W').px(18, 19 + ty, 'x').px(18, 20 + ty, 'x'); g.e(31, 19 + ty, 3, 3, 'W').px(30, 19 + ty, 'x').px(30, 20 + ty, 'x');
    if (at) { g.p([[12, 23], [42, 23], [38, 29], [16, 29]], 'm'); for (let x = 14; x < 41; x += 3) g.px(x, 23, 'W').px(x + 1, 28, 'W'); }
    else { g.l(13, 25 + ty, 41, 25 + ty, 'Y'); g.px(41, 26 + ty, 'Y'); }
    g.p([[16, 5 + ty], [36, 3 + ty], [38, 13 + ty], [18, 15 + ty]], 'r'); g.l(16, 5 + ty, 36, 3 + ty, 'R'); g.r(24, 1 + ty, 7, 2, 'm'); g.px(27, 8 + ty, 'Y');
    // the tag on its string
    const tx = at ? -3 : 0; g.l(11, 26, 6 + tx, 31, 't'); g.p([[tx, 31], [7 + tx, 29], [9 + tx, 38], [2 + tx, 40]], 'T'); g.l(2 + tx, 33, 6 + tx, 32, 't').l(3 + tx, 36, 7 + tx, 35, 't');
    g.o('k'); }), { k: '#0e0806', x: '#000000', W: '#ffffff', B: '#c88a48', b: '#8a5428', v: '#4a2a12', U: '#7aa8e0', u: '#3a68a8', n: '#1a3060',
    R: '#ff8070', r: '#c02830', m: '#601018', G: '#a0a4ac', g: '#5a5e68', h: '#2a2c34', T: '#fff0c0', t: '#b89850', Y: '#ffd860' });

  // THE GENTLE GIANT: a whale shark, navy with white polka dots, a mouth as wide as a door
  R('boss_whaleshark', F(66, 42, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, w = s ? 2 : 0;
    g.p([[52, 18], [65, 4 + w], [61, 19], [65, 36 - w], [52, 24]], 'b');
    g.p([[30, 10], [37, 1], [41, 11]], 'b'); g.p([[22, 28], [14, 39 - s], [30, 29]], 'n');
    g.e(29, 20, 26, 11, 'Bbn'); g.e(26, 25, 21, 5, 'Ww');
    for (let x = 12; x < 52; x += 4) for (let y = 12; y < 22; y += 4) if (((x + y) >> 2) & 1) g.px(x + ((y >> 2) & 1) * 2, y, 'W');
    for (let k = 0; k < 4; k++) g.l(14 + k * 2, 16, 13 + k * 2, 24, 'n');
    if (at) { g.p([[1, 15], [11, 19], [11, 25], [1, 30]], 'm'); g.l(2, 16, 10, 19, 'W').l(2, 29, 10, 25, 'W'); } else g.l(3, 22, 12, 22, 'n');
    g.px(9, 17, 'x').px(9, 16, 'W'); g.o('k'); }), { k: '#02060e', x: '#000000', W: '#e8f4ff', w: '#a8c8e0', B: '#4a78b0', b: '#2a4a80', n: '#122848', m: '#4a1830' }, { fly: 6 });

  // MADAME MINUET: a dancing-master in a bell of a gown, a tower of powdered wig, a lace fan
  R('boss_minuet', F(42, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[21, 24], [40 - s, 55], [2 + s, 55]], 'p'); g.p([[21, 24], [14, 55], [2 + s, 55]], 'P');
    for (let y = 34; y < 55; y += 7) g.l(4 + (55 - y) * .4 | 0, y + 2, 38 - (55 - y) * .4 | 0, y + 2, 'W');
    g.p([[15, 18], [27, 18], [25, 28], [17, 28]], 'q'); g.l(21, 19, 21, 27, 'W');
    g.e(21, 14, 4, 4.5, 'Ss'); g.px(19, 13, 'x').px(23, 13, 'x').px(19, 16, 'r').px(18, 15, 'x');
    g.e(21, 6, 6.5, 7, 'Wwv'); g.e(16, 11, 2.5, 3, 'Ww').e(26, 11, 2.5, 3, 'Ww'); g.px(22, 1, 'P').px(23, 0, 'P');
    // the fan: shut at her side, snapped open on the attack
    if (at) { g.l(16, 20, 6, 16, 'S'); for (let k = 0; k < 7; k++) { const a = 3.4 + k * .28; g.l(6, 16, 6 + cs(a) * 9, 16 + sn(a) * 9, k & 1 ? 'W' : 'w'); } }
    else { g.l(16, 20, 10, 30, 'S'); g.l(10, 30, 8, 36, 'w', 1); }
    g.o('k'); }), { k: '#140610', x: '#000000', W: '#fff8fc', w: '#d8c8e0', v: '#9a88a8', P: '#ff90c8', p: '#c04890', q: '#802860', S: '#ffe0d0', s: '#e0b0a0', r: '#e03050' });

  // THE LANDLORD: a squat man papered over in overdue notices, a bowler hat, a key ring the size of a hula hoop
  R('boss_landlord', F(44, 50, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    legs(g, 15, 40, 9, 'n', s); g.r(13, 47, 6, 2, 'x').r(21, 47 - s, 6, 2, 'x');
    g.e(22, 30, 13, 12, 'Ppq');
    for (const [x, y] of [[12, 22], [24, 20], [15, 33], [27, 31], [20, 38]]) { g.r(x, y, 8, 7, 'P'); g.r(x + 1, y + 1, 6, 1, 'r').r(x + 1, y + 3, 5, 1, 'q').r(x + 1, y + 5, 4, 1, 'q'); }
    g.e(22, 14, 7, 6, 'Ss'); g.l(17, 12, 20, 13, 'x').l(24, 13, 27, 12, 'x'); g.px(18, 14, 'x').px(25, 14, 'x'); g.l(19, 18, 25, 18, 'm');
    g.r(14, 8, 16, 2, 'n'); g.e(22, 6, 6, 4, 'n'); g.r(16, 7, 12, 1, 'r');
    // the key ring, held out front
    const kx = at ? 4 : 7, ky = at ? 22 : 28; g.l(12, 27, kx + 3, ky, 'S'); for (let k = 0; k < 20; k++) g.px(kx + cs(k * .314) * 5.5, ky + 5 + sn(k * .314) * 5.5, 'Y');
    for (let k = 0; k < 6; k++) { const a = k * 1.05 + (at ? .5 : 0); g.l(kx + cs(a) * 6, ky + 5 + sn(a) * 6, kx + cs(a) * 9, ky + 5 + sn(a) * 9, k & 1 ? 'Y' : 'y'); }
    g.o('k'); }), { k: '#0c0806', x: '#000000', P: '#f8f0dc', p: '#d8ccb0', q: '#8a7a60', r: '#d02828', n: '#2a2a34', S: '#f0c8a0', s: '#c89878', m: '#6a2020', Y: '#ffe070', y: '#b89030' });

  // THE OLD PIKE: the biggest fish in the lake, mottled green, a jaw full of teeth and old lures still hanging from it
  R('boss_pike', F(66, 38, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, w = s ? 2 : 0;
    g.p([[54, 17], [65, 6 + w], [62, 19], [65, 32 - w], [54, 22]], 'g');
    g.p([[40, 12], [46, 5], [50, 13]], 'g'); g.p([[42, 26], [48, 32], [50, 25]], 'g'); g.p([[22, 26], [18, 34 - s], [28, 27]], 'G');
    g.p([[2, 18], [10, 12], [30, 9], [50, 12], [57, 19], [50, 26], [30, 28], [10, 25]], 'G'); g.p([[6, 22], [30, 27], [52, 22], [30, 23]], 'Y');
    for (let x = 14; x < 52; x += 5) g.e(x, 15 + (x % 3), 1.6, 1, 'g');
    if (at) { g.p([[0, 15], [12, 18], [0, 25]], 'm'); for (let x = 1; x < 11; x += 2) g.px(x, 16 + (x >> 2), 'W').px(x, 24 - (x >> 2), 'W'); } else { g.l(2, 19, 13, 20, 'n'); for (let x = 3; x < 12; x += 3) g.px(x, 20, 'W'); }
    g.e(12, 15, 1.6, 1.6, 'Y'); g.px(11, 15, 'x');
    // old lures hanging off the jaw
    g.l(6, 21, 5, 29, 'w'); g.r(4, 29, 3, 2, 'R'); g.px(5, 31, 'w'); g.l(10, 22, 11, 31, 'w'); g.r(10, 31, 2, 3, 'Y'); g.px(11, 34, 'w');
    g.o('k'); }), { k: '#040a04', x: '#000000', W: '#ffffff', w: '#c0c8c0', G: '#80a858', g: '#4a6a30', Y: '#e8e8a0', n: '#1a2a10', m: '#6a1818', R: '#ff4040' }, { fly: 4 });

  // OLD BESSIE: the ship's first boiler, riveted rust plates, pressure gauges for eyes, a funnel hat, the firebox for a mouth
  R('boss_bessie', F(52, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(12, 50, 8, 7 - s, 'n').r(32, 50, 8, 7 + s - 1, 'n');
    g.r(6, 16, 40, 36, 'Rrm'); for (let y = 20; y < 50; y += 8) { g.r(6, y, 40, 1, 'm'); for (let x = 8; x < 46; x += 4) g.px(x, y + 2, 'R'); }
    g.r(18, 2, 16, 15, 'nnx'); g.r(16, 0, 20, 3, 'n'); g.r(19, 6, 14, 2, 'R');
    for (const x of [15, 34]) { g.e(x, 24, 5, 5, 'Ww'); g.e(x, 24, 5, 5, 'w'); g.e(x, 24, 4, 4, 'W'); g.l(x, 24, x - 3 + (at ? 0 : 1), 21 + (at ? -1 : 0), 'm'); g.px(x, 24, 'x'); }
    g.r(14, 33, 24, 13, 'n'); g.r(16, 35, 20, 9, at ? 'Y' : 'y'); g.r(18, 38, 16, 6, at ? 'W' : 'Y'); for (let x = 16; x < 36; x += 3) g.l(x, 35, x, 44, 'n');
    // pipe arms
    g.l(6, 26, 0, 34, 'g', 1); g.l(0, 34, 2, 44, 'g', 1); g.l(46, 26, 51, 36, 'g', 1); g.r(48, 36, 4, 4, 'G');
    if (at) for (let k = 0; k < 3; k++) g.e(26 - k * 4, -1 + k, 3, 2, 'W');
    g.o('k'); }), { k: '#0c0604', x: '#000000', W: '#ffffff', w: '#c8ccd0', R: '#d8784a', r: '#a04828', m: '#5a2410', n: '#2a2420', G: '#a8a8a8', g: '#6a6a6a', Y: '#ffd040', y: '#ff7020' }, { glow: 'Yy' });

  // THE MASTER CASK: a barrel three hundred years old, a brass tap for a nose, foam spilling off the top
  R('boss_cask', F(46, 54, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(10, 46, 6, 7 - s, 'w').r(28, 46, 6, 7 + s - 1, 'w');
    g.e(22, 28, 18, 20, 'Wwv'); g.r(4, 28, 36, 1, 'v'); for (let x = 9; x < 38; x += 6) g.l(x, 10, x - 1 + (x > 22 ? 2 : 0), 46, 'v');
    g.e(22, 14, 17, 2.4, 'H'); g.e(22, 42, 17, 2.4, 'H'); g.e(22, 28, 19, 2, 'H');
    g.e(15, 22, 2.6, 2.6, 'v'); g.px(15, 22, 'Y'); g.e(29, 22, 2.6, 2.6, 'v'); g.px(29, 22, 'Y');
    // the tap: a nose dripping beer
    g.r(16, 27, 12, 4, 'Y'); g.r(14, 25, 3, 8, 'y'); g.r(14, 31, 3, 3, 'Y'); if (at) g.l(15, 34, 13, 52, 'B', 1); else g.px(15, 35 + s * 2, 'B');
    g.e(22, 8, 16, 5 + s, 'F'); for (let x = 8; x < 38; x += 5) g.e(x, 6 - (x % 3), 3, 3, 'F'); g.px(12, 12, 'F').px(32, 13, 'F');
    g.o('k'); }), { k: '#0c0604', x: '#000000', W: '#c88848', w: '#8a5428', v: '#4a2810', H: '#3a3430', Y: '#ffd860', y: '#a08030', B: '#f0b030', F: '#fffcf0' });

  // THE NIGHT MANAGER: a tall man with no face, a brass name tag, a little desk lamp in one hand, a hundred room keys on the other
  R('boss_nightmanager', F(36, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(12, 42, 4, 18 - s, 'n').r(20, 42, 4, 18 + s - 1, 'n'); g.r(10, 59 - s, 6, 2, 'x').r(19, 58 + s, 6, 2, 'x');
    g.p([[9, 14], [27, 14], [26, 44], [10, 44]], 'N'); g.p([[16, 14], [20, 14], [18, 24]], 'W'); g.l(18, 17, 18, 22, 'r'); g.r(21, 20, 5, 2, 'Y');
    g.e(18, 8, 5, 6.5, 'Ss'); // no face at all
    g.r(13, 1, 10, 2, 'N');
    // lamp hand (front, left) and keys (back)
    if (at) { g.l(10, 16, 2, 8, 'N', 1); g.r(0, 4, 5, 4, 'Y'); g.p([[-1, 4], [6, 4], [4, 1], [1, 1]], 'g'); } else { g.l(10, 16, 4, 30, 'N', 1); g.r(1, 30, 5, 4, 'Y'); g.p([[0, 30], [7, 30], [5, 27], [2, 27]], 'g'); }
    g.l(27, 16, 31, 32, 'N', 1); for (let k = 0; k < 5; k++) g.l(30 + (k & 1), 33, 29 + k, 38, 'y');
    g.o('k'); }), { k: '#04040a', x: '#000000', W: '#f4f4f8', N: '#1e1c2c', n: '#141220', S: '#e8e0e8', s: '#b8a8c0', r: '#a01830', Y: '#fff0a0', y: '#d8b040', g: '#3a6a40' }, { glow: 'Y', light: ['#fff0a0', 40, .4] });

  // TODAY'S SPECIAL: a mystery casserole climbing out of its steel steam tray, olives for eyes, a ladle stuck in its back
  R('boss_casserole', F(54, 46, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, h = at ? 4 : s;
    g.r(2, 32, 50, 12, 'Ttq'); g.r(2, 32, 50, 2, 'T'); g.r(0, 34, 3, 4, 't').r(51, 34, 3, 4, 't');
    g.e(27, 24 - h, 22, 13 + h, 'Ggb'); for (const [x, y] of [[14, 22], [38, 18], [24, 30], [42, 28], [10, 30]]) g.e(x, y - h, 2.6, 2, 'b');
    for (const [x, y] of [[20, 14], [30, 26], [16, 28], [36, 12]]) g.px(x, y - h, 'P').px(x + 1, y - h, 'P');
    g.e(17, 18 - h, 3, 3, 'x'); g.px(17, 18 - h, 'r'); g.e(28, 17 - h, 3, 3, 'x'); g.px(28, 17 - h, 'r');
    if (at) { g.e(22, 26, 6, 3, 'm'); g.px(20, 25, 'T').px(24, 25, 'T'); } else g.l(18, 25 - h, 27, 26 - h, 'm');
    g.l(40, 16 - h, 50, 2, 'T', 1); g.e(50, 2, 3, 2, 'T');
    if (!at) for (let k = 0; k < 3; k++) g.px(12 + k * 12 + s, 4 - (k & 1) + s, 'W');
    g.o('k'); }), { k: '#0c0806', x: '#000000', W: '#ffffff', T: '#e8ecf0', t: '#a8b0b8', q: '#5a6068', G: '#c88850', g: '#985a30', b: '#5a3418', P: '#80d040', r: '#e04030', m: '#3a1808' });

  // THE HOUSE: a croupier whose head is a roulette wheel that never stops, a waistcoat, a pair of loaded dice
  R('boss_house', F(38, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(12, 42, 5, 16 - s, 'n').r(21, 42, 5, 16 + s - 1, 'n'); g.r(10, 57 - s, 7, 2, 'x').r(20, 56 + s, 7, 2, 'x');
    g.p([[9, 22], [29, 22], [28, 44], [10, 44]], 'W'); g.p([[11, 24], [27, 24], [26, 43], [12, 43]], 'R'); g.l(19, 24, 19, 42, 'Y'); for (let y = 28; y < 42; y += 5) g.px(18, y, 'Y');
    g.p([[15, 22], [19, 25], [23, 22], [19, 23]], 'x');
    // the wheel: red and black pockets around a green middle, turning frame by frame
    const o = f * .6; g.e(19, 11, 11, 11, 'Y');
    for (let k = 0; k < 16; k++) { const a = o + k * .3927; g.l(19 + cs(a) * 5, 11 + sn(a) * 5, 19 + cs(a) * 9.5, 11 + sn(a) * 9.5, k & 1 ? 'x' : 'r'); }
    g.e(19, 11, 4.5, 4.5, 'G'); g.l(19 - cs(o) * 4, 11 - sn(o) * 4, 19 + cs(o) * 4, 11 + sn(o) * 4, 'Y'); g.px(19 + cs(o * 3) * 7, 11 + sn(o * 3) * 7, 'W');
    // arms: the front hand throws the dice
    if (at) { g.l(10, 24, 2, 16, 'W', 1); g.r(0, 12, 4, 4, 'W').px(1, 13, 'x').px(2, 14, 'x'); } else { g.l(10, 24, 6, 36, 'W', 1); g.r(3, 36, 4, 4, 'W').px(4, 37, 'x').px(5, 38, 'x'); }
    g.l(28, 24, 32, 38, 'W', 1);
    g.o('k'); }), { k: '#06040a', x: '#101010', W: '#f4f0ec', R: '#a01828', r: '#d82030', n: '#1a1a24', Y: '#ffd860', G: '#208a40' });

  // THE TOAD PRINCE: a fat crowned toad in a red velvet cape, warts, a throat sac, and a very long tongue
  R('boss_toadprince', F(56, 48, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[26, 14], [54, 38], [46, 46], [30, 44]], 'v'); g.l(28, 16, 52, 38, 'V');
    g.e(10, 42, 6, 3, 'g').e(40, 43, 7, 3, 'g');
    g.e(26, 30, 20, 14 - s, 'Ggh'); g.e(20, 36 - s, 12, 7, 'Y');
    for (const [x, y] of [[32, 22], [38, 28], [28, 26], [42, 34], [34, 36]]) g.e(x, y - s, 1.4, 1.4, 'h');
    g.e(14, 18 - s, 5, 5, 'G'); g.e(30, 16 - s, 5, 5, 'G'); g.e(14, 18 - s, 3, 3, 'Y'); g.e(30, 16 - s, 3, 3, 'Y'); g.r(13, 17 - s, 3, 2, 'x').r(29, 15 - s, 3, 2, 'x');
    if (at) { g.p([[6, 26], [30, 26], [26, 32], [10, 32]], 'm'); g.l(8, 29, 0, 30, 'T', 1); g.e(1, 30, 2, 2, 'T'); }
    else g.l(6, 27 - s, 30, 26 - s, 'h');
    g.p([[16, 8 - s], [30, 6 - s], [29, 11 - s], [17, 12 - s]], 'C'); for (const x of [16, 21, 26, 30]) g.p([[x - 1, 9 - s], [x + 1, 9 - s], [x, 3 - s]], 'C'); g.px(23, 9 - s, 'R');
    g.o('k'); }), { k: '#040a04', x: '#000000', G: '#90c050', g: '#5a8a30', h: '#2a4a18', Y: '#f0e8a0', v: '#a01828', V: '#e04050', C: '#ffd040', R: '#40a0ff', m: '#601020', T: '#ff7090' });

  // THE CRUCIBLE: a walking smelting pot on iron legs, brimming with white-hot slag, tipped to pour on the attack
  R('boss_crucible', F(52, 56, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.l(12, 40, 6, 55 - s, 'n', 1); g.l(40, 40, 46, 55 + s - 1, 'n', 1); g.l(26, 44, 26, 55, 'n', 1);
    if (at) { g.p([[4, 10], [40, 4], [46, 40], [12, 46]], 'I'); g.p([[30, 6], [40, 4], [46, 40], [36, 42]], 'i'); g.p([[4, 10], [40, 4], [38, 8], [6, 14]], 'W'); g.l(4, 12, 0, 26, 'Y', 1); g.l(1, 26, 0, 40, 'y', 1); g.e(1, 42, 3, 2, 'y'); }
    else { g.p([[6, 8], [46, 8], [42, 44], [10, 44]], 'I'); g.p([[34, 8], [46, 8], [42, 44], [32, 44]], 'i'); g.e(26, 9, 20, 4, 'Y'); g.e(26, 9, 15, 2.6, 'W'); g.p([[4, 8], [8, 6], [9, 11]], 'Y'); }
    for (let y = 16; y < 42; y += 8) g.l(8 + (at ? -1 : 0), y, 44, y - (at ? 4 : 0), 'n');
    g.e(18, 24 - (at ? 3 : 0), 3, 2, 'Y'); g.e(32, 22 - (at ? 3 : 0), 3, 2, 'Y'); g.px(17, 24 - (at ? 3 : 0), 'W').px(31, 22 - (at ? 3 : 0), 'W');
    g.l(16, 32 - (at ? 3 : 0), 34, 30 - (at ? 3 : 0), 'y');
    g.o('k'); }), { k: '#0a0404', x: '#000000', W: '#ffffff', I: '#6a6460', i: '#3a3632', n: '#1c1a18', Y: '#ffe060', y: '#ff6020' }, { glow: 'WYy', light: ['#ff8030', 60, .5] });

  // THE CAT PHARAOH: a mummified cat king on two legs, a blue-and-gold nemes, a crook and flail, nine ankhs on the collar
  R('boss_catpharaoh', F(40, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(13, 42, 5, 15 - s, 'Wwv').r(22, 42, 5, 15 + s - 1, 'Wwv'); g.l(28, 44, 36, 34 - s, 'w', 1);
    g.p([[10, 22], [30, 22], [28, 44], [12, 44]], 'W'); g.p([[24, 22], [30, 22], [28, 44], [23, 44]], 'w'); for (let y = 25; y < 44; y += 4) g.l(10, y, 30, y + 2, 'v');
    g.e(20, 23, 11, 3, 'Y'); for (let k = 0; k < 9; k++) g.px(11 + k * 2, 24 + (k & 1), k & 1 ? 'B' : 'y');
    g.p([[8, 8], [32, 8], [34, 24], [26, 16], [14, 16], [6, 24]], 'B'); for (let k = 0; k < 6; k++) g.l(8 + k * 4, 9, 7 + k * 4 + (k > 2 ? 3 : -1), 22, 'Y');
    g.e(20, 11, 7, 6, 'Wwv'); g.p([[13, 6], [15, -2], [18, 5]], 'W').p([[22, 5], [25, -2], [27, 6]], 'W'); g.p([[14, 4], [15, 0], [17, 4]], 'R').p([[23, 4], [25, 0], [26, 4]], 'R');
    g.e(16, 10, 1.6, 1.2, 'G').e(24, 10, 1.6, 1.2, 'G'); g.px(16, 10, 'x').px(24, 10, 'x'); g.px(20, 13, 'R'); g.l(17, 15, 23, 15, 'v');
    // crook in front, flail behind
    const cx = at ? 2 : 6; g.l(11, 26, cx + 2, 30, 'Y', 1); g.l(cx, at ? 14 : 20, cx + 1, 46, 'Y'); g.p([[cx, at ? 14 : 20], [cx - 4, at ? 12 : 18], [cx - 5, at ? 15 : 21]], 'B');
    g.l(30, 26, 34, 18, 'Y'); for (let k = 0; k < 3; k++) g.l(34, 18, 36 + k, 26 + k, k & 1 ? 'B' : 'Y');
    g.o('k'); }), { k: '#0c0804', x: '#000000', W: '#f4ecd4', w: '#c8b890', v: '#7a6a48', Y: '#ffd040', y: '#c09020', B: '#2850c0', R: '#e05030', G: '#60ff80' }, { glow: 'G' });

  // THE GLOW-WORM QUEEN: a pale segmented queen hanging from the cave roof on lines of light, her tail a lantern
  R('boss_glowqueen', F(48, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, d = s * 2;
    for (const x of [10, 18, 30, 38]) g.l(x, 0, 24 + (x - 24) * .3, 14 + d, 'L');
    for (let k = 0; k < 6; k++) g.l(6 + k * 7, 0, 6 + k * 7 + (k & 1), 8 + (k % 3) * 4, 'l');
    for (let k = 0; k < 5; k++) { const y = 16 + d + k * 7, x = 24 + sn(k * .9 + f) * 3; g.e(x, y, 9 - k * .6, 4.5, 'Wwv'); g.l(x - 8 + k * .6, y + 2, x + 8 - k * .6, y + 2, 'v'); }
    const ty = 52 + d, tx = 24 + sn(4.5 + f) * 3; g.e(tx, ty, 6, 6, 'G'); g.e(tx, ty, 4, 4, 'L'); g.e(tx - 1, ty - 1, 2, 2, 'W');
    g.e(24, 12 + d, 8, 6, 'Wwv'); g.e(20, 11 + d, 2.4, 2.4, 'x').e(28, 11 + d, 2.4, 2.4, 'x'); g.px(20, 10 + d, 'L').px(28, 10 + d, 'L');
    if (at) { g.e(24, 16 + d, 3, 2, 'x'); for (let k = 0; k < 6; k++) g.l(24, 16 + d, 24 + cs(k * 1.05) * 12, 16 + d + sn(k * 1.05) * 8, 'L'); }
    for (let k = 0; k < 4; k++) g.l(17 + k * 4, 14 + d, 14 + k * 6, 18 + d, 'w');
    g.o('k'); }), { k: '#020a08', x: '#000000', W: '#f0fff8', w: '#b0d0c4', v: '#507068', L: '#60f0c0', l: '#2a8a6a', G: '#c0ffe8' }, { glow: 'LGl', light: ['#60f0c0', 60, .45], fly: 4 });

  // THE UNDERSTUDY: Azgoroth's body double -- a lanky stagehand in blacks and a cardboard crown, holding a horned mask on a stick
  R('boss_understudy', F(38, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(13, 40, 4, 18 - s, 'n').r(21, 40, 4, 18 + s - 1, 'n'); g.r(11, 57 - s, 6, 2, 'x').r(20, 56 + s, 6, 2, 'x');
    g.p([[11, 18], [27, 18], [26, 42], [12, 42]], 'N'); g.l(11, 30, 27, 30, 'n');
    g.e(19, 11, 5, 6, 'Ss'); g.px(17, 10, 'x').px(21, 10, 'x'); g.l(17, 14, 21, 14, 'x');
    g.p([[13, 6], [25, 6], [26, 1], [23, 4], [21, 0], [19, 4], [17, 0], [15, 4], [12, 1]], 'C'); g.l(13, 6, 25, 6, 'c');
    g.l(27, 20, 32, 36, 'N', 1); g.l(30, 36, 34, 40, 'S');
    // the mask on its stick: held to his face on the attack
    const mx = at ? 13 : 4, my = at ? 7 : 20; g.l(11, 22, mx + 5, my + 10, 'N', 1); g.l(mx + 5, my + 10, mx + 5, my + 22, 'c');
    g.e(mx + 5, my + 5, 6, 6, 'Rrm'); g.p([[mx, my], [mx - 3, my - 7], [mx + 3, my - 1]], 'W'); g.p([[mx + 10, my], [mx + 13, my - 7], [mx + 7, my - 1]], 'W');
    g.e(mx + 3, my + 4, 1.4, 1, 'Y').e(mx + 7, my + 4, 1.4, 1, 'Y'); g.l(mx + 2, my + 8, mx + 8, my + 8, 'm');
    g.o('k'); }), { k: '#06040a', x: '#000000', W: '#f0e8d8', N: '#1c1a26', n: '#0e0c16', S: '#e8c8b0', s: '#b89880', C: '#f0c040', c: '#a07820', R: '#e04030', r: '#a01818', m: '#400808', Y: '#ffe060' }, { glow: 'Y' });

  // THE BILGE KING: a drowned sailor-king, grey-green and bloated, barnacles for a crown, an anchor for a sceptre
  R('boss_bilgeking', F(46, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(14, 44, 6, 13 - s, 'Ggh').r(25, 44, 6, 13 + s - 1, 'Ggh');
    g.p([[10, 20], [34, 20], [38, 48], [6, 48]], 'B'); g.p([[10, 20], [20, 20], [16, 48], [6, 48]], 'b'); for (let x = 7; x < 38; x += 4) g.l(x, 46, x + 1, 50 - (x % 3), 'b');
    g.e(22, 24, 10, 3, 'Y');
    g.e(22, 13, 8, 8, 'Ggh'); g.e(18, 12, 2, 2, 'W').e(26, 12, 2, 2, 'W'); g.px(18, 12, 'x').px(26, 12, 'x'); g.l(18, 17, 26, 17, 'h'); g.px(19, 18, 'h').px(25, 18, 'h');
    for (const [x, y] of [[15, 5], [19, 3], [23, 2], [27, 3], [31, 6], [13, 9]]) { g.e(x, y, 2.2, 2.2, 'Ww'); g.px(x, y, 'h'); }
    g.e(30, 30, 1.4, 1.4, 'W').e(12, 36, 1.4, 1.4, 'W').e(32, 40, 1.4, 1.4, 'W');
    // the anchor sceptre
    const ax = at ? 3 : 6, ay = at ? 6 : 14; g.l(10, 24, ax + 1, ay + 14, 'G', 1); g.l(ax, ay, ax, ay + 30, 'I', 1); g.l(ax - 4, ay + 4, ax + 5, ay + 4, 'I');
    g.p([[ax - 6, ay + 24], [ax, ay + 31], [ax + 7, ay + 24], [ax + 5, ay + 27], [ax, ay + 29], [ax - 4, ay + 27]], 'I'); g.e(ax, ay - 2, 2, 2, 'I');
    g.o('k'); }), { k: '#040a08', x: '#000000', W: '#e8f0e0', w: '#98a898', G: '#90b0a0', g: '#5a7a6a', h: '#203830', B: '#2a4a6a', b: '#1a3048', Y: '#c8a840', I: '#5a6068' });

  // THE PENUMBRA: a black disc ringed with a burning corona, two long arms of shadow trailing under it
  R('boss_penumbra', F(60, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    const fl = at ? 4 : 2; for (let k = 0; k < 20; k++) { const a = k * .314 + f * .15, r = 20 + ((k * 7 + f * 3) % 4) + (k & 1 ? fl : 0); g.l(30 + cs(a) * 17, 24 + sn(a) * 17, 30 + cs(a) * r, 24 + sn(a) * r, k & 1 ? 'Y' : 'y'); }
    g.e(30, 24, 18, 18, 'O'); g.e(30, 24, 16, 16, 'x');
    if (at) { g.e(24, 22, 4, 1.4, 'W'); g.e(36, 22, 4, 1.4, 'W'); } else { g.l(21, 22, 27, 23, 'y'); g.l(33, 23, 39, 22, 'y'); }
    // the shadow arms under it
    for (const side of [-1, 1]) { let x = 30 + side * 8, y = 40; for (let k = 0; k < 10; k++) { const nx = x + side * (1 + sn(k * .7 + f + side) * 1.6) * (at ? 1.6 : 1), ny = y + 2; g.l(x, y, nx, ny, 'n', 1); x = nx; y = ny; } }
    g.o('k'); }), { k: '#0a0202', x: '#000000', W: '#ffffff', O: '#ff9020', Y: '#fff0a0', y: '#ff7010', n: '#1a0a14' }, { glow: 'OYyW', light: ['#ff9020', 64, .5], fly: 6 });

  // THE QUALITY INSPECTOR: a press machine on two legs, a hard hat, one camera eye, a clipboard and a big red REJECTED stamp
  R('boss_inspector', F(48, 56, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    legs(g, 16, 42, 13, 'n', s); g.r(14, 53 - s, 7, 3, 'x').r(23, 53, 7, 3, 'x');
    g.r(10, 14, 28, 30, 'Ssn'); g.r(10, 28, 28, 2, 'n'); for (let x = 12; x < 38; x += 4) g.px(x, 16, 'n').px(x, 42, 'n');
    g.r(14, 32, 20, 8, 'x'); g.r(15, 33, 18, 6, 'Y'); for (let x = 15; x < 33; x += 3) g.l(x, 33, x + 2, 38, 'x');
    g.e(24, 21, 6, 5, 'x'); g.e(24, 21, 4, 3.4, 'B'); g.e(23, 20, 1.6, 1.4, 'W'); g.px(at ? 21 : 22, 22, 'r');
    g.p([[8, 13], [40, 13], [36, 4], [12, 4]], 'Y'); g.r(6, 12, 36, 2, 'y'); g.r(22, 3, 4, 10, 'y');
    // stamp arm (front) and clipboard (back)
    const sy = at ? 46 : 34; g.l(10, 18, 4, sy - 8, 'S', 1); g.r(1, sy - 8, 6, 5, 'n'); g.r(-1, sy - 3, 10, 4, 'R'); g.r(0, sy + 1, 8, 1, 'r');
    g.l(38, 18, 44, 30, 'S', 1); g.r(40, 28, 7, 10, 'w'); g.r(41, 30, 5, 7, 'W'); g.l(42, 31, 45, 31, 'n').l(42, 33, 45, 33, 'n').l(42, 35, 44, 35, 'n'); g.r(42, 27, 3, 2, 'n');
    g.o('k'); }), { k: '#06080a', x: '#000000', W: '#ffffff', w: '#c8a070', S: '#a8b4c0', s: '#6a7684', n: '#2a3038', Y: '#ffd040', y: '#c09020', B: '#40c0ff', R: '#e02030', r: '#801018' }, { glow: 'B' });

  // THE GRAND FINALE: a pyrotechnician in a tailcoat and goggles, a rack of rockets on his back, a lit fuse in his hat
  R('boss_finale', F(42, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (let k = 0; k < 4; k++) { const x = 22 + k * 5, h = at && k < 2 ? 6 : 0; g.r(x, 6 + (k & 1) * 4 - h, 3, 14, k & 1 ? 'B' : 'R'); g.p([[x - 1, 6 + (k & 1) * 4 - h], [x + 4, 6 + (k & 1) * 4 - h], [x + 1.5, 2 + (k & 1) * 4 - h]], 'W'); g.l(x + 1, 20 + (k & 1) * 4 - h, x + 1, 24, 'y'); }
    g.r(12, 42, 5, 16 - s, 'n').r(21, 42, 5, 16 + s - 1, 'n'); g.r(10, 57 - s, 7, 2, 'x').r(20, 56 + s, 7, 2, 'x');
    g.p([[9, 20], [27, 20], [30, 46], [24, 44], [22, 40], [12, 40], [10, 44], [6, 46]], 'N'); g.p([[16, 20], [20, 20], [18, 30]], 'W'); g.px(18, 22, 'R');
    for (let y = 24; y < 38; y += 4) g.px(15, y, 'Y').px(21, y, 'Y');
    g.e(18, 13, 5, 6, 'Ss'); g.r(12, 11, 12, 3, 'G'); g.e(15, 12, 2, 1.6, 'Y').e(21, 12, 2, 1.6, 'Y'); g.l(15, 17, 21, 17, 'x'); g.l(13, 16, 13, 18, 'x');
    g.r(12, 5, 12, 2, 'N'); g.r(14, -1, 8, 7, 'N'); g.r(14, 3, 8, 1, 'R'); g.l(21, 0, 24, -4, 'y'); g.px(25, -5, 'Y').px(24, -6, 'W');
    // the lighter hand
    if (at) { g.l(10, 22, 2, 12, 'N', 1); g.r(0, 9, 3, 4, 'G'); g.px(1, 7, 'Y').px(1, 6, 'W'); } else { g.l(10, 22, 5, 34, 'N', 1); g.e(4, 35, 2, 2, 'S'); }
    g.o('k'); }), { k: '#08040a', x: '#000000', W: '#ffffff', N: '#2a1a3a', n: '#1a1024', S: '#f0c8a0', s: '#c09070', R: '#ff3050', B: '#3080ff', Y: '#ffe060', y: '#ff8020', G: '#5a6a5a' }, { glow: 'Yy' });

  // THE HEART: a huge beating heart on stumps of vein, the great vessels coming out of the top, squeezing every beat
  R('boss_heart', F(56, 54, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, k = at ? -2 : s;
    g.l(18, 44, 12, 53, 'B', 1); g.l(34, 46, 40, 53, 'R', 1); g.l(26, 46, 26, 53, 'r', 1);
    g.r(16, 2, 6, 14, 'Bbn'); g.p([[16, 4], [10, 0], [8, 4], [16, 8]], 'B'); g.r(26, 0, 8, 16, 'Rrm'); g.p([[34, 2], [44, 0], [44, 6], [34, 8]], 'R'); g.r(38, 6, 5, 10, 'Bbn');
    g.e(20, 26, 15 - k, 14 - k, 'Rrm'); g.e(34, 30, 16 - k, 16 - k, 'Rrm'); g.p([[8, 32], [48, 34], [28, 50 - k]], 'r');
    g.l(28, 14, 24, 44, 'm'); g.l(24, 30, 14, 38, 'm'); g.l(36, 18, 44, 34, 'B'); g.l(40, 26, 46, 26, 'B');
    g.e(14, 20, 4, 3, 'P');
    if (at) for (let j = 0; j < 8; j++) { const a = j * .785; g.px(28 + cs(a) * 26, 26 + sn(a) * 24, 'P'); }
    g.o('k'); }), { k: '#100204', x: '#000000', P: '#ffb0b0', R: '#e03848', r: '#a01828', m: '#500810', B: '#6080d0', b: '#3a50a0', n: '#1a2860' });
})();
