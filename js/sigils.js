'use strict';
// ============================================================ LW.Sigils — the 73 ancient sigils (endgame maps; data js/data/sigils.js, baked by tools/sigils_trace.py)
// They are NOT pixel art on purpose: otherworldly chalk marks the witch has to study. Big ones are drawn smooth from a 96px bake,
// small ones (< 20px) are thresholded into pixels so item icons stay crisp. Sigils have no names (ids are internal).
//
// LW.Sigils.ready                                       atlas decoded? (async image load at startup; draw() is a no-op before)
// LW.Sigils.ids                                         all sigil ids
// LW.Sigils.draw(g, id, x, y, size, col, o)             o = {time: seconds since it started writing itself (or prog 0..1), glow: colour, alpha}
// LW.Sigils.dur(id)                                     seconds it takes to write: a fixed pen SPEED, so fewer / shorter strokes finish sooner
// LW.Sigils.icon(id, size, col)                         cached canvas (size + 2 square), for tooltips / small UI
// Self-contained (no LW.mk etc.) so tools/sigil_maps.html can load it alone.
(function () {
  const D = LW.SIGIL_DATA, S = LW.Sigils = { ready: false, ids: D ? D.ids.slice() : [] };
  if (!D) return;
  S.SPEED = 420;   // pen speed, cell px per second (cells are 96 px: a typical sigil ~0.6 s, the longest ~1.2 s, a single stroke ~0.2 s)
  const N = D.cell, cells = {}, mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const hex = c => { const m = /^#?([0-9a-f]{6})$/i.exec(c || '') ; const v = m ? parseInt(m[1], 16) : 0xf0e4c8; return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
  const img = new Image();
  img.onload = () => { const c = mk(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0); const px = g.getImageData(0, 0, c.width, c.height).data;
    D.ids.forEach((id, i) => { const ox = (i % D.cols) * N, oy = ((i / D.cols) | 0) * N, ord = new Uint8Array(N * N), a = new Uint8Array(N * N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = ((oy + y) * c.width + ox + x) * 4; ord[y * N + x] = px[k]; a[y * N + x] = px[k + 1]; }
      cells[id] = { ord, a }; });
    S.ready = true; if (S.onReady) S.onReady(); };
  img.src = D.png;

  // LRU-ish cache: animation frames come and go, finished sigils stay hot
  const cache = new Map(), CAP = 400;
  const put = (k, v) => { cache.set(k, v); if (cache.size > CAP) cache.delete(cache.keys().next().value); return v; };
  const get = k => { const v = cache.get(k); if (v) { cache.delete(k); cache.set(k, v); } return v; };

  // lim = how far the pen has come, in the atlas's R units (D.unit cell px each); >= len[id] = finished
  const LEN = id => (D.len && D.len[id]) || 255;
  S.dur = id => LEN(id) * D.unit / S.SPEED;
  const limOf = (id, o) => { const L = LEN(id); if (o.time !== undefined) return Math.min(L, Math.max(0, Math.floor(o.time * S.SPEED / D.unit))); if (o.prog !== undefined) return Math.min(L, Math.max(0, Math.round(o.prog * L))); return L; };
  // the full-res chalk mark, tinted, revealed up to lim. The pen tip (just written) flares white.
  function big(id, col, lim) { const done = lim >= LEN(id), k = 'b' + id + col + (done ? 'f' : lim); let c = get(k); if (c) return c;
    const cl = cells[id]; if (!cl) return null; c = mk(N, N); const g = c.getContext('2d'), im = g.createImageData(N, N), d = im.data, [r, gg, b] = hex(col);
    for (let i = 0; i < N * N; i++) { const o = cl.ord[i]; if (!o || o > lim + 1) continue; const tip = done ? 0 : Math.max(0, 1 - (lim - o) / 7), al = cl.a[i] / 255, hi = al * .25 + tip * .7;
      d[i * 4] = r + (255 - r) * hi; d[i * 4 + 1] = gg + (255 - gg) * hi; d[i * 4 + 2] = b + (255 - b) * hi; d[i * 4 + 3] = Math.min(255, cl.a[i] * (1 + tip)); }
    g.putImageData(im, 0, 0); return put(k, c); }
  // a pixel version at an exact small size: box-filtered coverage, thresholded (crisp at 8-18 px)
  function small(id, size, col, lim) { const k = 's' + id + size + col + (lim >= LEN(id) ? 'f' : lim); let c = get(k); if (c) return c;
    const cl = cells[id]; if (!cl) return null; c = mk(size, size); const g = c.getContext('2d'), im = g.createImageData(size, size), d = im.data, [r, gg, b] = hex(col), f = N / size;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { let s = 0, n = 0;
      for (let yy = Math.floor(y * f); yy < Math.floor((y + 1) * f); yy++) for (let xx = Math.floor(x * f); xx < Math.floor((x + 1) * f); xx++) { const i = yy * N + xx; n++; if (cl.ord[i] && cl.ord[i] <= lim + 1) s += cl.a[i]; }
      const cov = s / (n * 255), j = (y * size + x) * 4, th = size <= 10 ? .16 : .22; if (cov < th * .6) continue;
      d[j] = r; d[j + 1] = gg; d[j + 2] = b; d[j + 3] = cov >= th ? 255 : 120; }
    g.putImageData(im, 0, 0); return put(k, c); }
  function blurred(id, col) { const k = 'g' + id + col; let c = get(k); if (c) return c; const src = big(id, col, LEN(id)); if (!src) return null;
    c = mk(N + 16, N + 16); const g = c.getContext('2d'); g.filter = 'blur(4px)'; g.drawImage(src, 8, 8); g.drawImage(src, 8, 8); return put(k, c); }

  S.has = id => !!cells[id] || (D.ids.includes(id));
  S.draw = (g, id, x, y, size, col, o = {}) => { if (!S.ready || !cells[id]) return; const lim = limOf(id, o), a0 = g.globalAlpha, A = o.alpha === undefined ? 1 : o.alpha;
    if (lim <= 0) return; size = Math.round(size);
    if (size < 20) { const c = small(id, size, col, lim); if (c) { g.globalAlpha = a0 * A; g.drawImage(c, Math.round(x), Math.round(y)); g.globalAlpha = a0; } return; }
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; if (g.imageSmoothingQuality !== undefined) g.imageSmoothingQuality = 'high';
    if (o.glow && lim >= LEN(id)) { const b = blurred(id, o.glow); if (b) { const k = size / N; g.globalAlpha = a0 * A * .55; g.drawImage(b, x - 8 * k, y - 8 * k, (N + 16) * k, (N + 16) * k); } }
    const c = big(id, col, lim); if (c) { g.globalAlpha = a0 * A; g.drawImage(c, x, y, size, size); }
    g.globalAlpha = a0; g.imageSmoothingEnabled = sm; };
  S.icon = (id, size, col) => { const k = 'i' + id + size + col; let c = get(k); if (c) return c; c = mk(size + 2, size + 2); if (!S.ready) return c;
    S.draw(c.getContext('2d'), id, 1, 1, size, col); return put(k, c); };
})();
