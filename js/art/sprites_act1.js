// Lanternwitch — ACT 1 "The Dark Kingdom" sprites: enemies, minibosses, boss, NPCs, props.
// Most sprites are composed with a tiny char-grid painter (shaded volumes + auto outline), which emits the
// ordinary row-string frames required by the sprite contract. All sprites face LEFT, light from the upper-left.
(function () {
  const LW = window.LW;
  // ---- act 1 master palette (each sprite uses 6-10 of these) ----
  const PAL = {
    k: '#140e1e', z: '#0a0810', W: '#ffffff',
    a: '#2a2242', b: '#4a3a6a', c: '#7464a0',            // plum / indigo night
    m: '#22382c', n: '#3c6442', o: '#6f9a54',            // moss
    w: '#efe6cc', v: '#b8aa90', u: '#75687a',            // bone
    s: '#b4bad0', t: '#6c7294', T: '#3a3c5a',            // steel
    r: '#ee3a4a', R: '#9c1c32', Q: '#50122a',            // blood
    y: '#ffe08a', Y: '#ff9a40', O: '#d85a28',            // candle amber / fire
    p: '#e6dcec', P: '#a898c0',                          // dead-pale skin
    e: '#f2c9a4', E: '#c08a6c',                          // living skin
    f: '#8a6a52', F: '#5a4038', g: '#33252e',            // wood / leather / fur
    x: '#b88ae8', X: '#ead8ff',                          // shadow accent
    i: '#8fd8f8', I: '#e4faff',                          // cold accent
    d: '#e0b860', D: '#94703a',                          // gold
    h: '#9896ac', H: '#646280', j: '#3c3c58'             // stone
  };
  // ---- painter ----
  function S(w, h, fn) {
    w += 2; h += 2;
    let G = []; for (let y = 0; y < h; y++) G.push(new Array(w).fill('.'));
    const get = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? '.' : G[y][x];
    const set = (x, y, c) => { x = Math.round(x) + 1; y = Math.round(y) + 1; if (x >= 0 && y >= 0 && x < w && y < h) G[y][x] = c; };
    const g = {
      px(x, y, c) { set(x, y, c); return g; },
      // shaded ellipse. ch = 'hi mid lo' chars (or 1 flat char)
      e(cx, cy, rx, ry, ch) {
        for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
          const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry; if (nx * nx + ny * ny > 1) continue;
          const t = -(nx * .55 + ny * .72);
          set(x, y, ch.length < 3 ? ch[0] : t > .36 ? ch[0] : t < -.34 ? ch[2] : ch[1]);
        } return g;
      },
      // shaded box
      r(x, y, bw, bh, ch) {
        for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
          let c = ch[ch.length > 1 ? 1 : 0];
          if (ch.length > 2) { if ((j === 0 || i === 0) && (bw > 2 || i === 0)) c = ch[0]; if ((j === bh - 1 && bh > 2) || (i === bw - 1 && bw > 1)) c = ch[2]; }
          else if (ch.length === 2) { c = ch[0]; if (i === bw - 1 && bw > 1) c = ch[1]; }
          set(x + i, y + j, c);
        } return g;
      },
      // flat polygon (even-odd, pixel centres)
      p(pts, c) {
        let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; pts.forEach(q => { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); });
        for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
          let ins = false; const X = x + .5, Y = y + .5;
          for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > Y) !== (b[1] > Y) && X < (b[0] - a[0]) * (Y - a[1]) / (b[1] - a[1]) + a[0]) ins = !ins; }
          if (ins) set(x, y, c);
        } return g;
      },
      l(x0, y0, x1, y1, c, th) {
        const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
        for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; set(x, y, c); if (th) set(x + 1, y, th === 1 ? c : th); } return g;
      },
      // stamp a row string (space = skip)
      d(x, y, str) { for (let i = 0; i < str.length; i++) if (str[i] !== ' ') set(x + i, y, str[i]); return g; },
      // edge-light a flat material: ch = 'hi mid lo' (cells of mid get hi on top/left edges, lo on bottom/right edges)
      rim(ch) {
        const same = c => ch.indexOf(c) >= 0, snap = G.map(r => r.slice());
        const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? '.' : snap[y][x];
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (snap[y][x] === ch[1]) {
          if (!same(at(x - 1, y)) || !same(at(x, y - 1))) G[y][x] = ch[0];
          else if (!same(at(x + 1, y)) || !same(at(x, y + 1))) G[y][x] = ch[2];
        } return g;
      },
      // 1px outline around everything drawn so far
      o(c) {
        const snap = G.map(r => r.slice());
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (snap[y][x] === '.') {
          if ((x > 0 && snap[y][x - 1] !== '.') || (x < w - 1 && snap[y][x + 1] !== '.') || (y > 0 && snap[y - 1][x] !== '.') || (y < h - 1 && snap[y + 1][x] !== '.')) G[y][x] = c || 'k';
        } return g;
      }
    };
    fn(g);
    return G.map(r => r.join(''));
  }
  const F = (w, h, n, fn) => { const out = []; for (let f = 0; f < n; f++) out.push(S(w, h, g => fn(g, f))); return out; };
  // squash-bob second frame for hand-typed sprites
  const bob = rows => ['.'.repeat(rows[0].length)].concat(rows.slice(0, rows.length - 3), rows.slice(rows.length - 2));
  const reg = (id, frames, extra) => LW.Sprites.reg(id, Object.assign({ frames, pal: PAL }, extra || {}));

  // =====================================================================================================
  // ENEMIES
  // =====================================================================================================
  // husk — hollow hooded corpse (ported from v1). phys.
  const HUSK = [".....kkkkkk.....", "....kbbbbbbk....", "...kbcbbbbbak...", "...kbbbbbbbak...", "..kbbkkkkkbaak..", "..kbkzzzzzkbak..", "..kbkrzzzrkbak..", "..kbkzzzzzkaak..", "..kbbkkkkkbaak..", ".kbbbbbbbbbaaak.", ".kbcbbbbbbbaaak.", "kbbcbbbbbbbbaaak", "kbbbkbbbbbbkaaak", "kbbkkbbbbbbkkaak", ".kkvkbbbbbbkvkk.", "...kbcbbbbbak...", "...kbbbbbbbak...", "..kbcbbbbbbaak..", "..kbbbbbbbbaak..", "..kbbbabbbaaak..", "..kbakkaakkaak..", "...kk..kk..kk..."];
  reg('husk', [HUSK, bob(HUSK)]);

  // grave wisp (ported from v1) — cold, flyer
  const WISP = ["....kkkkkk....", "...kiiiiiitk..", "..kiIIiiiiitk.", ".kiIiiiiiiiitk", ".kiiiiiiiiiitk", "kiizziiiizzitk", "kiizWiiiizWitk", "kiiiiiiiiiiitk", "kiiiiikkiiiitk", "kiiiiiiiiiiitk", "kiiiiiiiiiittk", "kitiiitiitiitk", "ktkitiktiktitk", "kk.ktk.kk.ktk.", "....k.....k..."];
  const WISP2 = WISP.slice(0, 11).concat(["kiiitiiitiiitk", "kitktiktkitktk", ".kk.kk.k.kk.k.", "..............."]).map(r => (r + '..............').slice(0, 14));
  reg('wisp', [WISP, WISP2], { fly: 8 });

  // ember skull (ported from v1) — fire, flyer
  const SKULL = ["....kkkkkk....", "..kkwwwwwwkk..", ".kwwwwwwwwwwk.", ".kwwwwwwwwwvk.", "kwwkkwwwwkkwvk", "kwkYYkwwkYYkvk", "kwkYOkwwkYOkvk", "kwwkkwkkwkkwvk", ".kwwwwkkwwwvk.", ".kwvwwwwwwvvk.", "..kwkwkwkwvk..", "..kwkwkwkwk...", "...k.k.k.k...."];
  const SKULL2 = SKULL.slice(0, 9).concat([".kwvwwwwwwvvk.", "..kkkkkkkkkk..", "..kwkwkwkwvk..", "...kkkkkkkk..."]);
  reg('skull', [SKULL, SKULL2], { fly: 7 });

  // bat — swarmer, flyer. phys (red eyes = blood)
  reg('bat', F(18, 12, 2, (g, f) => {
    if (!f) { g.p([[7, 7], [0, 0], [1, 7], [3, 6], [5, 10]], 'b').p([[11, 7], [18, 0], [17, 7], [15, 6], [13, 10]], 'b'); }
    else { g.p([[7, 5], [1, 6], [0, 12], [3, 9], [6, 10]], 'b').p([[11, 5], [17, 6], [18, 12], [15, 9], [12, 10]], 'b'); }
    g.rim('cba').p([[6, 5], [6, 1], [9, 4]], 'b').p([[12, 5], [12, 1], [9, 4]], 'a').e(9, 7, 2.6, 3.2, 'cba').o();
    g.px(7, 6, 'r').px(10, 6, 'r').px(8, 9, 'w');
  }), { fly: 10 });

  // dire wolf — charger. phys (amber eye, bone teeth)
  reg('wolf', F(27, 17, 2, (g, f) => {
    g.p([[20, 6], [25, 1], [27, 3], [23, 9]], 'b');
    const L = f ? [6, 12, 17, 23] : [8, 11, 19, 21];
    g.r(L[1], 10, 2, 7, 'aa').r(L[3], 10, 2, 7, 'aa');
    g.e(14.5, 8, 7.5, 3.8, 'cba').e(20, 8.5, 3.6, 3.8, 'cba');
    g.r(L[0], 10, 2, 7, 'cb').r(L[2], 10, 2, 7, 'cb');
    g.p([[4, 6], [5, 0], [8, 4]], 'c').p([[8, 5], [10, 1], [11, 5]], 'b');
    g.e(8.5, 6.5, 4.4, 4, 'cba').e(5, 8, 3.2, 2.8, 'cba').p([[0, 8], [3, 7], [5, 11], [1, 11]], 'b').rim('cba');
    g.d(9, 3, 'c c').d(12, 4, 'c c c').o();
    g.px(4, 7, 'y').px(5, 7, 'Y').px(0, 8, 'z').px(2, 11, 'w').px(4, 11, 'w');
  }));

  // skeleton archer — ranged. phys (bone)
  reg('skelarcher', F(17, 23, 2, (g, f) => {
    g.e(10, 4.5, 4.2, 4.2, 'onm').p([[10, 7], [14, 8], [15, 15], [11, 12]], 'n').rim('onm');
    g.e(8.5, 5, 3, 3.2, 'wvu');
    g.r(7, 9, 6, 6, 'wvu').l(8, 11, 11, 11, 'u').l(8, 13, 11, 13, 'u').r(9, 15, 2, 2, 'vu').r(7, 16, 6, 2, 'wvu');
    if (!f) g.l(8, 18, 7, 22, 'w').l(11, 18, 12, 22, 'v').d(5, 22, 'ww').d(11, 22, 'vv');
    else g.l(8, 18, 5, 22, 'w').l(11, 18, 14, 22, 'v').d(3, 22, 'ww').d(13, 22, 'vv');
    g.l(7, 10, 3, 12, 'w').l(12, 10, 9, 13, 'v').l(9, 13, 4, 12, 'v');
    g.l(3, 4, 1, 8, 'f').l(1, 8, 1, 15, 'f').l(1, 15, 3, 19, 'f').o();
    g.l(4, 5, 4, 18, 'u').l(4, 12, 9, 12, 'd').px(3, 12, 's').px(2, 12, 's');
    g.px(7, 5, 'z').px(8, 5, 'z').px(10, 5, 'z').px(8, 7, 'u').px(9, 7, 'u').px(7, 4, 'z');
  }));

  // thrall — blood-drunk villager. melee, phys (blood mouth)
  reg('thrall', F(16, 22, 2, (g, f) => {
    const s = f ? 1 : 0;
    g.r(5 - s, 16, 3, 6, 'fF').r(9 + s, 16, 3, 6, 'FF').d(4 - s, 21, 'ggg').d(9 + s, 21, 'ggg');
    g.p([[4, 9], [12, 8], [13, 17], [4, 17]], 'n').rim('onm').r(5, 14, 8, 1, 'F');
    g.l(11, 10, 13, 15, 'n', 1).e(13.5, 16, 1.2, 1.2, 'P');
    g.l(5, 10, 1, 12 + s, 'o', 1).l(1, 12 + s, 0, 13 + s, 'p', 1);
    g.e(6.5, 5.5, 3.4, 3.4, 'pPP').p([[4, 3], [6, 0], [10, 1], [11, 6], [9, 3], [6, 3]], 'g');
    g.r(5, 9, 4, 3, 'R').px(6, 12, 'R').o();
    g.px(4, 5, 'r').px(6, 5, 'r').d(4, 7, 'RrR').px(4, 8, 'R').px(1, 14 + s, 'r');
  }));

  // bone-caller — necromancer, summoner. shadow (violet orb)
  reg('necro', F(19, 25, 2, (g, f) => {
    g.p([[7, 9], [15, 9], [18, 24], [4, 24]], 'b').p([[9, 12], [12, 12], [13, 24], [8, 24]], 'a');
    if (f) g.p([[4, 24], [3, 22], [7, 20]], 'b').p([[18, 24], [19, 21], [15, 20]], 'b');
    g.e(11, 6.5, 4.6, 4.8, 'cba').p([[12, 2], [17, 6], [16, 12], [13, 10]], 'b').rim('cba');
    g.e(9.5, 7.5, 2.6, 2.8, 'z');
    g.l(8, 12, 4, 13, 'b', 1).l(3, 5, 3, 24, 'f').e(3.5, 3, 2.4, 2.4, 'wvu').e(4.5, 13.5, 1.3, 1.3, 'w');
    g.d(8, 16, 'v').d(8, 19, 'v').d(8, 22, 'v').o();
    g.px(8, 7, 'x').px(10, 7, 'x').px(3, 3, f ? 'X' : 'x').px(4, 3, 'x').px(3, 4, 'z');
    if (f) g.px(1, 0, 'x').px(5, 0, 'x'); else g.px(3, -1, 'x');
  }));

  // vampire spawn — leaper. phys (claws), red eyes
  reg('spawn', F(22, 19, 2, (g, f) => {
    g.p([[9, 6], [21, 2], [20, 9], [22, 14], [17, 12], [14, 15]], 'a').rim('baz');
    g.e(12, 10, 5, 4, 'cba');
    if (!f) g.l(15, 12, 17, 15, 'P', 1).l(17, 15, 14, 18, 'P', 1).d(12, 18, 'ppp').l(10, 11, 7, 18, 'p', 1).d(4, 18, 'www');
    else g.l(15, 12, 19, 14, 'P', 1).l(19, 14, 18, 18, 'P', 1).d(16, 18, 'ppp').l(10, 11, 3, 15, 'p', 1).d(0, 15, 'ww').d(1, 16, 'w');
    g.l(8, 9, 4, 13, 'p', 1).d(2, 14, 'www');
    g.e(6.5, 6, 3.4, 3.2, 'pPP').p([[8, 4], [12, 0], [10, 6]], 'P').p([[4, 3], [3, 0], [6, 3]], 'p').o();
    g.px(4, 6, 'r').px(6, 6, 'r').d(4, 8, 'wRw').px(5, 4, 'P');
  }));

  // blood tick — exploder. bloated sac (blood)
  reg('leech', F(16, 12, 2, (g, f) => {
    const b = f ? 1 : 0;
    g.l(4, 8, 2, 11, 'T').l(7, 9, 6 - b, 11, 'T').l(10, 9, 11 + b, 11, 'T').l(13, 8, 15, 11, 'T');
    g.e(9, 5.5 - b * .5, 5.6 + b * .6, 4.8 + b * .5, 'rRQ').e(3, 7.5, 2.4, 2.2, 'RQQ').o();
    g.d(6, 2 - b, 'pp').px(6, 3 - b, 'p').px(11, 6, 'Y').px(12, 7, 'y').px(10, 7, 'Y').px(2, 7, 'y').px(1, 9, 'w').px(3, 9, 'w');
  }));

  // gargoyle — heavy leaper/brute. phys (stone), moss on shoulders
  reg('gargoyle', F(30, 28, 2, (g, f) => {
    const u = f ? 2 : 0;
    g.p([[17, 12], [29, 1 + u], [30, 8 + u], [27, 12 + u], [28, 18], [22, 17]], 'H').p([[10, 12], [3, 2 + u], [1, 9 + u], [4, 12 + u], [6, 16]], 'j').rim('hHj');
    g.r(9, 21, 4, 7, 'hHj').r(17, 21, 4, 7, 'Hjj').d(7, 27, 'hhHHHH').d(15, 27, 'HHHjjj');
    g.e(14.5, 16.5, 6.5, 7, 'hHj').e(8, 15, 3, 4.5, 'hHj').e(21, 15, 3, 4.5, 'Hjj');
    g.e(11, 8, 4.4, 4, 'hHj').p([[6, 9], [9, 8], [9, 12], [6, 11]], 'H').p([[9, 5], [8, 0], [12, 4]], 'h').p([[13, 5], [16, 0], [15, 6]], 'H');
    g.d(6, 19, 'hh').d(5, 20, 'ww').d(20, 20, 'vv').o();
    g.px(8, 7, 'y').px(11, 7, 'y').d(7, 11, 'w w').d(12, 13, 'j j j').d(12, 15, 'jjjj').d(6, 12, 'oo').d(19, 11, 'ono').d(12, 20, 'nn');
  }), {});

  // haunted armour — brute. shadow (violet ghostlight in the joints)
  reg('armour', F(24, 29, 2, (g, f) => {
    const s = f ? 1 : 0;
    g.r(8 - s, 20, 4, 9, 'stT').r(14 + s, 20, 4, 9, 'tTT').d(6 - s, 28, 'sstttT').d(13 + s, 28, 'ttTTTT');
    g.r(7, 10, 12, 8, 'stT').r(8, 18, 10, 3, 'tTT').d(8, 17, 'xxxxxxxxxx');
    g.e(6, 11.5, 3.6, 3.2, 'stT').e(20, 11.5, 3.6, 3.2, 'tTT');
    g.r(4, 13, 3, 7, 'stT').r(19, 13, 3, 7, 'tTT').e(5, 20.5, 1.8, 1.8, 'stT');
    g.e(12.5, 5.5, 4, 4.6, 'stT').p([[12, 1], [17, -2], [19, 2], [15, 3]], 'R');
    g.r(2, -1, 2, 19, 'st').d(0, 18, 'dddddD').r(2, 19, 2, 4, 'F').px(2, -2, 's');
    g.d(9, 12, 'T').d(12, 12, 'sT').d(15, 12, 'T').o();
    g.d(9, 5, 'zzzzz').d(9, 6, 'xzxzz').d(10, 8, 'T T').px(12, 14, 'x').px(12, 15, 'X').px(12, 16, 'x').px(17, 0, 'r').px(18, 1, 'r');
  }));

  // =====================================================================================================
  // MINIBOSSES
  // =====================================================================================================
  // The Gravewarden — hunched gravedigger carrying headstones on its back; cold corpse-lantern.
  reg('gravewarden', F(40, 43, 2, (g, f) => {
    const b = f ? 1 : 0;
    g.e(27.5, 7, 3.5, 3, 'hHj').r(24, 7, 7, 12, 'hHj').e(35, 14, 3, 2.6, 'Hjj').r(32, 14, 6, 10, 'Hjj');
    g.r(12, 34, 7, 9, 'cba').r(23, 34, 7, 9, 'baa').d(10, 42, 'ccbbbbbba').d(22, 42, 'bbbaaaaaa');
    g.e(33, 26, 3.6, 6, 'baa').e(21, 25, 12, 11, 'cba');
    g.l(34, 31, 34 + b, 34, 'T').r(32 + b, 34, 5, 7, 'tTT').d(33 + b, 35, 'iIi').d(33 + b, 36, 'IWI').d(33 + b, 37, 'iIi').d(33 + b, 38, 'tit');
    g.e(13, 13 + b, 6.6, 6.6, 'cba').p([[15, 8 + b], [22, 10], [24, 18], [18, 16]], 'b').rim('cba').e(11, 14.5 + b, 4, 4.2, 'z');
    g.r(5, 5, 2, 38, 'fF').r(3, 2, 6, 7, 'stT').p([[3, 2], [6, 0], [9, 2]], 's');
    g.e(8.5, 26, 4, 7, 'cba').e(6, 31, 2.6, 2.6, 'wvu');
    g.l(13, 21, 28, 31, 't').l(13, 22, 28, 32, 'T').o();
    g.d(8, 14 + b, 'iI').d(12, 14 + b, 'Ii').d(8, 17 + b, 'w w w w').d(27, 9, 'j').d(26, 10, 'jjj').d(27, 11, 'j').d(27, 12, 'j').d(27, 13, 'j');
    g.d(34, 17, 'jj').d(34, 19, 'jj').d(17, 16, 'oon').d(25, 20, 'non').d(22, 21, 'oo').d(15, 33, 'nn').d(26, 34, 'on').d(24, 18, 'on').d(32, 23, 'no');
  }), { light: ['#8fd8f8', 30, .5] });

  // The Seneschal — Morcant's blood knight: crimson plate, horned helm, greatsword.
  reg('seneschal', F(35, 46, 2, (g, f) => {
    const s = f ? 1 : 0;
    g.p([[18, 13], [29, 15], [33 + s, 42], [27 + s, 39], [24, 44], [20, 40]], 'Q').rim('RQz');
    g.r(10, 29, 4, 15, 'stT').r(17, 29, 4, 15, 'tTT').r(8, 44, 6, 2, 'stT').r(16, 44, 6, 2, 'tTT');
    g.e(12, 33, 2.6, 2.2, 'rRQ').e(19, 33, 2.6, 2.2, 'RQQ');
    g.r(23, 17, 3, 10, 'RQQ').e(24.5, 28, 2, 2, 'tTT');
    g.p([[9, 25], [22, 25], [24, 32], [8, 32]], 'R').rim('rRQ').r(9, 13, 13, 13, 'rRQ');
    g.d(9, 13, 'ddddddddddddd').d(9, 25, 'DddDdddDdddDD').d(14, 16, 'd d').d(13, 17, 'ddddd').d(15, 18, 'd').d(15, 19, 'd').d(15, 21, 'D');
    g.p([[5, 11], [3, 5], [8, 10]], 's').p([[24, 11], [28, 5], [26, 12]], 't').e(8, 14, 4.6, 4, 'rRQ').e(23.5, 14, 4.4, 4, 'RQQ');
    g.p([[12, 4], [8, -1], [14, 2]], 'w').p([[18, 3], [23, -1], [20, 5]], 'v').e(15.5, 7, 4.6, 5.6, 'stT');
    g.r(4, 17, 3, 9, 'rRQ');
    g.r(1, 1, 3, 23, 'stT').p([[1, 1], [2.5, -1], [4, 1]], 's').l(2, 3, 2, 21, 'R').r(-1, 23, 7, 2, 'dD').r(2, 25, 2, 3, 'FF').e(4, 27, 2.4, 2.2, 'stT').o();
    g.d(12, 7, 'zzzzzz').px(12, 7, 'y').px(15, 7, 'y').d(13, 9, 'T T T').d(13, 10, 'T T T').px(2, 5, 'r').px(2, 9, 'r').px(2, 10, 'r');
  }), {});

  // =====================================================================================================
  // BOSS — Lord Morcant (blood-shade). frames: idle A, idle B, cast (cloak thrown wide)
  // =====================================================================================================
  reg('boss_morcant', F(50, 62, 3, (g, f) => {
    const cast = f === 2, hx = f === 1 ? 3 : 0;
    if (!cast) g.p([[15, 17], [35, 17], [41, 40], [44, 62], [6, 62], [9, 40]], 'b');
    else g.p([[15, 17], [2, 8], [0, 24], [5, 30], [3, 40], [9, 44], [6, 62], [44, 62], [41, 44], [47, 40], [45, 30], [50, 24], [48, 8], [35, 17]], 'b');
    for (let x = 4 + hx; x < 46; x += 6) g.p([[x, 63], [x + 2.5, 57], [x + 5, 63]], '.');
    if (cast) { g.p([[17, 19], [33, 19], [40, 62], [10, 62]], 'R'); for (let x = 7 + hx; x < 43; x += 6) g.p([[x, 63], [x + 2.5, 57], [x + 5, 63]], '.'); }
    else g.p([[21, 19], [29, 19], [34, 62], [16, 62]], 'R');
    g.rim('cba').rim('rRQ');
    if (cast) g.l(16, 19, 3, 10, 'a').l(15, 21, 2, 24, 'a').l(13, 24, 5, 38, 'a').l(34, 19, 47, 10, 'a').l(35, 21, 48, 24, 'a').l(37, 24, 45, 38, 'a');
    // doublet + legs inside the cloak
    g.p([[22, 19], [28, 19], [30, 46], [20, 46]], 'T').rim('tTj').r(21, 46, 4, 16, 'TTj').r(26, 46, 4, 16, 'Tjj').d(20, 61, 'TTTTT').d(26, 61, 'jjjjj');
    g.d(21, 40, 'DddddddD').px(25, 25, 'd').px(25, 29, 'd').px(25, 33, 'd').px(25, 37, 'd');
    // shoulders, collar
    g.e(16, 20.5, 5.6, 4, 'cba').e(34, 20.5, 5.6, 4, 'baa');
    g.p([[12, 21], [9, 2], [22, 17]], 'R').p([[38, 21], [41, 2], [28, 17]], 'Q').l(12, 21, 9, 2, 'c').l(11, 21, 8, 3, 'b').l(38, 21, 41, 2, 'a').l(39, 21, 42, 3, 'a');
    g.d(24, 18, 'ww').d(23, 19, 'wwwv').d(23, 20, 'wwvv').d(24, 21, 'wv').px(25, 20, 'r');
    // head
    g.e(25, 11, 4.7, 5.6, 'pPP').p([[22, 14], [29, 14], [25.5, 19]], 'p').e(24, 11, 3.4, 4.4, 'p');
    g.p([[20, 11], [20, 6], [23, 3], [28, 3], [31, 6], [31, 13], [29, 8], [26, 6], [25, 9], [23, 6], [21, 8]], 'z').d(22, 4, 'aa').d(21, 5, 'a');
    g.d(21, 2, 'd d d d d').d(21, 3, 'dDdDrDdDd');
    if (!cast) {
      g.e(10, 38, 2.2, 2.6, 'pPP').d(8, 41, 'p p p');
      g.e(29, 31, 2.2, 2.2, 'pPP').d(26, 25, 'ddd').d(26, 26, 'drd').d(26, 27, 'dDd').d(27, 28, 'd').d(27, 29, 'D').d(26, 30, 'ddD');
    } else {
      g.e(3, 8, 2.4, 2.4, 'pPP').e(47, 8, 2.4, 2.4, 'pPP').d(1, 5, 'p p p').d(45, 5, 'p p p');
    }
    g.o();
    g.px(22, 11, 'r').px(23, 11, 'W').px(26, 11, 'r').px(27, 11, 'W').d(21, 10, 'PPP').d(26, 10, 'PPP').px(24, 13, 'P').px(24, 14, 'P');
    if (!cast) g.d(23, 16, 'RRR'); else { g.d(23, 15, 'WzW').d(23, 16, 'zzz').d(23, 17, 'QRQ'); g.e(3, 1.5, 2.6, 2.6, 'XxR').e(47, 1.5, 2.6, 2.6, 'XxR').px(3, 1, 'W').px(47, 1, 'W'); }
    if (f === 1) g.px(26, 26, 'R');
  }), { light: ['#ee3a4a', 44, .35] });

  // =====================================================================================================
  // NPCs
  // =====================================================================================================
  reg('npc_bram', F(21, 24, 2, (g, f) => {
    const s = f ? 1 : 0;
    g.e(16, 12, 4.6, 6.6, 'fFg').e(16, 5, 4, 2.2, 'rRQ').l(13, 9, 19, 9, 'g').l(13, 14, 19, 14, 'g');
    g.r(6, 19, 3, 5, 'FF').r(10, 19, 3, 5, 'Fg').d(5, 23, 'gggg').d(10, 23, 'gggg');
    g.e(9.5, 14.5, 5.6, 6, 'onm').d(5, 17, 'FFFdFFFFFF');
    g.e(8.5, 7.5, 3.6, 3.2, 'eEE').e(7.5, 10, 3.2, 2.4, 'wvv');
    g.e(8.5, 4.5, 6.6, 1.7, 'fFg').r(5, 0, 7, 4, 'fFg').d(5, 3, 'RRRRRRR');
    g.l(5, 13, 2, 15 + s, 'o', 1).e(2.5, 15.5 + s, 1.3, 1.2, 'e').r(1, 17 + s, 3, 4, 'D').o();
    g.px(2, 18 + s, 'y').px(2, 19 + s, 'Y').px(6, 7, 'z').px(8, 7, 'z').px(5, 8, 'E').d(18, 16, 's').d(18, 17, 't');
  }), { light: ['#ffb050', 22, .5] });

  reg('npc_odile', F(16, 28, 2, (g, f) => {
    g.p([[5, 10], [12, 10], [14, 27], [2, 27]], 'b').e(9, 6, 4.8, 5.2, 'cba').p([[10, 5], [15, 10], [14, 17], [10, 11]], 'b').rim('cba');
    g.p([[7, 11], [10, 11], [11, 27], [6, 27]], 'v').rim('wvu');
    g.e(7.5, 7, 2.9, 3.2, 'eEE').d(5, 4, 'wwwww').d(5, 5, 'wwwww').d(5, 10, 'wwww');
    g.r(9, 15, 4, 5, 'RQ').l(6, 13, 3, 15, 'b', 1).r(2, 5, 1, 23, 'f').r(1, 3, 3, 3, 'wv').px(3, 15, 'e').o();
    g.d(5, 7, 'RrrRR').d(10, 16, 'dd').px(6, 9, 'E').px(2, f ? 1 : 2, 'Y').px(2, f ? 0 : 1, 'y').d(8, 13, 'd').d(8, 14, 'd');
  }), { light: ['#ffb050', 16, .4] });

  reg('npc_cinder', F(12, 15, 2, (g, f) => {
    if (!f) g.p([[6, 0], [9, 6], [11, 10], [1, 10], [3, 5]], 'Y'); else g.p([[7, 0], [9, 5], [11, 10], [1, 10], [4, 5], [4, 2]], 'Y');
    g.e(6, 10, 4.8, 4.8, 'yYO').e(6, 11, 3, 3, 'Wyy').o('R');
    g.px(4, 10, 'z').px(7, 10, 'z').d(5, 12, 'zz').px(f ? 10 : 1, f ? 2 : 3, 'y');
  }), { fly: 6, light: ['#ff9a40', 20, .6] });

  // =====================================================================================================
  // PROPS
  // =====================================================================================================
  reg('prop_grave1', [S(12, 16, g => {
    g.e(6, 15, 6, 1.6, 'nmm').e(6, 5.5, 5, 5.5, 'hHj').r(1, 5, 10, 10, 'hHj').o();
    g.d(5, 3, 'j').d(4, 4, 'jjj').d(5, 5, 'j').d(5, 6, 'j').d(3, 9, 'jjjjj').d(3, 11, 'jjj').d(1, 13, 'on').d(8, 14, 'ono').d(9, 2, 'n').d(9, 3, 'on');
  })]);
  reg('prop_grave2', [S(12, 18, g => {
    g.e(6, 16.5, 5.5, 1.6, 'nmm').r(4, 0, 4, 16, 'hHj').r(0, 4, 12, 4, 'hHj').o();
    g.px(5, 5, 'h').px(6, 6, 'j').d(5, 10, 'j').d(6, 11, 'j').d(4, 14, 'on').d(0, 3, 'o').d(0, 4, 'no').d(6, 15, 'no');
  })]);
  reg('prop_grave3', [S(16, 11, g => {
    g.e(8, 10, 8, 1.4, 'nmm').p([[1, 10], [3, 1], [8, 0], [10, 3], [13, 2], [14, 10]], 'H').rim('hHj').e(13, 8.5, 2.2, 2, 'wvu').o();
    g.l(9, 3, 7, 9, 'j').d(4, 4, 'jjj').d(4, 6, 'jj').px(12, 8, 'z').px(14, 8, 'z').d(1, 9, 'on').d(5, 9, 'n');
  })]);
  reg('prop_deadtree', [S(31, 42, g => {
    g.p([[12, 42], [13, 22], [11, 8], [16, 8], [18, 22], [20, 42]], 'F').p([[12, 42], [7, 42], [12, 35]], 'F').p([[20, 42], [25, 42], [20, 35]], 'F');
    g.l(12, 15, 5, 7, 'F', 1).l(5, 7, 1, 2, 'F').l(6, 8, 1, 10, 'F').l(16, 13, 25, 6, 'F', 1).l(25, 6, 30, 7, 'F').l(24, 6, 27, 0, 'F');
    g.l(13, 8, 12, 1, 'F', 1).l(12, 4, 8, 0, 'F').l(17, 22, 24, 17, 'F', 1).l(24, 17, 29, 19, 'F').l(15, 8, 17, 2, 'F').rim('fFg');
    g.e(15.5, 27, 1.6, 2.2, 'z').o();
    g.l(22, 9, 22, 14, 'v').px(21, 15, 'v').px(23, 15, 'v').px(21, 16, 'v').px(23, 16, 'v').px(22, 17, 'v').d(14, 33, 'g').d(15, 34, 'g').d(16, 18, 'g').d(13, 38, 'on').d(8, 41, 'on').d(21, 41, 'no');
  })]);
  reg('prop_statue', [S(17, 36, g => {
    g.r(2, 28, 13, 8, 'hHj').r(1, 26, 15, 2, 'hHj');
    g.p([[10, 12], [16, 4], [16, 20], [12, 23]], 'H').p([[6, 12], [0, 5], [1, 19], [5, 23]], 'H').p([[5, 11], [12, 11], [14, 26], [3, 26]], 'H').rim('hHj');
    g.e(8.5, 7.5, 3.4, 3.6, 'hHj').e(8, 8.5, 2, 2.2, 'j').l(5, 14, 7, 10, 'h', 1).l(12, 14, 9, 10, 'H', 1).o();
    g.px(7, 11, 'i').px(7, 13, 'i').d(7, 16, 'j').d(7, 19, 'j').d(8, 22, 'j').d(10, 17, 'j').d(10, 21, 'j').d(4, 31, 'jjjjjjj').d(4, 33, 'jjjj').d(2, 27, 'on').d(11, 29, 'no').d(13, 35, 'on').d(1, 6, 'o');
  })]);
  reg('prop_brazier', F(13, 20, 2, (g, f) => {
    g.l(2, 19, 5, 11, 'T').l(10, 19, 7, 11, 'T').l(6, 11, 6, 19, 't').p([[0, 8], [13, 8], [10, 12], [3, 12]], 't').rim('stT').o();
    g.d(1, 8, 'OYOYYOYOYOO');
    if (!f) g.p([[2, 8], [4, 2], [6, 6], [8, 0], [11, 8]], 'Y').p([[4, 8], [6, 4], [9, 8]], 'y').px(3, 0, 'O');
    else g.p([[2, 8], [3, 3], [5, 6], [7, 0], [9, 4], [11, 8]], 'Y').p([[4, 8], [5, 5], [7, 3], [9, 8]], 'y').px(10, 1, 'O');
    g.d(5, 7, 'WW');
  }), { light: ['#ff9a40', 46, .6] });
  reg('prop_banner_red', [S(13, 29, g => {
    g.r(0, 1, 2, 28, 'fF').r(1, 3, 12, 1, 'd').p([[2, 4], [13, 4], [13, 27], [7.5, 22], [2, 27]], 'R').rim('rRQ').o();
    g.px(0, 0, 'd').d(6, 8, 'dd').d(5, 9, 'dddd').d(4, 10, 'd dd d').d(6, 11, 'dd').d(6, 13, 'DD').d(4, 16, 'Q    Q').d(4, 19, 'Q    Q');
  })]);
  reg('prop_coffin', [S(14, 25, g => {
    g.p([[4, 0], [10, 0], [14, 7], [11, 25], [3, 25], [0, 7]], 'F').rim('fFg').o();
    g.d(7, 4, 'd').d(7, 5, 'd').d(5, 6, 'ddddd').d(7, 7, 'd').d(7, 8, 'd').d(7, 9, 'd').d(7, 10, 'D').px(3, 3, 's').px(11, 4, 't').px(4, 22, 's').px(10, 22, 't').l(11, 9, 10, 21, 'z');
  })]);
  reg('prop_throne', [S(30, 47, g => {
    g.p([[7, 46], [7, 11], [15, 1], [23, 11], [23, 46]], 'H').rim('hHj').p([[10, 36], [10, 13], [15, 6], [20, 13], [20, 36]], 'R').rim('rRQ');
    g.r(3, 9, 4, 37, 'hHj').p([[3, 9], [5, 2], [7, 9]], 'h').r(23, 9, 4, 37, 'Hjj').p([[23, 9], [25, 2], [27, 9]], 'H');
    g.r(4, 33, 22, 5, 'rRQ').r(2, 38, 26, 9, 'hHj').r(0, 26, 7, 4, 'hHj').r(23, 26, 7, 4, 'Hjj').r(1, 30, 5, 9, 'hHj').r(24, 30, 5, 9, 'Hjj').o();
    g.px(15, 2, 'd').px(15, 3, 'r').px(5, 3, 'd').px(25, 3, 'd').d(13, 16, 'd d').d(12, 17, 'ddddd').d(11, 18, 'd ddd d').d(14, 19, 'd').d(4, 41, 'jjjjjjjjjjjjjjjjjjjjjj').d(2, 38, 'dDdDdDdDdDdDdDdDdDdDdDdDdD').d(12, 22, 'Q').d(18, 26, 'Q').d(12, 30, 'Q');
  })]);
  reg('prop_ironfence', [S(32, 15, g => {
    g.r(0, 5, 32, 1, 't').r(0, 12, 32, 1, 'T');
    for (let x = 1; x < 32; x += 5) g.r(x, 2, 1, 13, 't').px(x, 1, 's').px(x, 0, 't');
    g.o(); g.d(6, 13, 'n').d(21, 14, 'on');
  })]);
  reg('prop_candles', [S(10, 11, g => {
    g.r(1, 5, 2, 6, 'wv').r(4, 3, 2, 8, 'wv').r(7, 6, 2, 5, 'wv').d(0, 10, 'vwwvwwvwwv').o();
    g.px(1, 4, 'Y').px(1, 3, 'y').px(4, 2, 'Y').px(4, 1, 'y').px(7, 5, 'Y').px(7, 4, 'y');
  })], { light: ['#ffb050', 24, .5] });
  reg('prop_bonepile', [S(17, 10, g => {
    g.e(8.5, 7, 8, 3, 'wvu').e(5, 4, 2.8, 2.8, 'wvu').e(12, 5, 2.4, 2.4, 'wvu').l(7, 8, 13, 9, 'u').o();
    g.px(4, 4, 'z').px(6, 4, 'z').px(11, 5, 'z').px(13, 5, 'z').d(4, 6, 'u u').d(1, 8, 'u').d(9, 7, 'uu');
  })]);
  reg('prop_pillar', [S(10, 32, g => {
    g.r(1, 3, 8, 26, 'hHj').r(0, 0, 10, 3, 'hHj').r(0, 29, 10, 3, 'hHj').o();
    g.l(3, 4, 3, 28, 'H').l(5, 4, 5, 28, 'h').l(7, 4, 7, 28, 'j').d(2, 14, 'j').d(3, 15, 'j').d(6, 22, 'jj').d(1, 29, 'on');
  })]);
})();
