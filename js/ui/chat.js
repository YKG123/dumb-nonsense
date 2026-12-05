'use strict';
// ============================================================ LW.Chat — party chat with item links (peer to peer through LW.Net)
// Enter opens the input line (on every screen of a running game except the Escape menu and its options); Enter sends, Escape or a
// click outside the box closes it. While it is open it owns the keyboard (WASD, skill keys and hotkeys type instead of acting).
// The box is invisible while there is nothing to show: closed, it shows only messages from the last FADE seconds (fading out at
// the end); open, it shows the recent history.
// Item links: Ctrl+Alt+click (Mac: Cmd+Option+click) any item whose tooltip the game shows (bag, gear, stash, vendor, loom, rune gate, a chat link) or a
// ground item's label, and the item goes into your message in line (the chat opens if it was closed). Lines show links as text;
// hovering a link shows the item's tooltip with its picture on top.
// Party notices (deaths, revives, joins, leaves: js/net.js) are written in as coloured lines through CH.sys.
// Wire: { t:'chat', n: sender name, p: [ 'text' | { i: item }, ... ] } to every peer (js/net.js H.chat). Offline it just shows yours.
(function () {
  const W = LW.W, M = LW.mouse, U = LW.UIC;
  const G = () => LW.G;
  const MAXLEN = 140, MAXLINKS = 3, KEEP = 60, FADE = 30, BOX = { x: 4, w: 196, bottom: 208 }, LH = 8;
  const CH = LW.Chat = { open: false, msgs: [], input: [], linkClick: false, blink: 0 };

  // ---------------------------------------------------------- availability
  const NO_CHAT = new Set(['pause', 'options']);   // the Escape menu (and its options page)
  const canOpen = () => { const g = G(); return !!(g && g.p && (g.mode === 'play' || g.mode === 'dead') && !NO_CHAT.has(g.ui) && !LW.typing); };
  CH.show = () => { CH.open = true; LW.typing = true; CH.blink = 0; for (const k in LW.K) LW.K[k] = false; };   // drop held keys: no walking off while typing
  CH.hide = () => { CH.open = false; LW.typing = false; };

  // ---------------------------------------------------------- the message being typed: a list of parts, text strings and { i: item }
  const textLen = parts => parts.reduce((a, p) => a + (typeof p === 'string' ? p.length : 0), 0);
  const links = parts => parts.filter(p => typeof p !== 'string').length;
  const typeText = s => { s = String(s).replace(/[^\x20-\x7e]/g, ''); const room = MAXLEN - textLen(CH.input); if (!s || room <= 0) return; s = s.slice(0, room);
    const last = CH.input[CH.input.length - 1]; if (typeof last === 'string') CH.input[CH.input.length - 1] = last + s; else CH.input.push(s); };
  const backspace = () => { const last = CH.input[CH.input.length - 1]; if (last === undefined) return; if (typeof last === 'string' && last.length > 1) CH.input[CH.input.length - 1] = last.slice(0, -1); else CH.input.pop(); };
  const clone = it => { try { return JSON.parse(JSON.stringify(it)); } catch (_) { return null; } };
  CH.link = it => { if (!it) return; const c = clone(it); if (!c) return; if (!CH.open) { if (!canOpen()) return; CH.show(); }
    if (links(CH.input) >= MAXLINKS) { LW.snd('deny'); return; } CH.input.push({ i: c }); LW.snd('ui'); };

  // ---------------------------------------------------------- messages
  const nameCol = n => { let h = 0; for (let i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) >>> 0; return ['#7fd8f8', '#a8f07a', '#f8a8d8', '#c8a8ff', '#f8c87a', '#7af0c8'][h % 6]; };
  const add = (name, parts, mine) => { CH.msgs.push({ n: name, p: parts, at: performance.now() / 1000, col: mine ? U.goldHi : nameCol(name) }); if (CH.msgs.length > KEEP) CH.msgs.shift(); };
  const send = () => { const parts = CH.input.filter(p => typeof p !== 'string' || p.trim()); CH.input = [];
    if (!parts.length) return; const name = LW.Game.heroName(); add(name, parts, true); if (LW.Net && LW.Net.say) LW.Net.say(name, parts); };
  // a party notice (a member died, was revived, joined, left): one coloured line with no sender, shown like a fresh message
  CH.sys = (text, col) => { CH.msgs.push({ n: null, p: [String(text)], at: performance.now() / 1000, col, sys: true }); if (CH.msgs.length > KEEP) CH.msgs.shift(); };
  // from a peer: only strings and item objects, capped
  CH.recv = (m) => { if (!m || !Array.isArray(m.p)) return; let len = 0, nl = 0; const parts = [];
    for (const p of m.p.slice(0, 24)) { if (typeof p === 'string') { const s = p.replace(/[^\x20-\x7e]/g, '').slice(0, MAXLEN - len); len += s.length; if (s) parts.push(s); }
      else if (p && typeof p === 'object' && p.i && typeof p.i === 'object' && nl < MAXLINKS) { nl++; parts.push({ i: p.i }); } }
    if (!parts.length) return; add(String(m.n || '?').replace(/[^\x20-\x7e]/g, '').slice(0, 20) || '?', parts, false); LW.snd('ui'); };

  // ---------------------------------------------------------- input hooks (called from js/core.js before the game sees the event)
  // keydown: Enter opens; while open every key is ours. Returns true = the game must not see this key.
  CH.key = e => { if (!CH.open) { if (e.key === 'Enter' && !e.repeat && canOpen()) { CH.show(); e.preventDefault(); return true; } return false; }
    e.preventDefault(); CH.blink = 0;
    if (e.key === 'Escape') CH.hide();
    else if (e.key === 'Enter') { send(); CH.hide(); }
    else if (e.key === 'Backspace') backspace();
    else if ((e.ctrlKey || e.metaKey) && (e.key === 'v' || e.key === 'V')) return false;   // let the browser paste (the paste listener below)
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) typeText(e.key);
    return true; };
  addEventListener('paste', e => { if (!CH.open) return; e.preventDefault(); typeText((e.clipboardData && e.clipboardData.getData('text')) || ''); });
  // pointerdown at game coords: Ctrl+Alt+left click = link whatever item is under the cursor this frame (UI.itemTip / ground labels
  // pick it up); while open, a click outside the box closes it; any click while open is ours.
  CH.pointer = (x, y, e) => { if (e.button === 0 && (e.ctrlKey || e.metaKey) && e.altKey) {   /* Mac: Cmd+Option+click (Ctrl+Option is VoiceOver's, and Ctrl+click is a right click) */ CH.linkClick = true; return true; }
    if (!CH.open) return false; if (!(x >= BOX.x && x < BOX.x + BOX.w && y >= CH.boxTop && y < BOX.bottom + 4)) CH.hide(); return true; };
  // the item under the cursor this frame (x, y: where its tooltip is anchored; only the hovered item's tooltip sits at the cursor)
  CH.offer = (it, x, y) => { if (CH.linkClick && x === M.x && y === M.y) { CH.linkClick = false; CH.link(it); } };
  const endFrame = LW.endFrame; LW.endFrame = () => { CH.linkClick = false; endFrame(); };

  // ---------------------------------------------------------- layout: parts -> wrapped lines of tokens { t, c, it? }
  const itemName = it => { try { return LW.Items.name(it); } catch (_) { return 'item'; } };
  const itemCol = it => U.rar[it.rar] || U.text;
  function wrap(head, headCol, parts, width, textCol = U.text) { const toks = []; if (head) toks.push({ t: head, c: headCol });
    for (const p of parts) { if (typeof p !== 'string') { toks.push({ t: '[' + itemName(p.i) + ']', c: itemCol(p.i), it: p.i }); continue; }
      const words = p.split(/(\s+)/); for (const w of words) if (w) toks.push({ t: w, c: textCol }); }
    const maxC = Math.floor((width + 1) / 4), lines = [[]]; let col = 0;
    const put = tk => { lines[lines.length - 1].push(tk); col += tk.t.length; }, nl = () => { lines.push([]); col = 0; };
    for (const tk of toks) { const sp = /^\s+$/.test(tk.t);
      if (sp && col === 0) continue;
      if (tk.t.length <= maxC - col) { put(tk); continue; }
      if (sp) { nl(); continue; }
      if (tk.t.length <= maxC) { nl(); put(tk); continue; }
      let rest = tk.t; while (rest.length) { if (col >= maxC) nl(); const n = maxC - col; put(Object.assign({}, tk, { t: rest.slice(0, n) })); rest = rest.slice(n); } }   // a word longer than a line
    return lines.filter(l => l.length); }

  // ---------------------------------------------------------- draw (after the screens, so it sits on top of them)
  CH.boxTop = BOX.bottom;
  CH.draw = ctx => { const g = G(); if (!g || !g.p || g.mode === 'loading' || g.mode === 'ending' || g.mode === 'title') { if (CH.open) CH.hide(); return; }
    if (CH.open && NO_CHAT.has(g.ui)) CH.hide();
    const now = performance.now() / 1000, iw = BOX.w - 8; CH.blink += 1 / 60;
    // which messages show: open = the history that fits, closed = only the fresh ones
    const shown = CH.open ? CH.msgs.slice(-12) : CH.msgs.filter(m => now - m.at < FADE);
    const rows = []; for (const m of shown) { const a = CH.open ? 1 : Math.min(1, (FADE - (now - m.at)) / 4); for (const l of m.sys ? wrap('', null, m.p, iw, m.col) : wrap(m.n + ': ', m.col, m.p, iw)) rows.push({ l, a }); }
    const inRows = CH.open ? wrap('>', U.goldHi, CH.input, iw - 4) : []; if (CH.open && !inRows.length) inRows.push([{ t: '>', c: U.goldHi }]);
    const maxRows = CH.open ? 14 : 8, R = rows.slice(-Math.max(0, maxRows - inRows.length));
    if (!R.length && !CH.open) { CH.boxTop = BOX.bottom; return; }
    const h = (R.length + inRows.length) * LH + 4 + (CH.open ? 3 : 0), top = BOX.bottom - h; CH.boxTop = top;
    if (CH.open) { ctx.fillStyle = 'rgba(10,8,16,.82)'; ctx.fillRect(BOX.x, top, BOX.w, h + 2); LW.frame(ctx, BOX.x, top, BOX.w, h + 2, U.goldLo); }
    else { const a = Math.max(...R.map(r => r.a)); ctx.globalAlpha = .5 * a; ctx.fillStyle = 'rgba(10,8,16,1)'; ctx.fillRect(BOX.x, top, BOX.w, h); ctx.globalAlpha = 1; }
    let hover = null, y = top + 3;
    const line = (l, a) => { let x = BOX.x + 4; ctx.globalAlpha = a; for (const tk of l) { const w = tk.t.length * 4;
        LW.txs(tk.t, x, y, tk.c); if (tk.it) { LW.R(x, y + 6, w - 1, 1, tk.c); if (M.x >= x && M.x < x + w && M.y >= y - 1 && M.y < y + LH - 1) hover = tk.it; } x += w; } ctx.globalAlpha = 1; y += LH; };
    for (const r of R) line(r.l, r.a);
    if (CH.open) { LW.R(BOX.x + 2, y, BOX.w - 4, 1, U.goldLo); y += 3; for (const l of inRows) line(l, 1);
      if (CH.blink % 1 < .55) { const last = inRows[inRows.length - 1], cx = BOX.x + 4 + last.reduce((a, t) => a + t.t.length * 4, 0); LW.R(cx, y - LH, 3, 6, U.goldHi); } }
    if (hover) { LW.UI.wantHand = true; let pic = null;   // the item's picture, at twice size, above its tooltip
      try { const ic = LW.Items.icon(hover); if (ic) { const w = ic.width * 2, h = ic.height * 2; pic = [{ t: '', w, h: h + 4, draw: (c, x, y) => { c.imageSmoothingEnabled = false; c.drawImage(ic, x, y, w, h); } }]; } } catch (_) { }
      LW.UI.itemTip(ctx, hover, M.x, M.y, false, null, pic); }
    LW.UI.flushTips(); };
})();
