// Lanternwitch — MAP RULERS for the campaign maps, batch 2 sprites (floatmarket .. ironchoir). Data js/data/foes_maps7.js, text js/text/en_mapfoes.js.
// Painter: js/art/paint.js. Sprites face LEFT, light from the upper-left, 1px dark outline. Frames: 0/1 idle/walk, 2 attack.
// g.p fills ONE colour char (shade codes are for g.e / g.r). g.l's 6th arg: 1 = double width, or a second colour char.
(function () {
  const LW = window.LW, { F } = LW.Paint;
  const R = (id, frames, pal, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal }, extra || {}));
  const cs = Math.cos, sn = Math.sin;
  const legs = (g, x, y, h, c, s) => { g.r(x, y, 3, h, c).r(x + 6, y, 3, h - s, c); };

  // THE FERRY GRANDMOTHER: a tiny old woman in a conical hat, standing in a sampan heaped with fruit, a long oar
  R('boss_ferrygran', F(60, 50, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[0, 36], [60, 36], [54, 46], [6, 46]], 'B'); g.p([[0, 36], [60, 36], [58, 39], [2, 39]], 'b'); g.l(4, 42, 56, 42, 'v');
    for (const [x, y, c] of [[36, 33, 'O'], [41, 32, 'R'], [46, 33, 'Y'], [39, 29, 'G'], [44, 29, 'O'], [50, 34, 'G'], [33, 34, 'Y']]) g.e(x, y, 2.6, 2.4, c);
    g.r(18, 22 + s, 9, 14, 'U'); g.r(18, 22 + s, 4, 14, 'u'); g.e(22, 19 + s, 3.4, 3.4, 'Ss'); g.px(20, 19 + s, 'x'); g.l(20, 21 + s, 22, 21 + s, 's');
    g.p([[12, 17 + s], [32, 17 + s], [22, 8 + s]], 'H'); g.l(13, 17 + s, 31, 17 + s, 'h');
    // the oar
    const ox = at ? 6 : 10; g.l(26, 25 + s, ox + 16, 4, 'b', 1); g.l(ox + 16, 4, ox, 44, 'B', 1); g.p([[ox - 3, 40], [ox + 4, 38], [ox + 2, 49], [ox - 4, 48]], 'B');
    g.o('k'); }), { k: '#060a04', x: '#000000', B: '#b07840', b: '#7a4a20', v: '#4a2a10', U: '#4a7ac0', u: '#2a4a8a', S: '#e0b088', s: '#a07050', H: '#f0d890', h: '#b09858',
    O: '#ff9030', R: '#e03040', Y: '#ffe040', G: '#60c040' }, { fly: 4 });

  // THE WALK-IN: a walk-in freezer come alive, its door a mouth full of icicles, frozen cuts hanging inside, frost creeping over the steel
  R('boss_walkin', F(52, 56, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(8, 50, 8, 6 - s, 'n').r(36, 50, 8, 6 + s - 1, 'n');
    g.r(6, 6, 40, 45, 'Ssn'); for (let y = 10; y < 50; y += 8) g.r(6, y, 40, 1, 's');
    const ox = at ? 12 : 3; g.r(10, 14, 30, 32, 'x');
    for (const x of [16, 24, 32]) { g.l(x, 14, x, 20, 'S'); g.e(x, 26, 3, 5, 'M'); g.e(x - 1, 25, 1.4, 2, 'm'); }
    for (let x = 11; x < 40; x += 3) { g.p([[x, 14], [x + 3, 14], [x + 1.5, 19 + (x % 2) * 2]], 'I'); g.p([[x, 46], [x + 3, 46], [x + 1.5, 42 - (x % 2) * 2]], 'I'); }
    g.p([[10, 14], [10 + ox, 12], [10 + ox, 48], [10, 46]], 'S'); g.l(10 + ox - 1, 26, 10 + ox - 1, 32, 'Y');
    g.e(16, 10, 3, 2.4, 'I'); g.e(36, 10, 3, 2.4, 'I'); g.px(15, 10, 'x').px(35, 10, 'x');
    for (let x = 6; x < 46; x += 2) g.px(x, 6 + ((x * 7) % 3), 'W');
    g.r(40, 30, 3, 6, 'Y');
    g.o('k'); }), { k: '#040810', x: '#0a0c14', W: '#ffffff', I: '#c0f0ff', S: '#b8c4d0', s: '#7a8898', n: '#3a4450', M: '#e08080', m: '#ffd0d0', Y: '#ffe060' }, { glow: 'I' });

  // THE WHITE STAG: a huge pale stag, antlers a thicket of icicles, breath smoking
  R('boss_whitestag', F(60, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, hy = at ? 6 : 0;
    for (const [x, d] of [[18, 0], [24, 1], [42, 1], [48, 0]]) g.l(x, 40, x + (d ? s : -s), 58, 'W', 1);
    g.e(34, 34, 18, 9, 'Wwv'); g.p([[50, 30], [58, 26], [56, 34]], 'w');
    g.p([[14, 34], [20, 22 + hy], [26, 30]], 'W');
    g.e(12, 22 + hy, 7, 5, 'Wwv'); g.p([[2, 22 + hy], [8, 19 + hy], [8, 26 + hy]], 'w'); g.px(3, 23 + hy, 'x'); g.e(10, 20 + hy, 1.4, 1.4, 'C'); g.px(9, 20 + hy, 'x');
    // the antlers
    const ay = 17 + hy; for (const side of [0, 1]) { const bx = 12 + side * 6; g.l(bx, ay, bx - 4 + side * 8, ay - 14, 'I'); for (let k = 0; k < 4; k++) { const y = ay - 3 - k * 3, x = bx - 1 - k + side * (k * 2 + 2); g.l(x, y, x - 5 + side * 10, y - 4 - (k & 1) * 2, 'I'); } }
    if (!at) for (let k = 0; k < 3; k++) g.px(0 + k, 25 - k * 2 + s, 'C');
    g.o('k'); }), { k: '#060a10', x: '#000000', W: '#ffffff', w: '#d0e0ec', v: '#8aa0b4', I: '#c0f0ff', C: '#80d8ff' }, { glow: 'IC' });

  // THE PUFFBALL: a vast cracked puffball mushroom on a root-foot, two little eyes peering out of a crack
  R('boss_puffball', F(54, 52, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, h = at ? 3 : s;
    for (const [x, y] of [[8, 50], [18, 52], [36, 52], [46, 50]]) g.l(27, 44, x, y, 'r', 1);
    g.e(27, 26 - h, 24 + h, 20 + h, 'Ppq'); for (const [x, y] of [[14, 14], [30, 10], [40, 22], [20, 30], [36, 34]]) { g.e(x, y - h, 2.4, 1.6, 'q'); g.px(x - 1, y - 1 - h, 'P'); }
    g.l(10, 22 - h, 22, 20 - h, 'r').l(22, 20 - h, 30, 23 - h, 'r');
    g.e(16, 25 - h, 2, 2, 'x'); g.e(24, 25 - h, 2, 2, 'x'); g.px(15, 24 - h, 'Y').px(23, 24 - h, 'Y');
    if (at) { g.e(27, 3, 8, 3, 'D'); for (let k = 0; k < 5; k++) g.e(18 + k * 4, 6 - (k & 1) * 3, 2.4, 2, 'D'); }
    g.o('k'); }), { k: '#0c0804', x: '#000000', P: '#fff0d8', p: '#d8c0a0', q: '#8a7050', r: '#5a4028', D: '#e8d8b8', Y: '#ffe060' });

  // THE VENUS QUEEN: a flytrap the size of a carriage, a ring of eyes round its jaws, writhing vines for legs
  R('boss_venusqueen', F(56, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (let k = 0; k < 5; k++) { let x = 16 + k * 6, y = 40; for (let j = 0; j < 5; j++) { const nx = x + sn(j + k + f) * 2, ny = y + 3.6; g.l(x, y, nx, ny, 'g', 1); x = nx; y = ny; } }
    g.e(28, 40, 12, 5, 'Ggh'); g.p([[16, 40], [8, 32], [20, 34]], 'G'); g.p([[40, 40], [50, 34], [38, 34]], 'G');
    const o = at ? 8 : 2 + s; // the jaws
    g.p([[6, 22 - o], [52, 22 - o], [44, 4 - o], [14, 4 - o]], 'P'); g.p([[6, 22 + o], [52, 22 + o], [44, 38 + o * .3], [14, 38 + o * .3]], 'P');
    g.p([[10, 22 - o], [48, 22 - o], [42, 10 - o], [16, 10 - o]], 'p'); g.p([[10, 22 + o], [48, 22 + o], [42, 32], [16, 32]], 'p');
    for (let x = 8; x < 52; x += 4) { g.l(x, 22 - o, x + 1, 26 - o, 'W'); g.l(x + 2, 22 + o, x + 1, 18 + o, 'W'); }
    if (o > 3) g.r(10, 23 - o, 38, o * 2 - 2, 'm');
    for (let k = 0; k < 7; k++) { const x = 12 + k * 5.5, y = 6 - o + (k % 2) * 2; g.e(x, y, 2, 2, 'W'); g.px(x - .5, y, 'x'); }
    g.o('k'); }), { k: '#0a0408', x: '#000000', W: '#ffffff', P: '#e04880', p: '#ff90b0', m: '#400818', G: '#70c040', g: '#3a7a20', h: '#1a3a10' });

  // THE LANTERN-EATER: a gaunt grey thing on stilt legs, ribs like a birdcage around the lantern it swallowed
  R('boss_lanterneater', F(42, 64, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.l(16, 36, 12 - s, 63, 'G'); g.l(17, 36, 13 - s, 63, 'g'); g.l(26, 36, 30 + s, 63, 'G'); g.l(27, 36, 31 + s, 63, 'g');
    g.e(21, 26, 10, 12, 'Ggh'); g.e(21, 28, 6, 7, 'x'); g.e(21, 29, 4, 5, 'O'); g.e(21, 29, 2.4, 3, 'Y'); g.px(21, 29, 'W');
    for (let y = 18; y < 38; y += 3) g.l(13, y, 29, y, 'G');
    g.e(21, 9, 7, 8, 'Ggh'); g.e(18, 9, 2, 3, 'x').e(25, 9, 2, 3, 'x'); g.px(18, 10, 'O').px(25, 10, 'O'); g.l(18, 15, 25, 15, 'x');
    if (at) { g.l(12, 20, 2, 6, 'G', 1); for (let k = 0; k < 4; k++) g.l(2, 6, -1 + k * 2, 0, 'g'); } else { g.l(12, 20, 6, 40, 'G', 1); for (let k = 0; k < 4; k++) g.l(6, 40, 3 + k * 2, 46, 'g'); }
    g.l(30, 20, 38, 42, 'G', 1);
    g.o('k'); }), { k: '#06060a', x: '#000000', W: '#ffffff', G: '#9a9a9a', g: '#5a5a60', h: '#2a2a30', O: '#ff9030', Y: '#ffe070' }, { glow: 'OYW', light: ['#ffb040', 36, .4] });

  // THE CLUB PRO: a sunburnt golf pro in plus-fours, argyle socks and a visor, a driver over his shoulder, a bag of clubs
  R('boss_clubpro', F(42, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(30, 22, 8, 22, 'B'); g.r(30, 22, 8, 3, 'b'); for (let k = 0; k < 4; k++) g.l(31 + k * 2, 22, 30 + k * 3, 14 - (k & 1) * 2, 'I');
    g.r(13, 46, 4, 9 - s, 'A').r(21, 46, 4, 9 + s - 1, 'A'); for (let y = 47; y < 55; y += 2) g.px(14, y, 'R').px(22, y + 1, 'R');
    g.r(11, 55 - s, 7, 3, 'W').r(20, 54 + s, 7, 3, 'W');
    g.p([[11, 36], [28, 36], [27, 47], [12, 47]], 'T'); g.r(11, 20, 17, 17, 'Pp'); g.l(19, 20, 19, 36, 'p');
    g.e(19, 12, 6, 6.5, 'Ss'); g.r(12, 8, 14, 3, 'W'); g.r(8, 10, 8, 2, 'G'); g.px(16, 13, 'x').px(21, 13, 'x'); g.l(16, 16, 21, 16, 's'); g.px(14, 14, 'R').px(23, 14, 'R');
    // the driver: over the shoulder, swung through on the attack
    if (at) { g.l(12, 24, 4, 34, 'S', 1); g.l(4, 34, -2, 50, 'I'); g.r(-3, 49, 5, 3, 'x'); } else { g.l(12, 24, 8, 30, 'S', 1); g.l(8, 30, 26, 4, 'I'); g.r(24, 1, 5, 4, 'x'); }
    g.o('k'); }), { k: '#060a04', x: '#202020', W: '#ffffff', S: '#ff9a70', s: '#c06040', P: '#ff80b0', p: '#c04880', T: '#e0d0a0', A: '#4060c0', R: '#e03030', G: '#40a040', B: '#2a4a8a', b: '#1a2a5a', I: '#c8ccd4' });

  // THE SCARECROW REEVE: a scarecrow steward with a ledger nailed to his chest, a reaping hook, crows nesting in his hat
  R('boss_reeve', F(44, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.l(22, 36, 22, 60, 'w', 1); g.l(18, 44, 14 - s, 58, 'Y'); g.l(26, 44, 30 + s, 58, 'Y');
    g.p([[10, 18], [34, 18], [32, 46], [12, 46]], 'C'); for (let x = 12; x < 32; x += 5) g.l(x, 18, x + 1, 46, 'c'); for (const x of [12, 18, 26, 31]) g.l(x, 46, x - 1 + (x & 1) * 2, 50, 'Y');
    g.r(16, 26, 11, 13, 'P'); g.r(17, 28, 9, 1, 'p').r(17, 31, 8, 1, 'p').r(17, 34, 9, 1, 'p'); g.px(21, 27, 'n');
    g.l(2, 20, 42, 20, 'w', 1); for (const x of [2, 42]) { g.l(x, 20, x - 1, 26, 'Y'); g.l(x, 20, x + 1, 26, 'Y'); }
    g.e(22, 12, 7, 7, 'Ss'); g.l(17, 9, 20, 12, 'x').l(20, 9, 17, 12, 'x'); g.l(24, 9, 27, 12, 'x').l(27, 9, 24, 12, 'x'); for (let x = 17; x < 28; x += 2) g.px(x, 16, 'x');
    g.r(10, 5, 24, 2, 'H'); g.p([[14, 5], [30, 5], [28, -2], [16, -2]], 'H'); g.e(26, -1, 3, 2, 'x'); g.px(24, -2, 'Y');
    // the reaping hook
    const hx = at ? 0 : 4, hy = at ? 8 : 22; g.l(4, 20, hx + 2, hy + 14, 'w'); g.l(hx + 2, hy + 14, hx + 2, hy, 'w'); for (let k = 0; k < 8; k++) { const a = -1.6 - k * .3; g.px(hx + 2 + cs(a) * 7 + 5, hy + sn(a) * 7 + 7, 'I'); }
    g.o('k'); }), { k: '#0a0804', x: '#000000', C: '#6a8a3a', c: '#4a6a28', w: '#8a6a40', Y: '#f0d060', P: '#f8f0d8', p: '#7a6a50', n: '#5a5a5a', S: '#e8d0a0', s: '#b09870', H: '#5a3a1a', I: '#d8dce0' });

  // NANA: a tiny grandmother in a rocking chair that walks on its rockers, needles clicking, a ball of yarn in her lap
  R('boss_nana', F(44, 50, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, t = s ? 1 : 0;
    g.l(4, 46 + t, 40, 46 - t, 'W', 1); g.l(8, 46, 10, 32, 'w').l(34, 46, 32, 32, 'w');
    g.r(28, 4, 12, 30, 'Ww'); for (let y = 8; y < 30; y += 5) g.r(30, y, 8, 1, 'v');
    g.r(8, 30, 30, 4, 'Ww');
    g.p([[12, 16], [28, 16], [30, 31], [10, 31]], 'L'); g.r(14, 22, 14, 2, 'l');
    g.e(20, 10, 5, 5.5, 'Ss'); g.e(20, 5, 5, 3, 'G'); g.e(23, 3, 2.4, 2.4, 'G'); g.e(17, 10, 2, 1.6, 'I').e(23, 10, 2, 1.6, 'I'); g.px(17, 10, 'x').px(23, 10, 'x'); g.l(18, 14, 22, 14, 's');
    g.e(18, 28, 4, 3.4, 'P'); g.l(15, 27, 21, 29, 'p');
    if (at) { g.l(12, 20, 4, 14, 'I'); g.l(13, 22, 6, 18, 'I'); g.l(4, 14, 2, 26, 'P'); } else { g.l(12, 22, 4, 20, 'I'); g.l(12, 24, 5, 26, 'I'); g.p([[6, 20], [12, 22], [10, 28], [5, 26]], 'P'); }
    g.o('k'); }), { k: '#0a0606', x: '#000000', W: '#b07848', w: '#7a4a28', v: '#4a2a14', L: '#9a70c0', l: '#6a4890', S: '#f0d0b8', s: '#c09888', G: '#e0e0e8', I: '#d0d4dc', P: '#ff90c0', p: '#c04880' });

  // THE SEXTON: the gravedigger in a coat of clay, a lantern hung on his spade, too many fingers
  R('boss_sexton', F(44, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(15, 44, 5, 14 - s, 'n').r(24, 44, 5, 14 + s - 1, 'n'); g.r(13, 57 - s, 8, 3, 'x').r(23, 56 + s, 8, 3, 'x');
    g.p([[11, 18], [33, 18], [36, 48], [8, 48]], 'C'); g.p([[11, 18], [19, 18], [16, 48], [8, 48]], 'c'); for (const [x, y] of [[26, 26], [14, 36], [30, 40]]) g.e(x, y, 2, 1.4, 'c');
    g.e(22, 12, 6, 7, 'Ss'); g.e(19, 11, 1.6, 1.6, 'Y').e(25, 11, 1.6, 1.6, 'Y'); g.l(19, 16, 25, 16, 'x');
    g.p([[12, 7], [32, 7], [28, 0], [16, 0]], 'n'); g.r(10, 6, 24, 2, 'n');
    // the spade with its lantern
    const sy = at ? 0 : 8; g.l(12, 24, 6, sy + 22, 'C', 1); g.l(6, sy, 6, sy + 40, 'w', 1); g.p([[1, sy + 40], [11, sy + 40], [10, sy + 48], [2, sy + 48]], 'I');
    g.r(2, sy + 4, 5, 6, 'Y'); g.r(1, sy + 3, 7, 1, 'n'); g.r(1, sy + 10, 7, 1, 'n');
    for (let k = 0; k < 6; k++) g.l(11, 27, 6 + k, 31 + (k & 1), 'S');
    g.l(33, 22, 38, 38, 'C', 1); for (let k = 0; k < 6; k++) g.l(38, 38, 35 + k * 1.4, 43 + (k & 1), 'S');
    g.o('k'); }), { k: '#06060a', x: '#000000', C: '#6a5a48', c: '#4a3e30', n: '#1c1a22', S: '#c8c0b0', s: '#8a8070', Y: '#ffd860', w: '#5a4028', I: '#9aa0a8' }, { glow: 'Y', light: ['#ffd860', 30, .35] });

  // THE ELDER BIRCH: a white birch walking on its roots, its peeling bark opening into eyes, gold leaves
  R('boss_elderbirch', F(56, 64, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (const [x, d] of [[12, -1], [20, 0], [34, 0], [42, 1]]) g.l(27 + (x - 27) * .3, 50, x + d * 4 + (d ? s * d : 0), 63, 'B', 1);
    g.r(18, 18, 18, 34, 'Bbv'); for (let y = 20; y < 50; y += 5) g.l(18 + (y % 3), y, 24 + (y % 4), y, 'x').l(28, y + 2, 33 - (y % 2), y + 2, 'x');
    for (const [x, y] of [[24, 28], [31, 36], [22, 42]]) { g.e(x, y, 2.4, 1.6, 'W'); g.px(x - 1, y, 'G'); }
    const sw = at ? -6 : 0; g.l(18, 22, 4 + sw, 10, 'B', 1); g.l(36, 22, 50, 8 - s, 'B', 1); g.l(10 + sw, 14, 4 + sw, 20, 'b');
    for (const [x, y, r] of [[27, 10, 14], [8 + sw, 8, 7], [48, 6, 7], [18, 4, 7], [38, 3, 8]]) { g.e(x, y, r, r * .6, 'Lld'); }
    for (let k = 0; k < 12; k++) g.px(6 + k * 4, 2 + ((k * 5) % 9), 'Y');
    g.o('k'); }), { k: '#060604', x: '#1a1a14', W: '#ffffff', B: '#f4f4ec', b: '#c8c8b8', v: '#8a8a7a', G: '#40a040', L: '#ffe060', l: '#d8a830', d: '#8a6a18', Y: '#fff8b0' });

  // THE CHOIRMASTER: a vampire in a red cassock, baton raised, his mouth stitched into a permanent O, a hymnal chained to his belt
  R('boss_choirmaster', F(40, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[10, 18], [30, 18], [36, 58], [4, 58]], 'R'); g.p([[10, 18], [18, 18], [12, 58], [4, 58]], 'r'); g.p([[13, 18], [27, 18], [24, 30], [16, 30]], 'W');
    for (let y = 22; y < 56; y += 4) g.px(20, y, 'Y');
    g.e(20, 11, 6, 7, 'Ss'); g.e(17, 9, 1.6, 1.4, 'r').e(23, 9, 1.6, 1.4, 'r'); g.e(20, 15, 2, 2.4, 'x'); g.px(18, 14, 'W').px(22, 14, 'W');
    g.p([[13, 8], [20, 2], [27, 8], [26, 4], [20, 0], [14, 4]], 'n');
    g.r(28, 36, 6, 8, 'n'); g.l(29, 37, 33, 37, 'Y');
    // the baton
    if (at) { g.l(10, 20, 4, 6, 'R', 1); g.l(4, 6, 0, -2, 'W'); } else { g.l(10, 20, 6, 30, 'R', 1); g.l(6, 30, 0, 22, 'W'); }
    g.l(30, 20, 34, 34, 'R', 1);
    g.o('k'); }), { k: '#0a0204', x: '#000000', W: '#f4f0ec', R: '#c01830', r: '#7a0818', S: '#e8e0e8', s: '#b8a8c0', n: '#1c1420', Y: '#ffd040' });

  // THE ANVIL: a squat horned smith whose torso IS an anvil, a hammer bigger than you, sparks for blood
  R('boss_anvil', F(56, 54, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(16, 44, 8, 9 - s, 'H').r(32, 44, 8, 9 + s - 1, 'H');
    g.p([[10, 24], [46, 24], [42, 30], [34, 32], [36, 44], [20, 44], [22, 32], [14, 30]], 'I'); g.p([[2, 24], [10, 24], [12, 28]], 'I'); g.r(10, 24, 36, 2, 'W'); g.r(20, 34, 16, 2, 'i');
    g.e(28, 14, 8, 8, 'Hh'); g.p([[20, 8], [14, 0], [22, 6]], 'Y').p([[36, 8], [42, 0], [34, 6]], 'Y');
    g.e(24, 13, 1.6, 1.4, 'O').e(32, 13, 1.6, 1.4, 'O'); g.px(24, 13, 'W').px(32, 13, 'W'); g.l(24, 18, 32, 18, 'x');
    // the hammer
    if (at) { g.l(14, 22, 6, 30, 'H', 1); g.l(6, 30, 6, 42, 'w', 1); g.r(0, 40, 13, 10, 'I'); g.r(0, 40, 13, 2, 'W'); for (let k = 0; k < 6; k++) g.px(2 + k * 2, 51 + (k & 1), 'O'); }
    else { g.l(14, 22, 8, 16, 'H', 1); g.l(8, 16, 8, 0, 'w', 1); g.r(2, -1, 13, 9, 'I'); g.r(2, -1, 13, 2, 'W'); }
    g.l(42, 22, 50, 32, 'H', 1);
    g.o('k'); }), { k: '#0a0404', x: '#000000', W: '#e8ecf0', I: '#7a8088', i: '#4a5058', H: '#a03018', h: '#601808', Y: '#d8c8a0', O: '#ffb030', w: '#5a3a20' }, { glow: 'O', light: ['#ff8030', 44, .4] });

  // THE FENCE: three rats stacked in one long trench coat, a hat pulled low, the coat lining full of knives
  R('boss_fence', F(40, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(14, 52, 4, 6 - s, 'r').r(22, 52, 4, 6 + s - 1, 'r'); g.l(26, 54, 34, 56 - s, 'p');
    const o = at ? 8 : 0; // the coat flashes open
    g.p([[10, 16], [30, 16], [32, 54], [8, 54]], 'C'); g.p([[10, 16], [20, 16], [16 - o, 54], [8 - o, 54]], 'c');
    if (at) { g.p([[16, 18], [20, 18], [20, 52], [16, 52]], 'm'); for (let y = 22; y < 50; y += 5) g.l(16, y, 19, y - 2, 'I'); }
    g.l(20, 16, 20, 54, 'c'); for (let y = 22; y < 50; y += 8) g.px(23, y, 'Y');
    g.e(20, 10, 6, 5, 'Rr'); g.p([[14, 11], [6, 13], [14, 14]], 'R'); g.px(6, 13, 'p'); g.e(16, 9, 1.4, 1.4, 'O'); g.px(16, 9, 'x');
    g.r(12, 4, 16, 2, 'n'); g.p([[14, 4], [26, 4], [25, -1], [15, -1]], 'n'); g.r(14, 3, 12, 1, 'Y');
    g.e(16, 3, 2, 3, 'R'); g.e(25, 2, 2, 3, 'R');
    // a second rat peeks from the collar, a third from the hem
    g.e(29, 18, 3, 2.4, 'R'); g.px(27, 17, 'x'); g.e(28, 50, 2.4, 2, 'R'); g.px(27, 49, 'x');
    g.o('k'); }), { k: '#0a0806', x: '#000000', C: '#8a7048', c: '#5a4828', m: '#3a1418', I: '#d8dce4', Y: '#c0a040', R: '#9a8a80', r: '#6a5a52', p: '#ff9aa8', n: '#2a2420', O: '#ff4030' });

  // THE LOCH BEAST: a long-necked loch monster rising out of the water, mossy humps, a tartan scarf someone knitted it
  R('boss_lochbeast', F(60, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.e(30, 52, 30, 4, 'U'); g.e(30, 51, 26, 2, 'u');
    g.e(44, 48 - s, 9, 7, 'Ggh'); g.e(56, 50 + s, 5, 4, 'Ggh'); g.e(28, 46, 9, 8, 'Ggh');
    const hx = at ? 4 : 10, hy = at ? 10 : 6 + s; g.l(26, 42, hx + 6, hy + 8, 'G', 1); g.l(24, 42, hx + 4, hy + 8, 'G', 1); g.l(28, 42, hx + 8, hy + 10, 'g', 1);
    g.p([[18, 34], [30, 34], [32, 38], [16, 38]], 'T'); for (let x = 17; x < 32; x += 3) g.l(x, 34, x, 38, 'R'); g.l(16, 36, 32, 36, 'Y'); g.l(22, 38, 20, 44, 'T'); g.l(24, 38, 25, 44, 'R');
    g.e(hx + 4, hy + 2, 7, 5, 'Ggh'); g.e(hx - 2, hy + 4, 4, 3, 'G'); g.px(hx - 5, hy + 4, 'x');
    if (at) { g.p([[hx - 6, hy + 5], [hx + 2, hy + 6], [hx - 6, hy + 9]], 'm'); g.px(hx - 4, hy + 6, 'W'); }
    g.e(hx + 3, hy, 1.6, 1.6, 'Y'); g.px(hx + 2, hy, 'x'); for (let k = 0; k < 4; k++) g.px(hx + 6 + k * 2, hy - 3 + (k & 1), 'g');
    g.o('k'); }), { k: '#02080a', x: '#000000', W: '#ffffff', G: '#5a9a6a', g: '#3a6a48', h: '#1a3a28', U: '#3a7ab0', u: '#6aa8d8', T: '#c02830', R: '#2a4a8a', Y: '#ffe060', m: '#601818' });

  // THE JACKKNIFE: a semi-truck cab reared up on its back wheels, grille for teeth, headlights for eyes, exhaust stacks smoking
  R('boss_jackknife', F(52, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.e(14, 52, 6, 6, 'x'); g.e(14, 52, 3, 3, 'I'); g.e(38, 52 + s, 6, 6, 'x'); g.e(38, 52 + s, 3, 3, 'I');
    g.r(6, 10, 40, 38, 'Ssn'); g.r(6, 10, 40, 2, 'W'); g.r(8, 14, 36, 12, 'B'); g.r(10, 16, 14, 8, 'b'); g.r(28, 16, 14, 8, 'b'); g.r(25, 14, 2, 12, 'S');
    g.r(10, 30, 32, 14, 'I'); for (let x = 12; x < 42; x += 3) g.l(x, 31, x, 43, 'n');
    if (at) { g.r(12, 37, 28, 4, 'x'); for (let x = 12; x < 40; x += 3) g.px(x, 37, 'W').px(x + 1, 40, 'W'); }
    g.e(8, 34, 3, 3, 'Y'); g.e(44, 34, 3, 3, 'Y'); g.px(8, 34, 'W').px(44, 34, 'W');
    g.r(2, 2, 3, 20, 'I'); g.r(47, 2, 3, 20, 'I'); if (!at) { g.e(3, 0 - s, 2, 2, 'g'); g.e(48, -1 + s, 2, 2, 'g'); } else { g.e(3, -2, 3, 3, 'x'); g.e(48, -2, 3, 3, 'x'); }
    g.r(14, 46, 24, 3, 'R');
    g.o('k'); }), { k: '#06060a', x: '#101014', W: '#ffffff', S: '#e02820', s: '#a01810', n: '#4a0808', B: '#a8d8ff', b: '#406080', I: '#c8ccd4', Y: '#fff8b0', g: '#8a8a90', R: '#ffb020' }, { glow: 'Y', light: ['#fff8d0', 40, .4] });

  // THE SWARM WITHIN: a hollow grey husk of a giant, its chest a cracked honeycomb that ghast drones pour out of
  R('boss_swarmwithin', F(50, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(14, 44, 7, 15 - s, 'Ggh').r(29, 44, 7, 15 + s - 1, 'Ggh');
    g.e(25, 30, 17, 17, 'Ggh'); g.e(25, 30, 11, 12, 'x');
    for (let y = 21; y < 40; y += 5) for (let x = 16 + ((y / 5) & 1) * 3; x < 35; x += 6) { g.e(x, y, 2.6, 2.2, 'H'); g.e(x, y, 1.4, 1.2, 'h'); }
    g.e(25, 9, 7, 7, 'Ggh'); g.e(22, 9, 2, 2.4, 'x').e(29, 9, 2, 2.4, 'x'); g.l(22, 14, 28, 14, 'x');
    g.l(10, 20, 4, 40, 'G', 1); g.l(40, 20, 46, 40, 'G', 1);
    const n = at ? 8 : 3; for (let k = 0; k < n; k++) { const a = k * 2.4 + f, r = 6 + k * 2.2, x = 25 + cs(a) * r, y = 30 + sn(a) * r * .8; g.e(x, y, 1.4, 1, 'D'); g.px(x - 1, y - 1, 'W'); }
    g.o('k'); }), { k: '#060604', x: '#100e08', W: '#ffffff', G: '#a8a890', g: '#6a6a58', h: '#3a3a2a', H: '#e0c050', D: '#d0d0b0' });

  // THE ENFORCER: a wolf in a hockey jersey and a goalie mask, a stick over his shoulder, a puck in his paw
  R('boss_enforcer', F(44, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(15, 44, 5, 12 - s, 'n').r(24, 44, 5, 12 + s - 1, 'n'); g.r(12, 55 - s, 10, 2, 'I').r(22, 55 + s - 1, 10, 2, 'I');
    g.p([[9, 18], [35, 18], [34, 44], [10, 44]], 'J'); g.r(9, 30, 26, 4, 'W'); g.r(9, 18, 26, 3, 'W'); g.r(17, 23, 10, 5, 'W'); g.d(19, 24, 'J JJ'); g.d(19, 26, 'JJ J');
    g.e(22, 11, 7, 7, 'Ff'); g.p([[15, 4], [17, -2], [20, 4]], 'F').p([[24, 4], [27, -2], [29, 4]], 'F');
    g.e(20, 12, 6, 6, 'W'); for (let k = 0; k < 4; k++) g.l(15 + k * 3, 10, 15 + k * 3, 17, 'n'); g.l(15, 13, 25, 13, 'n'); g.px(17, 11, 'R').px(22, 11, 'R');
    // the stick
    if (at) { g.l(10, 22, 4, 40, 'J', 1); g.l(4, 30, 10, 58, 'w', 1); g.p([[2, 56], [12, 56], [12, 59], [0, 59]], 'w'); g.e(-1, 56, 2, 1, 'x'); }
    else { g.l(10, 22, 6, 32, 'J', 1); g.l(6, 32, 40, 4, 'w', 1); g.p([[38, 2], [44, 0], [44, 4], [40, 6]], 'w'); }
    g.l(35, 22, 38, 36, 'J', 1);
    g.o('k'); }), { k: '#06060a', x: '#000000', W: '#ffffff', J: '#d02030', n: '#2a2a34', I: '#c8ccd4', F: '#8a7a70', f: '#5a4a44', R: '#ff3030', w: '#c8a060' });

  // THE ANAESTHETIST: a gas-masked doctor wheeling a drip stand, green gas tanks on his back. Count back from ten.
  R('boss_anaesthetist', F(42, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(26, 12, 6, 28, 'G'); g.r(33, 14, 6, 26, 'G'); g.r(26, 12, 13, 2, 'g'); g.r(27, 10, 4, 2, 'I').r(34, 12, 4, 2, 'I');
    g.r(14, 44, 4, 14 - s, 'B').r(22, 44, 4, 14 + s - 1, 'B'); g.r(12, 57 - s, 7, 2, 'x').r(21, 56 + s, 7, 2, 'x');
    g.p([[10, 18], [30, 18], [32, 48], [8, 48]], 'W'); g.p([[10, 18], [16, 18], [14, 48], [8, 48]], 'w'); g.r(18, 22, 4, 6, 'B'); g.l(16, 18, 20, 26, 'w');
    g.e(20, 11, 6, 7, 'Ss'); g.r(13, 4, 14, 4, 'B'); g.e(16, 12, 2.4, 2.4, 'I').e(24, 12, 2.4, 2.4, 'I'); g.e(16, 12, 1.4, 1.4, 'G').e(24, 12, 1.4, 1.4, 'G');
    g.e(20, 17, 3, 3, 'g'); g.l(20, 20, 26, 24, 'g', 1);
    // the drip stand
    const dx = at ? 2 : 5; g.l(10, 24, dx + 2, 30, 'W', 1); g.l(dx, 4, dx, 58, 'I'); g.l(dx - 4, 58, dx + 4, 58, 'I'); g.l(dx - 3, 4, dx + 3, 4, 'I'); g.r(dx + 1, 5, 4, 7, 'G'); g.l(dx + 3, 12, dx + 3, 20, 'g');
    if (at) for (let k = 0; k < 3; k++) g.e(10 + k * 4, 18 - k * 3, 2, 2, 'G');
    g.o('k'); }), { k: '#04080a', x: '#000000', W: '#e8f0f0', w: '#a8b8bc', B: '#4a8a9a', S: '#e8d0c0', s: '#b09888', G: '#80f0b0', g: '#3a8a60', I: '#b8c0c8' }, { glow: 'G' });

  // THE MAINFRAME: a rack of servers on spider legs, rows of blinking lights for a face, cables trailing like hair
  R('boss_mainframe', F(52, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (let k = 0; k < 4; k++) { const x = 8 + k * 12, d = k < 2 ? -1 : 1, up = (k + f) & 1 ? 1 : 0; g.l(x, 42, x + d * 6, 48 - up * 2, 'I'); g.l(x + d * 6, 48 - up * 2, x + d * 8, 57, 'I'); }
    g.r(6, 4, 40, 40, 'Ssn'); g.r(6, 4, 40, 2, 'I');
    for (let r = 0; r < 6; r++) { const y = 8 + r * 6; g.r(9, y, 34, 4, 'x'); for (let k = 0; k < 8; k++) g.px(11 + k * 4, y + 1 + ((k + r) & 1), ((k * 3 + r * 5 + f * 7) % 4) === 0 ? 'R' : ((k + r + f) % 3 ? 'G' : 'g')); }
    if (at) { g.r(12, 20, 28, 4, 'x'); for (let k = 0; k < 7; k++) g.px(13 + k * 4, 21, 'R').px(14 + k * 4, 22, 'R'); }
    for (let k = 0; k < 5; k++) { let x = 12 + k * 7, y = 44; for (let j = 0; j < 3; j++) { const nx = x + sn(k + j + f) * 2; g.l(x, y, nx, y + 4, k & 1 ? 'B' : 'Y'); x = nx; y += 4; } }
    g.o('k'); }), { k: '#04060a', x: '#0a0c10', I: '#a8b0bc', S: '#4a5260', s: '#2a3038', n: '#14181e', G: '#60ff90', g: '#208a40', R: '#ff3040', B: '#4080ff', Y: '#ffd040' }, { glow: 'GgR' });
})();
