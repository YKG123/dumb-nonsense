'use strict';
// ============================================================ LW.Trade — trading items and gold between players online (js/net.js)
// Start: click a party member's name in the top-left party list -> they get a prompt (Accept / Decline, or it runs out after 30 s).
// Both then get the trade window: your bag below, your offer (up to 8 items + gold) on the left, theirs on the right. Click a bag item
// to offer it, click it in your offer to take it back. Any change to either offer takes back both Accepts. When both have accepted
// the two offers as they stand, each side swaps on its own machine: your offered items / gold leave your bag, theirs come in.
// Items stay in your bag (marked) until the swap, so a cancelled trade, a closed window or someone leaving loses nothing.
// Accept is only possible while your bag has room for what they offer (after yours leaves) and you still have the gold.
// Wire (js/net.js H.tr): { t:'tr', o: 'req' | 'yes' | 'no' | 'off' (it: [items], g: gold, v: version) | 'ok' (on, mv: my version, tv: your version) }
(function () {
  const UI = LW.UI, U = LW.UIC, M = LW.mouse, CELL = 19, SLOTS = 8, ASK_T = 30;
  const G = () => LW.G, P = () => LW.G.p, N = () => LW.Net;
  const T = LW.Trade = { s: null, ask: null, out: null };
  const send = (m, to) => { const n = N(); if (n && n.sendTo) n.sendTo(Object.assign({ t: 'tr' }, m), to); };
  const clone = it => { try { return JSON.parse(JSON.stringify(it)); } catch (_) { return null; } };
  const peerName = id => { const q = N() && N().peers[id]; return (q && q.name) || '?'; };
  const say = (text, col) => { if (LW.Chat && LW.Chat.sys) LW.Chat.sys(text, col); };

  // ---------------------------------------------------------- session
  function begin(id) { T.ask = null; T.out = null;
    T.s = { id, name: peerName(id), mine: [], gold: 0, v: 0, ok: false, okTv: -1, their: [], theirGold: 0, theirV: 0, theirOk: null, msg: '', msgT: 0 };
    UI.open('trade'); LW.snd('portal'); }
  function end(why, quiet) { const s = T.s; if (!s) return; T.s = null; if (!quiet) send({ o: 'no' }, s.id);
    if (why) { LW.Game.toast(why, U.dim, 3); say(why, '#a0a0b0'); } if (G().ui === 'trade') UI.close(true); }
  // my offer changed: a new version, both Accepts are off
  function changed() { const s = T.s; s.v++; s.ok = false; s.theirOk = null; send({ o: 'off', it: s.mine.map(i => clone(P().bag[i])), g: s.gold, v: s.v }, s.id); sendOk(); }
  function sendOk() { const s = T.s; send({ o: 'ok', on: s.ok ? 1 : 0, mv: s.v, tv: s.theirV }, s.id); }
  // can I take their offer as it stands? (bag room after mine leaves, my gold)
  function room() { const p = P(), s = T.s, free = p.bag.filter(x => !x).length + s.mine.length; return free >= s.their.length && p.gold >= s.gold; }
  // both accepted the two offers as they are now -> swap here (the other side does the same)
  function check() { const s = T.s; if (!s || !s.ok || s.okTv !== s.theirV || !s.theirOk || s.theirOk.tv !== s.v || s.theirOk.mv !== s.theirV) return;
    const p = P(), mine = s.mine.map(i => p.bag[i]);
    if (mine.some(x => !x) || !room()) { end(LW.t('trade.failed')); return; }
    for (const i of s.mine) p.bag[i] = null; p.gold -= s.gold;
    for (const it of s.their) { const i = p.bag.indexOf(null); if (i >= 0) p.bag[i] = it; } p.gold += s.theirGold;
    if (LW.Run && LW.Run.ev) try { LW.Run.ev('trade', s.name, mine.map(x => x.uq || x.base), s.their.map(x => x.uq || x.base), s.gold, s.theirGold); } catch (_) { }
    const name = s.name; T.s = null; if (G().ui === 'trade') UI.close(true); LW.Game.save(); LW.snd('gold');
    LW.Game.toast(LW.t('trade.done', { n: name }), U.goldHi, 3); say(LW.t('trade.done', { n: name }), U.goldHi); }

  // ---------------------------------------------------------- messages (js/net.js H.tr)
  T.recv = (m, from) => { const s = T.s;
    if (m.o === 'req') { if (s || T.ask || G().mode !== 'play') { send({ o: 'no', busy: 1 }, from); return; }
      T.ask = { id: from, name: peerName(from), t: ASK_T }; say(LW.t('trade.asked', { n: T.ask.name }), U.goldHi); LW.snd('portal'); return; }
    if (m.o === 'yes') { if (T.out && T.out.id === from) begin(from); return; }
    if (m.o === 'no') { if (T.out && T.out.id === from) { T.out = null; LW.Game.toast(LW.t(m.busy ? 'trade.busy' : 'trade.declined', { n: peerName(from) }), U.dim, 3); }
      if (T.ask && T.ask.id === from) T.ask = null; if (s && s.id === from) end(LW.t('trade.cancelled', { n: s.name }), true); return; }
    if (!s || s.id !== from) return;
    if (m.o === 'off') { s.their = (m.it || []).filter(Boolean).slice(0, SLOTS); s.theirGold = Math.max(0, m.g | 0); s.theirV = m.v; s.theirOk = null; if (s.ok) { s.ok = false; sendOk(); } return; }
    if (m.o === 'ok') { s.theirOk = m.on ? { mv: m.mv, tv: m.tv } : null; check(); } };
  T.left = id => { if (T.s && T.s.id === id) end(LW.t('trade.cancelled', { n: T.s.name }), true); if (T.ask && T.ask.id === id) T.ask = null; if (T.out && T.out.id === id) T.out = null; };
  // the actions (the window's buttons call these)
  T.answer = k => { const a = T.ask; if (!a) return; T.ask = null; send({ o: k }, a.id); if (k === 'yes') begin(a.id); };
  T.offer = i => { const s = T.s, p = P(); if (!s || !p.bag[i]) return false; const k = s.mine.indexOf(i); if (k >= 0) s.mine.splice(k, 1); else if (s.mine.length < SLOTS) s.mine.push(i); else return false; changed(); return true; };
  T.setGold = v => { const s = T.s; if (!s) return; v = Math.max(0, Math.min(P().gold, Math.floor(v))); if (v === s.gold) return false; s.gold = v; changed(); return true; };
  T.accept = on => { const s = T.s; if (!s) return; if (on && !room()) return false; s.ok = !!on; s.okTv = s.theirV; sendOk(); check(); return true; };
  T.request = id => { if (T.s) return; if (T.out && T.out.id === id) return; T.out = { id, t: ASK_T }; send({ o: 'req' }, id); LW.Game.toast(LW.t('trade.sent', { n: peerName(id) }), U.dim, 2.5); LW.snd('ui'); };

  // ---------------------------------------------------------- HUD: click a name in the party list; the incoming request prompt
  const ROW0 = 33, ROWH = 12, ASK = { x: LW.W / 2 - 80, y: 84, w: 160, h: 34 };
  const askBtns = () => [[ASK.x + 14, ASK.y + 16, 60, 13, 'yes'], [ASK.x + 86, ASK.y + 16, 60, 13, 'no']];
  T.tick = dt => { const n = N(); if (!n || !n.on) { T.ask = T.out = null; if (T.s) end(null, true); return; }
    if (T.ask && (T.ask.t -= dt) <= 0) { send({ o: 'no' }, T.ask.id); T.ask = null; }
    if (T.out && (T.out.t -= dt) <= 0) T.out = null; };
  T.hud = () => { const n = N(), g = G(); if (!n || !n.on) return;
    n.party().forEach((q, i) => { if (!UI.hov(2, ROW0 + i * ROWH - 1, 96, ROWH)) return; g.uiHover = true; T.hoverRow = i; if (M.click[0]) T.request(q.id); });
    if (T.ask) for (const [x, y, w, h, k] of askBtns()) if (UI.hov(x, y, w, h)) { g.uiHover = true; if (M.click[0]) T.answer(k); } };
  T.drawHud = ctx => { const n = N(); if (!n || !n.on) return;
    if (T.hoverRow !== undefined) { const q = n.party()[T.hoverRow]; if (q && UI.hov(2, ROW0 + T.hoverRow * ROWH - 1, 96, ROWH)) { LW.frame(ctx, 2, ROW0 + T.hoverRow * ROWH - 2, 96, ROWH, U.gold); UI.tip(ctx, [{ t: LW.t('trade.hint', { n: q.name }), c: U.text }], LW.mouse.x, LW.mouse.y); } else T.hoverRow = undefined; }
    if (!T.ask) return; LW.panel(ctx, ASK.x, ASK.y, ASK.w, ASK.h); LW.txs(LW.t('trade.ask', { n: T.ask.name, s: Math.ceil(T.ask.t) }), LW.W / 2, ASK.y + 5, U.goldHi, 1, 1);
    for (const [x, y, w, h, k] of askBtns()) LW.button(ctx, x, y, w, h, LW.t('trade.' + k), M.x, M.y); };

  // ---------------------------------------------------------- the trade window
  const GOLD = [100, 1000, 10000, 100000];
  const fmtG = v => LW.UI.fmtK ? LW.UI.fmtK(v) : String(v);
  UI.register('trade', {
    open() { },
    close() { if (T.s) end(null); },
    update(dt) { const s = T.s; if (!s) { UI.close(true); return; } s.msgT -= dt; if (LW.pressed.Escape) { delete LW.pressed.Escape; end(null); } },
    draw(ctx) { const s = T.s; if (!s) return; const p = P(); UI.dim(ctx); LW.panel(ctx, 4, 6, 472, 258, LW.t('trade.title', { n: s.name })); let hover = null;
      const offerGrid = (items, x0, y0, mine) => { for (let i = 0; i < SLOTS; i++) { const x = x0 + (i % 4) * CELL, y = y0 + ((i / 4) | 0) * CELL, it = items[i];
        if (UI.itemCell(ctx, it, x, y, CELL - 1, false) && it) { hover = it; if (mine && M.click[0]) { T.offer(s.mine[i]); LW.snd('pick'); } } } };
      // mine (left)
      LW.tx(ctx, LW.t('trade.yours'), 14, 16, U.dim); offerGrid(s.mine.map(i => p.bag[i]), 14, 24, true);
      LW.tx(ctx, LW.t('trade.gold', { g: fmtG(s.gold) }) + '  /  ' + fmtG(p.gold), 14, 66, U.goldHi);
      GOLD.forEach((v, i) => { if (UI.btn(ctx, 14 + i * 36, 74, 34, 13, '+' + fmtG(v))) LW.snd(T.setGold(s.gold + v) ? 'gold' : 'deny'); });
      if (UI.btn(ctx, 14 + GOLD.length * 36, 74, 34, 13, LW.t('trade.clear'), !s.gold)) { T.setGold(0); LW.snd('ui'); }
      // theirs (right)
      LW.tx(ctx, LW.t('trade.theirs', { n: s.name }), 250, 16, U.dim); offerGrid(s.their, 250, 24, false);
      LW.tx(ctx, LW.t('trade.gold', { g: fmtG(s.theirGold) }), 250, 66, U.goldHi);
      // accept state
      const can = room(), theyOk = !!(s.theirOk && s.theirOk.tv === s.v);
      LW.tx(ctx, s.ok ? LW.t('trade.youOk') : LW.t('trade.youNot'), 14, 96, s.ok ? U.green : U.dim);
      LW.tx(ctx, theyOk ? LW.t('trade.theyOk', { n: s.name }) : LW.t('trade.theyNot', { n: s.name }), 250, 96, theyOk ? U.green : U.dim);
      if (UI.btn(ctx, 14, 106, 80, 15, s.ok ? LW.t('trade.unaccept') : LW.t('trade.accept'), !s.ok && !can)) { LW.snd('ui'); T.accept(!s.ok); if (!T.s) return; }
      if (UI.btn(ctx, 98, 106, 60, 15, LW.t('trade.cancel'))) { end(null); return; }
      if (!can) LW.tx(ctx, LW.t(p.gold < s.gold ? 'trade.noGold' : 'trade.noRoom'), 164, 110, U.red);
      // my bag: click to offer / take back
      LW.tx(ctx, LW.t('ui.inv.title'), 14, 128, U.dim);
      for (let i = 0; i < p.bag.length; i++) { const x = 14 + (i % 8) * CELL, y = 136 + ((i / 8) | 0) * CELL, it = p.bag[i], k = s.mine.indexOf(i);
        if (UI.itemCell(ctx, it, x, y, CELL - 1, k >= 0) && it) { hover = it;
          if (M.click[0]) LW.snd(T.offer(i) ? 'pick' : 'deny'); }
        if (k >= 0) { ctx.globalAlpha = .55; LW.R(x + 1, y + 1, CELL - 3, CELL - 3, '#05040a'); ctx.globalAlpha = 1; LW.frame(ctx, x, y, CELL - 1, CELL - 1, U.goldHi); } }
      LW.tx(ctx, LW.t('trade.help'), 250, 136, U.dim); LW.tx(ctx, LW.t('trade.help2'), 250, 145, U.dim);
      if (hover) UI.itemTip(ctx, hover, M.x, M.y, true); } });
})();
