// Lanternwitch — MAP RULERS for the campaign maps, batch 3 sprites (jongai .. reactor). Data js/data/foes_maps8.js, text js/text/en_mapfoes.js.
// Painter: js/art/paint.js. Sprites face LEFT, light from the upper-left, 1px dark outline. Frames: 0/1 idle/walk, 2 attack.
// g.p fills ONE colour char (shade codes are for g.e / g.r). g.l's 6th arg: 1 = double width, or a second colour char.
(function () {
  const LW = window.LW, { F } = LW.Paint;
  const R = (id, frames, pal, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal }, extra || {}));
  const cs = Math.cos, sn = Math.sin;

  // THE CAMP COUNSELLOR: a huge brown spider in a counsellor's cap, a whistle on a lanyard, a clipboard in one leg
  R('boss_counsellor', F(60, 46, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) { const x0 = 30 + sd * 6, y0 = 24 + k * 2, kx = 30 + sd * (16 + k * 3), ky = 12 + k * 4 - ((k + s) & 1) * 2, fx = 30 + sd * (22 + k * 2), fy = 44 - (k & 1); g.l(x0, y0, kx, ky, 'B'); g.l(kx, ky, fx, fy, 'B'); }
    g.e(36, 26, 11, 9, 'Bbv'); g.e(22, 24, 8, 7, 'Bbv'); g.r(30, 24, 10, 1, 'Y');
    for (let k = 0; k < 4; k++) g.px(16 + k * 2, 22 + (k & 1), 'R'); g.e(17, 25, 1.4, 1.4, 'R').e(20, 26, 1.4, 1.4, 'R');
    g.p([[14, 18], [28, 18], [26, 14], [16, 14]], 'G'); g.r(10, 17, 8, 2, 'G'); g.r(18, 14, 8, 1, 'W');
    g.l(18, 28, 22, 32, 'W'); g.r(22, 32, 3, 2, 'I');
    const cx = at ? 2 : 6; g.r(cx, at ? 14 : 20, 7, 9, 'w'); g.r(cx + 1, at ? 16 : 22, 5, 6, 'W'); g.l(cx + 2, at ? 18 : 24, cx + 5, at ? 18 : 24, 'v');
    if (at) { g.l(14, 22, 8, 16, 'B'); }
    g.o('k'); }), { k: '#0a0604', x: '#000000', W: '#ffffff', B: '#8a6a48', b: '#5a4028', v: '#2a1c10', R: '#ff3030', G: '#2a8a40', Y: '#ffd040', I: '#c8ccd4', w: '#c8a070' });

  // THE SPIN CYCLE: a washing machine on stubby legs, a porthole eye full of churning socks, a control dial for a nose
  R('boss_spincycle', F(48, 54, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, j = at ? (f & 1) : s;
    g.r(10, 48, 6, 6 - s, 'n').r(32, 48, 6, 6 + s - 1, 'n');
    g.r(4 + j, 4, 40, 45, 'Wwv'); g.r(4 + j, 4, 40, 9, 'w'); g.r(6 + j, 6, 10, 4, 'x'); g.r(7 + j, 7, 8, 2, 'G'); g.e(24 + j, 8, 2.6, 2.6, 'I'); g.e(32 + j, 8, 2.6, 2.6, 'I'); g.px(24 + j, 7, 'x').px(32 + j, 9, 'x');
    g.e(24 + j, 30, 15, 15, 'I'); g.e(24 + j, 30, 12, 12, 'U');
    const o = f * 1.3; for (let k = 0; k < 5; k++) { const a = o + k * 1.257, x = 24 + j + cs(a) * 7, y = 30 + sn(a) * 7; g.e(x, y, 2.6, 1.6, ['R', 'Y', 'P', 'G', 'W'][k]); }
    g.e(24 + j, 30, 3, 3, 'u'); g.e(20 + j, 26, 2, 4, 'S');
    if (at) for (let k = 0; k < 4; k++) g.e(10 + k * 8, 2 - (k & 1), 3, 2, 'S');
    g.o('k'); }), { k: '#04060a', x: '#101014', W: '#f4f6f8', w: '#c8ccd4', v: '#7a808a', n: '#3a3e48', I: '#a8b0bc', U: '#3a78c0', u: '#a0d0ff', S: '#ffffff', G: '#60ff90',
    R: '#ff4050', Y: '#ffe040', P: '#ff90c0' });

  // THE LATE FEE: a stooped librarian made of overdue slips, a date stamp for a hand, half-moon glasses on a chain
  R('boss_latefee', F(42, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(14, 46, 4, 10 - s, 'n').r(22, 46, 4, 10 + s - 1, 'n'); g.r(12, 55 - s, 7, 2, 'x').r(21, 54 + s, 7, 2, 'x');
    g.p([[8, 22], [30, 18], [34, 48], [6, 48]], 'C'); g.p([[8, 22], [16, 20], [14, 48], [6, 48]], 'c');
    for (const [x, y] of [[18, 26], [24, 32], [12, 36], [22, 42]]) { g.r(x, y, 8, 5, 'P'); g.r(x + 1, y + 1, 5, 1, 'r').r(x + 1, y + 3, 6, 1, 'p'); }
    g.e(16, 13, 6, 7, 'Ss'); g.e(16, 7, 6, 3, 'G'); g.e(19, 4, 3, 3, 'G'); g.l(10, 13, 22, 13, 'Y'); g.e(13, 14, 2, 1.4, 'W').e(19, 14, 2, 1.4, 'W'); g.px(13, 14, 'x').px(19, 14, 'x'); g.l(10, 14, 10, 22, 'Y');
    g.l(14, 18, 18, 18, 's');
    // the date-stamp hand
    const hy = at ? 34 : 28; g.l(10, 24, 4, hy, 'C', 1); g.r(0, hy, 8, 4, 'n'); g.r(-1, hy + 4, 10, 3, 'R');
    g.r(30, 40, 10, 12, 'w'); for (let k = 0; k < 4; k++) g.r(31 + k * 2, 34 - (k & 1) * 2, 2, 6 + (k & 1) * 2, ['R', 'U', 'G', 'Y'][k]);
    g.o('k'); }), { k: '#06040a', x: '#000000', W: '#ffffff', C: '#5a4a6a', c: '#3a2e48', n: '#1c1824', P: '#f8f0dc', p: '#8a7a60', r: '#d02828', S: '#e8d0c0', s: '#b09888', G: '#c8c8d0', Y: '#ffd040',
    R: '#c02030', U: '#3060c0', w: '#6a4a28' });

  // THE TAXIDERMIST: a hunter in a fur coat stitched from his trophies, a stag's head mounted on his shoulder, a hooked line
  R('boss_taxidermist', F(46, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(15, 46, 5, 12 - s, 'n').r(24, 46, 5, 12 + s - 1, 'n'); g.r(13, 57 - s, 8, 2, 'x').r(23, 56 + s, 8, 2, 'x');
    g.p([[10, 18], [34, 18], [37, 48], [7, 48]], 'F'); for (const [x, y, c] of [[14, 26, 'f'], [26, 30, 'G'], [18, 40, 'f'], [30, 42, 'G']]) g.e(x, y, 4, 3, c); for (let y = 20; y < 48; y += 3) g.px(22 + (y & 1), y, 'W');
    g.e(22, 11, 6, 7, 'Ss'); g.r(15, 6, 14, 3, 'R'); g.r(13, 8, 18, 2, 'R'); g.px(19, 11, 'x').px(25, 11, 'x'); g.l(18, 15, 26, 15, 'h'); g.l(17, 16, 27, 16, 'h');
    g.e(36, 14, 4, 4, 'f'); g.l(34, 10, 30, 2, 'Y'); g.l(38, 10, 42, 2, 'Y'); g.l(31, 5, 28, 4, 'Y'); g.l(41, 5, 44, 4, 'Y'); g.px(35, 14, 'I');
    // the line and hook
    const hx = at ? 0 : 6, hy = at ? 18 : 34; g.l(10, 22, hx + 4, hy - 4, 'F', 1); g.l(hx + 4, hy - 4, hx, hy + 6, 'I'); g.l(hx, hy + 6, hx + 3, hy + 9, 'I'); g.l(hx + 3, hy + 9, hx + 5, hy + 6, 'I');
    g.o('k'); }), { k: '#0a0604', x: '#000000', W: '#f4ecd8', F: '#a08060', f: '#6a4a30', G: '#d8c090', n: '#2a2420', S: '#e8c8a8', s: '#b89070', h: '#7a5a3a', R: '#c03020', Y: '#e8dcc0', I: '#c8ccd4' });

  // THE GUARDSWOLF: a wolf of the royal guard, a towering bearskin hat, a red coat with gold buttons, a musket with a bayonet
  R('boss_guardswolf', F(40, 64, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(13, 48, 5, 13 - s, 'n').r(22, 48, 5, 13 + s - 1, 'n'); g.r(11, 60 - s, 8, 3, 'x').r(21, 59 + s, 8, 3, 'x'); g.r(13, 48, 5, 2, 'R').r(22, 48, 5, 2, 'R');
    g.p([[10, 26], [30, 26], [30, 50], [10, 50]], 'R'); g.r(10, 26, 20, 2, 'Y'); g.r(10, 44, 20, 3, 'W'); for (let y = 30; y < 44; y += 4) g.px(20, y, 'Y'); g.l(10, 28, 29, 43, 'W');
    g.e(20, 22, 6, 6, 'Gg'); g.p([[14, 22], [6, 24], [14, 26]], 'G'); g.px(6, 24, 'x'); g.px(16, 20, 'Y'); g.l(10, 25, 14, 25, 'g');
    g.e(20, 9, 9, 11, 'Hh'); g.r(11, 17, 18, 2, 'h'); g.l(13, 18, 11, 24, 'Y');
    // the musket
    if (at) { g.l(10, 30, 2, 32, 'R', 1); g.l(0, 30, 24, 33, 'w', 1); g.l(-2, 30, 2, 30, 'I'); g.px(-3, 30, 'W'); }
    else { g.l(30, 30, 34, 40, 'R', 1); g.l(33, 6, 34, 52, 'w', 1); g.l(33, 0, 33, 6, 'I'); }
    g.o('k'); }), { k: '#0a0404', x: '#000000', W: '#ffffff', R: '#d02028', n: '#1c1a24', Y: '#ffd040', G: '#8a8a90', g: '#5a5a60', H: '#2a2228', h: '#141014', w: '#6a4020', I: '#d8dce4' });

  // THE MASCOT: the food court's giant hot-dog mascot, a fixed grin, mustard zigzag, oven-mitt hands, sneakers
  R('boss_mascot', F(46, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(14, 52, 5, 7 - s, 'n').r(26, 52, 5, 7 + s - 1, 'n'); g.r(11, 58 - s, 9, 3, 'W').r(25, 57 + s, 9, 3, 'W');
    g.e(22, 30, 16, 22, 'Bbv'); g.e(22, 30, 9, 24, 'Ddq');
    for (let y = 10; y < 52; y += 5) g.l(17, y, 27, y + 2, 'Y').l(27, y + 2, 17, y + 4, 'Y');
    g.e(17, 18, 3, 3, 'W').e(27, 18, 3, 3, 'W'); g.px(16, 18, 'x').px(26, 18, 'x'); g.p([[15, 24], [29, 24], [26, 29], [18, 29]], 'm'); g.l(16, 24, 28, 24, 'W');
    // oven-mitt hands: out wide for the hug on the attack
    if (at) { g.l(8, 30, -1, 22, 'B', 1); g.e(0, 21, 4, 4, 'R'); g.l(36, 30, 46, 22, 'B', 1); g.e(45, 21, 4, 4, 'R'); }
    else { g.l(8, 30, 2, 40, 'B', 1); g.e(2, 42, 4, 4, 'R'); g.l(36, 30, 42, 40, 'B', 1); g.e(42, 42, 4, 4, 'R'); }
    g.o('k'); }), { k: '#0a0604', x: '#000000', W: '#ffffff', B: '#f0c070', b: '#c89040', v: '#7a5020', D: '#e85040', d: '#b02818', q: '#601008', Y: '#ffe020', m: '#5a0810', R: '#ff4050', n: '#2a2a34' });

  // THE LADY OF THE HOUSE: a cat-eared dowager in lace and a ruff, a silver service bell, a teacup that never empties
  R('boss_ladyhouse', F(42, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[20, 22], [40 - s, 57], [2 + s, 57]], 'P'); g.p([[20, 22], [13, 57], [2 + s, 57]], 'p'); for (let y = 36; y < 57; y += 7) g.l(5 + (57 - y) * .4 | 0, y, 36 - (57 - y) * .4 | 0, y, 'W');
    g.e(20, 22, 9, 3, 'W'); for (let k = 0; k < 8; k++) g.px(12 + k * 2, 23 + (k & 1), 'w');
    g.e(20, 14, 6, 6, 'Ss'); g.p([[14, 10], [14, 2], [18, 8]], 'S').p([[22, 8], [26, 2], [26, 10]], 'S'); g.px(15, 6, 'P').px(25, 6, 'P');
    g.e(17, 14, 1.6, 1.2, 'G').e(23, 14, 1.6, 1.2, 'G'); g.px(17, 14, 'x').px(23, 14, 'x'); g.px(20, 17, 'P'); g.l(12, 16, 8, 15, 'w').l(28, 16, 32, 15, 'w');
    g.r(15, 7, 10, 2, 'G');
    // the service bell, rung on the attack
    if (at) { g.l(12, 26, 6, 16, 'P', 1); g.l(6, 16, 6, 12, 'I'); g.p([[1, 14], [11, 14], [9, 8], [3, 8]], 'I'); g.px(6, 6, 'I'); g.r(0, 15, 12, 1, 'i'); }
    else { g.l(12, 26, 8, 34, 'P', 1); g.p([[3, 36], [11, 36], [9, 30], [5, 30]], 'I'); g.px(7, 29, 'I'); }
    g.l(28, 26, 32, 34, 'P', 1); g.r(31, 33, 6, 4, 'W'); g.r(30, 37, 8, 1, 'w'); g.px(37, 34, 'W');
    g.o('k'); }), { k: '#0a0608', x: '#000000', W: '#ffffff', w: '#c8c0d0', P: '#9a70b0', p: '#6a4880', S: '#f0e8e8', s: '#c8b8c0', G: '#ffd040', I: '#d8dce4', i: '#8a909a' });

  // THE BIG DRILL: a kobold foreman in goggles and a headlamp, riding a steam drill as big as a cart
  R('boss_bigdrill', F(64, 50, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, o = f * 3;
    g.e(20, 44, 6, 5, 'x'); g.e(46, 44 + s, 6, 5, 'x'); g.e(20, 44, 3, 2.4, 'I'); g.e(46, 44 + s, 3, 2.4, 'I');
    g.r(14, 26, 44, 16, 'Rrm'); g.r(14, 26, 44, 2, 'Y'); for (let x = 18; x < 56; x += 6) g.px(x, 30, 'r');
    g.r(48, 14, 6, 13, 'n'); g.e(51, 12 - s, 4, 3, 'D'); g.e(53, 8 - s * 2, 3, 2, 'D');
    // the drill bit: a cone of iron with a turning thread
    const tip = at ? -4 : 0; g.p([[14, 24], [14, 44], [tip, 34]], 'I'); for (let k = 0; k < 5; k++) { const x = 13 - k * 3 + (o % 3); g.l(x, 26 + k * 1.6, x - 1, 42 - k * 1.6, 'i'); }
    g.e(36, 18, 6, 6, 'K'); g.p([[30, 20], [24, 22], [30, 24]], 'K'); g.r(30, 15, 12, 3, 'n'); g.e(32, 16, 2, 2, 'B').e(38, 16, 2, 2, 'B'); g.r(32, 10, 9, 4, 'Y'); g.e(36, 10, 2, 1.6, 'W');
    g.l(30, 22, 24, 26, 'K');
    g.o('k'); }), { k: '#0a0604', x: '#101010', W: '#ffffff', R: '#e8a020', r: '#a06810', m: '#5a3808', Y: '#ffe060', I: '#b8bcc4', i: '#6a6e78', n: '#3a3a40', D: '#e8e8e8', K: '#c07a40', B: '#80d0ff' }, { glow: 'W' });

  // THE SKATER: a pale figure skater in a frozen tutu, arms out, hair in a bun, blades flashing
  R('boss_skater', F(40, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    if (at) { g.l(20, 36, 20, 52, 'S', 1); g.l(20, 38, 36, 30, 'S', 1); g.l(14, 54, 26, 54, 'I'); g.l(32, 32, 38, 24, 'I'); }
    else { g.l(17, 36, 15 - s, 52, 'S', 1); g.l(23, 36, 25 + s, 52, 'S', 1); g.l(10 - s, 54, 20 - s, 54, 'I'); g.l(21 + s, 54, 31 + s, 54, 'I'); }
    g.e(20, 34, 14, 4, 'Ccu'); for (let k = 0; k < 7; k++) g.px(8 + k * 4, 36 + (k & 1), 'W');
    g.p([[15, 18], [25, 18], [23, 32], [17, 32]], 'C'); g.l(20, 19, 20, 31, 'W');
    const ar = at ? -6 : 0; g.l(15, 20, 2, 16 + ar, 'S'); g.l(25, 20, 38, 16 + ar, 'S');
    g.e(20, 12, 4, 5, 'Ss'); g.e(20, 6, 3.4, 3, 'H'); g.e(20, 3, 2.4, 2, 'H'); g.px(18, 12, 'x').px(22, 12, 'x'); g.px(20, 15, 'P');
    for (let k = 0; k < 4; k++) g.px(16 + k * 3, 8, 'W');
    g.o('k'); }), { k: '#060a10', x: '#000000', W: '#ffffff', C: '#c0f0ff', c: '#80c8f0', u: '#4a88b8', S: '#f4f0f8', s: '#c8c0d8', H: '#e8e8f8', P: '#ff90a8', I: '#e0f8ff' }, { glow: 'I' });

  // THE BELL ABBOT: an old abbot hauling the monastery's great bell on his back, a censer of embers swinging on a chain
  R('boss_bellabbot', F(52, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[30, 6], [48, 6], [52, 40], [26, 40]], 'B'); g.p([[30, 6], [38, 6], [34, 40], [26, 40]], 'b'); g.e(39, 6, 9, 3, 'B'); g.r(26, 38, 26, 3, 'b'); g.e(39, 42, 3, 3, 'b');
    g.p([[10, 20], [30, 20], [34, 56], [6, 56]], 'R'); g.p([[10, 20], [18, 20], [14, 56], [6, 56]], 'r'); g.l(12, 22, 34, 14, 'w'); g.l(20, 30, 32, 26, 'w');
    g.e(18, 13, 6, 7, 'Ss'); g.e(18, 9, 6, 3, 'r'); g.px(15, 13, 'x').px(21, 13, 'x'); g.e(18, 18, 4, 3, 'W'); g.l(16, 16, 20, 16, 's');
    // the censer
    const a = at ? -1 : .3 + s * .3, cx = 10 + cs(a + 1.6) * 12, cy = 26 + sn(a + 1.6) * 12; g.l(10, 26, cx, cy, 'I'); g.e(cx, cy + 2, 3, 3, 'I'); g.e(cx, cy + 2, 1.6, 1.6, 'O'); g.px(cx, cy - 1, 'O').px(cx - 1, cy - 3, 'Y');
    g.o('k'); }), { k: '#0a0604', x: '#000000', W: '#f0f0f0', B: '#d8a840', b: '#9a7020', R: '#8a5030', r: '#5a3018', w: '#3a2010', S: '#e8c8a8', s: '#b09070', I: '#9aa0a8', O: '#ff8030', Y: '#ffe060' }, { glow: 'OY' });

  // THE PLINTH: a stone statue of a forgotten dignitary, stepped down off his plinth, still holding the plaque, pigeons on his head
  R('boss_plinth', F(48, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(14, 48, 7, 13 - s, 'Ssv').r(27, 48, 7, 13 + s - 1, 'Ssv');
    g.p([[10, 20], [38, 20], [40, 50], [8, 50]], 'S'); g.p([[10, 20], [20, 20], [16, 50], [8, 50]], 's'); for (let y = 24; y < 48; y += 6) g.l(20, y, 30, y + 3, 's');
    g.e(24, 12, 7, 8, 'Ssv'); g.px(21, 11, 'v').px(27, 11, 'v'); g.l(21, 16, 27, 16, 'v'); g.e(24, 5, 7, 3, 's');
    g.e(20, 2, 3, 2, 'G'); g.px(18, 1, 'x'); g.e(29, 3, 2.6, 2, 'G');
    // the plaque: held up / swung down
    const py = at ? 6 : 26; g.l(10, 24, 6, py + 4, 'S', 1); g.r(-1, py, 14, 9, 'Y'); g.r(0, py + 1, 12, 7, 'y'); g.l(2, py + 3, 9, py + 3, 'Y').l(2, py + 5, 7, py + 5, 'Y');
    g.l(38, 24, 42, 40, 'S', 1);
    g.o('k'); }), { k: '#08080a', x: '#000000', S: '#c8c4b8', s: '#9a968a', v: '#5a564c', Y: '#e8c050', y: '#a08030', G: '#8a8aa0' });

  // THE MIDDLE MANAGER: short sleeves, a tie, a lanyard, a mug: WORLD'S OKAYEST BOSS. A desk calendar under one arm.
  R('boss_middlemanager', F(40, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(13, 42, 5, 13 - s, 'n').r(22, 42, 5, 13 + s - 1, 'n'); g.r(11, 54 - s, 7, 3, 'x').r(21, 53 + s, 7, 3, 'x');
    g.p([[10, 20], [30, 20], [30, 44], [10, 44]], 'W'); g.p([[10, 20], [16, 20], [15, 44], [10, 44]], 'w'); g.p([[19, 21], [22, 21], [23, 34], [20, 36], [18, 34]], 'R'); g.l(14, 21, 18, 34, 'B'); g.r(16, 34, 5, 6, 'I');
    g.r(8, 20, 4, 8, 'W').r(28, 20, 4, 8, 'W');
    g.e(20, 12, 6, 7, 'Ss'); g.p([[14, 8], [26, 8], [24, 4], [16, 4]], 'H'); g.px(17, 12, 'x').px(23, 12, 'x'); g.l(17, 16, 23, 15, 's'); g.e(17, 12, 2.4, 2, 'I'); g.e(23, 12, 2.4, 2, 'I'); g.px(17, 12, 'x').px(23, 12, 'x');
    // the mug (front) and the calendar (back)
    const my = at ? 14 : 30; g.l(9, 24, 5, my + 2, 'S', 1); g.r(0, my, 7, 7, 'W'); g.r(0, my, 7, 2, 'O'); g.px(7, my + 3, 'W'); if (at) for (let k = 0; k < 3; k++) g.px(2 + k * 2, my - 2 - (k & 1), 'D');
    g.r(30, 30, 9, 10, 'W'); g.r(30, 30, 9, 3, 'R'); for (let y = 34; y < 40; y += 2) for (let x = 31; x < 39; x += 2) g.px(x, y, 'w');
    g.o('k'); }), { k: '#06060a', x: '#000000', W: '#f4f4f0', w: '#b8bcc8', R: '#c02030', B: '#3060c0', I: '#c8ccd4', n: '#3a3a4a', S: '#f0c8a0', s: '#b89070', H: '#5a4030', O: '#ff8030', D: '#d0d0d0' });

  // THE JILTED BRIDE: a vampire bride still at the altar, veil torn, gown trailing, a bouquet of black roses
  R('boss_jiltedbride', F(44, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[30, 6], [42, 40 + s], [38, 60], [26, 20]], 'v'); for (let y = 12; y < 58; y += 6) g.px(36 + (y % 4) - 2, y, 'W');
    g.p([[20, 22], [40, 60], [0, 60]], 'W'); g.p([[20, 22], [12, 60], [0, 60]], 'w'); for (let k = 0; k < 7; k++) g.p([[2 + k * 6, 60], [5 + k * 6, 56], [8 + k * 6, 60]], 'k');
    g.p([[15, 18], [25, 18], [24, 28], [16, 28]], 'W');
    g.e(20, 12, 5, 6, 'Ss'); g.e(18, 11, 1.4, 1.2, 'R').e(22, 11, 1.4, 1.2, 'R'); g.l(18, 15, 22, 15, 'R'); g.px(19, 16, 'W').px(21, 16, 'W');
    g.e(20, 6, 6, 4, 'H'); for (let k = 0; k < 4; k++) g.e(15 + k * 3.4, 4, 1.6, 1.6, 'W');
    // the bouquet
    const bx = at ? 2 : 8, by = at ? 10 : 28; g.l(15, 22, bx + 3, by + 3, 'S', 1); for (const [dx, dy] of [[0, 0], [3, -1], [1, 2], [-2, 1], [4, 2]]) { g.e(bx + dx, by + dy, 1.6, 1.6, 'n'); g.px(bx + dx, by + dy, 'R'); } g.l(bx + 1, by + 3, bx + 2, by + 8, 'G');
    g.o('k'); }), { k: '#08040a', x: '#000000', W: '#f8f4f8', w: '#c8b8d0', v: '#d8c8e0', S: '#e8e0e8', s: '#b8a8c0', R: '#c01030', H: '#1c1420', n: '#1a1018', G: '#2a6a30' });

  // THE OSSUARY SAINT: a saint built from the bones of the faithful, a halo of skulls, robes of stacked femurs, floating
  R('boss_ossuarysaint', F(52, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, b = s;
    for (let k = 0; k < 9; k++) { const a = -2.8 + k * .35 + (at ? f * .1 : 0), x = 26 + cs(a) * 18, y = 16 + b + sn(a) * 14; g.e(x, y, 2.6, 2.4, 'B'); g.px(x - 1, y, 'x').px(x + 1, y, 'x'); }
    g.p([[16, 24 + b], [36, 24 + b], [44, 58 + b], [8, 58 + b]], 'b'); for (let y = 28; y < 58; y += 4) for (let x = 12 + ((y >> 2) & 1) * 3; x < 42; x += 6) { g.l(x, y + b, x + 4, y + b, 'B'); g.px(x - 1, y + b, 'B').px(x + 5, y + b, 'B'); }
    g.e(26, 18 + b, 6, 7, 'Bbv'); g.e(23, 17 + b, 2, 2.4, 'x').e(29, 17 + b, 2, 2.4, 'x'); g.px(23, 17 + b, 'G').px(29, 17 + b, 'G'); g.px(26, 21 + b, 'x'); for (let x = 22; x < 31; x += 2) g.px(x, 23 + b, 'W');
    const ay = at ? -6 : 0; g.l(16, 28 + b, 6, 20 + ay + b, 'B'); g.l(36, 28 + b, 46, 20 + ay + b, 'B'); g.e(6, 19 + ay + b, 2, 2, 'B'); g.e(46, 19 + ay + b, 2, 2, 'B');
    g.o('k'); }), { k: '#0a0806', x: '#0a0806', W: '#ffffff', B: '#f0e8d0', b: '#b0a488', v: '#6a5e48', G: '#80ff90' }, { glow: 'G', fly: 4 });

  // THE LURE: an abyssal angler, all mouth and needle teeth, the glowing lure on its rod the only light down here
  R('boss_lure', F(60, 50, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, lx = at ? 2 : 6, ly = 2 + s;
    g.l(20, 14, 14, 4, 'A'); g.l(14, 4, lx + 2, ly + 2, 'A'); g.e(lx, ly + 4, 3.4, 3.4, 'L'); g.e(lx, ly + 4, 2, 2, 'W');
    g.p([[44, 22], [58, 12 + s], [54, 26], [58, 40 - s], [44, 30]], 'a');
    g.e(30, 28, 20, 16, 'Aax'); g.p([[30, 16], [38, 10], [40, 18]], 'a');
    const o = at ? 8 : 4; g.p([[8, 28 - o], [30, 24], [30, 34], [8, 28 + o + 4]], 'x');
    for (let k = 0; k < 6; k++) { const x = 10 + k * 3.4; g.l(x, 28 - o + k * .6, x + 1, 32 - o + k * .8, 'W'); g.l(x, 32 + o - k * .3, x + 1, 28 + o - k * .3, 'W'); }
    g.e(28, 20, 2.6, 2.6, 'L'); g.px(27, 20, 'x');
    for (let k = 0; k < 6; k++) g.px(34 + k * 3, 30 + (k & 1) * 3, 'L');
    g.o('k'); }), { k: '#02080c', x: '#000000', W: '#e0f0f0', A: '#3a5a6a', a: '#1c3040', L: '#80f0ff' }, { glow: 'LW', light: ['#80f0ff', 44, .5], fly: 6 });

  // THE WEDDING PLANNER: a perfectly pressed planner in white and blue, a headset, a clipboard, a seating chart
  R('boss_planner', F(40, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(15, 44, 4, 12 - s, 'S').r(22, 44, 4, 12 + s - 1, 'S'); g.r(13, 55 - s, 6, 2, 'U').r(21, 54 + s, 6, 2, 'U');
    g.p([[11, 20], [29, 20], [31, 46], [9, 46]], 'U'); g.p([[11, 20], [17, 20], [15, 46], [9, 46]], 'u'); g.p([[16, 20], [24, 20], [20, 28]], 'W'); g.l(20, 28, 20, 46, 'u');
    g.e(20, 12, 5, 6, 'Ss'); g.e(20, 7, 6, 4, 'H'); g.e(26, 9, 3, 3, 'H'); g.px(18, 12, 'x').px(22, 12, 'x'); g.l(18, 15, 22, 15, 'R');
    g.l(14, 8, 14, 16, 'n'); g.l(14, 16, 18, 17, 'n'); g.px(18, 17, 'n');
    // the clipboard, thrust out on the attack
    const cx = at ? 0 : 4, cy = at ? 18 : 28; g.l(11, 24, cx + 5, cy + 2, 'U', 1); g.r(cx, cy, 8, 11, 'w'); g.r(cx + 1, cy + 2, 6, 8, 'W'); for (let y = cy + 3; y < cy + 9; y += 2) g.l(cx + 2, y, cx + 5, y, 'U'); g.px(cx + 6, cy + 3, 'G').px(cx + 6, cy + 5, 'G');
    g.l(29, 24, 32, 38, 'U', 1);
    g.o('k'); }), { k: '#04060c', x: '#000000', W: '#ffffff', U: '#3a6ac8', u: '#1a3a80', S: '#f0d8c8', s: '#c0a090', H: '#3a2a20', R: '#d04060', n: '#2a2a34', w: '#c8a070', G: '#40c060' });

  // THE HEAD COUNT: a guard tower on two iron legs, a searchlight for a head, keys round its waist, a siren on top
  R('boss_headcount', F(48, 64, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.l(16, 40, 12, 62, 'I', 1); g.l(32, 40, 36, 62, 'I', 1); g.l(14, 50, 34, 50, 'i'); g.l(13, 56, 35, 56, 'i'); g.l(16, 44, 34, 56, 'i'); g.l(32, 44, 14, 56, 'i');
    g.r(10, 18, 28, 24, 'Ssn'); for (let x = 12; x < 38; x += 4) g.l(x, 18, x, 42, 's'); g.r(8, 16, 32, 3, 'n'); g.r(8, 40, 32, 3, 'n');
    for (let k = 0; k < 7; k++) g.l(12 + k * 4, 42, 11 + k * 4 + (k & 1), 46, 'Y');
    // the searchlight
    g.e(24, 9, 9, 7, 'n'); g.e(22, 9, 6, 5, at ? 'W' : 'L'); g.e(21, 9, 3, 2.4, 'W'); g.r(22, 0, 4, 3, 'R'); g.px(23, -1, (f & 1) ? 'R' : 'r');
    if (at) for (let k = 0; k < 3; k++) g.l(14, 8 + k * 2 - 2, 2, 4 + k * 4 - 2, 'L');
    g.o('k'); }), { k: '#06060a', x: '#000000', W: '#ffffff', L: '#fff8b0', I: '#7a808a', i: '#4a5058', S: '#9aa0aa', s: '#6a707a', n: '#2a2e36', Y: '#ffd040', R: '#ff3030', r: '#801010' }, { glow: 'WLR', light: ['#fff8d0', 48, .45] });

  // THE POPPY QUEEN: a drowsy queen whose gown is a poppy's petals, a sleep-mask crown, poppy-seed eyes half shut
  R('boss_poppyqueen', F(48, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, b = s;
    for (let k = 0; k < 4; k++) { const a = k * 1.57 + .78 + (at ? .3 : 0), x = 24 + cs(a) * 11, y = 42 + b + sn(a) * 7; g.e(x, y, 12, 8, k & 1 ? 'P' : 'p'); }
    g.e(24, 40 + b, 6, 4, 'x'); for (let k = 0; k < 8; k++) g.px(19 + k * 1.4, 39 + b + (k & 1), 'Y');
    g.p([[18, 22 + b], [30, 22 + b], [28, 38 + b], [20, 38 + b]], 'G');
    g.e(24, 14 + b, 6, 7, 'Ss'); g.l(20, 14 + b, 22, 15 + b, 'x').l(26, 15 + b, 28, 14 + b, 'x'); g.px(24, 18 + b, 'p');
    g.r(17, 9 + b, 14, 3, 'U'); g.r(18, 10 + b, 5, 1, 'u').r(25, 10 + b, 5, 1, 'u'); for (let k = 0; k < 5; k++) g.p([[17 + k * 3, 9 + b], [20 + k * 3, 9 + b], [18.5 + k * 3, 4 + b]], 'Y');
    const ar = at ? -8 : 0; g.l(18, 24 + b, 8, 30 + ar + b, 'S'); g.l(30, 24 + b, 40, 30 + ar + b, 'S'); g.e(7, 30 + ar + b, 3, 2, 'p'); g.e(41, 30 + ar + b, 3, 2, 'p');
    g.o('k'); }), { k: '#0a0404', x: '#140808', P: '#ff5040', p: '#c02020', Y: '#ffe060', G: '#3a8a40', S: '#f4e0e0', s: '#c8a8a8', U: '#3a2a60', u: '#8a6ac0' }, { fly: 4 });

  // THE TREBUCHET: a siege engine that walks on its own wheels, a skull on the counterweight, the sling full of masonry
  R('boss_trebuchet', F(62, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.e(14, 54, 6, 6, 'W'); g.e(14, 54, 3, 3, 'w'); g.e(48, 54 + s, 6, 6, 'W'); g.e(48, 54 + s, 3, 3, 'w');
    g.r(6, 44, 50, 5, 'Ww'); g.l(18, 44, 30, 16, 'W', 1); g.l(44, 44, 32, 16, 'W', 1); g.l(22, 34, 40, 34, 'w');
    // the throwing arm: cocked back, or flung forward on the attack
    const a = at ? -.6 : 2.4, ax = 31 + cs(a) * 26, ay = 16 + sn(a) * 20, bx = 31 - cs(a) * 9, by = 16 - sn(a) * 7;
    g.l(bx, by, ax, ay, 'w', 1); g.r(bx - 5, by - 1, 10, 10, 'I'); g.e(bx, by + 4, 3, 3, 'B'); g.px(bx - 1, by + 4, 'x').px(bx + 1, by + 4, 'x');
    g.l(ax, ay, ax + (at ? -6 : 2), ay + (at ? 4 : 8), 'n'); g.e(ax + (at ? -6 : 2), ay + (at ? 6 : 10), 3, 3, 'I');
    g.e(31, 16, 2.4, 2.4, 'n');
    g.o('k'); }), { k: '#0a0604', x: '#000000', W: '#b8844a', w: '#7a5228', I: '#9a968a', B: '#f0e8d0', n: '#3a3028' });

  // THE MELTDOWN: the reactor core, crawled out of the pile: a glowing green sphere caged in bent control rods
  R('boss_meltdown', F(54, 54, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, r = 14 + (at ? 3 : s);
    for (let k = 0; k < 8; k++) { const a = k * .785 + f * .2; g.l(27 + cs(a) * (r + 2), 27 + sn(a) * (r + 2), 27 + cs(a) * (r + 8), 27 + sn(a) * (r + 8), 'R'); }
    g.e(27, 27, r + 2, r + 2, 'n'); g.e(27, 27, r, r, 'G'); g.e(25, 25, r * .7, r * .7, 'L'); g.e(23, 23, r * .35, r * .35, 'W');
    for (const x of [15, 21, 27, 33, 39]) g.l(x, 8, x + (x - 27) * .15, 46, 'I');
    g.e(21, 25, 2.4, 2.4, 'x').e(33, 25, 2.4, 2.4, 'x'); g.l(20, 33, 34, 33, 'x');
    for (let k = 0; k < 3; k++) g.px(10 + k * 16, 50 - (k & 1) * 4, 'L');
    g.o('k'); }), { k: '#020a02', x: '#0a2a08', W: '#ffffff', G: '#60d020', L: '#c0ff60', n: '#1a3a10', I: '#6a6e74', R: '#a0f040' }, { glow: 'GLWR', light: ['#a0f040', 64, .55], fly: 4 });
})();
