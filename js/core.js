'use strict';
// ============================================================ LW core
// Global namespace. Every other file is an IIFE that hangs things off window.LW.
// Classic scripts only (no ES modules) so the game runs from file://.
const LW = window.LW = {};
(function () {
  const W = 480, VH = 270;
  LW.W = W; LW.VH = VH;
  const cv = document.getElementById('c'), ctx = cv.getContext('2d');
  LW.cv = cv; LW.ctx = ctx;
  // The backing store is LW.DPX device px per game px so text can be drawn sharper than the 480x270 grid.
  // Everything still draws in 480x270 game coords through the transform; offscreen canvases stay 1:1.
  LW.DPX = 1;
  function fit() { const s = Math.min(innerWidth / W, innerHeight / VH), k = s >= 1 ? Math.floor(s) : s; cv.style.width = W * k + 'px'; cv.style.height = VH * k + 'px';
    const K = Math.max(1, Math.min(6, Math.round(k * (window.devicePixelRatio || 1)))); if (K !== LW.DPX || cv.width !== W * K) { LW.DPX = K; cv.width = W * K; cv.height = VH * K; }
    ctx.setTransform(LW.DPX, 0, 0, LW.DPX, 0, 0); ctx.imageSmoothingEnabled = false; }
  addEventListener('resize', fit); fit();

  // ---------------------------------------------------------- math / util
  LW.mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  LW.hash = (x, y) => { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  LW.vn = (x, y) => { // value noise 0..1
    const h = LW.hash, ix = Math.floor(x), iy = Math.floor(y); let fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = h(ix, iy), b = h(ix + 1, iy), c = h(ix, iy + 1), d = h(ix + 1, iy + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
  LW.fr = v => v - Math.floor(v);
  LW.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  LW.lerp = (a, b, t) => a + (b - a) * t;
  LW.rnd = (a = 1, b = 0) => b + Math.random() * (a - b);      // rnd(hi, lo)
  LW.irnd = (a, b) => Math.floor(a + Math.random() * (b - a + 1)); // inclusive ints
  LW.pick = a => a[(Math.random() * a.length) | 0];
  LW.hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  LW.RNG = seed => { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  // weighted pick: list of [value, weight] (or objects with .w); r = optional random fn
  LW.wpick = (list, r = Math.random) => { let tot = 0; for (const e of list) tot += Array.isArray(e) ? e[1] : e.w; let v = r() * tot; for (const e of list) { v -= Array.isArray(e) ? e[1] : e.w; if (v <= 0) return Array.isArray(e) ? e[0] : e; } const l = list[list.length - 1]; return Array.isArray(l) ? l[0] : l; };

  // ---------------------------------------------------------- text lookup (all writing lives in js/text/*.js)
  LW.TEXT = {};
  // LW.t('ui.inv.title') ; LW.t('msg.levelup',{n:3}) replaces {n}. Missing keys return the key itself.
  LW.t = (key, vars) => { let o = LW.TEXT; for (const k of key.split('.')) { o = o && o[k]; } if (o === undefined || o === null) return key; if (typeof o !== 'string') return o; return vars ? o.replace(/\{(\w+)\}/g, (m, k) => vars[k] !== undefined ? vars[k] : m) : o; };
  LW.has = key => { let o = LW.TEXT; for (const k of key.split('.')) o = o && o[k]; return o !== undefined && o !== null; };
  // deep-merge helper for text files: LW.addText({ui:{...}})
  LW.addText = (src, dst = LW.TEXT) => { for (const k in src) { if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k])) { dst[k] = dst[k] || {}; LW.addText(src[k], dst[k]); } else dst[k] = src[k]; } };

  // one display line for a stat: LW.statLine('life', 34) -> '+34 to Maximum Life' (templates in LW.TEXT.stat; {v} = signed value, {a} = absolute value)
  // '{v}% increased X' style lines print unsigned and flip the word when negative (-10% reduced Mana Cost -> 10% increased Mana Cost),
  // using the antonym table LW.TEXT.statFlip.
  LW.statLine = (k, v) => { const r = Math.abs(v) < 10 && v % 1 ? Math.round(v * 10) / 10 : Math.round(v); let tpl = LW.t('stat.' + k); const fl = LW.TEXT.statFlip || {};
    if (typeof tpl === 'string') tpl = tpl.replace(/\{v\}% (\w+)/, (m, w) => fl[w] ? '{a}% ' + (r < 0 ? fl[w] : w) : m);
    return typeof tpl === 'string' ? tpl.replace(/\{(\w+)\}/g, (m, n) => n === 'v' ? (r >= 0 ? '+' : '') + r : n === 'a' ? Math.abs(r) : m) : 'stat.' + k; };

  // Alt-held explanation for a stat key ('' if none); LW.altHeld() = either Alt key down
  LW.statNote = k => { if (!LW.has('statNote.' + k)) return ''; const A = (LW.Bal || {}).AIL || {};
    return LW.t('statNote.' + k, { sa: Math.round((A.shockAmp || 0) * 100), sd: A.shockDur, cs: Math.round((A.chillSlow || 0) * 100) }); };
  LW.altHeld = () => !!(LW.K && (LW.K.AltLeft || LW.K.AltRight));

  // ---------------------------------------------------------- sprites
  // spr(rows, pal): rows = array of strings, pal = {char:'#rrggbb'}; '.' or unknown char = transparent
  LW.spr = (rows, pal) => { const w = Math.max(...rows.map(r => r.length)), c = LW.mk(w, rows.length), g = c.getContext('2d'); rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const p = pal[r[x]]; if (p) { g.fillStyle = p; g.fillRect(x, y, 1, 1); } } }); return c; };
  LW.flip = c => { const d = LW.mk(c.width, c.height), g = d.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return d; };
  LW.tint = (c, col) => { const d = LW.mk(c.width, c.height), g = d.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return d; };
  LW.white = c => LW.tint(c, '#fff');
  LW.scale = (c, k) => { const d = LW.mk(c.width * k, c.height * k), g = d.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, d.width, d.height); return d; };
  // Sprite registry. LW.Sprites.reg('ghoul',{frames:[rows,rows2?], pal, fly:0, glow:null}) ; frames = 1..n arrays of row strings
  // -> LW.SPR.ghoul = {f:[canvas..], ff:[flipped..], wh:[white..], whf:[..], w,h, fly, ...extra}
  LW.SPR = {};
  // ff / wh / whf / gff are derived copies, built on first use and then cached (stored as a plain property). Building them
  // eagerly for every sprite of every act was a large share of start-up time; most are never drawn in a given session.
  const lazy = (o, k, mk) => { if (k in o) return; const fix = v => Object.defineProperty(o, k, { value: v, writable: true, enumerable: true, configurable: true });
    Object.defineProperty(o, k, { enumerable: true, configurable: true, get() { const v = mk(); fix(v); return v; }, set(v) { fix(v); } }); };
  const variants = (o, f) => { lazy(o, 'ff', () => f.map(LW.flip)); lazy(o, 'wh', () => f.map(LW.white)); lazy(o, 'whf', () => o.ff.map(LW.white)); };
  LW.Sprites = {
    // d.glow = palette chars that stay lit in total darkness (eyes, embers): kept as extra frames gf/gff, drawn after lighting
    reg(id, d) { const fr = d.frames || [d.rows], f = fr.map(r => LW.spr(r, d.pal)); const o = Object.assign({}, d, { id, f, w: f[0].width, h: f[0].height }); variants(o, f);
      if (typeof d.glow === 'string' && d.glow) { const gf = o.gf = fr.map(r => LW.spr(r.map(row => row.replace(/./g, ch => d.glow.includes(ch) ? ch : '.')), d.pal)); lazy(o, 'gff', () => gf.map(LW.flip)); }
      delete o.frames; delete o.rows; LW.SPR[id] = o; return o; },
    regCanvas(id, canvases, extra) { const f = Array.isArray(canvases) ? canvases : [canvases]; const o = Object.assign({ id, f, w: f[0].width, h: f[0].height }, extra || {}); variants(o, f); LW.SPR[id] = o; return o; },
  };

  // ---------------------------------------------------------- pixel drawing helpers (g = any 2d context)
  // LW.REC (online co-op, js/net.js): while set, drawing on the main canvas or on the recorder itself is captured as commands instead
  // (the host records the monsters' effects this way and the guests replay them). rec(g) = the recorder to capture into, or null.
  LW.REC = null; const rec = g => LW.REC && (g === LW.REC || g === ctx) ? LW.REC : null;
  LW.R = (x, y, w, h, c) => { if (LW.REC) return LW.REC.cmd('R', x, y, w, h, c); ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  LW.rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  LW.frame = (g, x, y, w, h, c) => { if (rec(g)) return LW.REC.cmd('frame', x, y, w, h, c); g.fillStyle = c; g.fillRect(x, y, w, 1); g.fillRect(x, y + h - 1, w, 1); g.fillRect(x, y, 1, h); g.fillRect(x + w - 1, y, 1, h); };
  LW.disc = (g, cx, cy, r, c) => { if (rec(g)) return LW.REC.cmd('disc', cx, cy, r, c); g.fillStyle = c; for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y) + .5); g.fillRect(cx - w, cy + y, w * 2 + 1, 1); } };
  LW.ell = (g, cx, cy, rx, ry, c) => { if (rec(g)) return LW.REC.cmd('ell', cx, cy, rx, ry, c); g.fillStyle = c; cx = Math.round(cx); cy = Math.round(cy); if (ry < 1) { g.fillRect(cx - rx, cy, rx * 2 + 1, 1); return; } for (let y = -ry; y <= ry; y++) { const w = Math.floor(rx * Math.sqrt(1 - y * y / (ry * ry)) + .5); g.fillRect(cx - w, cy + y, w * 2 + 1, 1); } };
  LW.ering = (g, cx, cy, rx, ry, c, gap = 0) => { if (rec(g)) return LW.REC.cmd('ering', cx, cy, rx, ry, c, gap); g.fillStyle = c; const n = Math.max(8, Math.ceil(rx * 5)); for (let i = 0; i < n; i++) { if (gap && (i % gap) === 0) continue; const a = i / n * 6.2832; g.fillRect(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), 1, 1); } };
  LW.pline = (g, x0, y0, x1, y1, c) => { if (rec(g)) return LW.REC.cmd('pline', x0, y0, x1, y1, c); if (c) g.fillStyle = c; x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (let n = 0; n < 700; n++) { g.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } };

  // 3x5 pixel font. Uppercase only: tx() upper-cases everything, so text files may use normal case.
  const FONT = LW.FONT = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111101101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101111011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101101111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111',
    0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110',
    '.': '000000000000010', '!': '010010010000010', ':': '000010000010000', '-': '000000111000000', '+': '000010111010000', '/': '001001010100100',
    '%': '101001010100101', "'": '010010000000000', ',': '000000000010100', '(': '001010010010001', ')': '100010010010100', '?': '110001010000010', '<': '001010100010001', '>': '100010001010100', '=': '000111000111000', '*': '000101010101000', '"': '101101000000000', '[': '011010010010011', ']': '110010010010110', '_': '000000000000111', '#': '101111101111101', ';': '000010000010100', '&': '010101010101011',
  };
  // tx(g, str, x, y, color, scale=1, align=0)  align: 0 left, 1 centre, 2 right. Each glyph cell is 4px wide (3 + 1 gap), 5 tall.
  LW.textW = (str, s = 1) => String(str).length * 4 * s - s;
  const HFONT = '"DejaVu Sans Mono", "Noto Sans Mono", "Liberation Mono", Menlo, Consolas, monospace';
  LW.tx = (g, str, x, y, c, s = 1, al = 0) => { if (rec(g)) return LW.REC.cmd('tx', String(str), x, y, c, s, al); if (!(LW.opts && LW.opts.pixelFont) && g === ctx && LW.DPX > 1) return txHi(g, String(str), x, y, c, s, al);
    str = String(str).toUpperCase(); const w = str.length * 4 * s - s; x = Math.round(al === 1 ? x - w / 2 : al === 2 ? x - w : x); y = Math.round(y); g.fillStyle = c; for (let i = 0; i < str.length; i++) { const f = FONT[str[i]]; if (f) for (let j = 0; j < 15; j++) if (f[j] === '1') g.fillRect(x + i * 4 * s + (j % 3) * s, y + ((j / 3) | 0) * s, s, s); } };
  // hi-res text on the main canvas: real glyphs (mixed case) centred in the same 4x5 cells as the pixel font
  function txHi(g, str, x, y, c, s, al) { const w = str.length * 4 * s - s; x = Math.round(al === 1 ? x - w / 2 : al === 2 ? x - w : x); y = Math.round(y);
    g.font = 'bold ' + (6.6 * s) + 'px ' + HFONT; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = c; g.imageSmoothingEnabled = true;
    for (let i = 0; i < str.length; i++) if (str[i] !== ' ') g.fillText(str[i], x + i * 4 * s + 1.5 * s, y + 5 * s);
    g.imageSmoothingEnabled = false; g.textAlign = 'start'; }
  // shadowed text on the main canvas (or g if given as last arg)
  LW.txs = (str, x, y, c, s = 1, al = 0, g = ctx) => { LW.tx(g, str, x + s, y + s, '#0a0810', s, al); LW.tx(g, str, x, y, c, s, al); };
  // word-wrap to max chars per line -> array of lines. '\n' forces a break.
  LW.wrap = (str, maxChars) => { const out = []; for (const para of String(str).split('\n')) { let line = ''; for (const w of para.split(' ')) { if (line.length + w.length + (line ? 1 : 0) > maxChars && line) { out.push(line); line = w; } else line += (line ? ' ' : '') + w; } out.push(line); } return out; };

  // UI palette (shared look: dark plum panels, antique gold trim)
  const UI = LW.UIC = { bg: 'rgba(22,16,30,.94)', bg2: '#1a1420', bg3: '#2c2238', gold: '#c8a868', goldHi: '#f0d060', goldLo: '#6a5030', ink: '#0a0810', text: '#f0e4c8', dim: '#a89c88', red: '#ff6050', green: '#80f060', blue: '#7fb8f0',
    rar: ['#d8d0c0', '#7fa8f8', '#f8e060', '#f08a38'],   // item rarity colours: normal, magic, rare, unique
    elem: { fire: '#ff8a40', cold: '#8fd8f8', light: '#f8ec70', shadow: '#b88ae8', phys: '#d8d0c0' } };
  // ornamented panel: dark fill, gold double border, corner studs
  LW.panel = (g, x, y, w, h, title) => { const r = (a, b, c, d, e) => { g.fillStyle = e; g.fillRect(a, b, c, d); }; r(x, y, w, h, UI.bg); LW.frame(g, x, y, w, h, UI.goldLo); LW.frame(g, x + 1, y + 1, w - 2, h - 2, UI.gold); LW.frame(g, x + 2, y + 2, w - 4, h - 4, UI.goldLo);
    for (const [cx, cy] of [[x, y], [x + w - 3, y], [x, y + h - 3], [x + w - 3, y + h - 3]]) { r(cx, cy, 3, 3, UI.goldHi); r(cx + 1, cy + 1, 1, 1, '#fff8d0'); }
    if (title) { const tw = LW.textW(title) + 10; r(x + ((w - tw) >> 1), y - 3, tw, 9, UI.bg2); LW.frame(g, x + ((w - tw) >> 1), y - 3, tw, 9, UI.gold); LW.tx(g, title, x + (w >> 1), y - 1, UI.goldHi, 1, 1); } };
  // simple button; returns true if (mx,my) inside. Draws hover state.
  LW.button = (g, x, y, w, h, label, mx, my, disabled) => { const hov = !disabled && mx >= x && mx < x + w && my >= y && my < y + h; g.fillStyle = hov ? UI.bg3 : UI.bg2; g.fillRect(x, y, w, h); LW.frame(g, x, y, w, h, disabled ? UI.goldLo : hov ? UI.goldHi : UI.gold); LW.tx(g, label, x + (w >> 1), y + ((h - 5) >> 1), disabled ? UI.goldLo : hov ? '#fff8d0' : UI.text, 1, 1); return hov; };

  // ---------------------------------------------------------- audio
  let AC; LW.audioOn = true;
  LW.audio = () => { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } if (AC && AC.state === 'suspended') AC.resume(); };
  let sfxBudget = 0; setInterval(() => sfxBudget = 0, 50);
  LW.sfx = (f, d, type = 'square', v = .04, sl = 0) => { if (!AC || !LW.audioOn || sfxBudget++ > 6) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (sl) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + sl), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(AC.destination); o.start(); o.stop(t + d); };
  const SND = { whoosh: [400, .12, 'triangle', .027, -150], kunai: [300, .04, 'triangle', .012, -100], bite: [200, .05, 'triangle', .014, -80], spore: [300, .15, 'triangle', .014, -100], seal: [220, .1, 'triangle', .014, -80], spear: [180, .2, 'triangle', .035, 300], shutter: [900, .05, 'square', .0713, -300], curse: [330, .22, 'triangle', .03, -120], rift: [500, .25, 'triangle', .03, 400], plague: [180, .3, 'triangle', .028, -60], slam: [110, .3, 'triangle', .033, -60], laugh: [200, .6, 'square', .05, -110], cackle: [900, .35, 'square', .04, -300], bats: [2600, .2, 'square', .02, 800], retch: [160, .5, 'sawtooth', .05, -90], clap: [140, .15, 'square', .06, -100], bell: [262, 1.1, 'triangle', .06, 0], hiss: [3000, .4, 'sawtooth', .02, -1500], wail: [660, .6, 'triangle', .05, -330], ding: [1320, .4, 'triangle', .05, 0], steam: [2400, .5, 'sawtooth', .02, -1800], chant: [147, .9, 'triangle', .06, 0], slurp: [180, .35, 'sawtooth', .04, 220], hit: [180, .08, 'square', .03, -80], kill: [120, .25, 'sawtooth', .04, -80], hurt: [140, .2, 'sawtooth', .06, -90], cast: [660, .09, 'square', .03, 300], ice: [1200, .12, 'triangle', .04, -500], shatter1: [1700, .22, 'square', .07, -1400], shatter2: [1500, .22, 'square', .07, -1250], shatter3: [1900, .22, 'square', .07, -1600], frostpulse: [520, .16, 'triangle', .03, -220], zap: [900, .1, 'sawtooth', .03, 600], dark: [200, .2, 'sine', .06, -100], boom: [90, .5, 'sawtooth', .08, -50], nova: [220, .6, 'sawtooth', .07, 900], blink: [500, .18, 'triangle', .05, 700], heal: [520, .35, 'triangle', .05, 520], drink: [300, .3, 'sine', .05, 400], pick: [980, .05, 'square', .02, 0], gold: [1400, .06, 'square', .02, 300], item: [660, .18, 'triangle', .05, 330], rare: [880, .4, 'triangle', .06, 440], ui: [520, .04, 'square', .025, 0], deny: [90, .1, 'square', .03, 0], equip: [300, .1, 'triangle', .05, 200], craft: [740, .25, 'triangle', .05, 600], level: [523, .5, 'triangle', .06, 520], portal: [196, .7, 'triangle', .06, 400], warn: [110, .35, 'square', .05, 0], roar: [70, .9, 'sawtooth', .09, -30], key: [180, .03, 'square', .012, -60], horn: [220, .5, 'triangle', .02, 0], train: [70, .9, 'sawtooth', .05, -20], die: [300, 1, 'triangle', .07, -260] };
  // Sampled sounds (js/art/sfx_data.js, made by tools/pack_sfx.py): decoded once audio is unlocked; synth beep until/unless loaded.
  const BUF = {}, VOL = { ui: .5, pick: .6, hit: .6, gold: .7, deny: .6 }, VARY = { hit: 1, kill: 1, cast: 1, gold: 1, pick: 1, frostpulse: 1, whoosh: 1, kunai: 1, bite: 1, seal: 1 }; let busy = {}, sfxMaster, decoded;
  const decodeSfx = () => { if (decoded || !AC || !LW.SFXDATA) return; decoded = true; sfxMaster = AC.createGain(); sfxMaster.gain.value = .45; sfxMaster.connect(AC.destination);
    for (const [n, b64] of Object.entries(LW.SFXDATA)) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); AC.decodeAudioData(u.buffer).then(b => BUF[n] = b, () => { }); } };
  setInterval(() => busy = {}, 60);
  // Stackable sounds (STACK[name] = [variants, max copies]): each play picks a random variant (name1..nameN), and copies that land in
  // the same moment are staggered a few ms, detuned and attenuated by 1/sqrt(k), so a pack shattering at once is a crunchy cascade,
  // not one loud phased blob. They also skip the shared per-frame budget (a big kill spams 'hit'; the payoff must still be heard).
  const STACK = { shatter: [3, 5] };
  // LW.snd(name, {rate, vol}): optional playback rate (pitch) and volume multiplier for one play (Spirit Snapshot: higher + louder when charged)
  LW.snd = (name, o) => { decodeSfx(); const base = name, st = STACK[name]; if (st) name = name + (1 + (Math.random() * st[0] | 0)); const b = BUF[name];
    if (!b) { const s = SND[name]; if (s) LW.sfx(s[0], s[1], s[2], s[3], s[4]); return; }
    if (!LW.audioOn || (busy[base] || 0) >= (st ? st[1] : 2) || (!st && sfxBudget > 8)) return;
    const k = busy[base] = (busy[base] || 0) + 1; if (!st) sfxBudget++;
    const src = AC.createBufferSource(), g = AC.createGain(); src.buffer = b; if (st) src.playbackRate.value = .86 + Math.random() * .28; else if (VARY[name]) src.playbackRate.value = .92 + Math.random() * .16; if (o && o.rate) src.playbackRate.value = o.rate;
    g.gain.value = (VOL[name] || 1) * ((LW.SFXGAIN || {})[name] || 1) / (st ? Math.sqrt(k) : 1) * (o && o.vol || 1); src.connect(g); g.connect(sfxMaster);
    src.start(st && k > 1 ? AC.currentTime + (k - 1) * .012 + Math.random() * .02 : 0); };

  // ---------------------------------------------------------- input
  // LW.K[code]        held state            (KeyboardEvent.code, e.g. 'KeyW','Space','ShiftLeft')
  // LW.pressed[code]  true only during the frame the key went down
  // LW.mouse          {x,y (game px), down:[l,m,r,back,fwd], click:[..] (this frame), up:[..] (this frame), wheel (this frame, +down), touch:bool}
  // LW.typed  characters typed this frame (e.key: single chars, 'Backspace', 'Enter') for text boxes; LW.typing = a text box has focus
  LW.typed = []; LW.typing = false;
  const K = LW.K = {}, pressed = LW.pressed = {}; const mouse = LW.mouse = { x: W / 2, y: VH / 2, down: [false, false, false, false, false], click: [false, false, false, false, false], up: [false, false, false, false, false], wheel: 0, touch: false };
  LW.joy = { x: 0, y: 0, id: null };
  addEventListener('keydown', e => { LW.audio(); if (LW.Chat && LW.Chat.key(e)) return; if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Enter') { LW.typed.push(e.key); if (LW.typing) e.preventDefault(); } if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'AltLeft', 'AltRight'].includes(e.code)) e.preventDefault(); if (e.repeat) return; K[e.code] = true; pressed[e.code] = true; });
  addEventListener('keyup', e => { if (e.code === 'AltLeft' || e.code === 'AltRight') e.preventDefault(); K[e.code] = false; });
  addEventListener('blur', () => { for (const k in K) K[k] = false; mouse.down.fill(false); });
  const cpos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * VH / r.height]; };
  cv.addEventListener('pointerdown', e => { LW.audio(); e.preventDefault(); const [x, y] = cpos(e); mouse.touch = e.pointerType === 'touch'; try { cv.setPointerCapture(e.pointerId); } catch (_) { }
    if (!(e.pointerType === 'touch') && LW.Chat && LW.Chat.pointer(x, y, e)) { mouse.x = x; mouse.y = y; return; }   // chat: link clicks, click-outside-to-close (js/ui/chat.js)
    if (mouse.touch && LW.touchJoy && LW.touchJoy(x, y, e.pointerId)) return;
    mouse.x = x; mouse.y = y; syncBtns(e); });
  // Buttons are synced from the e.buttons bitmask: a 2nd button pressed while one is held arrives as pointermove, not pointerdown.
  const BITS = [1, 4, 2, 8, 16]; // index = LW.mouse button (0 left, 1 middle, 2 right, 3 back, 4 forward) -> e.buttons bit
  function syncBtns(e) { const bs = e.buttons | 0; for (let i = 0; i < 5; i++) { const now = !!(bs & BITS[i]); if (now && !mouse.down[i]) { mouse.down[i] = true; mouse.click[i] = true; } else if (!now && mouse.down[i]) { mouse.down[i] = false; mouse.up[i] = true; } } }
  cv.addEventListener('pointermove', e => { const [x, y] = cpos(e); if (e.pointerId === LW.joy.id) { LW.touchJoy && LW.touchJoy(x, y, e.pointerId, true); return; } mouse.x = x; mouse.y = y; syncBtns(e); });
  // keep tracking the cursor when it leaves the canvas (letterbox bars): otherwise the aim freezes at the last in-canvas spot
  addEventListener('pointermove', e => { if (e.target === cv || e.pointerType === 'touch') return; const [x, y] = cpos(e); mouse.x = Math.max(0, Math.min(W - 1, x)); mouse.y = Math.max(0, Math.min(VH - 1, y)); });
  const pup = e => { if (e.pointerId === LW.joy.id) { LW.joy.id = null; LW.joy.x = LW.joy.y = 0; return; } if (e.type === 'pointercancel') { for (let i = 0; i < 5; i++) if (mouse.down[i]) { mouse.down[i] = false; mouse.up[i] = true; } } else syncBtns(e); };
  cv.addEventListener('pointerup', pup); cv.addEventListener('pointercancel', pup);
  cv.addEventListener('contextmenu', e => e.preventDefault());
  // middle / side buttons are spell buttons: stop autoscroll and browser back/forward
  for (const t of ['mousedown', 'mouseup', 'auxclick']) cv.addEventListener(t, e => { if (e.button) e.preventDefault(); });
  cv.addEventListener('wheel', e => { e.preventDefault(); mouse.wheel += Math.sign(e.deltaY); }, { passive: false });
  LW.endFrame = () => { LW.typed.length = 0; for (const k in pressed) delete pressed[k]; mouse.click.fill(false); mouse.up.fill(false); mouse.wheel = 0; };
  LW.inRect = (x, y, w, h) => mouse.x >= x && mouse.x < x + w && mouse.y >= y && mouse.y < y + h;

  // ---------------------------------------------------------- persistence
  // character slots: KEY.slot<i> (i < SLOTS), KEY.last = slot played last. The old single save (KEY) moves into the first free slot.
  const KEY = 'lanternwitch.save.v2', SK = i => KEY + '.slot' + i;
  const get = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const put = (k, o) => { try { localStorage.setItem(k, JSON.stringify(o)); return true; } catch (e) { return false; } };
  const del = k => { try { localStorage.removeItem(k); } catch (e) { } };
  LW.Store = { SLOTS: 4,
    load(i) { return get(SK(i)); }, save(i, o) { return put(SK(i), o); }, clear(i) { del(SK(i)); },
    list() { const a = []; for (let i = 0; i < this.SLOTS; i++) a.push(get(SK(i))); return a; },
    last() { const n = get(KEY + '.last'); return typeof n === 'number' ? n : -1; }, setLast(i) { put(KEY + '.last', i); },
    stash(hc) { return get(KEY + (hc ? '.stash.hc' : '.stash')); }, saveStash(hc, o) { return put(KEY + (hc ? '.stash.hc' : '.stash'), o); },   // shared by every character (hardcore has its own)
    opts() { try { return JSON.parse(localStorage.getItem(KEY + '.opts') || '{}'); } catch (e) { return {}; } }, saveOpts(o) { try { localStorage.setItem(KEY + '.opts', JSON.stringify(o)); } catch (e) { } },
    // whole-save transfer between computers: every 'lanternwitch.*' key (slots, stashes, options, run logs) as one JSON file
    exportAll() { const keys = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('lanternwitch.')) keys[k] = localStorage.getItem(k); } } catch (e) { return false; }
      const s = JSON.stringify({ lanternwitch: 1, exported: new Date().toISOString(), keys }), name = 'lanternwitch_save_' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.json';
      try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); return true; } catch (e) { return false; } },
    // opens a file picker; cb(ok, msgKey). Replaces every lanternwitch.* key only once the file has parsed and validated.
    importAll(cb) { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
      inp.onchange = () => { const f = inp.files && inp.files[0]; if (!f) return; const r = new FileReader();
        r.onload = () => { let d; try { d = JSON.parse(r.result); } catch (e) { return cb(false, 'ui.chars.impBad'); }
          if (!d || d.lanternwitch !== 1 || !d.keys || typeof d.keys !== 'object') return cb(false, 'ui.chars.impBad');
          const ks = Object.keys(d.keys).filter(k => k.startsWith('lanternwitch.') && typeof d.keys[k] === 'string'); if (!ks.length) return cb(false, 'ui.chars.impBad');
          const backup = {}; try { for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && k.startsWith('lanternwitch.')) { backup[k] = localStorage.getItem(k); localStorage.removeItem(k); } }
            for (const k of ks) localStorage.setItem(k, d.keys[k]); }
          catch (e) { try { for (const k of ks) localStorage.removeItem(k); for (const k in backup) localStorage.setItem(k, backup[k]); } catch (e2) { } return cb(false, 'ui.chars.impFail'); }
          cb(true, 'ui.chars.impOk'); };
        r.onerror = () => cb(false, 'ui.chars.impBad'); r.readAsText(f); };
      inp.click(); } };
  // user options (ergonomics first): see ARCHITECTURE.md "Ergonomics"
  LW.opts = Object.assign({ autoFire: true, autoLoot: true, sound: true, shake: true, pixelFont: false, autoCast: {} }, LW.Store.opts());
  { const old = get(KEY); if (old) { const L = LW.Store.list(), i = L.findIndex(s => !s); if (i >= 0 && put(SK(i), old)) { del(KEY); LW.Store.setLast(i); } } }
  LW.audioOn = LW.opts.sound;
  LW.Q = new URLSearchParams(location.search); // debug query params
})();
