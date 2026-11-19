// Lanternwitch — ACT 1 "The Basin" sprites: enemies, bosses, NPCs, props. Painter: js/art/paint.js. Sprites face LEFT, light upper-left.
// Palette: lake teal + drowned grey-green, moss, wood, spider plum, hazmat yellow, radiation lime, inky dark with glowing eyes.
// Outer Darkness creatures register glow:'xX' -> their eyes stay visible at zero light (core.js Sprites.reg).
(function () {
  const LW = window.LW, { S, F, bob } = LW.Paint;
  const PAL = {
    k: '#10121c', z: '#06070c', W: '#ffffff',
    a: '#2c3a3c', b: '#4e6460', c: '#7a9488',            // drowned skin (grey-green)
    m: '#1c3424', n: '#2e5236', o: '#4c7a46',            // lake weed / moss
    u: '#6a6876', v: '#a8a4a8', w: '#e0dcd0',            // bone / pale
    f: '#8a6a52', F: '#5a4038', g: '#33252e',            // wood / leather
    s: '#b0b4c0', t: '#6c7084', T: '#383a4a',            // steel / concrete
    y: '#ffe08a', Y: '#ff9a40', O: '#d85a28',            // fire
    r: '#ee3a4a', R: '#9c1c32', Q: '#50122a',            // blood
    p: '#8a7a98', P: '#4a3e5a', q: '#2a2234',            // spider chitin
    e: '#f2c9a4', E: '#c08a6c',                          // living skin
    h: '#f0d040', H: '#b09020', j: '#605010',            // hazmat yellow
    l: '#e8f870', L: '#a8c040', G: '#506020',            // radiation lime
    x: '#ff4a5a', X: '#fff4d0',                          // eyes in the dark
    i: '#c8d8f0', I: '#f0f4ff',                          // web / cold
    d: '#e0b860', D: '#94703a',                          // brass
    B: '#1a1c2c', C: '#2a2e44', A: '#40466a'             // dark ink (outer darkness bodies)
  };
  const reg = (id, frames, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal: PAL }, extra || {}));

  // ===================================================================================== the Basin
  // Lake Drowned: hunched, water-logged, weed hanging off. Slow. phys
  reg('drowned', F(15, 22, 2, (g, f) => {
    const s = f ? 1 : 0;
    g.r(5 - s, 16, 3, 6, 'ba').r(9 + s, 16, 3, 6, 'aa').d(4 - s, 21, 'aaa').d(9 + s, 21, 'aaa');
    g.p([[4, 8], [12, 7], [13, 17], [3, 17]], 'b').rim('cba');
    g.l(4, 9, 1, 15 + s, 'b', 1).l(12, 9, 14, 14, 'a', 1);
    g.e(6, 5.5, 3.6, 3.6, 'cba').p([[3, 3], [6, 1], [10, 2], [11, 7], [8, 4], [5, 4]], 'm');
    g.l(5, 8, 5, 13, 'o').l(10, 8, 11, 15, 'n').l(8, 9, 8, 12, 'o').o();
    g.px(4, 5, 'w').px(6, 5, 'w').d(4, 7, 'az').px(1, 15 + s, 'c');
  }));
  // Mireling: a small lump of lake mud with weed and two dim eyes. phys
  reg('mireling', F(13, 10, 2, (g, f) => {
    g.e(6.5, 6 + (f ? .5 : 0), 6, 4 - (f ? .5 : 0), 'cba').rim('cba').l(2, 4, 4, 1, 'n').l(8, 4, 10, 0, 'o').l(6, 3, 6, 0, 'n').o();
    g.px(4, 5, 'w').px(7, 5, 'w').d(5, 7, 'aza');
  }));

  // ===================================================================================== Jong Ai Campgrounds
  const legs = (g, cx, cy, sp, f, c) => { for (let k = 0; k < 4; k++) { const dx = 2 + k * sp, up = (k + f) & 1 ? 1 : 0; g.l(cx - 1, cy, cx - dx, cy - 2 - up, c).l(cx - dx, cy - 2 - up, cx - dx - 1, cy + 3, c);
    g.l(cx + 1, cy, cx + dx, cy - 2 - (1 - up), c).l(cx + dx, cy - 2 - (1 - up), cx + dx + 1, cy + 3, c); } };
  reg('campspider', F(18, 11, 2, (g, f) => {
    legs(g, 9, 6, 1.6, f, 'P'); g.e(11, 5, 4, 3.4, 'pPq').e(5.5, 6, 2.6, 2.4, 'pPq').rim('pPq').o();
    g.px(4, 5, 'r').px(5, 5, 'r').px(3, 6, 'r').d(10, 3, 'pp').px(12, 4, 'p');
  }));
  reg('hatchling', F(12, 7, 2, (g, f) => {
    legs(g, 6, 4, 1, f, 'P'); g.e(7, 3.5, 2.6, 2.2, 'pPq').e(3.5, 4, 1.6, 1.5, 'pPq').o(); g.px(3, 3, 'r');
  }));
  // Lost Camper: zombie in a torn windbreaker with a bucket hat. phys
  reg('camper', F(15, 22, 2, (g, f) => {
    const s = f ? 1 : 0;
    g.r(5 - s, 16, 3, 6, 'TT').r(9 + s, 16, 3, 6, 'TT').d(4 - s, 21, 'ggg').d(9 + s, 21, 'ggg');
    g.p([[4, 9], [12, 8], [13, 17], [4, 17]], 'Y').rim('yYO').r(4, 13, 9, 1, 'O').l(8, 9, 8, 16, 'O');
    g.l(5, 10, 1, 13 + s, 'Y', 1).e(1, 14 + s, 1.2, 1.2, 'c').l(12, 10, 14, 15, 'O', 1);
    g.e(6.5, 5.5, 3.3, 3.3, 'cbb').e(6.5, 3, 4.6, 1.4, 'oon').r(4, 0, 6, 3, 'onn').o();
    g.px(4, 5, 'w').px(6, 5, 'r').d(4, 7, 'RQR').px(10, 12, 'Q').px(6, 14, 'Q');
  }));
  // Web Spitter: a fat spider reared up, spinnerets glowing pale. cold (webs)
  reg('webspitter', F(18, 16, 2, (g, f) => {
    legs(g, 9, 11, 1.6, f, 'P'); g.e(11, 7, 5, 4.6, 'pPq').e(6, 10, 3, 2.8, 'pPq').rim('pPq').e(14, 4.5, 2.2, 2, 'iIi').o();
    g.px(4, 9, 'r').px(5, 9, 'r').px(4, 10, 'r').d(9, 5, 'qq').d(11, 8, 'q').px(15, 4, f ? 'I' : 'i');
  }));
  // Broodmother: bloated egg-sac abdomen, slow, spits spiderlings. phys
  reg('broodmother', F(24, 18, 2, (g, f) => {
    legs(g, 9, 13, 2.2, f, 'P'); g.e(15.5, 8, 7.6, 7, 'pPq').rim('pPq');
    for (const [x, y] of [[13, 5], [17, 6], [15, 9], [19, 10], [12, 10], [18, 3]]) g.e(x, y, 1.4, 1.2, 'iiv');
    g.e(6, 12, 3.4, 3, 'pPq').o(); g.px(4, 11, 'r').px(5, 11, 'r').px(3, 12, 'r').px(5, 12, 'r').d(4, 15, 'w w');
  }));

  // ===================================================================================== Fields of Regret
  // Field Mutant: lopsided brute, one swollen arm, glowing sores. heavy, phys
  reg('mutant', F(24, 27, 2, (g, f) => {
    const s = f ? 1 : 0;
    g.r(8 - s, 19, 4, 8, 'EE').r(14 + s, 19, 4, 8, 'EE').d(7 - s, 26, 'gggg').d(14 + s, 26, 'gggg');
    g.e(13, 13, 7.6, 7.6, 'eEE').rim('eEQ').r(7, 18, 13, 3, 'TT').e(18.5, 9, 4, 3.4, 'eEE');
    g.e(5, 15 + s, 4.4, 6, 'eEE').e(4, 21 + s, 3.4, 2.6, 'eEE');
    g.e(8.5, 6, 3.4, 3.4, 'eEE').o();
    g.e(15, 12, 1.6, 1.4, 'lLG').e(19, 8, 1.2, 1, 'lLG').e(4, 17 + s, 1.3, 1.2, 'lLG').px(7, 6, 'z').px(9, 5, 'l').d(7, 8, 'zRz');
  }), { glow: 'l' });
  // Glowhound: hairless dog with a lime-lit ribcage. charger, radiation (light)
  reg('glowhound', F(25, 15, 2, (g, f) => {
    const L = f ? [5, 10, 15, 21] : [7, 9, 17, 19];
    g.r(L[1], 9, 2, 6, 'aa').r(L[3], 9, 2, 6, 'aa');
    g.e(14, 7, 7, 3.6, 'cba').e(19.5, 7.5, 3.4, 3.6, 'cba');
    g.r(L[0], 9, 2, 6, 'cb').r(L[2], 9, 2, 6, 'cb');
    g.e(7, 6, 4.2, 3.6, 'cba').e(3.5, 7.5, 3, 2.4, 'cba').p([[22, 6], [25, 3], [24, 7]], 'b').rim('cba').o();
    g.l(12, 6, 12, 9, 'L').l(14, 6, 14, 9, 'L').l(16, 6, 16, 9, 'L').px(13, 7, 'l').px(15, 7, 'l');
    g.px(4, 5, 'l').px(5, 5, 'l').px(1, 8, 'w').px(3, 9, 'w');
  }), { glow: 'l' });
  // Sludge Thrower: crouched mutant hugging a dripping drum of lime slurry. lobber, radiation (light)
  reg('sludger', F(18, 20, 2, (g, f) => {
    g.r(5, 15, 3, 5, 'EE').r(10, 15, 3, 5, 'EE').d(4, 19, 'ggg').d(10, 19, 'ggg');
    g.e(9, 10, 5.6, 6, 'eEE').rim('eEQ').e(7, 4, 3.2, 3.2, 'eEE');
    g.r(11, 6 - (f ? 1 : 0), 6, 9, 'hHj').l(11, 9 - (f ? 1 : 0), 16, 9 - (f ? 1 : 0), 'j').l(11, 12 - (f ? 1 : 0), 16, 12 - (f ? 1 : 0), 'j').o();
    g.d(12, 5 - (f ? 1 : 0), 'lLLl').px(12, 15, 'L').px(13, 16, 'l').px(5, 3, 'z').px(7, 3, 'l').d(5, 6, 'zz');
  }), { glow: 'l' });
  // Fence Crawler: long-limbed thing that lives in the chainlink. leaper, phys
  reg('fencecrawler', F(22, 16, 2, (g, f) => {
    const u = f ? -1 : 0;
    g.l(6, 8, 1, 4 + u, 'b', 1).l(1, 4 + u, 0, 15, 'b').l(8, 9, 5, 15, 'a', 1).l(15, 9, 19, 4 - u, 'a', 1).l(19, 4 - u, 21, 15, 'a').l(13, 10, 15, 15, 'b', 1);
    g.e(11, 9, 6, 3.2, 'cba').e(5, 7, 3.2, 2.8, 'cba').rim('cba').o();
    g.px(3, 6, 'l').px(5, 6, 'l').d(2, 8, 'www').l(9, 7, 14, 7, 'a');
  }));

  // ===================================================================================== Mau Sung Reactor
  // Hazmat Husk: yellow suit, cracked visor, something green sloshing inside. phys
  reg('hazmat', F(15, 23, 2, (g, f) => {
    const s = f ? 1 : 0;
    g.r(4 - s, 16, 3, 7, 'hHj').r(9 + s, 16, 3, 7, 'Hjj').d(3 - s, 22, 'TTTT').d(9 + s, 22, 'TTTT');
    g.p([[3, 8], [12, 8], [13, 17], [3, 17]], 'h').rim('hHj').r(3, 13, 10, 1, 'j');
    g.l(4, 9, 1, 14 + s, 'h', 1).r(0, 14 + s, 3, 2, 'TT').l(12, 9, 14, 14, 'H', 1);
    g.e(7, 4.5, 4.4, 4.4, 'hHj').e(5.5, 5, 2.6, 2.4, 'lLG').r(10, 7, 4, 3, 'tT').o();
    g.px(4, 4, 'X').px(6, 6, 'G').d(7, 10, 'jj').px(11, 15, 'G');
  }));
  // Rod Worker: plant technician holding a cracked fuel rod like a torch. ranged, radiation
  reg('rodworker', F(16, 23, 2, (g, f) => {
    const s = f ? 1 : 0;
    g.r(5 - s, 16, 3, 7, 'tT').r(9 + s, 16, 3, 7, 'TT').d(4 - s, 22, 'ggg').d(9 + s, 22, 'ggg');
    g.p([[4, 8], [12, 8], [13, 17], [4, 17]], 's').rim('stT').r(4, 12, 9, 1, 'h').r(8, 9, 1, 8, 'T');
    g.e(7, 4.5, 3.4, 3.6, 'cba').e(7, 2, 4, 1.6, 'hHj').o();
    g.l(5, 10, 2, 12, 's', 1).r(0, 4 - s, 2, 9, 'lLG').o();
    g.px(5, 4, 'z').px(7, 4, 'l').d(5, 6, 'aa').px(0, 3 - s, 'X').px(1, 3 - s, 'l');
  }), { glow: 'lX' });
  // Coreling: a lump of glowing slag that rolls at you and pops. exploder, radiation
  reg('coreling', F(12, 11, 2, (g, f) => {
    g.e(6, 6, 5.4, 4.6 + (f ? .4 : 0), 'tTk').rim('tTT');
    g.l(3, 3, 6, 7, 'l').l(6, 7, 9, 5, 'L').l(6, 7, 5, 10, 'l').px(8, 2, 'l').o();
    g.px(4, 5, f ? 'X' : 'l').px(7, 6, 'l');
  }), { glow: 'lX' });
  // Irradiant: a floating, glowing man-shaped glare. caster, radiation
  reg('irradiant', F(14, 20, 2, (g, f) => {
    g.p([[4, 6], [10, 6], [12, 19], [7, 17 - (f ? 1 : 0)], [2, 19]], 'L').rim('lLG').e(7, 4, 3.2, 3.4, 'lLG');
    g.l(3, 8, 0, 12 - (f ? 1 : 0), 'L').l(11, 8, 13, 12 + (f ? 1 : 0), 'G').o('G');
    g.px(6, 4, 'X').px(8, 4, 'X').e(7, 10, 1.6, 2, 'X');
  }), { glow: 'lLX', fly: 4 });

  // ===================================================================================== Outer Darkness (glowing eyes)
  // Clawling: crouched ink-black thing that is mostly claws. melee, shadow
  reg('clawling', F(17, 16, 2, (g, f) => {
    const s = f ? 1 : 0;
    g.l(5, 11, 4 - s, 15, 'B', 1).l(11, 11, 12 + s, 15, 'B', 1);
    g.e(9, 9, 5.4, 4.4, 'ACB').rim('ACB').e(5, 6, 3.4, 3.2, 'ACB');
    g.l(5, 9, 0, 4 + s, 'C', 1).l(0, 4 + s, 0, 1 + s, 'v').l(1, 4 + s, 2, 1 + s, 'v').l(13, 8, 16, 4 - s, 'C', 1).l(16, 4 - s, 16, 1 - s, 'v').o('z');
    g.px(4, 5, 'x').px(6, 5, 'x').px(5, 7, 'X');
  }), { glow: 'xX' });
  // Stilt Spider: tiny body on very long legs. charger, phys
  reg('stilter', F(26, 26, 2, (g, f) => {
    const u = f ? 1 : 0;
    for (let k = 0; k < 4; k++) { const kx = 4 + k * 1.2; g.l(12, 7, 12 - kx * 1.6, 2 + (k & 1 ? u : -u), 'C').l(12 - kx * 1.6, 2 + (k & 1 ? u : -u), 11 - kx * 2.2, 25, 'B');
      g.l(14, 7, 14 + kx * 1.6, 2 + (k & 1 ? -u : u), 'C').l(14 + kx * 1.6, 2 + (k & 1 ? -u : u), 15 + kx * 2.2, 25, 'B'); }
    g.e(13, 7, 4, 3, 'ACB').e(9.5, 8, 2.4, 2.2, 'ACB').o('z');
    g.px(8, 7, 'x').px(9, 7, 'x').px(10, 7, 'x').px(8, 8, 'x').px(10, 8, 'X');
  }), { glow: 'xX' });
  // Watcher: a floating eye in a fold of dark skin. caster, shadow
  reg('watcher', F(16, 16, 2, (g, f) => {
    g.e(8, 8, 7, 7, 'ACB').rim('ACB').p([[2, 12], [0, 16], [5, 14]], 'C').p([[13, 12], [16, 16], [11, 14]], 'B').e(7.5, 7.5, 4, f ? 2.4 : 3.2, 'XXw').o('z');
    g.e(6.5, 7.5, 1.8, f ? 1.4 : 1.8, 'x').px(6, 7, 'z').px(5, 6, 'X');
  }), { glow: 'xXw', fly: 6 });
  // Dark Creeper: a tall smear that drifts through walls. phaser, shadow
  reg('creeper', F(13, 24, 2, (g, f) => {
    g.p([[3, 4], [9, 3], [12, 23], [8, 20 - (f ? 2 : 0)], [5, 23], [1, 20]], 'B').rim('CBB').e(6, 4.5, 3.4, 4, 'CBB');
    g.l(3, 9, 0, 16 + (f ? 1 : 0), 'B').l(0, 16 + (f ? 1 : 0), 0, 19 + (f ? 1 : 0), 'v').o('z');
    g.px(4, 4, 'X').px(7, 4, 'X').d(4, 7, 'xxx');
  }), { glow: 'xX' });

  // ===================================================================================== bosses
  // Old Burnwater: a drowned giant with a furnace glowing through its ribs. 2 idle + 1 swing frame.
  reg('boss_burnwater', F(44, 52, 3, (g, f) => {
    const sw = f === 2, s = f === 1 ? 1 : 0;
    g.r(13 - s, 38, 7, 14, 'baa').r(25 + s, 38, 7, 14, 'aaa').d(11 - s, 51, 'aaaaaaaaa').d(24 + s, 51, 'aaaaaaaaa');
    g.p([[9, 14], [35, 12], [38, 40], [7, 40]], 'b').rim('cba');
    g.e(22, 24, 8, 9, 'OOR').e(22, 25, 5.4, 6.4, 'YYO').e(21, 24, 3, 3.6, 'yyY');
    for (const y of [17, 21, 25, 29]) { g.l(13, y, 18, y + 1, 'a').l(26, y + 1, 31, y, 'a'); }
    g.l(10, 14, 6, 8, 'm').l(12, 13, 10, 5, 'n').l(30, 13, 33, 6, 'm').l(34, 14, 38, 9, 'n');
    if (!sw) { g.l(9, 16, 3, 30, 'b', 1).l(3, 30, 4, 38, 'b', 1).e(4, 39, 3.6, 3.2, 'cba'); g.l(35, 16, 40, 30, 'a', 1).e(40, 32, 3.4, 3, 'baa'); }
    else { g.l(9, 16, 2, 8, 'b', 1).l(2, 8, 0, 2, 'b', 1).e(1.5, 2, 4, 3.4, 'cba'); g.l(35, 16, 41, 24, 'a', 1).e(41, 26, 3.4, 3, 'baa'); }
    g.e(15, 8, 6.4, 6, 'cba').p([[9, 5], [13, 0], [20, 1], [22, 7], [17, 3], [12, 4]], 'm').rim('onm');
    g.l(10, 10, 8, 18, 'o').l(19, 11, 21, 19, 'n').o();
    g.e(12, 8, 1.4, 1.2, 'Y').e(17, 8, 1.4, 1.2, 'Y').d(11, 12, 'zYzYzz').px(22, 23, 'W');
  }), { light: ['#ff9a40', 52, .55], glow: 'yY' });
  // The Lodgemother: a spider whose abdomen is a blighted log cabin roof-shingle hide, a pale lady-face on the front.
  reg('boss_lodgemother', F(46, 34, 3, (g, f) => {
    const atk = f === 2, u = f === 1 ? 1 : 0;
    for (let k = 0; k < 4; k++) { const dx = 5 + k * 4, up = (k + u) & 1 ? 2 : 0; g.l(16, 22, 16 - dx, 10 - up, 'P', 1).l(16 - dx, 10 - up, 14 - dx, 33, 'q', 1); g.l(26, 22, 26 + dx, 10 - (2 - up), 'P', 1).l(26 + dx, 10 - (2 - up), 28 + dx, 33, 'q', 1); }
    g.e(28, 14, 13, 11, 'FFg').rim('fFg');
    for (let y = 6; y < 24; y += 3) for (let x = 17 + (y % 2) * 2; x < 40; x += 4) g.d(x, y, 'fF');
    for (const [x, y] of [[24, 10], [33, 15], [28, 20], [36, 8]]) g.e(x, y, 1.6, 1.4, 'iIi');
    g.e(13, 20, 6, 5.4, 'pPq').e(8, 15 - (atk ? 3 : 0), 4.4, 5, 'wvu').p([[4, 12 - (atk ? 3 : 0)], [8, 6 - (atk ? 3 : 0)], [12, 12 - (atk ? 3 : 0)]], 'q').o();
    g.px(6, 15 - (atk ? 3 : 0), 'r').px(9, 15 - (atk ? 3 : 0), 'r').d(6, 18 - (atk ? 3 : 0), atk ? 'zzzz' : 'RQR').px(5, 21, 'r').px(7, 21, 'r');
  }), { light: ['#c8d8f0', 30, .3] });
  // The Liquidator: hulking cleanup man in a riveted lead suit, tank of slurry on the back, a hose. miniboss
  reg('liquidator', F(30, 38, 3, (g, f) => {
    const s = f === 1 ? 1 : 0, atk = f === 2;
    g.r(9 - s, 27, 5, 11, 'tT').r(16 + s, 27, 5, 11, 'TT').d(7 - s, 37, 'ggggggg').d(15 + s, 37, 'ggggggg');
    g.r(19, 9, 9, 16, 'hHj').l(19, 13, 27, 13, 'j').l(19, 18, 27, 18, 'j').d(20, 8, 'lLLLl');
    g.p([[6, 10], [21, 10], [22, 28], [5, 28]], 's').rim('stT').r(5, 21, 17, 2, 'T').d(8, 14, 'h h h h').d(8, 24, 'h h h h');
    g.e(12, 6, 6, 5.6, 'stT').e(10, 6.5, 3.6, 3, 'lLG').o();
    if (!atk) g.l(7, 13, 2, 22, 's', 1).r(0, 22, 4, 4, 'tT').l(23, 12, 26, 26, 'T', 1).l(26, 26, 3, 25, 'j');
    else g.l(7, 13, 1, 9, 's', 1).r(-1, 6, 4, 4, 'tT').l(0, 6, 0, 2, 'l').px(-1, 1, 'X').px(1, 1, 'l');
    g.px(9, 6, 'X').px(11, 7, 'G').d(8, 9, 'TTTT');
  }), { light: ['#d8f070', 30, .4], glow: 'lX' });
  // The Grasp: crouching pale giant, a small head with burning eyes between two huge hands planted on the ground.
  // Frames: 0/1 idle (hands shift), 2 = SQUASH (one hand raised high).
  // bare = hands torn off (phase 2+): the arms end in dripping stumps, the hands fly about on their own ('grasp_hand').
  const grasp = bare => (g, f) => {
    const up = f === 2 && !bare, d = f === 1 ? 1 : 0;
    g.e(31, 26, 14, 12, 'ACB').rim('ACB').e(30, 13, 7, 6.6, 'ACB');
    const arm = (x0, y0, x1, y1, c) => { for (let k = -2; k <= 1; k++) g.l(x0 + k, y0, x1 + k, y1, c); };
    const hand = (cx, cy, s) => { g.e(cx, cy, 9, 6.4, 'wvu').rim('wvu'); for (let k = 0; k < 4; k++) g.e(cx - 6 + k * 4, cy + 4, 1.8, 3, 'wvu'); g.e(cx + 8 * s, cy - 1, 2.4, 1.8, 'wvu').d(cx - 5, cy - 2, 'u u u'); };
    if (bare) { const lift = f === 2 ? -6 : 0; arm(21, 28, 14, 38 + d + lift, 'C'); arm(42, 28, 48, 38 - d + lift, 'B'); g.e(14, 39 + d + lift, 3, 2.4, 'ACB').e(48, 39 - d + lift, 3, 2.4, 'ACB'); }
    else { arm(21, 28, 12, 42 + d, 'C'); if (!up) arm(42, 28, 50, 42 - d, 'B');
      hand(11, 45 + d, -1); if (!up) hand(50, 45 - d, 1); else { arm(42, 24, 52, 8, 'B'); hand(52, 6, 1); } }
    g.o('z');
    g.px(27, 13, 'x').px(28, 13, 'X').px(32, 13, 'x').px(33, 13, 'X').d(27, 17, 'xzzzzx').px(29, 18, 'x').px(31, 18, 'x');
    if (bare) { const lift = f === 2 ? -6 : 0; g.px(14, 41 + d + lift, 'z').px(13, 43 + d + lift, 'z').px(48, 41 - d + lift, 'z').px(49, 44 - d + lift, 'z').px(14, 39 + d + lift, 'x').px(48, 39 - d + lift, 'x'); }
    else g.px(7, 43 + d, 'X').px(46, up ? 4 : 43 - d, 'X');
  };
  reg('boss_grasp', F(60, 56, 3, grasp(false)), { glow: 'xX', light: ['#b88ae8', 40, .25] });
  reg('boss_grasp_bare', F(60, 56, 3, grasp(true)), { glow: 'xX', light: ['#b88ae8', 40, .25] });
  // a severed hand of the Grasp: floats palm-down, fingers dangling; an eye opens on its back. Frame 2 = clenched fist (slam / clap).
  reg('grasp_hand', F(24, 17, 3, (g, f) => {
    const fist = f === 2, c = f === 1 ? 1 : 0;
    g.e(19, 6, 3.4, 2.8, 'ACB').px(21, 6, 'z');                          // the torn wrist
    g.e(11, 6, 9, 5.6, 'wvu').rim('wvu');
    for (let k = 0; k < 4; k++) fist ? g.e(4 + k * 4, 10, 2, 2, 'wvu') : g.e(4 + k * 4, 11 + (k % 2 ? c : -c) * .5, 1.8, 3.4 - (k === 0 ? .6 : 0), 'wvu');
    g.e(3, 4, 2.4, 1.8, 'wvu').o('z');
    g.d(7, 4, 'u u u').px(11, 6, 'x').px(12, 6, 'X').px(11, 5, 'z').px(12, 7, 'z');
  }), { glow: 'xX', fly: 8 });

  // ===================================================================================== NPCs
  // Marlo: Twilight Encampment's watch, a big parka and a hunting lantern
  reg('npc_marlo', F(16, 25, 2, (g, f) => {
    g.r(4, 18, 3, 7, 'TT').r(9, 18, 3, 7, 'Tg').d(3, 24, 'gggg').d(9, 24, 'gggg');
    g.p([[3, 8], [13, 8], [14, 20], [2, 20]], 'n').rim('onm').l(8, 9, 8, 19, 'm').d(3, 19, 'FFFFFFFFFFF');
    g.e(7.5, 5.5, 3.6, 3.6, 'eEE').e(8, 3.5, 4.6, 2.6, 'oom').p([[3, 4], [13, 4], [11, 1], [5, 1]], 'n').o();
    g.l(4, 10, 1, 14, 'n', 1).r(0, 14, 3, 4, 'D').px(1, 15 + (f ? 1 : 0), 'y').px(5, 6, 'z').px(7, 6, 'z').d(5, 8, 'FF');
  }), { light: ['#ffb050', 20, .5] });
  // Baron Flutia, groveling (left where he was spared) — lives here because every act's NPC art shares this painter
  reg('npc_flutia', F(20, 16, 2, (g, f) => {
    g.e(11, 10, 7.6, 5.2, 'oon').rim('onm').d(5, 14, 'dDdDdDdDdD').e(4.5, 9 - (f ? 1 : 0), 3.6, 3.4, 'eEE');
    g.p([[2, 7 - (f ? 1 : 0)], [4, 3 - (f ? 1 : 0)], [8, 6 - (f ? 1 : 0)]], 'r').e(15, 5, 3, 2.4, 'wvu').o();
    g.px(3, 9 - (f ? 1 : 0), 'z').d(2, 11 - (f ? 1 : 0), 'RR').px(1, 13, 'e').px(8, 13, 'e');
  }));

  // ===================================================================================== props
  // lakeshore
  reg('prop_reeds', [S(10, 12, g => { g.l(2, 11, 1, 2, 'o').l(4, 11, 4, 0, 'n').l(6, 11, 7, 3, 'o').l(8, 11, 9, 5, 'n').r(3, 1, 2, 3, 'F').r(6, 3, 2, 2, 'F'); })]);
  reg('prop_driftwood', [S(18, 6, g => { g.p([[0, 4], [3, 1], [17, 0], [18, 3], [5, 5]], 'v').rim('wvu').l(13, 1, 16, -1, 'v').o(); g.d(6, 3, 'u  u').px(14, 2, 'u'); })], { r: .4 });
  reg('prop_lakerock', [S(14, 9, g => { g.e(7, 5, 7, 4, 'stT').rim('stT').p([[2, 4], [5, 1], [8, 2]], 'o').o(); g.d(3, 6, 'T  T').px(9, 3, 's'); })], { r: .4 });
  reg('prop_rowboat', [S(24, 9, g => { g.p([[0, 3], [24, 2], [21, 8], [3, 8]], 'F').rim('fFg').p([[2, 3], [22, 2.5], [20, 5], [4, 5]], 'g').l(8, 3, 8, 6, 'f').l(15, 3, 15, 6, 'f').o(); })], { r: .5 });
  // campgrounds
  reg('prop_cabin', [S(34, 30, g => {
    g.p([[1, 13], [17, 1], [33, 13]], 'F').rim('fFg'); for (let y = 4; y < 13; y += 3) g.l(17 - y * 1.3, y, 17 + y * 1.3, y, 'g');
    g.r(3, 13, 28, 16, 'fFg'); for (let y = 15; y < 29; y += 3) g.l(3, y, 30, y, 'F');
    g.r(13, 18, 7, 11, 'gg').r(5, 16, 5, 5, 'TT').r(24, 16, 5, 5, 'TT').px(7, 18, 'y').px(26, 17, 'Y').o();
    g.e(9, 6, 4, 2, 'iIi').l(27, 9, 31, 14, 'i').l(29, 9, 26, 14, 'i');
  })], { r: 1.3, light: ['#ffb050', 26, .3] });
  reg('prop_web', [S(16, 14, g => { for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; g.l(8, 7, 8 + Math.cos(a) * 8, 7 + Math.sin(a) * 7, 'i'); } for (const r of [2.5, 5]) for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; g.px(8 + Math.cos(a) * r * 1.2, 7 + Math.sin(a) * r, 'I'); } })]);
  reg('prop_picnic', [S(20, 11, g => { g.r(0, 2, 20, 3, 'fFg').r(2, 6, 16, 2, 'Fgg').l(3, 5, 1, 11, 'F').l(17, 5, 19, 11, 'F').l(6, 5, 5, 11, 'g').l(14, 5, 15, 11, 'g').o(); g.e(13, 1, 2, 1, 'iIi'); })], { r: .5 });
  reg('prop_canoe', [S(26, 7, g => { g.p([[0, 3], [3, 0], [23, 0], [26, 3], [23, 6], [3, 6]], 'R').rim('rRQ').p([[3, 2], [23, 2], [21, 4], [5, 4]], 'Q').o(); })], { r: .45 });
  reg('prop_firepit', [S(14, 7, g => { g.e(7, 4, 7, 3, 'tTT').e(7, 4, 4.6, 1.8, 'gzz').l(4, 4, 9, 2, 'F').l(5, 2, 10, 5, 'f').o(); })], { r: .4 });
  reg('prop_antlers', [S(16, 10, g => { g.l(8, 9, 3, 3, 'w').l(3, 3, 1, 0, 'w').l(4, 4, 6, 1, 'v').l(8, 9, 13, 3, 'w').l(13, 3, 15, 0, 'w').l(12, 4, 10, 1, 'v').e(8, 8, 2, 2, 'fFg').o(); })]);
  // fields + reactor
  reg('prop_chainfence', [S(18, 16, g => { g.l(0, 2, 0, 15, 's').l(17, 0, 17, 15, 't'); for (let x = 1; x < 17; x += 2) for (let y = 2; y < 15; y += 2) g.px(x, y + (x % 4 ? 1 : 0), 't'); g.l(0, 2, 17, 0, 's').l(3, 9, 9, 6, 'T').o(); })]);
  reg('prop_ruinwall', [S(22, 18, g => {
    g.p([[0, 17], [0, 5], [4, 3], [7, 6], [10, 0], [14, 4], [17, 2], [21, 8], [21, 17]], 'R');
    for (let y = 2; y < 18; y += 3) for (let x = (y % 2) * 2; x < 22; x += 4) g.d(x, y, 'Q');
    g.rim('rRQ').o(); g.l(2, 16, 6, 12, 'o').l(16, 16, 19, 11, 'n');
  })], { r: .9 });
  reg('prop_sodium', [S(9, 34, g => { g.r(4, 6, 2, 28, 'tT').l(5, 6, 1, 3, 's').r(0, 1, 4, 3, 'tT').px(1, 4, 'Y').px(2, 4, 'Y').o(); })], { r: .2, light: ['#ffaa50', 54, .55], flame: null });
  reg('prop_radbarrel', [S(10, 13, g => { g.r(0, 0, 10, 13, 'hHj').l(0, 4, 9, 4, 'j').l(0, 9, 9, 9, 'j').e(5, 6.5, 2, 2, 'jjj').px(5, 6, 'h').o(); g.d(1, 12, 'lLl'); })], { r: .35, light: ['#d8f070', 22, .35] });
  reg('prop_pipes', [S(26, 16, g => { g.r(0, 2, 26, 4, 'stT').r(0, 9, 26, 4, 'stT').r(5, 0, 3, 16, 'stT').r(18, 0, 3, 16, 'stT').o(); g.d(10, 3, 'h h h').px(6, 7, 'r'); })], { r: .8 });
  reg('prop_console', [S(16, 14, g => { g.p([[0, 6], [3, 0], [16, 0], [16, 13], [0, 13]], 't').rim('stT').r(3, 2, 10, 4, 'zz').o(); g.d(4, 3, 'l L l').d(4, 4, ' l  L').d(2, 9, 'r y h').d(2, 11, 'T T T'); })], { r: .5, light: ['#d8f070', 18, .3] });
  reg('prop_coolingtower', [S(30, 40, g => { g.p([[2, 40], [6, 20], [4, 2], [26, 2], [24, 20], [28, 40]], 't').rim('stT').e(15, 2, 11, 2, 'TTk'); for (let y = 8; y < 40; y += 5) g.l(5, y, 25, y, 'T'); g.o(); g.l(10, 2, 7, 38, 'R').l(20, 2, 22, 38, 'Q'); })]);
  // outer darkness
  reg('prop_eyes', [S(10, 4, g => { g.px(1, 1, 'x').px(3, 1, 'x').px(7, 2, 'x').px(9, 2, 'x').px(2, 1, 'X'); })], { glow: true });
  reg('prop_handrock', [S(18, 14, g => { g.e(9, 9, 9, 5, 'ACB').rim('ACB'); for (let k = 0; k < 4; k++) g.e(3 + k * 4, 4 + (k & 1), 1.6, 4, 'wvu'); g.o('z'); })], { r: .55 });
})();
