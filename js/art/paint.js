// Lanternwitch — shared sprite painter (LW.Paint): the char-grid painter from sprites_kingdom.js, for the act files added later.
// LW.Paint.S(w,h,fn) -> rows   F(w,h,frames,fn(g,f)) -> [rows...]   bob(rows) -> squashed 2nd frame
// g.px(x,y,c) g.e(cx,cy,rx,ry,'hml') shaded ellipse  g.r(x,y,w,h,'hml') shaded box  g.p(pts,c) polygon  g.l(x0,y0,x1,y1,c,th) line
// g.d(x,y,str) stamp  g.rim('hml') edge-light a flat fill  g.o(c) 1px outline (default 'k')
(function () {
  const LW = window.LW;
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
  LW.Paint = { S, F, bob };
})();
