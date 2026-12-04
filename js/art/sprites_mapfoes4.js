// Lanternwitch — MAP FOES batch 3a sprites: monsters + rulers of Rice Paddy, Residence (palace), Parking Garage, Pier, Quarantine,
// Fleet (redsteel), Gamer (rgb), Scrapyard (scrapheap), and the rulers of the Wooden Fortress + the Ice Cream Parlor.
// Data js/data/foes_maps4.js, text js/text/en_mapfoes.js.
// Painter: js/art/paint.js. Sprites face LEFT, light from the upper-left, 1px dark outline. Frames: 0/1 walk, 2 attack.
// g.l(x0,y0,x1,y1,c,th): th is 1 (double width) or a second colour char, never a number > 1.
(function () {
  const LW = window.LW, { F } = LW.Paint;
  const R = (id, frames, pal, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal }, extra || {}));
  const cs = Math.cos, sn = Math.sin;

  // ================================================================ RICE PADDY: green seedlings, mud, straw, koi
  const PD = { k: '#10180c', x: '#000000', T: '#8ad050', t: '#4a9a30', h: '#2a5a18', G: '#a0e060', g: '#5aa030', M: '#c8a070', m: '#8a6a40', n: '#4a3420',
    Y: '#f8e8a0', y: '#d8b860', q: '#9a7a30', O: '#ff8a30', o: '#d04a10', W: '#ffffff', w: '#e0e8f0', B: '#80c8e8', b: '#3a7aa8', R: '#e03020', S: '#d8dce4', s: '#8a909a' };
  // a fat paddy frog (leaper): the attack frame is the leap, legs out
  R('pd_frog', F(14, 12, 3, (g, f) => { const at = f === 2, s = f === 1 ? 1 : 0, u = at ? -2 : 0;
    if (at) g.l(10, 9, 14, 12, 't').l(9, 10, 12, 12, 't'); else g.e(11, 9 + s, 2.6, 1.8, 't');
    g.e(7, 8 + u, 5.5, 3.6, 'Tth'); g.e(6, 9 + u, 3, 1.4, 'Y'); g.e(4, 4 + u, 1.8, 1.8, 'Tt').e(8, 4 + u, 1.8, 1.8, 'Tt'); g.px(4, 4 + u, 'x').px(8, 4 + u, 'x');
    g.l(2, 7 + u, 6, 7 + u, 'h'); g.r(2, 11 + u, 2, 1, 't'); g.o('k'); }), PD);
  // a koi flopping along the bunds (swarm)
  R('pd_koi', F(14, 10, 2, (g, f) => { const s = f ? 1 : 0;
    g.p([[11, 5], [14, 2 + s], [14, 8 - s]], 'O'); g.p([[6, 8], [8, 8], [7, 10]], 'O'); g.e(6, 5 - s, 5.5, 3, 'W'); g.e(5, 4 - s, 2, 1.5, 'O').e(9, 6 - s, 1.6, 1, 'o').e(3, 6 - s, 1, .8, 'R');
    g.px(2, 4 - s, 'x').px(0, 6 - s, 'y'); g.o('k'); }), PD);
  // a straw scarecrow in a kasa hat, swinging its pole arm (melee)
  R('pd_scarecrow', F(16, 28, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.l(8, 12, 8, 27 - s, 'm', 1); if (at) g.l(-1, 18, 15, 12, 'm'); else g.l(0, 13, 16, 13 + s, 'm');
    g.p([[3, 12], [13, 12], [15, 24], [1, 24]], 'Y'); for (let x = 3; x < 14; x += 3) g.l(x, 14, x - 1, 23, 'y'); for (let x = 1; x < 16; x += 2) g.px(x, 24, 'q');
    g.e(8, 8, 3.5, 3.5, 'M'); g.px(7, 8, 'x').px(9, 8, 'x'); g.l(6, 10, 10, 10, 'n'); g.p([[1, 6], [15, 6], [8, 1]], 'y'); g.l(1, 6, 15, 6, 'q'); g.l(8, 2, 3, 6, 'q');
    g.px(at ? -1 : 0, at ? 17 : 12, 'Y').px(at ? 0 : 16, at ? 19 : 12, 'Y'); g.o('k'); }), PD);
  // a kappa with a water-dish head and a shell (phaser: it sinks into the paddy and comes up beside you)
  R('pd_kappa', F(14, 20, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(5, 16, 2, 4, 't').r(8, 16, 2, 4 - s, 't'); g.e(10, 12, 3, 4.5, 'Mmn'); g.e(7, 12, 4.5, 5, 'Tth'); g.e(6, 13, 2.5, 3, 'Y');
    g.e(6, 6, 3.6, 3.4, 'Tt'); g.l(3, 4, 9, 4, 'h'); g.e(6, 3, 3, 1.2, 'B'); g.px(5, 3, 'W'); g.p([[1, 7], [4, 6], [4, 8]], 'y'); g.px(5, 6, 'x');
    if (at) { g.l(3, 10, -1, 8, 't'); g.e(-1, 7, 1.6, 1.6, 'T'); } else g.e(3, 13, 1.4, 1.4, 'T'); g.o('k'); }), PD);
  // THE HARVEST KAMI: a towering straw raincoat under a vast kasa hat, a white mask face, a sickle in each hand
  R('boss_kami', F(54, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(17, 51, 6, 6 - s, 'n').r(31, 51, 6, 6 + s - 1, 'n');
    g.p([[15, 16], [39, 16], [50, 52], [4, 52]], 'y');
    for (let y = 20; y < 53; y += 5) { const hw = 11 + (y - 16) * .33; for (let x = Math.round(27 - hw); x < 27 + hw; x += 2) g.px(x, y, (x + y) % 4 ? 'q' : 'Y').px(x + 1, y - 1, 'Y'); }
    g.l(40, 24, 46, 14, 'g').l(42, 26, 49, 18, 'g'); g.px(46, 13, 'Y').px(47, 14, 'Y').px(49, 17, 'Y').px(50, 18, 'Y');
    // arms + sickles
    const arm = (x0, dir) => { const hx = x0 + dir * (at ? 6 : 8), hy = at ? 12 : 34; g.l(x0, 24, hx, hy, 'y', 1); g.l(hx, hy, hx, hy - 6, 'm', 1);
      g.l(hx, hy - 6, hx + dir * 4, hy - 9, 'S', 1).l(hx + dir * 4, hy - 9, hx + dir * 3, hy - 12, 'S').px(hx + dir * 1, hy - 7, 's'); };
    arm(10, -1); arm(44, 1);
    g.e(27, 18, 6, 4.4, 'W'); g.r(23, 17, 3, 1, 'x').r(29, 17, 3, 1, 'x'); g.px(21, 19, 'R').px(33, 19, 'R').l(25, 21, 29, 21, 'R');
    g.p([[0, 15], [54, 15], [27, 1]], 'y'); g.l(0, 15, 54, 15, 'q', 1); for (const x of [8, 18, 36, 46]) g.l(27, 2, x, 14, 'q');
    g.l(27, 1, 25, -1, 'g').l(28, 1, 30, -1, 'g'); g.o('k'); }), PD, { light: ['#f8e8a0', 40, .25] });

  // ================================================================ RESIDENCE: white marble, gold veins, maroon, peacock blues
  const PL = { k: '#1a1210', x: '#000000', W: '#ffffff', w: '#e8e0d4', v: '#b8ac98', u: '#8a7c68', Y: '#fff0a0', y: '#f0c040', q: '#a07010',
    R: '#c03040', r: '#8a2a3a', n: '#4a1020', B: '#80e0ff', b: '#2a9ad8', d: '#1a4a90', G: '#40d0a0', g: '#20806a', S: '#f0c8a0', s: '#b08460' };
  // a peacock: it fans its tail to fire a spray of plume darts (ranged)
  R('pl_peacock', F(18, 22, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    if (at) { g.e(12, 9, 6, 8.5, 'g'); for (const [x, y] of [[8, 4], [12, 2], [16, 4], [9, 9], [15, 9], [12, 12], [17, 13]]) { g.e(x, y, 1.3, 1.3, 'B'); g.px(x, y, 'Y'); } }
    else { g.p([[11, 13], [18, 17 + s], [18, 21], [10, 18]], 'g'); g.px(16, 18, 'B').px(17, 20, 'Y'); }
    g.l(7, 17, 6, 21, 'q').l(10, 17, 11, 21 - s, 'q'); g.e(9, 13, 4, 4.5, 'Bbd'); g.l(6, 12, 5, 7, 'b', 1); g.e(5, 6, 2.2, 2.4, 'B');
    g.l(5, 3, 5, 1, 'G').px(4, 0, 'Y').px(6, 0, 'Y'); g.px(2, 6, 'y').px(4, 6, 'x').px(4, 5, 'W'); g.o('k'); }), PL);
  // a marble caryatid carrying a capital on her head (melee: brings it down on you)
  R('pl_caryatid', F(16, 28, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[4, 10], [12, 10], [14, 27], [2, 27]], 'w'); for (const x of [5, 8, 11]) g.l(x, 12, x + (x - 8) * .3, 26, 'v'); g.l(5, 13, 8, 18, 'y').l(8, 18, 7, 22, 'y'); g.r(2, 26, 12, 2 - s, 'v');
    if (at) { g.l(4, 11, 0, 12, 'w', 1); g.l(12, 11, 2, 13, 'w'); g.r(-1, 9, 9, 3, 'Wwv'); g.e(8, 7, 3, 3, 'Wwv'); }
    else { g.l(4, 10, 3, 3, 'w').l(12, 10, 13, 3, 'w'); g.r(1, 0, 14, 3, 'Wwv'); g.l(2, 1, 14, 1, 'y'); g.e(8, 6, 3, 3, 'Wwv'); }
    g.px(7, at ? 7 : 6, 'u').px(9, at ? 7 : 6, 'u'); g.o('k'); }), PL);
  // a gilded courtier in a maroon robe, flicking a golden fan (caster: light)
  R('pl_courtier', F(14, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[3, 10], [11, 10], [13, 26 - s], [1, 26]], 'R'); g.l(1, 25, 13, 25, 'y'); g.l(3, 12, 11, 20, 'y'); g.l(7, 11, 7, 24, 'r');
    g.e(7, 7, 3, 3, 'Ss'); g.px(6, 7, 'x').px(8, 7, 'x'); g.r(4, 0, 6, 4, 'Yyq'); g.px(7, 1, 'B');
    if (at) { g.p([[-1, 4], [3, 2], [3, 9]], 'Y'); g.l(-1, 4, 3, 6, 'y'); g.l(3, 10, 2, 7, 'S'); } else { g.p([[1, 13], [4, 11], [4, 16]], 'Y'); } g.o('k'); }), PL, { glow: 'Y' });
  // a halberdier in gilt armour with a maroon plume (charger: halberd lowered)
  R('pl_halberdier', F(18, 28, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(6, 20, 3, 8, 'u').r(10, 20, 3, 8 - s, 'u'); g.r(5, 10, 9, 11, 'Yyq'); g.l(5, 15, 13, 15, 'q'); g.r(4, 18, 11, 3, 'R');
    g.e(9, 6, 3.6, 3.6, 'Yyq'); g.l(7, 6, 10, 6, 'x'); g.l(10, 2, 14, 0, 'R', 1);
    if (at) { g.l(-1, 14, 13, 14, 'u'); g.p([[-1, 11], [2, 14], [-1, 17]], 'W'); g.l(0, 12, 0, 16, 'v'); }
    else { g.l(3, 0, 3, 27, 'u'); g.p([[1, 0], [5, 2], [3, 5]], 'W'); g.px(1, 3, 'v'); } g.o('k'); }), PL);
  // THE MARBLE EMPRESS: marble skin veined with gold, a peacock-plume fan behind her, a maroon gown, a tall gilt crown
  R('boss_empress', F(50, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.e(25, 24, at ? 24 : 22, at ? 22 : 19, 'g'); for (let k = 0; k < 9; k++) { const a = 3.4 + k * .33, x = 25 + cs(a) * (at ? 19 : 17), y = 24 + sn(a) * (at ? 18 : 15); g.e(x, y, 2, 2, 'B'); g.px(x, y, 'Y'); }
    g.p([[17, 26], [33, 26], [46, 57], [4, 57]], 'R'); for (const x of [12, 20, 30, 38]) g.l(25 + (x - 25) * .3, 30, x, 56, 'r'); g.l(4, 56, 46, 56, 'y'); g.l(10, 46, 40, 46, 'b');
    g.r(19, 21, 12, 9, 'Wwv'); g.l(21, 22, 25, 28, 'y'); g.l(28, 22, 26, 26, 'y');
    if (at) { g.l(19, 22, 10, 12, 'w', 1).l(31, 22, 40, 12, 'w', 1); g.e(9, 11, 2.4, 2.4, 'Y').e(41, 11, 2.4, 2.4, 'Y'); }
    else { g.l(19, 23, 13, 33 + s, 'w', 1).l(31, 23, 37, 33 - s, 'w', 1); g.p([[7, 30], [14, 34], [9, 38]], 'B'); }
    g.e(25, 14, 5, 6, 'Wwv'); g.l(22, 16, 23, 19, 'y'); g.r(22, 14, 2, 1, 'd').r(27, 14, 2, 1, 'd'); g.px(25, 18, 'R');
    g.p([[18, 9], [32, 9], [34, 0], [29, 4], [25, -1], [21, 4], [16, 0]], 'y'); g.l(18, 9, 32, 9, 'q'); g.px(25, 4, 'B').px(18, 3, 'R').px(32, 3, 'R'); g.o('k'); }), PL, { glow: 'Y', light: ['#fff0a0', 44, .3] });

  // ================================================================ PARKING GARAGE: concrete, cone orange, lane yellow, exhaust grey
  const PG = { k: '#0c0c10', x: '#000000', O: '#ff8a30', o: '#d04a10', W: '#ffffff', w: '#e0e4e8', v: '#a0a8b0', u: '#5a6068', d: '#2a2a32',
    Y: '#ffe040', y: '#c8a010', R: '#ff3030', r: '#a01818', B: '#80c0ff', b: '#3a6ab0', S: '#d0d4dc', s: '#8a8e98' };
  // a traffic cone on little feet (swarm)
  R('pg_cone', F(10, 14, 2, (g, f) => { const s = f ? 1 : 0;
    g.p([[5, 0], [9, 11], [1, 11]], 'O'); g.l(3, 5, 7, 5, 'W').l(2, 8, 8, 8, 'W'); g.r(0, 11, 11, 2, 'o'); g.px(4, 6, 'x').px(6, 6, 'x');
    g.px(2 + s, 13, 'd').px(7 - s, 13, 'd'); g.o('k'); }), PG);
  // a runaway hubcap with a tyre still on it (charger), spokes turning
  R('pg_hubcap', F(14, 14, 3, (g, f) => { g.e(7, 7, 6.5, 6.5, 'd'); g.e(7, 7, 4.5, 4.5, 'Wwv');
    for (let k = 0; k < 5; k++) { const a = k * 1.2566 + f * .5; g.l(7, 7, 7 + cs(a) * 4, 7 + sn(a) * 4, 'u'); } g.e(7, 7, 1.4, 1.4, 'v'); g.px(5, 6, 'R').px(9, 6, 'R'); g.o('k'); }), PG, { glow: 'R' });
  // a parking meter, EXPIRED flag up, spitting coins (turret)
  R('pg_meter', F(10, 24, 3, (g, f) => { const at = f === 2;
    g.r(4, 12, 3, 12, 'u'); g.r(2, 22, 7, 2, 'd'); g.r(1, 1, 9, 11, 'Ssu'); g.r(2, 3, 7, 4, 'd'); g.px(3, 4, 'Y').px(7, 4, 'Y'); g.l(5, 6, 3 + f * 2, 5, 'R');
    g.r(4, 9, 3, 1, 'x'); if (at || f === 1) g.r(2, 3, 7, 2, 'R'); if (at) g.e(5, 9, 1.4, 1.4, 'Y'); g.o('k'); }), PG, { glow: 'YR' });
  // a ghost of exhaust fumes (phaser)
  R('pg_fumes', F(16, 16, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.e(13, 13 - s, 2, 1.5, 'v'); g.e(4, 10, 3, 3, 'w').e(11, 11, 3, 2.5, 'v'); g.e(8, 7, 6, 5, 'Wwv'); g.e(6, 6, 1, 1.4, 'x').e(10, 6, 1, 1.4, 'x'); g.e(8, 9, at ? 2 : 1.5, at ? 1.6 : 1, 'd'); g.o('k'); }), PG);
  // THE TOW TRUCK: a yellow wrecker with headlight eyes, a grille full of teeth, a beacon, and a tow hook on a crane
  R('boss_towtruck', F(58, 48, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    // crane + hook
    if (at) { g.l(34, 24, 18, 2, 's', 1); g.l(18, 2, 6, 6, 'd'); g.l(6, 6, 6, 10, 'S').l(6, 10, 3, 10, 'S').l(3, 10, 3, 8, 'S'); }
    else { g.l(34, 24, 52, 6, 's', 1); g.l(52, 6, 54, 16 + s, 'd'); g.l(54, 16 + s, 54, 20 + s, 'S').l(54, 20 + s, 51, 20 + s, 'S').l(51, 20 + s, 51, 18 + s, 'S'); }
    g.r(26, 24, 30, 8, 'vud'.slice(0, 1) + 'ud'); for (let x = 28; x < 54; x += 4) g.l(x, 25, x, 30, 'd');
    g.r(2, 30, 54, 8, 'Yy'); g.l(2, 34, 56, 34, 'y'); g.r(2, 14, 24, 18, 'Yy'); g.r(6, 17, 14, 7, 'B'); g.l(7, 18, 11, 18, 'W'); g.l(6, 16, 20, 21, 'd', 1);
    g.r(0, 26, 4, 10, 's'); for (let y = 27; y < 36; y += 2) g.px(1, y, 'W').px(2, y, 'd'); g.e(3, 28, 2.2, 2.2, 'W').e(3, 28, 1, 1, 'Y');
    g.r(11, 11, 5, 3, f & 1 ? 'O' : 'Y');
    for (const x of [14, 44]) { g.e(x, 41, 6, 6, 'd'); g.e(x, 41, 3, 3, 'Wwv'); g.px(x + (s ? 1 : -1), 41 + (s ? -1 : 1), 'u'); }
    g.o('k'); }), PG, { glow: 'YOW', light: ['#ffb040', 46, .35] });

  // ================================================================ PIER: night harbour: crab reds, sea teals, hi-vis orange, lamp yellow
  const PR = { k: '#0a0c10', x: '#000000', R: '#ff6040', r: '#c03018', n: '#701408', B: '#60c0e0', b: '#2a7a9a', d: '#0c3448', Y: '#ffe070', y: '#c89a20',
    W: '#ffffff', w: '#d0d8e0', O: '#ff9a20', o: '#d06010', S: '#f0c8a0', s: '#b08460', u: '#5a6068', D: '#2a2a44', V: '#6a6a90', P: '#ff9ab0' };
  // a dock crab (swarm)
  R('pr_crab', F(14, 10, 2, (g, f) => { const s = f ? 1 : 0;
    for (let x = 3; x < 12; x += 3) g.l(x, 7, x - 1 + s, 10, 'r'); g.e(7, 6, 5, 3, 'Rrn'); g.e(1, 3 + s, 2, 1.6, 'R').e(13, 3 - s, 2, 1.6, 'R'); g.px(0, 2 + s, 'n').px(14, 2 - s, 'n');
    g.l(5, 3, 5, 1, 'r').l(8, 3, 8, 1, 'r').px(5, 0, 'x').px(8, 0, 'x'); g.o('k'); }), PR);
  // a longshoreman in a hi-vis vest with a cargo hook (melee)
  R('pr_docker', F(16, 28, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(4, 19, 3, 9, 'D').r(9, 19, 3, 9 - s, 'D'); g.r(3, 10, 10, 10, 'Oo'); g.l(3, 15, 12, 15, 'Y'); g.l(7, 10, 7, 19, 'D');
    g.e(8, 7, 3.4, 3.4, 'Ss'); g.r(4, 2, 8, 3, 'r'); g.l(6, 9, 9, 9, 's'); g.px(6, 7, 'x').px(9, 7, 'x');
    if (at) { g.l(3, 11, 0, 5, 'S'); g.l(0, 5, 0, 2, 'u').l(0, 2, -1, 3, 'u'); } else { g.l(3, 12, 1, 17, 'S'); g.l(1, 17, 1, 20, 'u').l(1, 20, -1, 19, 'u'); } g.o('k'); }), PR);
  // a sea urchin rolling at you, spines bristling (exploder)
  R('pr_urchin', F(14, 14, 2, (g, f) => { for (let k = 0; k < 12; k++) { const a = k * .5236 + f * .26; g.l(7 + cs(a) * 4, 7 + sn(a) * 4, 7 + cs(a) * 6.8, 7 + sn(a) * 6.8, 'V'); }
    g.e(7, 7, 4.4, 4.4, 'VDk'); g.px(5, 7, 'Y').px(8, 7, 'Y'); g.o('k'); }), PR, { glow: 'Y' });
  // a night angler swimming through the air, lure lit (caster: light)
  R('pr_angler', F(18, 18, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[14, 9], [18, 5 + s], [18, 14 - s]], 'b'); g.e(9, 10, 6, 5, 'bdd'.slice(0, 1) + 'dD'); g.p([[2, 9], [6, 8], [6, 14], [2, 12]], 'x'); g.px(3, 9, 'W').px(5, 9, 'W').px(3, 12, 'W').px(5, 13, 'W');
    g.e(8, 7, 1.5, 1.5, 'Y'); g.px(8, 7, 'x'); g.l(9, 5, 6, 0, 'b').l(6, 0, 3, 2, 'b'); g.e(3, 3, at ? 2.4 : 1.6, at ? 2.4 : 1.6, at ? 'W' : 'Y'); g.o('k'); }), PR, { glow: 'YW', fly: 8 });
  // THE HARBOUR THING: a great dark cephalopod risen at the pier's end; one lamp-yellow eye, barnacles, a drowned chain, tentacles
  R('boss_harbourthing', F(58, 56, 3, (g, f) => { const at = f === 2;
    for (let i = 0; i < 7; i++) { const x0 = 6 + i * 7.5; for (let y = 32; y < 54; y++) { const w = Math.max(1, 4 - (y - 32) / 7), x = x0 + sn(y * .3 + f * 1.3 + i) * 3; g.r(x, y, w, 1, 'b'); if (y % 4 === 0 && w > 1.5) g.px(x + 1, y, 'P'); } }
    if (at) for (const [x0, d] of [[4, -1], [54, 1]]) for (let y = 4; y < 34; y++) { const x = x0 + sn(y * .25) * 3 * d; g.r(x, y, 3, 1, 'b'); if (y % 4 === 0) g.px(x + 1, y, 'P'); }
    g.e(29, 20, 17, 18, 'Bbd'); for (const [x, y] of [[18, 8], [38, 12], [41, 26], [16, 28], [33, 6]]) g.e(x, y, 1.4, 1.1, 'w');
    g.e(23, 21, 6.5, 5.5, 'Y'); g.r(22, 17, 3, 9, 'x'); g.px(20, 19, 'W'); g.e(35, 23, 3, 2.5, 'Y'); g.px(35, 23, 'x');
    for (let k = 0; k < 14; k++) g.px(12 + k * 2, 8 + k * 2, k & 1 ? 'u' : 'w');
    for (let x = 0; x < 58; x += 3) g.px(x, 55, 'B').px(x + 1, 54, 'W'); g.o('k'); }), PR, { glow: 'Y', light: ['#ffe070', 50, .35] });

  // ================================================================ QUARANTINE: lace-white mould, spore yellow-green, rotten brick
  const QT = { k: '#141410', x: '#000000', W: '#ffffff', w: '#e0e8d8', v: '#9aa890', Y: '#f0ffc0', y: '#c0d870', q: '#6a8030',
    M: '#b09080', m: '#6a4a3a', n: '#3a2418', S: '#d8c8b0', s: '#a09070', A: '#ffd890', D: '#2a2a2a', B: '#a0b0c0' };
  // a crawling lump of lace mould on many legs (swarm)
  R('qt_crawler', F(14, 10, 2, (g, f) => { const s = f ? 1 : 0; for (let x = 2; x < 13; x += 2) g.l(x, 7, x - 1 + ((x / 2 + s) & 1), 10, 'v');
    g.e(7, 6, 6, 3, 'Wwv'); for (let k = 0; k < 6; k++) g.px(2 + k * 2, 4 + (k & 1), 'v'); g.px(2, 5, 'x').px(3, 4, 'x'); g.l(1, 4, -1, 2, 'v'); g.o('k'); }), QT);
  // a swollen spore puff drifting at you (exploder)
  R('qt_spore', F(14, 16, 2, (g, f) => { const r = f ? 6 : 5.4; g.l(7, 13, 7, 16, 'q'); g.e(7, 7, r, r, 'Yyq'); g.e(4, 5, 1.2, 1.2, 'q').e(9, 9, 1.5, 1.5, 'q').e(9, 4, 1, 1, 'q');
    g.px(5, 7, 'x').px(8, 7, 'x'); g.px(1, 2 - f, 'Y').px(13, 3 + f, 'Y'); g.o('k'); }), QT);
  // a patient in a hospital gown, mould across half the face (melee)
  R('qt_patient', F(16, 28, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(5, 20, 2, 8, 's').r(9, 20, 2, 8 - s, 's'); g.p([[3, 10], [13, 10], [14, 21], [2, 21]], 'B'); g.l(8, 11, 8, 20, 'v'); g.e(10, 14, 3, 3, 'W'); g.px(12, 17, 'w');
    g.e(8, 6, 3.5, 3.8, 'Ss'); g.e(9, 5, 2.6, 3, 'W'); g.px(6, 6, 'x'); g.l(5, 9, 7, 9, 'n'); g.l(5, 2, 10, 2, 'n');
    if (at) { g.l(3, 11, -1, 12, 's').l(4, 13, 0, 15, 's'); } else g.l(3, 11, 1, 18, 's'); g.o('k'); }), QT);
  // a dusty white moth that flicks spores (ranged)
  R('qt_moth', F(16, 12, 3, (g, f) => { const s = f === 1 ? 2 : 0;
    g.p([[8, 6], [0, s], [1, 9]], 'w'); g.p([[8, 6], [16, s], [15, 9]], 'v'); g.px(3, 3 + s / 2, 'q').px(12, 3 + s / 2, 'q');
    g.e(8, 6, 1.6, 4, 'M'); g.e(8, 2, 1.4, 1.4, 'S'); g.l(7, 1, 5, -1, 'm').l(9, 1, 11, -1, 'm'); g.px(7, 2, 'x').px(9, 2, 'x'); if (f === 2) g.e(8, 11, 1.5, 1.5, 'Y'); g.o('k'); }), QT, { fly: 8 });
  // THE MOULD MOTHER: a lady in a rotting gown under a veil of lace mould, spore sacs blooming from her shoulders
  R('boss_mouldmother', F(50, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, sw = at ? 1.3 : 1;
    g.p([[15, 25], [35, 25], [47, 57], [3, 57]], 'm'); for (const x of [10, 19, 29, 38]) g.l(25 + (x - 25) * .3, 28, x, 56, 'n');
    for (let k = 0; k < 40; k++) { const x = 5 + ((k * 37) % 40), y = 32 + ((k * 13) % 24); if (y > 25 + Math.abs(x - 25) * .4) g.px(x, y, k % 3 ? 'w' : 'W'); }
    g.r(19, 18, 12, 9, 'Mmn'); g.e(13, 21, 5 * sw, 5 * sw, 'Yyq').e(37, 20, 6 * sw, 6 * sw, 'Yyq'); g.e(11, 20, 1.3, 1.3, 'q').e(39, 18, 1.6, 1.6, 'q').e(36, 23, 1.2, 1.2, 'q');
    g.l(19, 22, 12, 34 + s, 'S', 1).l(31, 22, 38, 34 - s, 'S', 1); g.e(25, 11, 5, 6, 'Ss'); g.px(23, 11, 'Y').px(27, 11, 'Y'); g.l(24, 15, 26, 15, 'n');
    for (let y = 3; y < 31; y++) for (let x = 15; x < 36; x++) if ((x * 3 + y * 5) % 7 === 0 && Math.abs(x - 25) < 6 + y * .35) g.px(x, y, 'W');
    g.p([[18, 5], [32, 5], [30, 1], [20, 1]], 'W'); if (at) for (let k = 0; k < 8; k++) g.px(6 + k * 5, 6 + (k % 3) * 3, 'Y'); g.o('k'); }), QT, { glow: 'Y' });

  // ================================================================ FLEET: red steel, brass, navy
  const RS = { k: '#140806', x: '#000000', R: '#ff6050', r: '#c83020', n: '#5a1008', Y: '#fff0b0', y: '#d8a830', q: '#7a5010', B: '#a0b8e0', b: '#3a5a9a', d: '#1a2a5a',
    W: '#ffffff', w: '#d0d4dc', S: '#f0c8a0', s: '#b08460', u: '#5a5a66', D: '#2a2a32', O: '#ff9030' };
  // a deckhand in a striped shirt with a big wrench (melee)
  R('rs_deckhand', F(16, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(4, 18, 3, 8, 'd').r(9, 18, 3, 8 - s, 'd'); g.r(3, 9, 10, 10, 'W'); for (let y = 10; y < 19; y += 2) g.l(3, y, 12, y, 'b');
    g.e(8, 6, 3.4, 3.4, 'Ss'); g.px(6, 6, 'x').px(9, 6, 'x'); g.r(4, 1, 8, 3, 'r'); g.l(2, 3, 6, 3, 'n');
    if (at) { g.l(3, 10, 0, 3, 'u'); g.r(-2, 0, 5, 3, 'u'); g.px(0, 1, 'D'); } else { g.l(2, 12, 1, 20, 'u'); g.r(-1, 19, 4, 3, 'u'); g.px(0, 20, 'D'); } g.o('k'); }), RS);
  // a sky gunner in a navy coat with a long musket (ranged: fire)
  R('rs_gunner', F(18, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(6, 18, 3, 8, 'D').r(11, 18, 3, 8 - s, 'D'); g.r(5, 9, 10, 11, 'Bbd'); g.px(8, 11, 'y').px(8, 14, 'y').px(8, 17, 'y');
    g.e(10, 6, 3.4, 3.4, 'Ss'); g.px(8, 6, 'x'); g.p([[4, 4], [16, 4], [10, 0]], 'd'); g.l(4, 4, 16, 4, 'y');
    g.l(0, 12, 12, 13, 'q'); g.l(-1, 12, 5, 12, 'u'); if (at) g.e(-1, 12, 2, 2, 'O'); g.o('k'); }), RS, { glow: 'O' });
  // a spiked balloon mine, a warning light blinking on top (exploder)
  R('rs_mine', F(14, 16, 2, (g, f) => { for (let k = 0; k < 8; k++) { const a = k * .785; g.l(7 + cs(a) * 4.5, 8 + sn(a) * 4.5, 7 + cs(a) * 6.5, 8 + sn(a) * 6.5, 'u'); }
    g.e(7, 8, 5, 5, 'Rrn'); g.px(4, 7, 'x').px(9, 7, 'x'); g.l(5, 10, 9, 10, 'x'); g.px(3, 5, 'y').px(11, 11, 'y'); g.px(7, 1, f ? 'Y' : 'n'); g.o('k'); }), RS, { glow: 'Y', fly: 10 });
  // a harpooner in a rubber coat and goggles, harpoon levelled (charger)
  R('rs_harpooner', F(18, 26, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(6, 18, 3, 8, 'D').r(11, 18, 3, 8 - s, 'D'); g.r(5, 9, 10, 11, 'Rrn'); g.l(5, 14, 14, 14, 'y');
    g.e(10, 6, 3.4, 3.4, 'Ss'); g.r(7, 5, 6, 2, 'Y'); g.px(8, 5, 'b').px(11, 5, 'b'); g.r(6, 1, 8, 3, 'd');
    const y = at ? 12 : 15; g.l(at ? -2 : 1, y, 13, y, 'u'); g.p([[at ? -3 : 0, y - 2], [at ? 0 : 3, y], [at ? -3 : 0, y + 2]], 'W'); g.o('k'); }), RS);
  // THE ADMIRAL: a red-steel coat with brass buttons, a vast bicorne, a white beard, a monocle, and a cannon for an arm
  R('boss_admiral', F(50, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(16, 50, 7, 7 - s, 'D').r(28, 50, 7, 7 + s - 1, 'D');
    g.p([[12, 21], [38, 21], [45, 52], [5, 52]], 'r'); g.p([[20, 21], [25, 34], [30, 21]], 'R'); for (let y = 26; y < 50; y += 5) g.px(19, y, 'y').px(31, y, 'y'); g.l(6, 46, 44, 46, 'y');
    g.r(10, 20, 7, 3, 'y').r(33, 20, 7, 3, 'y'); for (let x = 10; x < 17; x += 2) g.px(x, 23, 'q'); for (let x = 33; x < 40; x += 2) g.px(x, 23, 'q');
    g.l(38, 24, 44, 36, 'r', 1); g.e(44, 37, 2, 2, 'Ss');
    g.r(0, 28, 15, 6, 'uDD'.slice(0, 1) + 'DD'); g.r(0, 28, 15, 2, 'w'); g.r(-1, 27, 3, 8, 'D'); g.l(10, 26, 14, 26, 'y'); if (at) { g.e(-1, 30, 3, 3, 'O'); g.px(-1, 30, 'Y'); }
    g.e(25, 14, 6, 6, 'Ss'); g.e(25, 18, 5.4, 3.8, 'W'); g.l(21, 16, 29, 16, 'w'); g.px(23, 13, 'x').px(27, 13, 'x'); g.e(28, 13, 1.8, 1.8, 'y'); g.px(28, 13, 'x');
    g.p([[7, 10], [43, 10], [35, 2], [15, 2]], 'd'); g.l(7, 10, 43, 10, 'y', 1); g.e(25, 6, 2.2, 2.2, 'R'); g.o('k'); }), RS, { glow: 'O' });

  // ================================================================ GAMER: RGB on black plastic
  const RG = { k: '#0a0a12', x: '#000000', R: '#ff4060', G: '#40ff80', B: '#4080ff', P: '#ff60e0', V: '#8040e0', C: '#40e0ff', Y: '#ffe040',
    W: '#ffffff', w: '#e0e0f0', v: '#9090a8', u: '#5a5a70', d: '#2a2a3a', D: '#14141c' };
  const CYC = 'RGB';
  // a gaming mouse dragging its cable (swarm)
  R('rg_mouse', F(14, 10, 2, (g, f) => { const s = f ? 1 : 0; g.l(11, 6, 14, 4 + s * 2, 'd'); g.e(6, 6, 5.5, 3.5, 'u'); g.e(5, 5, 3, 1.5, 'v'); g.l(1, 5, 5, 5, 'd'); g.r(3, 3, 1, 2, 'D');
    g.l(2, 8, 10, 8, f ? 'P' : 'C'); g.px(2, 6, 'R'); g.o('k'); }), RG, { glow: 'PCR' });
  // a keycap hopping on its RGB underglow (leaper)
  R('rg_keycap', F(14, 14, 3, (g, f) => { g.l(1, 12, 12, 12, CYC[f]).l(2, 13, 11, 13, CYC[(f + 1) % 3]); g.r(1, 2, 12, 10, 'wvu'); g.r(3, 3, 8, 6, 'W');
    g.d(4, 4, 'u u u'); g.d(4, 5, 'u u u'); g.d(4, 6, ' u u '); g.px(3, 10, 'x').px(9, 10, 'x'); g.o('k'); }), RG, { glow: 'RGB' });
  // a case fan, blades spinning inside a rainbow ring (turret: a ring of bolts)
  R('rg_fan', F(16, 16, 3, (g, f) => { g.r(0, 0, 16, 16, 'd'); g.e(8, 8, 7, 7, CYC[f]); g.e(8, 8, 5.8, 5.8, 'D');
    for (let k = 0; k < 5; k++) { const a = k * 1.2566 + f * .7; g.l(8, 8, 8 + cs(a) * 5, 8 + sn(a) * 5, 'u'); g.px(8 + cs(a + .3) * 4, 8 + sn(a + .3) * 4, 'v'); }
    g.e(8, 8, 2, 2, 'u'); g.px(7, 7, 'R').px(9, 7, 'R'); g.px(1, 1, 'v').px(14, 1, 'v').px(1, 14, 'v').px(14, 14, 'v'); g.o('k'); }), RG, { glow: 'RGB' });
  // a wisp of fibre-optic strands, each tip lit (phaser)
  R('rg_wisp', F(14, 18, 3, (g, f) => { const T = 'PCYGR'; for (let i = 0; i < 7; i++) { const a = -2.6 + i * .55 + sn(f + i) * .15, x = 7 + cs(a) * 6, y = 9 + sn(a) * 8; g.l(7, 15, x, y, 'V'); g.px(x, y, T[(i + f) % 5]); }
    g.e(7, 14, 2.4, 2.4, 'W'); g.px(6, 14, 'x').px(8, 14, 'x'); g.o('k'); }), RG, { glow: 'PCYGRW', fly: 8 });
  // THE RIG: a PC tower with a glass side panel; two fans for eyes, a GPU for a grin, RAM sticks, rainbow edges, cable legs and arms
  R('boss_rig', F(50, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.l(14, 50, 9, 57, 'd', 1).l(36, 50, 41, 57 - s, 'd', 1); g.r(5, 56, 7, 2, 'v').r(38, 56 - s, 7, 2, 'v');
    if (at) { g.l(7, 20, -1, 6, 'd', 1).l(43, 20, 50, 6, 'd', 1); g.r(-2, 3, 4, 4, 'v').r(48, 3, 4, 4, 'v'); }
    else { g.l(7, 22, 1, 36 + s, 'd', 1).l(43, 22, 49, 36 - s, 'd', 1); g.r(-1, 36 + s, 4, 4, 'v').r(47, 36 - s, 4, 4, 'v'); }
    g.r(7, 2, 36, 48, 'vud'); g.r(11, 6, 28, 40, 'D');
    for (const [x, c] of [[19, CYC[f]], [31, CYC[(f + 1) % 3]]]) { g.e(x, 15, 5.5, 5.5, c); g.e(x, 15, 4.2, 4.2, 'D'); for (let k = 0; k < 4; k++) { const a = k * 1.57 + f * .8; g.l(x, 15, x + cs(a) * 4, 15 + sn(a) * 4, 'u'); } g.e(x, 15, 1.5, 1.5, 'W'); }
    g.r(13, 28, 24, 7, 'u'); g.l(14, 31, 35, 31, CYC[(f + 2) % 3]); for (let x = 15; x < 35; x += 3) g.px(x, at ? 33 : 29, 'W');
    for (const x of [30, 32, 34]) g.r(x, 37, 1, 7, 'G'); g.r(14, 38, 12, 6, 'd'); g.px(15, 39, 'P');
    g.l(7, 2, 7, 49, CYC[f]).l(42, 2, 42, 49, CYC[(f + 1) % 3]); g.px(38, 4, 'C'); g.o('k'); }), RG, { glow: 'RGBPCW', light: ['#ff60e0', 52, .4] });

  // ================================================================ SCRAPYARD: rust, scrap grey, fire
  const SH = { k: '#100a06', x: '#000000', R: '#f0a070', r: '#b0502a', n: '#5a2410', S: '#d0d4dc', s: '#8a8e98', u: '#3e424a',
    O: '#ff7a20', o: '#b02810', Y: '#ffe0a0', D: '#1a1a1a', W: '#ffffff', B: '#4a6a9a', b: '#2a3a5a' };
  // a rusty clockwork rat (swarm)
  R('sh_rat', F(14, 10, 2, (g, f) => { const s = f ? 1 : 0; g.l(11, 6, 14, 3 + s * 2, 's'); g.px(3, 9, 'u').px(7 - s, 9, 'u').px(10, 9, 'u');
    g.e(7, 6, 5, 3, 'Rrn'); g.e(3, 5, 2.5, 2.2, 'r'); g.e(4, 2, 1.4, 1.4, 's'); g.px(2, 4, 'O'); g.px(0, 6, 'u'); g.px(8, 3, 's').px(10, 4, 's'); g.o('k'); }), SH, { glow: 'O' });
  // a burning oil drum on stubby legs (exploder)
  R('sh_drum', F(12, 16, 2, (g, f) => { const s = f ? 1 : 0; g.r(1, 4, 10, 11, 'Bbb'.slice(0, 1) + 'b' + 'b'); g.r(1, 4, 2, 11, 'B'); g.l(1, 7, 11, 7, 'u').l(1, 11, 11, 11, 'u');
    g.e(9, 9, 1.5, 2, 'r'); g.p([[2, 4], [4, 0 - s], [6, 3], [8, -1 + s], [10, 4]], 'O'); g.px(5, 2, 'Y').px(4, 1, 'Y'); g.px(4, 9, 'Y').px(7, 9, 'Y');
    g.px(3, 15, 'u').px(8, 15, 'u'); g.o('k'); }), SH, { glow: 'OY' });
  // a junk golem: washing-machine head, car-door chest, pipe arms, a tyre on the shoulder (melee)
  R('sh_golem', F(20, 28, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(5, 22, 4, 6, 'u').r(12, 22, 4, 6 - s, 'u'); g.r(4, 10, 12, 12, 'Ssu'); g.r(6, 12, 6, 4, 'b'); g.e(13, 18, 2, 2, 'r'); g.px(7, 19, 'r');
    g.r(6, 1, 9, 9, 'Ssu'); g.e(10, 5, 2.6, 2.6, 'D'); g.px(10, 5, 'O'); g.px(7, 2, 'O');
    if (at) { g.l(4, 12, 0, 3, 's', 1); g.l(16, 12, 19, 4, 's', 1); g.e(0, 2, 2, 2, 'u'); } else { g.l(4, 12, 1, 22, 's', 1); g.e(1, 23, 2, 2, 'u'); g.l(16, 13, 18, 22, 's', 1); }
    g.e(16, 10, 3, 3, 'D'); g.e(16, 10, 1.2, 1.2, 'u'); g.o('k'); }), SH, { glow: 'O' });
  // a drone with a horseshoe magnet, scrap clinging to it (ranged: flings scrap)
  R('sh_magnet', F(16, 16, 3, (g, f) => { const at = f === 2; g.l(0, 1, 6, 1, f & 1 ? 's' : 'u').l(10, 1, 16, 1, f & 1 ? 'u' : 's'); g.l(3, 1, 3, 3, 'u').l(13, 1, 13, 3, 'u');
    g.r(4, 2, 8, 5, 'Ssu'); g.px(5, 4, 'O'); g.l(5, 8, 5, 13, 'r').l(11, 8, 11, 13, 'r').l(5, 14, 11, 14, 'r'); g.px(5, 13, 'S').px(11, 13, 'S'); g.l(5, 8, 11, 8, 'u');
    if (!at) g.px(4, 15, 's').px(12, 15, 'R').px(8, 16, 's'); g.o('k'); }), SH, { glow: 'O', fly: 8 });
  // THE CRUSHER: a car crusher on treads: headlight eyes, a grille of teeth, hydraulic press plate on top, a magnet crane
  R('boss_crusher', F(58, 52, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2, py = at ? 12 : 4;
    g.l(46, 18, 56, 4, 's', 1); g.l(56, 4, 56, 10, 'D'); g.r(52, 10, 7, 4, 'r'); g.px(52, 13, 'S').px(58, 13, 'S');
    g.r(12, py + 3, 4, 18 - py, 'S').r(40, py + 3, 4, 18 - py, 'S'); g.r(6, py, 44, 4, 'Ssu'); for (let x = 8; x < 48; x += 5) g.px(x, py + 1, 'u');
    g.r(6, 18, 44, 26, 'Rrn'); for (const [x, y] of [[10, 22], [44, 22], [10, 40], [44, 40]]) g.px(x, y, 'n'); g.e(30, 24, 3, 2, 'n');
    g.e(16, 28, 4.5, 4.5, 'Y'); g.e(16, 28, 1.6, 1.6, 'x'); g.e(38, 28, 4.5, 4.5, 'Y'); g.e(38, 28, 1.6, 1.6, 'x'); g.l(11, 23, 21, 25, 'n', 1).l(43, 23, 33, 25, 'n', 1);
    g.r(14, 35, 26, 7, 'D'); for (let x = 15; x < 40; x += 3) g.r(x, 35, 1, at ? 3 : 7, 'S');
    g.r(2, 44, 54, 8, 'u'); for (let x = 3 + s * 2; x < 56; x += 4) g.r(x, 45, 2, 6, 'D'); g.o('k'); }), SH, { glow: 'Y', light: ['#ffd080', 46, .35] });

  // ================================================================ WOODEN FORTRESS ruler (palette as js/art/sprites_signature2.js FS)
  const FS = { k: '#1a0804', x: '#060202', W: '#f0f0f4', w: '#c8c8d0', v: '#9a9aa6', u: '#6a6a76', Y: '#fff0a0', y: '#f0c840', Q: '#c0901c', q: '#7a5010',
    T: '#e0802c', t: '#a24a12', h: '#5a2408', C: '#fff8e8', c: '#f0e0c0', R: '#c02e30', r: '#76101a', D: '#2a1a14', E: '#ff4040', e: '#ffa030' };
  // THE SKULL BARON: a knight whose head is a huge silver skull, a crown of candles, a red carpet for a cape, a skull flail
  R('boss_skullbaron', F(50, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.p([[11, 22], [39, 22], [47, 57], [3, 57]], 'r'); g.l(3, 56, 47, 56, 'y'); g.l(8, 40, 6, 55, 'R').l(42, 40, 44, 55, 'R');
    g.r(17, 44, 6, 12 - s, 'u').r(27, 44, 6, 12 + s - 1, 'u'); g.r(15, 22, 20, 22, 'wvu'); g.l(25, 23, 25, 43, 'v'); g.r(15, 38, 20, 3, 'T');
    g.r(11, 22, 7, 5, 'Wwv').r(32, 22, 7, 5, 'Wwv');
    if (at) { g.l(13, 26, 4, 12, 'w', 1); for (let k = 0; k < 5; k++) g.px(4 - k, 11 - k * 2, 'v'); g.e(-1, 1, 3.4, 3.4, 'Wwv'); g.px(-2, 1, 'x').px(0, 1, 'x'); }
    else { g.l(13, 26, 6, 36 + s, 'w', 1); for (let k = 0; k < 5; k++) g.px(6 - k * .5, 37 + k * 2, 'v'); g.e(3, 49, 3.4, 3.4, 'Wwv'); g.px(2, 49, 'x').px(4, 49, 'x'); }
    g.l(37, 26, 42, 36 - s, 'w', 1);
    g.e(25, 14, 9, 9, 'Wwv'); g.e(21, 13, 2.6, 3, 'x').e(29, 13, 2.6, 3, 'x'); g.px(21, 13, 'E').px(29, 13, 'E'); g.p([[24, 17], [26, 17], [25, 15]], 'x');
    g.r(19, 20, 12, 3, 'W'); for (let x = 20; x < 31; x += 2) g.px(x, 21, 'x');
    g.r(15, 5, 20, 2, 'y'); for (const x of [16, 22, 28, 33]) { g.r(x, 1, 2, 4, 'C'); g.px(x, 0, 'e').px(x + 1, -1, 'Y'); } g.o('k'); }), FS, { glow: 'EeY', light: ['#ffa030', 46, .4] });

  // ================================================================ ICE CREAM PARLOR ruler (palette as js/art/sprites_signature2.js IC)
  const IC = { k: '#2a1418', x: '#0a0608', C: '#f4c870', c: '#dca048', d: '#b87a2a', e: '#8a5014', S: '#ffc0c4', s: '#ff7a84', t: '#e03a4a', u: '#b01a2c',
    P: '#d0f4b4', p: '#a0dc84', q: '#6cbc56', Q: '#46963a', H: '#9a6634', h: '#7a4a22', j: '#5e3416', J: '#42220e',
    W: '#ffffff', w: '#e8e8ee', v: '#b8b8c2', V: '#8a8a92', R: '#ff3040', B: '#8fd8f8', b: '#4a90c8', N: '#a08cbc', n: '#5a4a70', Y: '#fff0a0', y: '#ffd040' };
  // THE GELATO DUKE: a sundae glass for a body, three scoops for a head (a face in the pistachio, a chocolate moustache), a cherry,
  // wafer arms swinging a great ice cream scoop
  R('boss_gelatoduke', F(50, 58, 3, (g, f) => { const s = f === 1 ? 1 : 0, at = f === 2;
    g.r(18, 54, 14, 3, 'wv'); g.r(22, 45, 6, 9, 'w'); g.px(23, 46, 'W');
    g.p([[8, 26], [42, 26], [35, 46], [15, 46]], 'B'); g.l(10, 27, 16, 44, 'W'); g.l(8, 26, 42, 26, 'W'); g.e(25, 36, 8, 4, 'u'); g.e(22, 40, 4, 2, 't');
    const arm = (x0, dir) => { const hx = x0 + dir * (at ? 4 : 8), hy = at ? 10 : 36 + (dir < 0 ? s : -s); g.l(x0, 28, hx, hy, 'C', 1); g.l(x0, 29, hx, hy + 1, 'd');
      return [hx, hy]; };
    const [lx, ly] = arm(9, -1); arm(41, 1);
    g.l(lx, ly, lx - 1, ly + (at ? -6 : 6), 'v', 1); g.e(lx - 1, ly + (at ? -9 : 9), 3.4, 2.6, 'wvV'); g.e(lx - 1, ly + (at ? -10 : 8), 2, 1.2, 'S');
    g.e(25, 22, 14, 8, 'Hhj'); for (const [x, y, c] of [[15, 20, 'R'], [20, 24, 'B'], [27, 25, 'y'], [33, 21, 'N'], [36, 24, 'R'], [30, 19, 'B']]) g.px(x, y, c);
    g.e(25, 13, 11, 8, 'Ppq'); g.px(21, 12, 'x').px(29, 12, 'x'); g.e(29, 12, 2, 2, 'y'); g.px(29, 12, 'x'); g.l(20, 17, 24, 15, 'j').l(26, 15, 30, 17, 'j'); g.px(25, 15, 'j');
    g.e(25, 4, 8, 6, 'Sst'); g.e(28, 0, 2.4, 2.4, 'R'); g.l(28, -1, 31, -1, 'Q'); g.o('k'); }), IC, { light: ['#8fd8f8', 44, .3] });
})();
