// Lanternwitch — MAP-ONLY signature areas, batch 5: props (themes js/art/themes_sig_i.js). Painter: js/art/paint.js.
// Sprites face LEFT, light from the upper-left, 1px dark outline.
(function () {
  const LW = window.LW, { S } = LW.Paint;
  const one = (w, h, fn) => [S(w, h, fn)];
  const R = (id, frames, pal, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal }, extra || {}));

  // ================================================================ THE FERAL TOWER
  const FT = { k: '#0a0406', S: '#ccb070', s: '#a4874c', t: '#765a30', u: '#46301a',            // sand
    B: '#452a4c', b: '#2d1b34', c: '#1a0f20',                                                // brick
    F: '#8e7a3e', f: '#6e3819', g: '#43190d', h: '#1c0807', E: '#e0d6aa', T: '#8a3426',       // carved flesh, eye, tongue
    O: '#ffd070', o: '#ff8040', r: '#a02010' };
  // a sand-filled amphora, cracked
  R('prop_ft_urn', one(14, 20, g => { g.e(7, 12, 6, 7.5, 'Fgh'); g.r(4, 2, 6, 4, 'Ffg'); g.r(3, 1, 8, 2, 'Ff'); g.l(9, 8, 11, 14, 'h'); g.e(7, 3, 2.5, 1, 's'); g.p([[0, 20], [14, 20], [12, 17], [3, 16]], 's'); g.o('k'); }), FT);
  // a fallen head: one of the wall faces broken off and half buried
  R('prop_ft_head', one(26, 20, g => { g.e(13, 10, 12, 9.5, 'Ffg'); g.e(8, 6, 3.4, 2.4, 'h'); g.e(18, 6, 3.4, 2.4, 'h'); g.e(8, 6, 1.5, 1.2, 'E'); g.e(18, 6, 1.5, 1.2, 'E'); g.px(8, 6, 'h').px(18, 6, 'h');
    g.l(3, 4, 23, 4, 'F'); g.e(13, 10, 4, 2.4, 'Fg'); g.px(11, 11, 'h').px(15, 11, 'h'); g.e(13, 15, 5, 2, 'h'); g.r(11, 15, 4, 3, 'T'); g.p([[0, 20], [26, 20], [24, 15], [19, 17], [12, 19], [4, 16]], 'Sst'); g.p([[0, 20], [26, 20], [22, 18], [4, 18]], 't'); g.o('k'); }), FT);
  R('prop_ft_bones', one(18, 8, g => { g.l(1, 6, 9, 3, 'E'); g.e(1, 6, 1.2, 1.2, 'E'); g.e(9, 3, 1.2, 1.2, 'E'); g.e(13, 5, 3, 2.5, 'Es'); g.px(12, 5, 'h').px(14, 5, 'h'); g.p([[0, 8], [18, 8], [16, 6], [3, 7]], 's'); }), FT);
  R('prop_ft_brazier', one(14, 18, g => { g.r(6, 8, 2, 9, 'Bbc'); g.r(3, 16, 8, 2, 'bc'); g.p([[0, 4], [14, 4], [11, 9], [3, 9]], 'Bbc'); g.r(0, 3, 14, 2, 'Fg'); g.r(3, 2, 8, 1, 'o'); g.px(5, 1, 'O').px(8, 1, 'O'); g.o('k'); }), FT);

  // ================================================================ THE GEOSPHERE
  const GS = { k: '#08100e', R: '#f02a30', r: '#a01020', q: '#5a0810', W: '#ffffff', w: '#c8d8d0', M: '#9ecab4', m: '#649884', n: '#386458', P: '#d8788e', p: '#8a3a50',
    O: '#ffa438', o: '#e06400', Y: '#ffd030', D: '#16262a', d: '#0a1412', G: '#40e070', S: '#80b29c' };
  R('prop_gs_extinguisher', one(8, 16, g => { g.r(1, 4, 6, 12, 'Rrq'); g.r(2, 1, 4, 3, 'D'); g.l(5, 1, 7, 4, 'D'); g.r(2, 8, 4, 3, 'W'); g.px(3, 9, 'R'); g.px(2, 5, 'W'); g.o('k'); }), GS);
  // a staff door: panel, biohazard sign, 'STAFF ONLY' lettering
  R('prop_gs_door', one(16, 28, g => { g.r(0, 0, 16, 28, 'Mmn'); g.r(2, 2, 12, 26, 'Smn'); g.r(11, 13, 2, 3, 'D'); g.e(8, 7, 2.6, 2.6, 'd'); g.e(8, 7, 1.2, 1.2, 'S'); g.px(8, 4, 'd').px(5, 8, 'd').px(11, 8, 'd');
    g.l(4, 11, 12, 11, 'd'); g.l(4, 13, 10, 13, 'd'); g.r(0, 18, 16, 2, 'Pp'); g.o('k'); }), GS);
  R('prop_gs_bench', one(24, 12, g => { g.r(0, 3, 24, 3, 'Mmn'); g.r(1, 6, 22, 2, 'mn'); g.r(2, 8, 2, 4, 'D'); g.r(20, 8, 2, 4, 'D'); g.o('k'); }), GS);
  // a terminal console with a little red alarm screen + hex dots
  R('prop_gs_console', one(18, 22, g => { g.p([[0, 22], [18, 22], [18, 10], [0, 12]], 'Mmn'); g.p([[1, 11], [17, 9], [17, 11], [1, 13]], 'D'); g.r(2, 0, 14, 9, 'D'); g.r(3, 1, 12, 7, 'd');
    for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) g.px(4 + x * 2 + (y & 1), 2 + y * 2, (x + y) % 3 ? 'r' : 'R'); g.r(4, 6, 8, 1, 'O'); g.px(13, 2, 'G'); g.o('k'); }), GS, { glow: true });

  // ================================================================ THE SWARMSPIRE
  const SW = { k: '#040402', A: '#908242', a: '#665c28', b: '#3e3816', c: '#1c1a0a', L: '#d8d8c4', l: '#a8a890', V: '#7a3a6a', v: '#3a1440', G: '#6a8a2a', O: '#08080e' };
  // an egg pod: a cluster of glossy sacs, dark grubs inside
  R('prop_sw_pod', one(18, 18, g => { g.e(6, 12, 5.5, 5.5, 'Aab'); g.e(12, 11, 5, 6, 'Aab'); g.e(9, 6, 4.5, 5, 'Aab'); g.e(6, 12, 2, 2.5, 'c'); g.e(12, 11, 2, 2.6, 'c'); g.e(9, 6, 1.8, 2, 'c'); g.px(4, 9, 'L').px(10, 7, 'L').px(7, 3, 'L');
    g.l(1, 17, 17, 17, 'O'); g.o('k'); }), SW);
  // a dead locust husk
  R('prop_sw_husk', one(16, 8, g => { g.e(7, 5, 6, 2.2, 'Aab'); g.e(13, 4, 2.2, 2, 'ab'); g.px(14, 3, 'c'); g.l(3, 2, 10, 0, 'l'); g.l(4, 3, 11, 1, 'l'); g.l(4, 7, 2, 8, 'c').l(8, 7, 9, 8, 'c').l(11, 6, 13, 8, 'c'); g.o('k'); }), SW);
  // a giant beetle shell lying on its back, iridescent
  R('prop_sw_shell', one(26, 16, g => { g.e(13, 9, 12, 7, 'GVv'); g.l(13, 2, 13, 15, 'v'); g.e(8, 6, 3, 1.5, 'G'); g.px(6, 5, 'L'); for (let i = 0; i < 3; i++) { g.l(6 + i * 6, 14, 4 + i * 6, 16, 'c'); g.l(9 + i * 5, 3, 7 + i * 6, 0, 'c'); } g.o('k'); }), SW);
  // a curling tendril of bodies rising off the stalk
  R('prop_sw_tendril', one(14, 26, g => { for (let i = 0; i < 26; i++) { const t = i / 26, x = 7 + Math.sin(t * 5) * 3 * (1 - t), w = 2.4 * (1 - t * .6); g.e(x, 26 - i, w, 1, i % 3 ? 'ab' : 'Aa'); }
    for (let k = 0; k < 14; k++) { const a = k * .7, r = 4 - k * .25; g.px(7 + Math.cos(a) * r, 3 + Math.sin(a) * r, 'a'); } g.o('k'); }), SW);

  // ================================================================ QUARANTINE
  const QR = { k: '#060707', M: '#eef8ee', m: '#c2d0c4', n: '#8a9c90', N: '#4e5e54', W: '#3a2c1d', w: '#221910', x: '#16100b', S: '#414947', s: '#232828', Y: '#c0a66c', y: '#7e6a40',
    R: '#7a4030', r: '#5a2e20', Z: '#ffd030', z: '#1a1a1a' };
  // a dead tree crusted in mould, branches forking and curling
  R('prop_qr_tree', one(30, 42, g => { g.l(15, 41, 14, 26, 'w', 1); g.l(14, 26, 8, 14, 'w', 1); g.l(14, 28, 21, 15, 'w', 1); g.l(8, 14, 3, 8, 'w'); g.l(8, 14, 11, 4, 'w'); g.l(21, 15, 27, 10, 'w'); g.l(21, 15, 19, 5, 'w'); g.l(3, 8, 1, 3, 'x'); g.l(27, 10, 29, 6, 'x'); g.l(11, 4, 13, 0, 'x');
    for (let i = 0; i < 40; i++) { const x = 1 + ((i * 37) % 28), y = 2 + ((i * 53) % 38); if ((i * 7) % 3) g.px(x, y, (i % 4) ? 'n' : 'm'); } g.e(15, 40, 6, 2, 'mn'); g.l(13, 30, 16, 33, 'M'); g.l(9, 15, 7, 18, 'm'); g.o('k'); }), QR);
  R('prop_qr_chair', one(14, 20, g => { g.r(1, 0, 2, 20, 'Wwx'); g.r(1, 10, 12, 3, 'Wwx'); g.r(11, 12, 2, 8, 'Wwx'); g.r(2, 2, 2, 6, 'w'); g.e(5, 10, 4, 2, 'mn'); g.e(2, 3, 2, 3, 'Mm'); g.px(11, 17, 'm').px(2, 16, 'n'); g.o('k'); }), QR);
  R('prop_qr_bed', one(30, 16, g => { g.r(0, 2, 3, 14, 'Wwx'); g.r(27, 6, 3, 10, 'Wwx'); g.r(2, 7, 26, 5, 'mnN'); g.e(8, 7, 5, 2, 'Mm'); g.e(18, 9, 6, 2.5, 'mn'); g.p([[3, 12], [27, 12], [25, 15], [5, 15]], 'N'); g.px(22, 8, 'M').px(13, 10, 'M'); g.o('k'); }), QR);
  // a bloom of mould: puffy white clumps with dark spore heads
  R('prop_qr_bloom', one(16, 10, g => { g.e(4, 7, 4, 3, 'Mmn'); g.e(10, 6, 5, 4, 'Mmn'); g.e(13, 8, 3, 2, 'mn'); g.px(9, 3, 'N').px(5, 5, 'N').px(12, 4, 'N'); g.px(10, 1, 'n').px(10, 2, 'm'); }), QR);
  R('prop_qr_barrel', one(14, 18, g => { g.r(1, 1, 12, 17, 'ZYy'); g.r(1, 5, 12, 2, 'z'); g.r(1, 12, 12, 2, 'z'); g.e(7, 9, 2.4, 2.2, 'z'); g.px(7, 9, 'Z'); g.e(5, 2, 4, 2, 'Mm'); g.e(10, 15, 3, 2, 'mn'); g.o('k'); }), QR);

  // ================================================================ THE CASCADES
  const CS = { k: '#0a0a08', G: '#94d038', g: '#4a8018', h: '#2e5a14', L: '#c8c2ae', l: '#928a78', m: '#625a4c', W: '#3a2c1d', w: '#221910', C: '#3c4238', c: '#1e211c', B: '#d4e0ff' };
  R('prop_cs_reeds', one(12, 18, g => { for (let i = 0; i < 6; i++) { const x = 1 + i * 2, top = 2 + ((i * 5) % 7); g.l(x, 18, x + (i % 2 ? 1 : -1), top, i % 2 ? 'g' : 'h'); if (i % 3 === 0) g.r(x - 1 + (i % 2 ? 1 : -1), top, 2, 3, 'W'); } g.px(4, 4, 'G').px(9, 6, 'G'); }), CS);
  R('prop_cs_branch', one(22, 14, g => { g.l(0, 12, 21, 9, 'W', 1); g.l(8, 11, 12, 4, 'w'); g.l(15, 10, 19, 2, 'w'); g.l(12, 4, 14, 1, 'w'); g.e(3, 12, 3, 2, 'C'); g.px(18, 3, 'G').px(12, 5, 'G'); g.o('k'); }), CS);
  R('prop_cs_cairn', one(12, 16, g => { g.e(6, 13, 6, 3, 'Llm'); g.e(6, 9, 4.5, 2.4, 'Llm'); g.e(6, 5.5, 3.4, 2, 'Llm'); g.e(6, 2.5, 2, 1.6, 'Ll'); g.px(2, 13, 'G').px(10, 12, 'g'); g.o('k'); }), CS);
  R('prop_cs_fern', one(14, 10, g => { for (let k = 0; k < 5; k++) { const a = -2.6 + k * .5; for (let i = 0; i < 7; i++) g.px(7 + Math.cos(a) * i, 10 + Math.sin(a) * i * .9, i > 4 ? 'G' : k % 2 ? 'g' : 'h'); } }), CS);
})();
