'use strict';
// ============================================================================================================
// LW.ZoneFx kind 'billboards' — things FLOATING in the void beside the walkways (js/zonefx.js contract). Two sets:
//   set:'vapor'  VAPORWAVE: Win95 windows (Help, ????????, Vapor / Wave, File Edit View, radio buttons, an error, Connect to the
//                Internet), a blue screen of death, big cursors (arrow + hand), spinning prisms, roman busts with censor bars, palm
//                silhouettes, a synth sun, katakana / kanji, an MS Paint palette and paint-bucket buttons, the hourglass, a neon OPEN
//                sign, a pastel Saturn, a wingdings panel
//   set:'space'  RGB: planets, a spiral galaxy, a far nebula knot
// { kind:'billboards', set, density:.06 }. Placed on blocker / void cells 2..7 tiles from the playfield, never IN FRONT of walkable
// ground (nothing walkable just screen-below them), spaced apart, bobbing. Each look is painted once into a canvas (some at 3x for a
// smooth hi-res look on the scaled screen: busts, palms, the sun) and reused; prisms, the cursor blink and the neon are live.
// ============================================================================================================
(function () {
  const LW = window.LW, W = LW.W, VH = LW.VH, clamp = LW.clamp, hash = LW.hash, ZF = LW.ZoneFx;
  const Wd = () => LW.World;
  const FLOOR = 1, PATH = 2, WALL = 3, PIT = 5, VOID = 0;
  const walk = k => k === FLOOR || k === PATH;
  const mk = (w, h) => { const c = LW.mk(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
  const tx = (g, s, x, y, c, sc = 1, al = 0) => LW.tx(g, s, x, y, c, sc, al);
  const CJK = '"Noto Sans CJK JP", "Noto Serif CJK JP", "Hiragino Sans", "Yu Gothic", "MS Gothic", "Source Han Sans", sans-serif';
  const cache = {};
  const once = (key, fn) => cache[key] || (cache[key] = fn());

  // ---------------------------------------------------------------------------------------------- win95 kit
  const GREY = '#c0c0c0', LITE = '#ffffff', SHAD = '#808080', DARK = '#000000';
  const bevel = (g, x, y, w, h, up = true, fill = GREY) => { g.fillStyle = fill; g.fillRect(x, y, w, h); g.fillStyle = up ? LITE : DARK; g.fillRect(x, y, w - 1, 1); g.fillRect(x, y, 1, h - 1);
    g.fillStyle = up ? DARK : LITE; g.fillRect(x, y + h - 1, w, 1); g.fillRect(x + w - 1, y, 1, h); g.fillStyle = up ? '#dfdfdf' : SHAD; g.fillRect(x + 1, y + 1, w - 3, 1); g.fillRect(x + 1, y + 1, 1, h - 3);
    g.fillStyle = up ? SHAD : '#dfdfdf'; g.fillRect(x + 1, y + h - 2, w - 2, 1); g.fillRect(x + w - 2, y + 1, 1, h - 2); };
  const titleBar = (g, x, y, w, title, btns = 3) => { const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#000080'); gr.addColorStop(1, '#1084d0'); g.fillStyle = gr; g.fillRect(x, y, w, 11);
    if (title) tx(g, title, x + 3, y + 3, '#ffffff');
    const bw = 9; for (let i = 0; i < btns; i++) { const bx = x + w - (btns - i) * (bw + 1) - 1; bevel(g, bx, y + 2, bw, 7); g.fillStyle = DARK;
      const k = btns === 3 ? i : i + 3 - btns; if (k === 0) g.fillRect(bx + 2, y + 6, 4, 1); else if (k === 1) { g.fillRect(bx + 2, y + 3, 5, 1); g.fillRect(bx + 2, y + 3, 1, 4); g.fillRect(bx + 6, y + 3, 1, 4); g.fillRect(bx + 2, y + 6, 5, 1); }
      else for (let q = 0; q < 4; q++) { g.fillRect(bx + 2 + q, y + 3 + q, 1, 1); g.fillRect(bx + 5 - q, y + 3 + q, 1, 1); } } };
  const windowArt = v => once('win:' + v, () => {
    const S = { help: [70, 40], q: [66, 30], vapor: [62, 20], wave: [62, 20], menu: [74, 30], radio: [66, 40], error: [80, 44], connect: [92, 46], paint: [56, 44] }[v] || [60, 30];
    const [c, g] = mk(S[0], S[1]), w = S[0], h = S[1]; bevel(g, 0, 0, w, h);
    if (v === 'vapor' || v === 'wave') { g.fillStyle = '#000080'; g.fillRect(2, 2, w - 4, h - 4); tx(g, v === 'vapor' ? 'VAPOR' : 'WAVE', 6, 6, '#ffffff', 2); bevel(g, w - 14, 5, 10, 9); g.fillStyle = DARK; for (let q = 0; q < 5; q++) { g.fillRect(w - 12 + q, 7 + q, 1, 1); g.fillRect(w - 8 - q, 7 + q, 1, 1); } return c; }
    titleBar(g, 2, 2, w - 4, { help: 'HELP', q: '', menu: 'UNTITLED - PAINT', radio: 'SHUT DOWN', error: 'ERROR', connect: 'CONNECT', paint: 'COLORS' }[v] || '');
    const by = 15;
    if (v === 'help') { tx(g, 'HELP', 10, by + 6, '#000080', 3); }
    else if (v === 'q') { tx(g, '????????', 5, by + 4, DARK, 1); }
    else if (v === 'menu') { let x = 5; for (const m of ['FILE', 'EDIT', 'VIEW']) { tx(g, m, x, by + 2, DARK); g.fillStyle = DARK; g.fillRect(x, by + 8, 3, 1); x += m.length * 4 + 6; } g.fillStyle = '#ffffff'; g.fillRect(4, by + 10, w - 8, 3); }
    else if (v === 'radio') { const rb = (y, on, s) => { g.fillStyle = SHAD; g.fillRect(6, y, 6, 1); g.fillRect(6, y, 1, 6); g.fillStyle = '#ffffff'; g.fillRect(7, y + 1, 5, 5); g.fillStyle = DARK; g.fillRect(7, y + 1, 4, 1); g.fillRect(7, y + 1, 1, 4); if (on) g.fillRect(8, y + 2, 3, 3); tx(g, s, 15, y + 1, DARK); };
      rb(by + 3, false, 'RESTART'); rb(by + 13, true, 'SHUT DOWN'); }
    else if (v === 'error') { LW.ell(g, 12, by + 10, 7, 7, '#c00000'); g.fillStyle = '#ffffff'; for (let q = -3; q <= 3; q++) { g.fillRect(12 + q, by + 10 + q, 1, 1); g.fillRect(12 + q, by + 10 - q, 1, 1); }
      tx(g, 'AN ERROR HAS', 24, by + 4, DARK); tx(g, 'OCCURRED.', 24, by + 11, DARK); bevel(g, w / 2 - 12, h - 12, 24, 9); tx(g, 'OK', w / 2, h - 10, DARK, 1, 1); }
    else if (v === 'connect') { LW.ell(g, 12, by + 13, 8, 8, '#2050c0'); g.fillStyle = '#40c060'; g.fillRect(7, by + 9, 6, 4); g.fillRect(12, by + 14, 5, 4); g.fillStyle = '#ffffff'; g.fillRect(4, by + 13, 17, 1);
      tx(g, 'CONNECT TO', 26, by + 4, DARK); tx(g, 'THE INTERNET', 26, by + 11, DARK); bevel(g, 26, by + 19, 30, 9); tx(g, 'DIAL', 41, by + 21, DARK, 1, 1); }
    else if (v === 'paint') { const P = ['#000000', '#808080', '#800080', '#ff00ff', '#ff60c0', '#ffffff', '#c0c0c0', '#8040ff', '#00ffff', '#4060ff', '#ffff80', '#ff8040'];
      bevel(g, 4, by + 2, 14, 14, false, '#ffffff'); g.fillStyle = '#ff00ff'; g.fillRect(6, by + 4, 7, 7); g.fillStyle = '#8040ff'; g.fillRect(9, by + 7, 7, 7);
      P.forEach((col, i) => { const x = 20 + (i % 6) * 5, y = by + 2 + ((i / 6) | 0) * 7; bevel(g, x, y, 5, 6, false, col); }); tx(g, 'COLORS', 20, by + 18, DARK); }
    return c; });
  const bsodArt = () => once('bsod', () => { const [c, g] = mk(104, 60); g.fillStyle = '#0000aa'; g.fillRect(0, 0, 104, 60);
    g.fillStyle = '#aaaaaa'; g.fillRect(36, 4, 32, 7); tx(g, 'WINDOWS', 52, 5, '#0000aa', 1, 1);
    ['A FATAL EXCEPTION 0E HAS', 'OCCURRED AT 0028:C0011E36', '', '* PRESS ANY KEY TO', '  TERMINATE THE APP.', '* PRESS CTRL+ALT+DEL', '', 'PRESS ANY KEY _'].forEach((s, i) => tx(g, s, 4, 15 + i * 6, '#ffffff'));
    return c; });
  // ---------------------------------------------------------------------------------------------- cursors / icons (bitmaps)
  const bm = (rows, pal, s = 1) => { const h = rows.length, w = rows[0].length, [c, g] = mk(w * s, h * s); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = pal[rows[y][x]]; if (p) { g.fillStyle = p; g.fillRect(x * s, y * s, s, s); } } return c; };
  const ARROW = ['K..........', 'KK.........', 'KWK........', 'KWWK.......', 'KWWWK......', 'KWWWWK.....', 'KWWWWWK....', 'KWWWWWWK...', 'KWWWWWWWK..', 'KWWWWWWWWK.', 'KWWWWWKKKKK', 'KWWKWWK....', 'KWK.KWWK...', 'KK..KWWK...', 'K....KWWK..', '.....KWWK..', '......KK...'];
  const HAND = ['....KK.......', '...KWWK......', '...KWWK......', '...KWWK......', '...KWWKKK....', '...KWWKWWKKK.', '.KKKWWKWWKWWK', 'KWWKWWWWWKWWK', 'KWWKWWWWWWWWK', '.KWWWWWWWWWWK', '..KWWWWWWWWWK', '..KWWWWWWWWK.', '...KWWWWWWWK.', '...KWWWWWWK..', '....KWWWWWK..', '....KKKKKKK..'];
  const GLASS = ['KKKKKKKKKK', 'KBBBBBBBBK', '.KWWWWWWK.', '.KWYYYYWK.', '..KWYYWK..', '...KWWK...', '...KWWK...', '..KWWWWK..', '.KWWYYWWK.', '.KWYYYYWK.', 'KBBBBBBBBK', 'KKKKKKKKKK'];
  const BUCKET = ['....KK....', '...KWWK...', '..KWWWWK..', '.KWWWWWWK.', 'KWWWWWWWWK', '.KWWWWWWKO', '..KWWWWKOO', '...KWWK.OO', '....KK...O'];
  const arrowArt = mag => once('arrow' + mag, () => { if (!mag) return bm(ARROW, { K: '#000000', W: '#ffffff' }, 2);
    const c = bm(ARROW, { K: '#000000', W: '#ff00ff' }, 3), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, '#ff40ff'); gr.addColorStop(1, '#6020c0');
    const id = g.getImageData(0, 0, c.width, c.height); for (let i = 0; i < id.data.length; i += 4) if (id.data[i] === 255 && id.data[i + 2] === 255 && id.data[i + 1] === 0) { const y = ((i / 4) / c.width) | 0, f = y / c.height; id.data[i] = 255 - 160 * f; id.data[i + 1] = 64 - 32 * f; id.data[i + 2] = 255 - 63 * f; } g.putImageData(id, 0, 0); return c; });
  const handArt = () => once('hand', () => bm(HAND, { K: '#102040', W: '#60e0ff' }, 2));
  const glassArt = () => once('glass', () => bm(GLASS, { K: '#2040a0', B: '#4060ff', W: '#c0d8ff', Y: '#ffffff' }, 2));
  const bucketArt = () => once('bucket', () => { const [c, g] = mk(22, 22); bevel(g, 0, 0, 22, 22); g.drawImage(bm(BUCKET, { K: '#000000', W: '#e8e8e8', O: '#ff8000' }, 1), 5, 6); g.fillStyle = '#ffd000'; g.fillRect(6, 7, 4, 2); return c; });
  // ---------------------------------------------------------------------------------------------- text art (CJK via the system font, hardened to pixels)
  const glyphArt = (s, vert, px, col) => once('g:' + s + vert + px + col, () => { const n = [...s], cw = px + 2, [c, g] = mk(vert ? cw : cw * n.length + 4, vert ? cw * n.length + 4 : cw + 4);
    g.fillStyle = col; g.font = 'bold ' + px + 'px ' + CJK; g.textBaseline = 'top'; g.textAlign = 'left';
    n.forEach((ch, i) => g.fillText(ch, vert ? 1 : 2 + i * cw, vert ? 2 + i * cw : 2));
    const id = g.getImageData(0, 0, c.width, c.height), cc = LW.hex(col); for (let i = 0; i < id.data.length; i += 4) { const a = id.data[i + 3] > 110 ? 255 : 0; id.data[i] = cc[0]; id.data[i + 1] = cc[1]; id.data[i + 2] = cc[2]; id.data[i + 3] = a; } g.putImageData(id, 0, 0); return c; });
  const serifArt = (lines, px, col) => once('s:' + lines.join('|') + px, () => { const [c, g] = mk(Math.max(...lines.map(l => l.length)) * px * .62 + 6, lines.length * (px + 2) + 4); g.fillStyle = col; g.font = px + 'px "DejaVu Serif", "Times New Roman", serif'; g.textBaseline = 'top';
    lines.forEach((l, i) => g.fillText(l, 2, 2 + i * (px + 2))); const id = g.getImageData(0, 0, c.width, c.height), cc = LW.hex(col); for (let i = 0; i < id.data.length; i += 4) { id.data[i] = cc[0]; id.data[i + 1] = cc[1]; id.data[i + 2] = cc[2]; id.data[i + 3] = id.data[i + 3] > 100 ? 255 : 0; } g.putImageData(id, 0, 0); return c; });
  // ---------------------------------------------------------------------------------------------- hi-res paintings (3x, drawn smoothed)
  const HR = 3;
  const bustArt = v => once('bust' + v, () => { const w = 44 * HR, h = 54 * HR, [c, g] = mk(w, h); g.imageSmoothingEnabled = true; const S = HR;
    const marble = (x0, y0, x1, y1) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, '#fff4fc'); gr.addColorStop(.45, '#e4c4e8'); gr.addColorStop(1, '#8a5e98'); return gr; };
    g.save(); g.scale(S, S); if (v & 1) { g.translate(44, 0); g.scale(-1, 1); }
    // chest + shoulders (a herm cut), plinth
    g.fillStyle = '#5a3a66'; g.fillRect(12, 47, 22, 6); g.fillStyle = '#a07ab0'; g.fillRect(12, 47, 22, 1.5);
    g.fillStyle = marble(4, 30, 40, 50); g.beginPath(); g.moveTo(4, 47); g.bezierCurveTo(4, 38, 10, 33, 19, 32); g.lineTo(28, 32); g.bezierCurveTo(37, 33, 42, 39, 41, 47); g.closePath(); g.fill();
    // neck
    g.fillStyle = marble(16, 22, 30, 34); g.beginPath(); g.moveTo(17, 34); g.lineTo(18, 24); g.lineTo(28, 24); g.lineTo(29, 34); g.closePath(); g.fill();
    // head (3/4 to the left): skull, jaw, nose, brow, ear
    g.fillStyle = marble(10, 4, 34, 30); g.beginPath(); g.ellipse(23, 15, 10.5, 12, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(14, 18); g.quadraticCurveTo(13, 26, 19, 29); g.lineTo(26, 29); g.quadraticCurveTo(31, 27, 32, 21); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(14, 13); g.lineTo(11, 19.5); g.lineTo(14.5, 20.5); g.closePath(); g.fill();   // nose
    g.fillStyle = 'rgba(90,50,100,.35)'; g.beginPath(); g.ellipse(28, 17, 2.2, 3.4, .2, 0, Math.PI * 2); g.fill();   // ear shadow
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(17, 9, 4, 3, -.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(70,30,80,.35)'; g.beginPath(); g.moveTo(14, 23.5); g.quadraticCurveTo(17, 24.5, 19, 23.5); g.lineTo(18.5, 24.5); g.quadraticCurveTo(16, 25.2, 14.3, 24.4); g.fill();   // mouth
    // curls of hair: a cap of shaded little spheres
    for (let i = 0; i < 26; i++) { const a = Math.PI * (1.02 + i / 26 * 1.05), r = 10 + (i % 3) * .6, x = 23 + Math.cos(a) * r * 1.02 + (i % 2), y = 15 + Math.sin(a) * r * 1.08;
      const gr = g.createRadialGradient(x - .8, y - .8, .2, x, y, 2.6); gr.addColorStop(0, '#fff2fc'); gr.addColorStop(1, '#8a5e98'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 2.4, 0, Math.PI * 2); g.fill(); }
    // the shading: a soft shadow down the right side
    const sh = g.createLinearGradient(14, 0, 36, 0); sh.addColorStop(0, 'rgba(60,20,80,0)'); sh.addColorStop(1, 'rgba(60,20,80,.35)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = sh; g.fillRect(0, 0, 44, 54); g.globalCompositeOperation = 'source-over';
    // the censor bar over the eyes, with white katakana
    g.save(); g.translate(22, 14.5); g.rotate(-.1); g.fillStyle = '#0a0410'; g.fillRect(-15, -3.2, 30, 6.4); g.fillStyle = '#ffffff'; g.font = 'bold 4.4px ' + CJK; g.textBaseline = 'middle'; g.textAlign = 'center';
    g.fillText(['ヴェイパー', '呼吸する', '夢を見る', 'リフレッシュ'][v >> 1 & 3], 0, .3); g.restore();
    g.restore(); return c; });
  const palmArt = v => once('palm' + v, () => { const w = 60 * HR, h = 80 * HR, [c, g] = mk(w, h); g.imageSmoothingEnabled = true; g.scale(HR, HR);
    const col = v & 1 ? '#ff40e0' : '#2a0a4a', lean = v & 2 ? -1 : 1;
    const trunk = (bx, by, tx, ty, tw) => { g.strokeStyle = col; g.lineCap = 'round'; for (let i = 0; i < 16; i++) { const f = i / 16, x = bx + (tx - bx) * f + Math.sin(f * 3) * 3 * lean, y = by + (ty - by) * f; g.lineWidth = tw * (1 - f * .45); g.beginPath(); g.moveTo(x, y); g.lineTo(bx + (tx - bx) * (f + 1 / 16) + Math.sin((f + 1 / 16) * 3) * 3 * lean, by + (ty - by) * (f + 1 / 16)); g.stroke(); } };
    const crown = (x, y, s) => { g.fillStyle = col; for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .5 + (k > 3 ? .15 : 0), L = s * (k === 3 ? .7 : 1), ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L * .6 + L * .35;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * .5, y + Math.sin(a) * L * .7 - 4, ex, ey); g.quadraticCurveTo(x + Math.cos(a) * L * .5, y + Math.sin(a) * L * .4, x, y + 2); g.fill();
        for (let q = 2; q < 9; q++) { const f = q / 9, fx = x + (ex - x) * f, fy = y + (ey - y) * f - Math.sin(f * 3.14) * 4; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + Math.cos(a + 1.2) * 4, fy + Math.sin(a + 1.2) * 4 + 2); g.lineTo(fx + 1, fy + 1); g.fill(); } } };
    trunk(30, 79, 30 + 6 * lean, 18, 4); crown(30 + 6 * lean, 18, 22); if (v & 4) { trunk(36, 79, 40 + 4 * lean, 32, 3); crown(40 + 4 * lean, 32, 15); } return c; });
  const sunArt = () => once('sun', () => { const R = 34, w = R * 2 + 2, [c, g] = mk(w * HR, w * HR); g.imageSmoothingEnabled = true; g.scale(HR, HR);
    const gr = g.createLinearGradient(0, 1, 0, w); gr.addColorStop(0, '#fff07a'); gr.addColorStop(.45, '#ff9a3a'); gr.addColorStop(.75, '#ff3a9a'); gr.addColorStop(1, '#8a2ad0');
    g.fillStyle = gr; g.beginPath(); g.arc(R + 1, R + 1, R, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 7; k++) { const y = R + 4 + k * 4.6, th = .6 + k * .45; g.fillRect(0, y, w, th); } g.globalCompositeOperation = 'source-over'; return c; });
  const saturnArt = () => once('saturn', () => { const [c, g] = mk(66 * HR, 40 * HR); g.imageSmoothingEnabled = true; g.scale(HR, HR); const cx = 33, cy = 20;
    const ring = back => { g.strokeStyle = back ? 'rgba(255,200,240,.55)' : 'rgba(255,220,250,.9)'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(cx, cy, 31, 8, -.25, back ? Math.PI : 0, back ? Math.PI * 2 : Math.PI); g.stroke(); g.strokeStyle = 'rgba(140,90,220,.7)'; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy, 27, 6.5, -.25, back ? Math.PI : 0, back ? Math.PI * 2 : Math.PI); g.stroke(); };
    ring(true); const gr = g.createLinearGradient(0, cy - 16, 0, cy + 16); ['#ffe0c0', '#ffa0c8', '#e0a0ff', '#a080ff', '#ffb0d0', '#c8a0ff'].forEach((col, i) => gr.addColorStop(i / 5, col)); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 15, 0, Math.PI * 2); g.fill();
    const sh = g.createRadialGradient(cx - 6, cy - 6, 2, cx, cy, 16); sh.addColorStop(0, 'rgba(255,255,255,.25)'); sh.addColorStop(1, 'rgba(40,0,80,.45)'); g.fillStyle = sh; g.beginPath(); g.arc(cx, cy, 15, 0, Math.PI * 2); g.fill(); ring(false); return c; });
  const planetArt = v => once('planet' + v, () => { const R = v & 1 ? 30 : 18, [c, g] = mk((R * 2 + 4) * HR, (R * 2 + 4) * HR); g.imageSmoothingEnabled = true; g.scale(HR, HR); const cx = R + 2, cy = R + 2;
    const base = v & 2 ? ['#5a1a10', '#9a3a20', '#c86a3a'] : ['#1a2a5a', '#3a5aa0', '#80b0e0']; const gr = g.createRadialGradient(cx - R * .4, cy - R * .4, R * .1, cx, cy, R); gr.addColorStop(0, base[2]); gr.addColorStop(.6, base[1]); gr.addColorStop(1, base[0]);
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill(); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.clip();
    for (let i = 0; i < 14; i++) { const a = hash(i, v) * 6.28, d = hash(v, i) * R * .85, r = 1.5 + hash(i * 3, v) * R * .2; g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r, r * .8, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = 'rgba(0,0,10,.5)'; g.beginPath(); g.arc(cx + R * .5, cy + R * .4, R * 1.05, 0, Math.PI * 2); g.fill(); g.restore(); return c; });
  const galaxyArt = () => once('galaxy', () => { const [c, g] = mk(60, 34); for (let i = 0; i < 420; i++) { const arm = i & 1, t = (i / 420) * 9, r = t * 3, a = t * .9 + arm * Math.PI, x = 30 + Math.cos(a) * r * 1.5 + (hash(i, 1) - .5) * 3, y = 17 + Math.sin(a) * r * .55 + (hash(i, 2) - .5) * 2;
      g.fillStyle = i % 9 ? 'rgba(200,170,255,.5)' : 'rgba(255,255,255,.9)'; g.fillRect(Math.round(x), Math.round(y), 1, 1); } g.fillStyle = 'rgba(255,240,255,.9)'; g.fillRect(29, 16, 3, 2); return c; });
  const wingArt = () => once('wing', () => { const [c, g] = mk(46, 40); g.fillStyle = '#c8c8d8'; g.beginPath(); g.moveTo(8, 0); g.lineTo(38, 0); g.lineTo(46, 8); g.lineTo(46, 32); g.lineTo(38, 40); g.lineTo(8, 40); g.lineTo(0, 32); g.lineTo(0, 8); g.closePath(); g.fill();
    g.fillStyle = '#1a1aa0'; g.beginPath(); g.moveTo(9, 2); g.lineTo(37, 2); g.lineTo(44, 9); g.lineTo(44, 31); g.lineTo(37, 38); g.lineTo(9, 38); g.lineTo(2, 31); g.lineTo(2, 9); g.closePath(); g.fill();
    const G = ['01110100011000110001', '10001010100010001010', '00100011101111100100', '11111100011000111111', '01010101011111101010', '00100111110010001110']; g.fillStyle = '#ffffff';
    for (let i = 0; i < 12; i++) { const s = G[i % G.length], x = 6 + (i % 4) * 9, y = 6 + ((i / 4) | 0) * 10; for (let k = 0; k < 20; k++) if (s[k] === '1') g.fillRect(x + (k % 5), y + ((k / 5) | 0) * 2, 1, 2); } return c; });

  // ---------------------------------------------------------------------------------------------- live drawings
  function prism(ctx, x, y, s, t, ph, cols) { const a = t * .8 + ph, V = [[0, -1.3, 0], [0, 1.3, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]], F = [[0, 2, 4], [0, 4, 3], [0, 3, 5], [0, 5, 2], [1, 4, 2], [1, 3, 4], [1, 5, 3], [1, 2, 5]];
    const P = V.map(([vx, vy, vz]) => { const rx = vx * Math.cos(a) + vz * Math.sin(a), rz = -vx * Math.sin(a) + vz * Math.cos(a), ry = vy, tl = .35, ry2 = ry * Math.cos(tl) - rz * Math.sin(tl), rz2 = ry * Math.sin(tl) + rz * Math.cos(tl); return [x + rx * s, y + ry2 * s, rz2]; });
    const fs = F.map(f => ({ f, z: (P[f[0]][2] + P[f[1]][2] + P[f[2]][2]) / 3 })).sort((p, q) => p.z - q.z);
    for (const { f } of fs) { const [A, Bp, Cp] = f.map(i => P[i]), nz = (Bp[0] - A[0]) * (Cp[1] - A[1]) - (Bp[1] - A[1]) * (Cp[0] - A[0]); if (nz <= 0) continue;
      const lit = clamp(((Bp[1] - A[1]) + (Cp[1] - A[1])) / (2 * s) * -.5 + .5 + (A[0] - x) / s * -.2, 0, 1); ctx.fillStyle = cols[Math.min(cols.length - 1, Math.floor(lit * cols.length))];
      ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(Bp[0], Bp[1]); ctx.lineTo(Cp[0], Cp[1]); ctx.closePath(); ctx.fill(); } }
  function neon(ctx, x, y, t, ph) { const on = Math.sin(t * 13 + ph) > -.85 || Math.sin(t * 3.1 + ph) > .5, col = on ? '#60fff8' : '#1a5a60';
    ctx.fillStyle = col; const L = (x0, y0, x1, y1) => LW.pline(ctx, x + x0, y + y0, x + x1, y + y1, col);
    L(0, 0, 0, 34); L(8, 0, 8, 26); L(0, 0, 8, 0); L(0, 34, 22, 34); L(8, 26, 22, 26); L(22, 26, 22, 22); L(22, 34, 22, 38); L(22, 22, 30, 30); L(22, 38, 30, 30);
    ctx.globalAlpha = on ? 1 : .4; tx(ctx, 'O', x + 3, y + 3, '#ff80ff'); tx(ctx, 'P', x + 3, y + 9, '#ff80ff'); tx(ctx, 'E', x + 3, y + 15, '#ff80ff'); tx(ctx, 'N', x + 3, y + 21, '#ff80ff'); ctx.globalAlpha = 1; }

  // ---------------------------------------------------------------------------------------------- the sets: [type, weight, min dist from the playfield]
  const SETS = {
    vapor: [['win:help', 2, 2], ['win:q', 2, 2], ['win:vapor', 1.5, 2], ['win:wave', 1.5, 2], ['win:menu', 1.5, 2], ['win:radio', 1.5, 2], ['win:error', 1.5, 2], ['win:connect', 1, 2], ['win:paint', 1.2, 2],
      ['bsod', 1.4, 2], ['arrow', 1.2, 2], ['arrowm', 1.4, 2], ['hand', 1, 2], ['prism', 3, 2], ['bust', 2.4, 2], ['palm', 2, 3], ['sun', .8, 4], ['kana', 2.4, 2], ['serif', .8, 3], ['bucket', 1.4, 2], ['glass', 1, 2],
      ['neon', .9, 2], ['saturn', .7, 4], ['wing', 1, 2]],
    space: [['planet', 1, 4], ['planetb', .6, 5], ['galaxy', .8, 4], ['prism', 1.2, 2]] };
  const KANA = [['漂流', 1], ['疲れた', 1], ['呼吸する', 0], ['ヴェイパーウェイヴ', 0], ['あなたが恋しい', 0], ['夢', 1], ['美学', 1], ['未来', 1], ['エステティック', 0]];
  const KCOL = ['#c890ff', '#ff90e8', '#b0a0ff', '#e0b0ff'];
  const pickW = (list, r) => { let s = 0; for (const q of list) s += q[1]; let v = r * s; for (const q of list) { if ((v -= q[1]) <= 0) return q; } return list[list.length - 1]; };
  function art(type, v) { switch (type) {
    case 'bsod': return bsodArt(); case 'arrow': return arrowArt(false); case 'arrowm': return arrowArt(true); case 'hand': return handArt(); case 'glass': return glassArt(); case 'bucket': return bucketArt();
    case 'bust': return bustArt(v); case 'palm': return palmArt(v); case 'sun': return sunArt(); case 'saturn': return saturnArt(); case 'wing': return wingArt(); case 'galaxy': return galaxyArt();
    case 'planet': return planetArt(v & 2); case 'planetb': return planetArt(1 | (v & 2));
    case 'kana': { const [s, vert] = KANA[v % KANA.length]; return glyphArt(s, vert, vert ? 20 : 14, KCOL[v % KCOL.length]); }
    case 'serif': return serifArt(v & 1 ? ['BE COOL', 'BE STRONG'] : ['A E S T H E T I C'], v & 1 ? 18 : 12, '#e8c8f0');
    default: if (type.startsWith('win:')) return windowArt(type.slice(4)); return null; } }
  const HIRES = { bust: 1, palm: 1, sun: 1, saturn: 1, planet: 1, planetb: 1 };

  ZF.reg('billboards', {
    bake(j, Z, spec) { const { N, K, cells } = j, set = SETS[spec.set || 'vapor'], dens = spec.density === undefined ? .06 : spec.density, out = [];
      // a floating thing's picture rises UP the screen from its anchor and is drawn after whatever stands behind it: so no walkable
      // ground may lie up-screen of it (cells (x - k + a, y - k - a)) within its height, nor just in front (it would sit on the walk)
      // (the clearance follows the picture's own size: half its width / 32 px sideways, its height / 16 px up the screen)
      const front = (x, y, hw, hh) => { for (let k = -2; k <= hh; k++) for (let a = -hw; a <= hw; a++) { const X = x - k + a, Y = y - k - a; if (X >= 0 && Y >= 0 && X < N && Y < N && walk(K[Y * N + X])) return true; } return false; };
      const size = t => { if (t === 'prism') return [1, 2]; if (t === 'neon') return [1, 4]; const a = art(t, 0); if (!a) return [2, 5]; const h = HIRES[t] ? HR : 1; return [Math.ceil(a.width / h / 32) + 1, Math.ceil(a.height / h / 16) + 2]; };
      for (let i = 0; i < N * N; i++) { if (walk(K[i])) continue; const c = cells[i]; if (!c || c.dist < 2 || c.dist > 7) continue; const x = i % N, y = (i / N) | 0;
        if (hash(x * 31 + 7, y * 17 + 3) > dens * 2.5) continue;
        const q = pickW(set, hash(x * 3 + 1, y * 5 + 2)); if (c.dist < q[2]) continue; const [hw, hh] = size(q[0]); if (front(x, y, hw, hh)) continue; if (out.some(o => Math.abs(o.x - x) + Math.abs(o.y - y) < (q[2] >= 4 ? 9 : 5))) continue;
        const top = K[i] === WALL ? 2 : K[i] === PIT || K[i] === VOID ? -.6 : 0;
        out.push({ x: x + .5, y: y + .5, z: top + .4 + hash(x, y * 3) * 1.6, type: q[0], v: (hash(y * 7, x * 3) * 16) | 0, ph: hash(x + 3, y + 5) * 9 }); }
      return out.length ? { items: out } : null; },
    depth(dl, Z, st, spec) { const cam = LW.cam, t = Wd().t;
      for (const q of st.items) { const [ix, iy] = ZF.w2i(Z, q.x, q.y, q.z), sx = ix - cam.x, sy = iy - cam.y + Math.sin(t * .8 + q.ph) * 2; if (sx < -120 || sx > W + 120 || sy < -120 || sy > VH + 120) continue;
        dl.push({ k: q.x + q.y - .5, fn: ctx => drawItem(ctx, q, sx, sy, t) }); } },
    lights(Z, st) { for (const q of st.items) if (q.type === 'neon' || q.type === 'prism' || q.type === 'sun') LW.Light.add(q.x, q.y, q.z, q.type === 'sun' ? 120 : 40, q.type === 'neon' ? '#60fff8' : q.type === 'sun' ? '#ff9a60' : '#ff80ff', .35); },
  });
  function drawItem(ctx, q, sx, sy, t) {
    if (q.type === 'prism') { const s = 5 + (q.v % 4) * 3; prism(ctx, Math.round(sx), Math.round(sy) - s, s, t, q.ph, q.v & 1 ? ['#3a2a8a', '#4a5ae0', '#40c8b0', '#ff70d0', '#ffd0f0'] : ['#5a1a8a', '#a040e0', '#ff60c0', '#60e0d0', '#e0fff8']); return; }
    if (q.type === 'neon') { neon(ctx, Math.round(sx) - 15, Math.round(sy) - 40, t, q.ph); return; }
    const a = art(q.type, q.v); if (!a) return; const hi = HIRES[q.type], w = hi ? a.width / HR : a.width, h = hi ? a.height / HR : a.height;
    let x = Math.round(sx - w / 2), y = Math.round(sy - h);
    if (q.type === 'kana' || q.type === 'serif') ctx.globalAlpha = .55; else if (q.type === 'planet' || q.type === 'planetb' || q.type === 'galaxy') ctx.globalAlpha = .7;
    if (hi) { const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.drawImage(a, x, y, w, h); ctx.imageSmoothingEnabled = sm; } else ctx.drawImage(a, x, y);
    ctx.globalAlpha = 1;
    if ((q.type === 'arrow' || q.type === 'arrowm' || q.type === 'hand') && Math.sin(t * 4 + q.ph) > .6) { ctx.globalAlpha = .4; ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 1, y + 1, 2, 2); ctx.globalAlpha = 1; } }
})();
