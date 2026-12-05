// Lanternwitch — MAP RULERS for the campaign maps, batch 5 sprites (armada .. sunken). Data js/data/foes_maps10.js, text js/text/en_mapfoes.js.
// Painter: js/art/paint.js. Sprites face LEFT, light from the upper-left, 1px dark outline. Frames: 0/1 idle/walk, 2 attack.
// g.p fills ONE colour char (shade codes are for g.e / g.r). g.l's 6th arg: 1 = double width, or a second colour char.
(function () {
  const LW = window.LW, { F } = LW.Paint;
  const R = (id, frames, pal, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal }, extra || {}));
  const cs = Math.cos, sn = Math.sin;

  // THE SKY ADMIRAL: a pirate admiral in a vast bicorne, gold epaulettes, a spyglass, a cannon tucked under one arm
  R('boss_skyadmiral', F(48, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(16, 44, 5, 15 - s, 'n').r(26, 44, 5, 15 + s - 1, 'n'); g.r(14, 58 - s, 8, 3, 'x').r(25, 57 + s, 8, 3, 'x');
    g.p([[11, 22], [36, 22], [38, 48], [9, 48]], 'B'); g.p([[11, 22], [18, 22], [16, 48], [9, 48]], 'b'); for (let y = 26; y < 44; y += 4) { g.px(20, y, 'Y').px(27, y, 'Y'); } g.r(10, 36, 28, 2, 'W');
    g.e(9, 22, 5, 3, 'Y').e(38, 22, 5, 3, 'Y'); for (let k = 0; k < 4; k++) { g.px(6 + k * 2, 25, 'Y'); g.px(36 + k * 2, 25, 'Y'); }
    g.e(23, 15, 6, 7, 'Ss'); g.px(21, 14, 'x').px(26, 14, 'x'); g.p([[19, 18], [28, 18], [26, 22], [21, 22]], 'n');
    g.p([[4, 10], [42, 10], [36, 3], [23, -2], [10, 3]], 'n'); g.l(4, 10, 42, 10, 'Y'); g.e(23, 6, 3, 3, 'W'); g.px(22, 5, 'x').px(24, 5, 'x');
    // cannon under the arm; it fires on the attack
    g.r(30, 30, 16, 6, 'I'); g.e(46, 33, 2, 3, 'x'); if (at) g.e(48, 33, 3, 3, 'O');
    g.l(11, 26, at ? 0 : 4, at ? 16 : 34, 'B', 1); g.r(at ? -2 : 0, at ? 10 : 32, 3, 8, 'Y');
    g.o('k'); }), { k: '#06060c', x: '#000000', W: '#ffffff', B: '#2a3a7a', b: '#1a2650', n: '#14141c', Y: '#e8c040', S: '#e8c8a8', s: '#b89878', I: '#3a3e48', O: '#ffa030' });

  // THE LINOTYPE: a hot-metal typesetting machine walking on four iron legs, a keyboard for a mouth, a glowing pot of lead on top
  R('boss_linotype', F(56, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (const [x, d] of [[10, 0], [18, 1], [38, 1], [46, 0]]) g.l(x, 42, x + (d ? s : -s) * 2, 58, 'I', 1);
    g.r(6, 18, 44, 26, 'Gg'); g.r(6, 18, 44, 2, 'W'); g.r(10, 6, 20, 13, 'G'); g.e(20, 6, 8, 3, 'O'); g.e(20, 5, 5, 1.6, 'Y');
    g.r(34, 4, 12, 15, 'g'); for (let k = 0; k < 5; k++) g.l(35, 6 + k * 3, 45, 6 + k * 3, 'I');
    // the keyboard mouth: rows of round keys; it chatters on the attack
    const o = at ? 2 : 0; g.r(8, 30 + o, 30, 12, 'x'); for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) g.e(11 + c * 4 + (r & 1) * 2, 32 + o + r * 3.4, 1.4, 1.2, (c + r + f) % 5 ? 'W' : 'Y');
    g.e(14, 24, 2.6, 2.6, 'W').e(26, 24, 2.6, 2.6, 'W'); g.px(13, 24, 'x').px(25, 24, 'x');
    g.l(50, 28, 54, 40, 'I'); g.r(52, 40, 4, 3, 'W');
    g.o('k'); }), { k: '#06060a', x: '#101014', W: '#e8e4d8', G: '#3a4a3a', g: '#24302a', I: '#7a7e88', O: '#ff7020', Y: '#ffd040' }, { glow: 'OY' });

  // THE COUNTESS: a vampire countess in a crimson ball gown, a high lace collar, a fan made of a bat's wing, a glass of something red
  R('boss_countess', F(44, 62, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[14, 26], [28, 26], [40, 60], [2, 60]], 'R'); g.p([[14, 26], [19, 26], [10, 60], [2, 60]], 'r'); for (let k = 0; k < 6; k++) g.l(6 + k * 6, 60, 15 + k * 2, 32, 'r');
    g.p([[14, 20], [28, 20], [28, 30], [14, 30]], 'R'); g.p([[10, 8], [12, 20], [30, 20], [32, 8], [26, 16], [16, 16]], 'L');
    g.e(21, 12, 5, 6, 'S'); g.e(21, 6, 7, 5, 'n'); g.p([[14, 6], [11, 20], [16, 12]], 'n').p([[28, 6], [31, 20], [26, 12]], 'n');
    g.px(19, 12, 'R').px(23, 12, 'R'); g.l(19, 15, 23, 15, 'r'); g.px(20, 16, 'W').px(22, 16, 'W');
    // the bat-wing fan (it snaps open on the attack) and the glass
    if (at) { g.l(14, 24, 4, 18, 'S'); for (let k = 0; k < 5; k++) { const a = 3.6 + k * .32; g.l(4, 18, 4 + cs(a) * 9, 18 + sn(a) * 9, 'n'); } g.p([[4, 18], [-4, 14], [-3, 8], [2, 6], [8, 8]], 'b'); }
    else { g.l(14, 24, 8, 34, 'S'); g.p([[8, 34], [2, 30], [4, 40]], 'b'); }
    g.l(28, 24, 34, 32, 'S'); g.p([[32, 26], [38, 26], [35, 31]], 'W'); g.p([[33, 27], [37, 27], [35, 30]], 'R'); g.l(35, 31, 35, 34, 'W');
    g.o('k'); }), { k: '#0a0206', x: '#000000', W: '#ffffff', R: '#b01830', r: '#700c1c', S: '#f0e0e8', n: '#1a0c14', L: '#e8e0f0', b: '#3a2030' });

  // THE THURIFER: a gaunt giant altar server in a red cassock and lace surplice, a censer on a long chain, smoke curling off it
  R('boss_thurifer', F(48, 64, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[14, 22], [32, 22], [36, 62], [10, 62]], 'R'); g.p([[14, 22], [20, 22], [16, 62], [10, 62]], 'r');
    g.p([[12, 22], [34, 22], [38, 44], [8, 44]], 'W'); g.p([[12, 22], [18, 22], [14, 44], [8, 44]], 'w'); for (let k = 0; k < 8; k++) g.e(10 + k * 3.6, 44, 1.6, 1.6, 'W');
    g.e(23, 13, 6, 8, 'Ss'); g.px(21, 12, 'x').px(26, 12, 'x'); g.l(21, 17, 26, 17, 's'); g.e(23, 6, 6, 3, 'n');
    // the censer on its chain: swung out wide on the attack
    const hx = at ? 2 : 8, hy = at ? 30 : 52; g.l(12, 26, 10, 34, 'W', 1);
    for (let k = 0; k < 8; k++) { const u = k / 8; g.px(10 + (hx - 10) * u, 34 + (hy - 34) * u, k & 1 ? 'I' : 'Y'); }
    g.e(hx, hy, 4, 4, 'Y'); g.e(hx, hy + 1, 3, 2, 'O'); g.p([[hx - 2, hy - 4], [hx + 2, hy - 4], [hx, hy - 7]], 'Y');
    for (let k = 0; k < 3; k++) g.e(hx + 1 + k + s, hy - 9 - k * 4, 1.6 + k * .5, 1.4, 'G');
    g.o('k'); }), { k: '#0a0404', x: '#000000', W: '#f8f4ec', w: '#c8c0b4', R: '#b02028', r: '#701418', S: '#e0d0c0', s: '#a89080', n: '#3a2a20', Y: '#e8c050', I: '#8a7030', O: '#ff8030', G: '#a8a49c' }, { glow: 'O' });

  // THE DRAIN KING: a pale crowned alligator crawling out of a pipe, wearing a crown of matted hair-clog that drags behind it
  R('boss_drainking', F(64, 40, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[44, 22], [62, 18 + s], [60, 24], [44, 30]], 'A'); for (let k = 0; k < 5; k++) g.px(46 + k * 3, 21 - k * .3, 'a');
    for (const [x, d] of [[18, 0], [26, 1], [38, 1], [44, 0]]) g.l(x, 28, x + (d ? s : -s) * 2 - 2, 36, 'A', 1);
    g.e(30, 24, 16, 8, 'Aa'); for (let k = 0; k < 7; k++) g.p([[20 + k * 4, 17], [22 + k * 4, 17], [21 + k * 4, 14]], 'a');
    const jo = at ? 4 : 0; g.p([[16, 20 - jo], [0, 21 - jo], [0, 23], [16, 24]], 'A'); g.p([[16, 25], [0, 24 + jo * .5], [1, 28 + jo * .5], [16, 29]], 'a');
    for (let k = 0; k < 6; k++) { g.px(2 + k * 2.4, 23, 'W'); g.px(3 + k * 2.4, 24 + jo * .5, 'W'); }
    g.e(14, 18 - jo * .3, 3, 2.4, 'A'); g.e(14, 18 - jo * .3, 1.6, 1.4, 'Y'); g.px(14, 18 - jo * .3, 'x');
    // the crown of hair-clog, and its long trailing rope
    for (let k = 0; k < 5; k++) g.l(18 + k * 2, 15, 17 + k * 2 + (k & 1), 9, 'H'); g.r(17, 13, 10, 3, 'H'); g.px(20, 13, 'G').px(24, 14, 'G');
    for (let k = 0; k < 12; k++) g.px(26 + k * 3, 14 + sn(k + f) * 2 - k * .3, 'H');
    g.o('k'); }), { k: '#060a04', x: '#000000', W: '#f0f0e0', A: '#c8d0b8', a: '#8a9878', Y: '#e0ff60', H: '#3a2e20', G: '#80c040' }, { glow: 'Y' });

  // THE HEAD GARDENER: a topiary giant clipped into a gardener's shape, roses for eyes, two great hedge-shears for hands
  R('boss_headgardener', F(52, 64, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(14, 52, 24, 10, 'P'); g.r(14, 52, 24, 2, 'p'); g.r(12, 50, 28, 3, 'p');
    g.e(26, 36, 13, 16, 'Ll'); g.e(26, 14, 10, 10, 'Ll'); for (const [x, y] of [[20, 28], [30, 40], [22, 44], [34, 30], [18, 38]]) g.px(x, y, 'd');
    g.e(22, 13, 2.4, 2.4, 'R').e(30, 13, 2.4, 2.4, 'R'); g.px(22, 13, 'r').px(30, 13, 'r'); g.l(22, 19, 30, 19, 'd');
    g.r(17, 4, 18, 3, 'Y'); g.p([[20, 4], [32, 4], [30, -1], [22, -1]], 'Y');
    // the shears: open on the idle, scissored shut on the attack
    const sh = (ax, ay, bx, by, open) => { g.l(ax, ay, bx, by, 'L', 1); g.l(bx, by, bx - 10, by - open, 'I'); g.l(bx, by, bx - 10, by + open, 'I'); g.e(bx, by, 1.6, 1.6, 'w'); };
    sh(14, 30, 10, 32 + s, at ? 0 : 4); sh(38, 30, 46, 26, at ? 0 : 4);
    g.o('k'); }), { k: '#040a04', x: '#000000', L: '#4aa040', l: '#2a6a28', d: '#1a4018', R: '#ff3050', r: '#a01030', I: '#d0d8e0', w: '#7a5a3a', P: '#c06040', p: '#e08860', Y: '#e8c868' });

  // THE EYE OF THE STORM: a vast calm eye in a spiral of black cloud, lightning for lashes
  R('boss_stormeye', F(60, 56, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (let k = 0; k < 40; k++) { const a = k * .3 + f * .4, r = 6 + k * .6; g.e(30 + cs(a) * r, 26 + sn(a) * r * .7, 3 + k * .06, 2.4 + k * .05, k & 1 ? 'C' : 'c'); }
    g.e(30, 26, 11, 8, 'W'); g.e(30, 26, 6, 6, at ? 'Y' : 'B'); g.e(30, 26, 3, 4, 'x'); g.px(28, 24, 'W');
    for (let k = 0; k < 6; k++) { const x = 21 + k * 3.6, y = 18 - (k === 0 || k === 5 ? -2 : 0); g.l(x, y, x - 1 + (k & 1) * 2, y - 4, 'Y'); g.l(x - 1 + (k & 1) * 2, y - 4, x + 1, y - 7, 'Y'); }
    if (at) for (let k = 0; k < 3; k++) { const x = 10 + k * 18; g.l(x, 44, x + 3, 48, 'Y'); g.l(x + 3, 48, x, 52, 'Y'); g.l(x, 52, x + 4, 55, 'Y'); }
    g.o('k'); }), { k: '#04060c', x: '#000000', W: '#ffffff', C: '#2a3048', c: '#1a1e30', B: '#4a90e0', Y: '#fff080' }, { glow: 'Y', fly: 4 });

  // THE RED SQUIGGLE: a thick wavy red underline come loose from a misspelt word, with eyes, a caret for a nose and a cursor that blinks
  R('boss_squiggle', F(60, 40, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, ph = f * 1.1;
    for (let x = 4; x < 58; x++) { const y = 26 + sn(x * .45 + ph) * (at ? 6 : 4); g.r(x, y - 2, 1, 5, 'R'); g.px(x, y - 2, 'r'); g.px(x, y + 2, 'd'); }
    const hy = 26 + sn(4 * .45 + ph) * (at ? 6 : 4); g.e(6, hy - 2, 6, 5, 'R'); g.e(4, hy - 4, 2, 2, 'W').e(9, hy - 4, 2, 2, 'W'); g.px(4, hy - 4, 'x').px(9, hy - 4, 'x');
    g.p([[5, hy], [6, hy - 2], [7, hy]], 'd'); if (at) { g.l(0, hy + 1, 4, hy + 1, 'x'); g.l(-2, hy + 3, 2, hy, 'R'); }
    // the misspelt word it came from, faint above it, and a blinking cursor
    for (const [x, c] of [[18, 0], [24, 1], [30, 0], [36, 1], [42, 0], [48, 1]]) { g.r(x, 8, 4, 7, 'n'); g.r(x + 1, 9, 2, 5, 'b'); }
    if (s) g.l(54, 6, 54, 16, 'x');
    g.o('k'); }), { k: '#0a0204', x: '#000000', W: '#ffffff', R: '#e01020', r: '#ff6060', d: '#700010', n: '#3a3a40', b: '#c8c8d0' });

  // THE LOBSTER TOURIST: a sunburnt lobster in a floral shirt and sunglasses, a cocktail with an umbrella in each claw
  R('boss_lobster', F(60, 54, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (let k = 0; k < 3; k++) { g.l(22 + k * 6, 40, 16 + k * 6 - s * 2, 52, 'R'); g.l(34 + k * 4, 40, 40 + k * 4 + s * 2, 52, 'R'); }
    g.e(40, 38, 12, 6, 'Rr'); g.p([[50, 36], [60, 32], [60, 44], [50, 42]], 'r');
    g.p([[16, 22], [40, 22], [42, 44], [14, 44]], 'F'); for (const [x, y] of [[20, 28], [30, 34], [36, 26], [24, 40], [38, 40]]) { g.e(x, y, 2.4, 2.4, 'Y'); g.px(x, y, 'O'); } g.l(28, 22, 28, 44, 'f');
    g.e(28, 14, 9, 8, 'Rr'); g.l(24, 6, 18, -2, 'R').l(32, 6, 38, -2, 'R'); g.r(19, 11, 18, 4, 'x'); g.r(20, 12, 7, 2, 'B').r(29, 12, 7, 2, 'B'); g.l(24, 18, 32, 19, 'r');
    // claws with cocktails: thrust forward on the attack
    const cx = at ? 2 : 6; g.l(16, 28, cx + 6, 26, 'R', 1); g.e(cx + 2, 24, 5, 4, 'R'); g.p([[cx - 3, 22], [cx + 2, 25], [cx - 3, 27]], 'x');
    g.l(42, 28, 50, 20, 'R', 1); g.e(52, 16, 5, 4, 'R');
    g.p([[48, 6], [56, 6], [52, 12]], 'W'); g.p([[49, 7], [55, 7], [52, 10]], 'P'); g.l(52, 12, 52, 14, 'W'); g.l(54, 6, 56, 0, 'Y'); g.p([[53, 0], [59, 0], [56, -2]], 'P');
    g.o('k'); }), { k: '#0a0402', x: '#000000', W: '#ffffff', R: '#e84020', r: '#a02010', F: '#30a0c0', f: '#20708a', Y: '#ffe060', O: '#ff6080', B: '#3050a0', P: '#ff70a0' });

  // THE TOW TRUCK: a battered tow truck with amber beacons for eyes, a boom and hook for an arm, a parking ticket under its wiper
  R('boss_towtruck', F(64, 46, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.e(14, 40, 6, 6, 'x'); g.e(14, 40, 3, 3, 'I'); g.e(48, 40 + s, 6, 6, 'x'); g.e(48, 40 + s, 3, 3, 'I');
    g.r(4, 22, 30, 16, 'Yy'); g.r(4, 22, 30, 2, 'W'); g.r(8, 8, 20, 15, 'Y'); g.r(10, 10, 14, 9, 'G'); g.r(10, 10, 14, 1, 'W');
    g.r(10, 5, 4, 3, 'O').r(20, 5, 4, 3, 'O'); g.e(15, 14, 2, 2, 'W').e(21, 14, 2, 2, 'W'); g.px(14, 14, 'x').px(20, 14, 'x');
    g.r(2, 28, 4, 6, 'I'); g.r(14, 18, 6, 2, 'W'); g.r(15, 19, 4, 3, 'P');
    g.r(32, 26, 30, 12, 'n'); g.r(32, 26, 30, 2, 'I');
    // the boom and hook: swung forward over its head on the attack
    if (at) { g.l(40, 26, 18, 0, 'I', 1); g.l(18, 0, 8, 2, 'n'); g.l(8, 2, 6, 8, 'I'); g.p([[4, 8], [8, 8], [8, 12], [5, 12]], 'I'); }
    else { g.l(40, 26, 58, 6, 'I', 1); g.l(58, 6, 58, 18, 'n'); g.p([[56, 18], [60, 18], [60, 22], [57, 22]], 'I'); }
    g.o('k'); }), { k: '#0a0802', x: '#000000', W: '#fff8e0', Y: '#e8b020', y: '#a87010', G: '#2a3440', O: '#ff9020', I: '#8a8e98', n: '#3a3a40', P: '#ffffff' }, { glow: 'O' });

  // THE ASTRONOMER ROYAL: an old astronomer in a cloak of star charts, a brass telescope for a staff, a little orrery turning above his head
  R('boss_astronomer', F(44, 64, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[12, 26], [30, 26], [38, 62], [4, 62]], 'C'); g.p([[12, 26], [18, 26], [12, 62], [4, 62]], 'c');
    for (const [x, y] of [[16, 34], [26, 40], [20, 50], [30, 54], [10, 52], [32, 46]]) { g.px(x, y, 'W'); } g.l(16, 34, 26, 40, 'b').l(26, 40, 20, 50, 'b').l(20, 50, 30, 54, 'b');
    g.e(21, 20, 6, 7, 'Ss'); g.px(19, 19, 'x').px(23, 19, 'x'); for (let k = 0; k < 5; k++) g.l(17 + k * 2, 23, 16 + k * 2, 30, 'W');
    g.p([[12, 16], [30, 16], [21, 10]], 'C'); g.px(21, 12, 'Y');
    // the orrery over his head
    g.e(21, 4, 2, 2, 'Y'); for (let k = 0; k < 3; k++) { const a = f * .9 + k * 2.1, r = 4 + k * 3; g.e(21 + cs(a) * r, 4 + sn(a) * r * .35, 1.4, 1.4, ['B', 'R', 'G'][k]); }
    // the telescope: raised to the sky on the attack
    if (at) { g.l(12, 30, 4, 20, 'C', 1); g.l(6, 26, 0, 4, 'Y', 1); g.e(0, 4, 2, 2, 'W'); } else { g.l(12, 30, 6, 40, 'C', 1); g.l(6, 30, 2, 62, 'Y', 1); g.e(6, 30, 2, 2, 'W'); }
    g.o('k'); }), { k: '#04040c', x: '#000000', W: '#ffffff', C: '#2a2a70', c: '#1a1a48', b: '#6a70c0', S: '#e8d8c8', s: '#b0a090', Y: '#e8c050', B: '#60a0ff', R: '#ff6040', G: '#60e080' }, { glow: 'W' });

  // THE POT OF GOLD: the cauldron at the end of the rainbow, heaped with coins, two eyes in the gold, the rainbow still pouring in
  R('boss_potofgold', F(56, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    const RB = ['R', 'O', 'Y', 'G', 'B', 'V']; for (let k = 0; k < 6; k++) { const x = 34 + k * 2; g.l(x, 0, x - 4, 26, RB[k], 1); }
    g.l(14, 52, 10, 59, 'n', 1); g.l(42, 52, 46, 59, 'n', 1); g.l(28, 54, 28, 59, 'n', 1);
    g.e(28, 40, 22, 16, 'Nn'); g.e(28, 26, 22, 5, 'n');
    const h = at ? 6 : 0; g.e(28, 24 - h * .5, 19, 5 + h * .4, 'Y'); for (let k = 0; k < 14; k++) g.e(12 + (k * 7) % 32, 22 - (k % 3) * 2 - h * .5, 2, 1.4, k & 1 ? 'y' : 'W');
    g.e(20, 26 - h * .5, 2.4, 2, 'W').e(34, 26 - h * .5, 2.4, 2, 'W'); g.px(20, 26 - h * .5, 'x').px(34, 26 - h * .5, 'x');
    if (at) for (let k = 0; k < 5; k++) g.e(10 + k * 9, 8 + (k & 1) * 4, 2, 2, 'Y');
    g.e(28, 40, 4, 3, 'y'); g.px(28, 40, 'W');
    g.o('k'); }), { k: '#060402', x: '#000000', W: '#ffffff', N: '#3a3a40', n: '#1a1a20', Y: '#ffd040', y: '#c89020', R: '#ff4040', O: '#ff9030', G: '#40d060', B: '#4080ff', V: '#a050e0' }, { glow: 'YW' });

  // THE RECORD BREAKER: a land-speed car with a jet engine, a driver's face in the bubble canopy, parachute packs, salt flying behind
  R('boss_recordbreaker', F(66, 34, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[0, 22], [16, 14], [56, 14], [64, 18], [64, 26], [8, 28]], 'W'); g.p([[0, 22], [16, 14], [56, 14], [58, 18], [8, 22]], 'w'); g.l(6, 24, 62, 24, 'R', 1);
    g.e(26, 14, 7, 5, 'B'); g.e(26, 15, 3, 3, 'S'); g.px(25, 14, 'x'); g.r(23, 11, 6, 2, 'R');
    g.r(48, 6, 10, 10, 'I'); g.p([[50, 6], [58, 6], [62, 0], [54, 0]], 'R'); g.e(64, 20, 2, 4, 'x');
    if (at) { g.e(68, 20, 4, 3, 'O'); g.e(70, 20, 2, 2, 'Y'); } else g.e(66, 20, 2, 2, 'O');
    g.e(14, 28, 4, 4, 'x'); g.e(14, 28, 2, 2, 'I'); g.e(50, 28, 4, 4, 'x'); g.e(50, 28, 2, 2, 'I');
    for (let k = 0; k < 4; k++) g.px(56 + k * 3 + s, 30 + (k & 1), 'W');
    g.r(36, 16, 4, 6, 'Y'); g.px(37, 18, 'x');
    g.o('k'); }), { k: '#06060a', x: '#000000', W: '#f8f8f8', w: '#c8ccd4', R: '#e02030', B: '#4ad0ff', S: '#f0c8a0', I: '#5a5e68', O: '#ff9020', Y: '#fff080' }, { glow: 'OY' });

  // THE PLAGUE DOCTOR: a long beaked mask with round glass eyes, a wide-brimmed hat, a black waxed coat, a pointing cane, green bad air
  R('boss_plaguedoctor', F(44, 64, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[12, 22], [30, 22], [38, 62], [4, 62]], 'C'); g.p([[12, 22], [18, 22], [12, 62], [4, 62]], 'c'); g.l(21, 26, 21, 60, 'x');
    g.e(21, 16, 6, 7, 'C'); g.p([[16, 16], [0, 26], [14, 22]], 'B'); g.p([[16, 16], [4, 22], [14, 20]], 'b');
    g.e(18, 14, 2.4, 2.4, 'G').e(24, 14, 2.4, 2.4, 'G'); g.px(17, 13, 'W').px(23, 13, 'W');
    g.e(21, 8, 14, 3, 'n'); g.r(14, 0, 14, 8, 'n'); g.r(14, 6, 14, 1, 'B');
    if (at) { g.l(12, 28, 2, 24, 'C', 1); g.l(2, 24, -4, 18, 'w'); } else { g.l(12, 28, 8, 38, 'C', 1); g.l(8, 38, 6, 62, 'w'); }
    for (let k = 0; k < 4; k++) g.e(8 + k * 8 + s, 60 - ((f * 5 + k * 7) % 14), 2, 1.6, 'G');
    g.o('k'); }), { k: '#040604', x: '#000000', W: '#ffffff', C: '#2a2a28', c: '#181816', n: '#101010', B: '#e0d0a8', b: '#a89878', G: '#80e060', w: '#7a5a3a' }, { glow: 'G' });

  // THE GANTRY CRANE: a rusty container crane walking on its own four legs, a spreader for a head, a container clamped in it
  R('boss_gantry', F(60, 66, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    for (const [x, d] of [[10, 0], [22, 1], [38, 1], [50, 0]]) { g.l(x, 26, x + (d ? s : -s) * 2, 62, 'O'); g.l(x + 1, 26, x + 1 + (d ? s : -s) * 2, 62, 'o'); }
    for (let y = 32; y < 60; y += 9) { g.l(10, y, 22, y + 6, 'o'); g.l(38, y, 50, y + 6, 'o'); } g.r(6, 62, 20, 3, 'x').r(34, 62, 20, 3, 'x');
    g.r(2, 20, 56, 7, 'O'); g.r(2, 20, 56, 2, 'Y'); for (let x = 4; x < 56; x += 6) g.l(x, 22, x + 3, 26, 'o');
    g.r(36, 8, 14, 12, 'O'); g.r(38, 10, 10, 6, 'G'); g.e(41, 13, 1.4, 1.4, 'Y').e(46, 13, 1.4, 1.4, 'Y');
    // the spreader and its container: dropped low on the attack
    const cy = at ? 44 : 32; g.l(10, 27, 10, cy, 'I'); g.l(26, 27, 26, cy, 'I'); g.r(4, cy, 28, 3, 'I'); g.r(4, cy + 3, 28, 12, 'B'); for (let x = 6; x < 32; x += 3) g.l(x, cy + 4, x, cy + 14, 'b');
    g.o('k'); }), { k: '#0a0602', x: '#000000', O: '#e06020', o: '#903810', Y: '#ffd040', G: '#2a3440', I: '#5a5e68', B: '#2a70b0', b: '#1a4a78' }, { glow: 'Y' });

  // THE LAST UMBRELLA: a great black umbrella walking on its own with nobody under it, rain pouring off every spoke, a crook handle
  R('boss_umbrella', F(56, 60, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, sp = at ? 4 : 0;
    g.l(28, 20, 28, 52, 'I', 1); g.e(32, 54, 4, 4, 'w'); g.e(32, 54, 2, 2, 'x'); g.r(28, 50, 2, 4, 'w');
    g.p([[2, 20 + sp], [28, 2 - sp], [54, 20 + sp]], 'U'); for (let k = 0; k <= 6; k++) { const x = 2 + k * 52 / 6; g.l(28, 2 - sp, x, 20 + sp, 'u'); g.px(x, 20 + sp, 'I'); }
    for (let k = 0; k < 6; k++) { const x = 4 + k * 52 / 6 + 4, y0 = 21 + sp; g.e(x, y0 + 1 + ((f * 4 + k * 5) % 10) * 3, 1, 2, 'T'); g.e(x, y0 + 4 + ((f * 4 + k * 5 + 5) % 10) * 3, 1, 1.4, 'T'); }
    g.px(28, 0 - sp, 'I'); g.e(20, 13, 1.6, 1.4, 'T').e(36, 13, 1.6, 1.4, 'T');
    g.o('k'); }), { k: '#04060a', x: '#000000', U: '#1a1c24', u: '#2e3240', I: '#8a8e98', w: '#6a4a2a', T: '#a0d0ff' }, { glow: 'T', fly: 3 });
})();
