'use strict';
// ============================================================ LW.UI — screen registry, shared widgets, HUD, dialog, title / pause / options / death / ending.
// register(name, {open(arg), update(dt), draw(ctx), close()}); open(name,arg); close(). The game is paused while G.ui is set.
// Ergonomics: single click selects/uses, right click = quick action, no drag, no double clicks, hit targets >= 14 px.
(function () {
  const W = LW.W, VH = LW.VH, U = LW.UIC, M = LW.mouse;
  const UI = LW.UI = { screens: {}, arg: null };
  const G = () => LW.G;
  UI.register = (name, def) => { UI.screens[name] = def; };
  UI.open = (name, arg) => { const g = G(); if (g.ui && g.ui !== name) UI.close(true); const s = UI.screens[name]; if (!s) return; g.ui = name; UI.arg = arg; UI.t = 0; s.open && s.open(arg); LW.snd('ui'); };
  UI.close = quiet => { const g = G(), s = UI.screens[g.ui]; g.ui = null; s && s.close && s.close(); if (!quiet && g.p && g.mode === 'play') LW.Game.save(); };
  UI.update = dt => { const g = G(); UI.t = (UI.t || 0) + dt; g.uiHover = false; if (g.ui) { const s = UI.screens[g.ui]; s && s.update && s.update(dt); } else if (g.mode === 'play') hudInput(); else if (g.mode === 'dead') deadInput(); };
  UI.draw = ctx => { const g = G(); if (g.mode === 'dead' && !g.ui) drawDead(ctx); if (g.ui) { const s = UI.screens[g.ui]; s && s.draw && s.draw(ctx); } UI.flushTips(); };

  // ---------------------------------------------------------- widgets
  // UI.hov(x,y,w,h, look): mouse inside the rect? Every hit marks the frame as "over something clickable" (glove cursor turns into the
  // pointing hand) unless `look` is set (pure hit tests like "is the mouse over this overlay").
  UI.hov = (x, y, w, h, look) => { const r = LW.inRect(x, y, w, h); if (r && !look) UI.wantHand = true; return r; };
  UI.btn = (ctx, x, y, w, h, label, dis) => { const hv = LW.button(ctx, x, y, w, h, label, M.x, M.y, dis); if (hv) UI.wantHand = true; return hv && M.click[0] && !dis; };
  UI.clicked = (x, y, w, h, b = 0) => M.click[b] && LW.inRect(x, y, w, h);
  // tooltip line: {t, c, sep?}  optional: icon (canvas drawn before the text), h (line height, default 7), w (min width), draw(ctx, x, y, w) (custom content)
  const lineW = l => Math.max(LW.textW(l.t) + (l.icon ? l.icon.width + 2 : 0), l.w || 0);
  UI.tipSize = lines => ({ w: Math.min(W - 4, Math.max(...lines.map(lineW)) + 10), h: lines.reduce((a, l) => a + (l.h || 7), 0) + 7 });
  UI.tip = (ctx, lines, x, y, side) => { if (!lines || !lines.length) return; const { w, h } = UI.tipSize(lines);
    let X = side === 'left' ? x - w - 6 : x + 10, Y = y + 6; if (X + w > W - 2) X = x - w - 6; if (X < 2) X = 2; return UI.tipAt(ctx, lines, X, Y); };
  // tooltip box with its top-left at (X,Y), clamped to the screen
  UI.tipAt = (ctx, lines, X, Y) => { if (!lines || !lines.length) return; const { w, h } = UI.tipSize(lines);
    X = Math.round(Math.max(2, Math.min(W - 2 - w, X))); Y = Math.round(Math.max(2, Math.min(VH - 2 - h, Y)));
    // painted at the end of the frame (UI.flushTips) so later-drawn widgets can't cover it
    tipQ.push(() => { ctx.fillStyle = 'rgba(12,8,18,.96)'; ctx.fillRect(X, Y, w, h); LW.frame(ctx, X, Y, w, h, U.gold);
      let yy = Y + 4; for (const l of lines) { if (l.sep) LW.R(X + 4, yy + 2, w - 8, 1, U.goldLo); else if (l.draw) l.draw(ctx, X + 5, yy, w - 10);
        else { let tx = X + 5; if (l.icon) { ctx.drawImage(l.icon, tx, yy - 1); tx += l.icon.width + 2; } LW.tx(ctx, l.t, tx, yy, l.c || U.text); } yy += l.h || 7; } }); return { x: X, y: Y, w, h }; };
  const tipQ = [];
  UI.flushTips = () => { const q = tipQ.splice(0); q.forEach(f => f()); };
  UI.slot = (ctx, x, y, s, sel, hl) => { LW.R(x, y, s, s, sel ? '#3a2c48' : '#140e1c'); LW.frame(ctx, x, y, s, s, sel ? U.goldHi : hl ? U.gold : '#3a3048'); };
  UI.itemCell = (ctx, it, x, y, s, sel) => { const hv = UI.hov(x, y, s, s, !it); UI.slot(ctx, x, y, s, sel, hv); if (it) { if (it.rar) { ctx.globalAlpha = .25; LW.R(x + 1, y + 1, s - 2, s - 2, U.rar[it.rar]); ctx.globalAlpha = 1; } const ic = LW.Items.icon(it); ctx.drawImage(ic, x + ((s - ic.width) >> 1), y + ((s - ic.height) >> 1)); } return hv; };
  UI.dim = ctx => { ctx.fillStyle = 'rgba(5,3,10,.55)'; ctx.fillRect(0, 0, W, VH); };
  UI.icon = (ctx, id, x, y) => { const S = LW.SPR[id]; if (S) ctx.drawImage(S.f[0], x, y); return S; };

  // ---------------------------------------------------------- HUD
  const BAR = { x: 172, y: 246, s: 19, gap: 3 };
  const slotX = i => BAR.x + i * (BAR.s + BAR.gap);
  // ---- DPS per bar skill (shown in the inventory): LW.DpsLab.analyze on the live build (same inputs as the DPS lab screen, its default options), redone only when
  // the build changes (checked every 20 frames). Per slot: the rotation spamming that skill (primary slot = primary only):
  // burst = dps while the pool holds, sustained = dps once out of mana (resource-limited). Lasting / utility skills get no numbers.
  const BD = UI.barDps = { sig: null, rows: {}, n: 0 };
  UI.fmtK = null; const fmtK = v => v == null ? '' : v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : v >= 1e4 ? Math.round(v / 1e3) + 'K' : v >= 1e3 ? (v / 1e3).toFixed(1) + 'K' : String(Math.round(v));
  const barDps = () => { const g = G(), p = g.p; if (!LW.DpsLab) return null; if (BD.n-- > 0 && BD.sig) return BD.rows; BD.n = 20;
    const pst = g.zone && g.zone.map && g.zone.pstats ? [g.zone.pstats] : [], sig = [p.lvl, p.bar.join(), JSON.stringify(p.tree), JSON.stringify(p.equip), LW.Game.resPenalty(), JSON.stringify(pst)].join('|');
    if (sig === BD.sig) return BD.rows; BD.sig = sig; BD.rows = {};
    try { const a = LW.DpsLab.analyze({ lvl: p.lvl, equip: p.equip, tree: p.tree, bar: p.bar, resPen: LW.Game.resPenalty(), extra: pst }, { areaLvl: g.zone ? LW.Game.zoneLvl(g.zone) : p.lvl });
      for (const r of a.rows) BD.rows[r.main || p.bar.find(id => id && LW.SKILLS[id] && LW.SKILLS[id].primary) || p.bar[0]] = r; BD.ehp = a.ehp; } catch (e) { console.warn('bar dps', e); }
    return BD.rows; };
  UI.fmtK = fmtK; UI.buildDps = () => { const rows = barDps(); return { rows, ehp: BD.ehp }; };   // the inventory's spell bar (js/ui/inv.js)
  function hudInput() { const g = G(), p = g.p;
    // skill slots: left click / tap = cast (touch), right click = toggle auto-cast
    g.touchSlot = null;
    for (let i = 0; i < 6; i++) { const x = slotX(i), y = BAR.y; if (!UI.hov(x, y, BAR.s, BAR.s)) continue; g.uiHover = true; const id = p.bar[i];
      if (M.click[2] && id && i > 0) { LW.opts.autoCast[id] = !LW.opts.autoCast[id]; LW.Game.saveOpts(); LW.snd('ui'); LW.Game.toast(LW.t(LW.opts.autoCast[id] ? 'ui.skills.autoOn' : 'ui.skills.autoOff'), U.text, 1.4); }
      if (M.click[2] && i === 0) { LW.opts.autoFire = !LW.opts.autoFire; LW.Game.saveOpts(); LW.snd('ui'); LW.Game.toast(LW.t('ui.opt.autoFire') + ': ' + LW.t(LW.opts.autoFire ? 'ui.opt.on' : 'ui.opt.off'), U.text, 1.4); }
      if (M.down[0] && i > 0) g.touchSlot = i; }
    // flask
    if (UI.hov(BAR.x - 26, BAR.y, 20, BAR.s)) { g.uiHover = true; if (M.click[0]) LW.Game.drinkFlask(false); }
    // interact prompt is clickable
    if (g.interact && UI.hov(W / 2 - 70, 214, 140, 12)) { g.uiHover = true; if (M.click[0]) g.interact.fn(); }
    // menu buttons (top-right row)
    MENU.forEach((m, i) => { const x = W - 104 + i * 21, y = 66; if (UI.hov(x, y, 19, 12)) { g.uiHover = true; if (M.click[0]) UI.open(m[0]); } });
    // ground item labels: click picks up when close
    if (LW.Trade) LW.Trade.hud();   // online: click a party member's name to trade, the incoming trade prompt
    for (const L of hudLabels) if (UI.hov(L.x, L.y, L.w, 8)) { g.uiHover = true; if (M.click[0]) { const o = L.o, d = Math.hypot(p.x - o.x, p.y - o.y); if (d < 2.5) { if (LW.Game.pickup(o, true)) g.drops.splice(g.drops.indexOf(o), 1); } else LW.snd('deny'); } }
  }
  const MENU = [['inv', 'I'], ['skills', 'K'], ['tree', 'P'], ['map', 'M'], ['pause', '=']];
  // Tab: big translucent map over the playfield (Diablo 2 / PoE style), centred on the witch, explored ground only. Play continues.
  // online: the other witches in this area, each in their own colour (white = you), on the minimap and the big map
  UI.PARTY_COL = ['#58d0ff', '#ff70c0', '#a0f070'];
  UI.partyDots = (dot, s) => { const N = LW.Net; if (!N || !N.on) return; N.avatarsHere().forEach((av, i) => { if (!av) return; if (s > 2) dot(av.rx, av.ry, '#0a0810', s + 2); dot(av.rx, av.ry, av.dead ? '#806868' : UI.PARTY_COL[i % 3], s); }); };
  UI.drawOverlay = (ctx, Z) => { const g = G(), p = g.p, S = 2, [px, py] = Z.mm(p.x, p.y), ox = Math.round(W / 2 - px * S), oy = Math.round(VH / 2 - 8 - py * S);
    const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.globalAlpha = .62; ctx.drawImage(Z.mmSeen, ox, oy, Z.mmSeen.width * S, Z.mmSeen.height * S); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm;
    const dot = (x, y, c, s = 3) => { const [a, b] = Z.mm(x, y); LW.R(ox + Math.round(a * S) - (s >> 1), oy + Math.round(b * S) - (s >> 1), s, s, c); };
    const seenAt = (x, y) => { const [a, b] = Z.mm(x, y); const d = Z.mmSeen.getContext('2d').getImageData(Math.round(a), Math.round(b), 1, 1).data; return d[3] > 0; };
    if (!g.exitLocked && seenAt(Z.exit.x, Z.exit.y)) dot(Z.exit.x, Z.exit.y, '#ffd060', 5); if (Z.entryGate) dot(Z.entryGate.x, Z.entryGate.y, '#7088c8', 5);
    for (const l of Z.links || []) for (const e of [l.a, l.b]) if (seenAt(e.x, e.y)) dot(e.x, e.y, '#9fd8ff', 4);
    if (g.gate) dot(g.gate.x, g.gate.y, '#c8a0ff', 4);
    for (const e of g.en) if ((!e.asleep || e.seen) && Math.hypot(e.x - p.x, e.y - p.y) < 14) dot(e.x, e.y, e.boss ? '#ff8040' : e.rar === 2 ? '#f8d040' : '#e04038', e.boss ? 4 : 2);
    for (const n of g.npcs) dot(n.x, n.y, '#80f060', 3); UI.partyDots(dot, 5); dot(p.x, p.y, '#ffffff', 3);
    LW.txs(LW.t('ui.hud.overlay'), W / 2, VH - 52, U.dim, 1, 1); };
  let hudLabels = [];
  // ---------------------------------------------------------- boss resistances: a little icon per element the boss resists, in that element's
  // colour, sitting just above the boss bar. Right end of the bar by default; if the (centred) name would reach that far they move to
  // the left end, and if it is wider than the bar they go just past the end of the name - never on top of it.
  const RES_ICON = {
    fire:   ['...x...', '..xx...', '..xxx..', '.xxyxx.', '.xyyyx.', '.xyyyx.', '..xxx..'],
    cold:   ['...x...', '.x.x.x.', '..xyx..', 'xxyyyxx', '..xyx..', '.x.x.x.', '...x...'],
    light:  ['....xx.', '...xx..', '..xx...', '.xyyyx.', '...xx..', '..xx...', '.xx....'],
    shadow: ['..xxx..', '.xxy...', 'xxy....', 'xy.....', 'xxy....', '.xxy...', '..xxx..'],
    phys:   ['xxxxxxx', 'xyyyyyx', 'xyyyyyx', '.xyyyx.', '.xyyyx.', '..xyx..', '...x...'] };
  const RES_ORDER = ['fire', 'cold', 'light', 'shadow', 'phys'];
  function resIcons(b, name, bx, bw, by) { const els = RES_ORDER.filter(k => (b.res && b.res[k] || 0) > 0); if (!els.length) return;
    const S = 10, w = els.length * S - 1, nw = LW.textW(name), n0 = (W >> 1) - (nw >> 1) - 3, n1 = (W >> 1) + (nw >> 1) + 3, y = by - 10;
    let x = bx + bw - w; if (x < n1) x = bx; if (x + w > n0 && x < n1) x = n1;   // right end, else left end, else past the name
    els.forEach((k, i) => { const X = x + i * S, c = U.elem[k] || '#d8d0c0', rows = RES_ICON[k];
      LW.R(X, y, 9, 9, '#0a0810'); LW.frame(LW.ctx, X, y, 9, 9, c); LW.ctx.globalAlpha = .9;
      rows.forEach((r, yy) => { for (let xx = 0; xx < 7; xx++) if (r[xx] !== '.') LW.R(X + 1 + xx, y + 1 + yy, 1, 1, r[xx] === 'y' ? '#fff4d0' : c); }); LW.ctx.globalAlpha = 1; }); }
  UI.drawHud = ctx => {
    const g = G(), p = g.p, st = p.st, Z = LW.World.cur;
    // ground item labels
    hudLabels = [];
    for (const o of g.drops) { if (o.k !== 'item' || o.z > .1) continue; const d = Math.hypot(p.x - o.x, p.y - o.y); if (d > 7 || (LW.Loot ? LW.Loot.wanted(o.v) !== true : o.v.rar < (LW.opts.lootMin || 0)) && d > 2) continue; const [sx, sy] = LW.World.w2s(o.x, o.y), s = LW.Items.name(o.v), w = LW.textW(s) + 4, x = Math.round(sx - w / 2), y = Math.round(sy) - 26;
      if (x < 0 || x + w > W || y < 0 || y > VH - 40) continue; ctx.fillStyle = 'rgba(8,6,12,.75)'; ctx.fillRect(x, y, w, 8); LW.tx(ctx, s, x + 2, y + 2, U.rar[o.v.rar]); hudLabels.push({ x, y, w, o }); if (LW.Chat && LW.inRect(x, y, w, 8)) LW.Chat.offer(o.v, M.x, M.y); }
    // zone + level (top-left)
    LW.txs(LW.t('ui.hud.zone', { name: LW.t('zone.' + g.zid + '.name'), n: LW.Game.zoneLvl(g.zone) }), 6, 5, U.dim);
    if (g.prog.hc) LW.txs(LW.t('ui.chars.hc'), 6, 13, U.red);
    // minimap (top-right)
    if (Z && Z.minimap) LW.World.reveal(Z, p.x, p.y);
    if (Z && Z.minimap && g.overlay) UI.drawOverlay(ctx, Z);
    if (Z && Z.minimap) { const mw = 104, mh = 58, mx = W - mw - 4, my = 4, [px, py] = Z.mm(p.x, p.y); ctx.fillStyle = 'rgba(8,6,12,.6)'; ctx.fillRect(mx, my, mw, mh);
      ctx.save(); ctx.beginPath(); ctx.rect(mx, my, mw, mh); ctx.clip(); ctx.globalAlpha = .85; ctx.drawImage(Z.mmSeen || Z.minimap, Math.round(mx + mw / 2 - px), Math.round(my + mh / 2 - py)); ctx.globalAlpha = 1;
      const dot = (x, y, c, s = 2) => { const [a, b] = Z.mm(x, y); LW.R(Math.round(mx + mw / 2 - px + a) - (s >> 1), Math.round(my + mh / 2 - py + b) - (s >> 1), s, s, c); };
      if (!g.exitLocked) dot(Z.exit.x, Z.exit.y, '#ffd060', 3); if (Z.entryGate) dot(Z.entryGate.x, Z.entryGate.y, '#7088c8', 3);
      for (const e of g.en) if (!e.asleep || e.seen) dot(e.x, e.y, e.boss ? '#ff8040' : e.rar === 2 ? '#f8d040' : '#e04038', e.boss ? 3 : 1);
      for (const n of g.npcs) dot(n.x, n.y, '#80f060', 2); UI.partyDots(dot, 3); dot(p.x, p.y, '#ffffff', 2); ctx.restore(); LW.frame(ctx, mx - 1, my - 1, mw + 2, mh + 2, U.goldLo); }
    // menu buttons
    MENU.forEach((m, i) => { const x = W - 104 + i * 21, y = 66; LW.button(ctx, x, y, 19, 12, m[1], M.x, M.y); });
    // unspent passive points: the tree button pulses gold, wears a red count badge, and a nag sits under the row
    if (p.treePts > 0) { const x = W - 104 + 2 * 21, y = 66, k = .5 + .5 * Math.sin(g.t * 6), on = k > .5;
      ctx.globalAlpha = .25 + .45 * k; LW.R(x + 1, y + 1, 17, 10, '#ffd060'); ctx.globalAlpha = 1;
      LW.frame(ctx, x - 1, y - 1, 21, 14, on ? '#fff0a0' : '#c8a040'); if (on) LW.frame(ctx, x - 2, y - 2, 23, 16, 'rgba(255,208,96,.45)');
      const n = String(p.treePts), bw = LW.textW(n) + 5, bx = x + 22 - bw; LW.R(bx, y - 6, bw, 9, '#0a0810'); LW.R(bx + 1, y - 5, bw - 2, 7, '#d02838'); LW.tx(ctx, n, bx + 3, y - 4, '#ffffff');
      LW.txs(LW.t('ui.hud.treePts', { n: p.treePts }), W - 4, y + 15, on ? U.goldHi : U.gold, 1, 2); }
    // boss bar
    const b = g.boss; if (b && !b.dead && !b.asleep) { const bw = 200, bx = (W - bw) >> 1, by = 16; const mb = b.mapBoss && LW.Maps, bn = mb ? LW.Maps.bossName(b.id) : LW.t('boss.' + b.id + '.name'); LW.txs(bn, W / 2, 5, '#ff9080', 1, 1);
      resIcons(b, bn, bx, bw, by);
      LW.R(bx - 1, by - 1, bw + 2, 6, '#0a0810'); LW.R(bx, by, Math.round(bw * b.hp / b.mhp), 4, b.invuln ? '#c0a050' : '#c82838'); LW.R(bx, by, Math.round(bw * b.hp / b.mhp), 1, '#ff8080');
      const ph = b.def.phases || []; for (let i = 1; i < ph.length; i++) LW.R(bx + Math.round(bw * ph[i].at), by - 1, 1, 6, '#f0d060');
      if (mb) LW.txs(LW.Maps.bossTitle(b.id), W / 2, by + 7, U.dim, 1, 1); else if (LW.has('boss.' + b.id + '.title')) LW.txs(LW.t('boss.' + b.id + '.title'), W / 2, by + 7, U.dim, 1, 1); }
    // life / ward / mana bars (bottom-left)
    const lx = 6, ly = 244, lw = 110;
    UI.icon(ctx, 'witch_portrait', lx, ly - 30);
    LW.txs(LW.t('ui.hud.lvl', { n: p.lvl }), lx + 32, ly - 8, U.goldHi); if (p.treePts > 0) LW.txs('+' + p.treePts, lx + 62, ly - 8, Math.floor(g.t * 2) & 1 ? U.goldHi : U.gold);
    // ailments on you: coloured tags with seconds left, right of the level
    { const a = p.ail; if (a) { let ax = Math.max(lx + 66, lx + 62 + (p.treePts > 0 ? LW.textW('+' + p.treePts) + 6 : 0)); for (const [k, c] of [['freeze', '#8fd8f8'], ['burn', '#ff8a40'], ['chill', '#bfe8fc'], ['shock', '#f8ec70']]) if (a[k] > 0) {
        const s = LW.t('ui.hud.ail.' + k) + ' ' + a[k].toFixed(1); LW.txs(s, ax, ly - 8, k === 'freeze' && Math.floor(g.t * 6) & 1 ? '#f0fcff' : c); ax += LW.textW(s) + 6; } } }
    const bar = (y, h, v, mx, c, c2, label) => { LW.R(lx - 1, y - 1, lw + 2, h + 2, '#0a0810'); LW.R(lx, y, lw, h, '#2a1a24'); LW.R(lx, y, Math.round(lw * LW.clamp(v / Math.max(1, mx), 0, 1)), h, c); LW.R(lx, y, Math.round(lw * LW.clamp(v / Math.max(1, mx), 0, 1)), 1, c2); if (label) LW.tx(ctx, label, lx + lw + 4, y + (h > 5 ? 1 : 0), U.text); };
    bar(ly, 7, p.hp, st.maxLife, '#c82838', '#ff8080', Math.ceil(p.hp) + '/' + st.maxLife);
    if (st.maxWard > 0 || p.barrier > 0) { const wv = p.ward + (p.barrier || 0); LW.R(lx, ly + 5, Math.round(lw * LW.clamp(wv / Math.max(1, st.maxLife), 0, 1)), 2, '#a8e4fc'); }
    bar(ly + 10, 5, p.mp, st.maxMana, '#3a6ad8', '#90b8ff', Math.floor(p.mp) + '/' + st.maxMana);
    // xp
    const need = LW.Bal.xpToNext(p.lvl); LW.R(0, VH - 3, W, 3, '#0a0810'); LW.R(0, VH - 2, Math.round(W * Math.min(1, p.xp / need)), 2, '#c8a868');
    // flask
    const fx = BAR.x - 26, fy = BAR.y; UI.slot(ctx, fx, fy, 20, false, UI.hov(fx, fy, 20, BAR.s)); UI.icon(ctx, p.flask.n > 0 ? 'icon_flask' : 'icon_flask_empty', fx + 2, fy + 1);
    LW.txs(String(p.flask.n), fx + 15, fy + 13, p.flask.n ? U.text : U.red); LW.txs('V', fx + 1, fy - 7, U.dim);
    if (LW.opts.autoFlask) LW.R(fx + 17, fy + 1, 2, 2, '#80f060');
    // skill bar
    for (let i = 0; i < 6; i++) { const x = slotX(i), y = BAR.y, id = p.bar[i], sk = id && LW.SKILLS[id]; UI.slot(ctx, x, y, BAR.s, false, UI.hov(x, y, BAR.s, BAR.s));
      LW.txs(LW.Skills.slotKey(i), x + (BAR.s >> 1), y - 7, U.dim, 1, 1);
      if (!sk) continue; UI.icon(ctx, sk.icon, x + 2, y + 2);
      const cd = p.cd[id] || 0, full = LW.Skills.cdOf(Object.assign({ id }, sk)); if (cd > 0 && full > 0) { const h = Math.round((BAR.s - 2) * cd / full); ctx.globalAlpha = .7; LW.R(x + 1, y + BAR.s - 1 - h, BAR.s - 2, h, '#05040a'); ctx.globalAlpha = 1; if (cd > 1) LW.txs(String(Math.ceil(cd)), x + (BAR.s >> 1), y + 7, U.text, 1, 1); }
      else if (!sk.primary) { const c = LW.Skills.cost(Object.assign({ id }, sk)), bl = st.raw.ks_bloodMagic; if (bl ? c && p.hp - c < 1 : c > p.mp) { ctx.globalAlpha = .5; LW.R(x + 1, y + 1, BAR.s - 2, BAR.s - 2, bl ? '#801a1a' : '#1a2a80'); ctx.globalAlpha = 1; } }
      if ((i === 0 && LW.opts.autoFire) || (i > 0 && LW.opts.autoCast[id])) { LW.R(x + BAR.s - 4, y + 1, 3, 3, '#0a0810'); LW.R(x + BAR.s - 3, y + 2, 1, 1, '#80f060'); LW.R(x + BAR.s - 4, y + 2, 3, 1, '#80f060'); LW.R(x + BAR.s - 3, y + 1, 1, 3, '#80f060'); } }
    // hovered slot tooltip
    // (not while a menu covers the HUD)
    if (!g.ui) for (let i = 0; i < 6; i++) if (UI.hov(slotX(i), BAR.y, BAR.s, BAR.s) && p.bar[i]) { const L = LW.Skills.desc(p.bar[i]); L.push({ t: LW.t(i === 0 ? 'ui.hud.autoFireHint' : 'ui.hud.autoHint'), c: U.dim }); UI.tip(ctx, L, M.x, M.y - 70); }
    // buffs
    p.buffs.forEach((bf, i) => { const sk = LW.SKILLS[bf.id], x = lx + 32 + i * 16, y = ly - 26; if (sk) UI.icon(ctx, sk.icon, x, y); else if (bf.icon) UI.icon(ctx, bf.icon, x, y); else return; LW.R(x, y + 16, Math.round(15 * bf.t / bf.max), 1, U.goldHi); });
    // live tree-mechanic counters (Souls, Static, stored pain, free cast) after the buff icons
    if (LW.TreeFx) { let tx = lx + 32 + p.buffs.length * 16 + (p.buffs.length ? 2 : 0); for (const h of LW.TreeFx.hud()) { LW.txs(h.t, tx, ly - 22, h.c); tx += LW.textW(h.t) + 6; } }
    // interact prompt
    if (g.interact) { const s = LW.t('msg.interact', { what: g.interact.label }), w = LW.textW(s) + 8; ctx.fillStyle = 'rgba(10,8,16,.8)'; ctx.fillRect((W - w) >> 1, 214, w, 11); LW.frame(ctx, (W - w) >> 1, 214, w, 11, U.goldLo); LW.tx(ctx, s, W / 2, 217, U.goldHi, 1, 1); }
    // toasts
    g.toasts.forEach((t, i) => { ctx.globalAlpha = Math.min(1, t.t * 2, (t.max - t.t) * 6 + .2); const lines = LW.wrap(t.s, 70); lines.forEach((l, j) => LW.txs(l, W / 2, 40 + i * 9 + j * 7, t.c, 1, 1)); ctx.globalAlpha = 1; });
    // touch joystick
    if (LW.joy.id !== null) { LW.ering(ctx, LW.joy.ox, LW.joy.oy, 24, 24, U.goldLo); LW.disc(ctx, Math.round(LW.joy.ox + LW.joy.x * 20), Math.round(LW.joy.oy + LW.joy.y * 20), 6, 'rgba(200,168,104,.6)'); }
  };

  // ---------------------------------------------------------- death
  function deadInput() { const g = G(); if (g.deadT > .8 && (LW.pressed.Enter || LW.pressed.Space || M.click[0] || LW.pressed.KeyF)) LW.Game.respawn(); }
  function drawDead(ctx) { const g = G(), a = Math.min(1, g.deadT); ctx.globalAlpha = a * .7; ctx.fillStyle = '#100308'; ctx.fillRect(0, 0, W, VH); ctx.globalAlpha = a;
    const hc = g.prog && g.prog.dead;
    LW.txs(LW.t(hc ? 'ui.dead.hcTitle' : 'ui.dead.title'), W / 2, 100, '#ff6050', 2, 1); LW.txs(LW.t(hc ? 'ui.dead.hcSub' : 'ui.dead.sub'), W / 2, 124, U.text, 1, 1); if (!hc && g.zone && g.zone.map) LW.txs(LW.t('ui.dead.mapSub'), W / 2, 136, '#ff9a60', 1, 1); if (g.deadT > .8) LW.txs(LW.t(hc ? 'ui.dead.hcAgain' : 'ui.dead.again'), W / 2, 150, U.goldHi, 1, 1); ctx.globalAlpha = 1; }

  // ---------------------------------------------------------- dialog
  const PORT = { wren: 'witch_portrait' };
  const portraitOf = who => { if (PORT[who]) return LW.SPR[PORT[who]]; if (LW.SPR['npc_' + who]) return LW.SPR['npc_' + who]; const b = LW.BOSSES[who]; if (b) return LW.SPR[b.spr]; if (who === 'morcant') return LW.SPR.boss_morcant2 || LW.SPR.boss_morcant; return null; };
  const nameOf = who => who === 'wren' ? LW.Game.heroName() : LW.has('npc.' + who + '.name') ? LW.t('npc.' + who + '.name') : LW.has('boss.' + who + '.name') ? LW.t('boss.' + who + '.name') : LW.has('speaker.' + who) ? LW.t('speaker.' + who) : who;
  UI.register('dialog', {
    open(a) { this.i = 0; this.c = 0; this.lines = a.lines; this.done = a.done; this.hv = -1; },
    // a line with `choice:[{text, set:{flag:v}, then:'dlg id'}]` waits for a pick (click, or keys 1-4): Game.choose applies it and
    // the picked branch's lines are spliced in after it. Escape does not skip past a choice.
    opts(l) { const n = l.choice.length, y0 = 186 - n * 18 - 4; return l.choice.map((o, k) => ({ o, x: 90, y: y0 + k * 18, w: 300, h: 16 })); },
    pick(o) { LW.snd('ui'); LW.Game.choose(o); const more = o.then ? LW.Game.lines(o.then) : []; this.lines.splice(this.i + 1, 0, ...more); this.i++; this.c = 0; if (this.i >= this.lines.length) this.finish(); },
    update(dt) { const l = this.lines[this.i]; if (!l) return this.finish(); this.c += dt * 70;
      if (l.choice) { if (this.c < l.text.length) { if ((M.click[0] || LW.pressed.Escape) && UI.t > .15) this.c = l.text.length; return; }
        const os = this.opts(l); this.hv = os.findIndex(b => UI.hov(b.x, b.y, b.w, b.h)); for (let k = 0; k < os.length; k++) if (LW.pressed['Digit' + (k + 1)] || LW.pressed[String(k + 1)]) return this.pick(os[k].o);
        if (this.hv >= 0 && M.click[0] && UI.t > .3) this.pick(os[this.hv].o); return; }
      if (LW.pressed.Escape) { const j = this.lines.findIndex((q, k) => k > this.i && q.choice); if (j > 0) { this.i = j; this.c = 0; return; } return this.finish(); }
      const any = M.click[0] || M.click[2] || Object.keys(LW.pressed).some(k => k !== 'Escape');
      if (any && UI.t > .15) { if (this.c < l.text.length) this.c = l.text.length; else { this.i++; this.c = 0; LW.snd('ui'); if (this.i >= this.lines.length) this.finish(); } } },
    finish() { const d = this.done; this.done = null; UI.close(true); d && d(); },
    draw(ctx) { const l = this.lines[this.i]; if (!l) return; const x = 40, y = 186, w = 400, h = 60; LW.panel(ctx, x, y, w, h);
      const S = portraitOf(l.who); LW.R(x + 6, y + 6, 48, 48, '#140e1c'); LW.frame(ctx, x + 6, y + 6, 48, 48, U.goldLo);
      if (S) { const img = S.f[0], sc = Math.min(1, 44 / Math.max(img.width, img.height)), iw = Math.round(img.width * sc), ih = Math.round(img.height * sc); ctx.save(); ctx.beginPath(); ctx.rect(x + 7, y + 7, 46, 46); ctx.clip(); ctx.drawImage(img, x + 30 - (iw >> 1), y + 52 - ih, iw, ih); ctx.restore(); }
      LW.tx(ctx, nameOf(l.who), x + 62, y + 8, l.who === 'wren' ? U.goldHi : l.who === 'cinder' ? '#ff9a40' : LW.BOSSES[l.who] ? '#ff8080' : U.blue);
      LW.wrap(l.text.slice(0, Math.floor(this.c)), 80).forEach((s, i) => LW.tx(ctx, s, x + 62, y + 18 + i * 8, U.text));
      if (l.choice && this.c >= l.text.length) { this.opts(l).forEach((b, k) => { const on = k === this.hv; if (on) UI.wantHand = true;
          LW.R(b.x, b.y, b.w, b.h, on ? '#3a2c48' : '#140e1c'); LW.frame(ctx, b.x, b.y, b.w, b.h, on ? U.goldHi : U.gold);
          LW.tx(ctx, (k + 1) + '. ' + LW.cast(b.o.text), b.x + 8, b.y + 6, on ? U.goldHi : U.text); }); return; }
      LW.tx(ctx, LW.t('ui.dlg.next') + '   ' + LW.t('ui.dlg.skip'), x + w - 6, y + h - 9, U.dim, 1, 2); }
  });

  // ---------------------------------------------------------- title
  UI.register('title', {
    open() { this.has = LW.Game.hasSave(); },
    update() { if (LW.pressed.Enter) { if (this.has) LW.Game.start(true); else UI.open('chars'); } },
    draw(ctx) { ctx.fillStyle = '#07050c'; ctx.fillRect(0, 0, W, VH); const t = UI.t;
      for (let i = 0; i < 60; i++) { const x = (LW.hash(i, 1) * W + t * 4 * (1 + LW.hash(i, 2))) % W, y = (LW.hash(i, 3) * VH - t * 6 * LW.hash(i, 4) + VH * 4) % VH; LW.R(x, y, 1, 1, i % 3 ? '#4a3a6a' : '#ff9a40'); }
      const S = LW.SPR.witch_front; if (S) ctx.drawImage(LW.scale ? S.f[Math.floor(t * 3) & 3] : S.f[0], W / 2 - 12, 60);
      LW.txs(LW.t('game.title'), W / 2, 104, U.goldHi, 3, 1); LW.txs(LW.t('game.subtitle'), W / 2, 126, '#ff6a50', 1, 1);
      let y = 150; if (this.has && UI.btn(ctx, W / 2 - 60, y, 120, 16, LW.t('ui.title.cont'))) LW.Game.start(true); if (this.has) y += 20;
      if (UI.btn(ctx, W / 2 - 60, y, 120, 16, LW.t('ui.title.chars'))) UI.open('chars');
      y += 20; if (UI.btn(ctx, W / 2 - 60, y, 120, 16, LW.t('ui.title.online'))) UI.open('online');
      y += 20; if (UI.btn(ctx, W / 2 - 60, y, 120, 16, LW.t('ui.title.options'))) UI.open('options', { back: 'title' });
      // the DEBUG witch only with ?debug in the URL (also ?debug=1)
      if (LW.Q.has('debug')) { y += 20; if (UI.btn(ctx, W / 2 - 60, y, 120, 16, LW.t('ui.title.debug'))) LW.Game.startDebug(); }
      LW.txs(LW.t('ui.title.prompt'), W / 2, VH - 14, U.dim, 1, 1); }
  });

  // ---------------------------------------------------------- character slots (from the title)
  UI.register('chars', {
    open() { this.L = LW.Store.list(); this.confirm = -1; this.naming = null; this.msg = null; LW.typing = false; },
    // naming = {slot, hc, name}: the new-character name box (letters, digits, space, - and ')
    update() { const nm = this.naming;
      if (nm) { LW.typing = true; for (const k of LW.typed) { if (k === 'Backspace') nm.name = nm.name.slice(0, -1); else if (k === 'Enter') { this.begin(); return; } else if (nm.name.length < 14 && /^[a-zA-Z0-9 '\-]$/.test(k)) nm.name += k.toUpperCase(); }
        if (LW.pressed.Escape) { this.naming = null; LW.typing = false; } return; }
      if (LW.pressed.Escape) UI.open('title'); },
    begin() { const nm = this.naming; if (!nm) return; const name = nm.name.trim().replace(/\s+/g, ' '); this.naming = null; LW.typing = false; LW.Game.start(false, nm.slot, nm.hc, name || LW.t('ui.chars.defName')); },
    draw(ctx) { ctx.fillStyle = '#07050c'; ctx.fillRect(0, 0, W, VH); const n = this.L.length, rh = 44, x = 50, w = W - 100, y0 = 26;
      LW.panel(ctx, x - 8, y0 - 16, w + 16, n * rh + 46, LW.t('ui.chars.title'));
      this.L.forEach((s, i) => { const y = y0 + i * rh; LW.R(x, y, w, rh - 4, '#120c1a'); LW.frame(ctx, x, y, w, rh - 4, i === LW.Store.last() ? U.gold : U.goldLo);
        if (!s || !s.p || !s.prog) {
          const nm = this.naming && this.naming.slot === i ? this.naming : null;
          if (nm) { const bx = x + 8, by = y + 22, bw = w - 196; LW.tx(ctx, LW.t(nm.hc ? 'ui.chars.nameHc' : 'ui.chars.name'), bx, y + 26 - 12, U.goldHi);
            LW.R(bx, by, bw, 12, '#1c1428'); LW.frame(ctx, bx, by, bw, 12, U.goldHi); LW.tx(ctx, nm.name + (Math.floor(UI.t * 2) & 1 ? '_' : ''), bx + 4, by + 4, U.text);
            if (UI.btn(ctx, x + w - 172, y + 12, 80, 16, LW.t('ui.chars.begin'))) this.begin();
            if (UI.btn(ctx, x + w - 86, y + 12, 80, 16, LW.t('ui.back'))) { this.naming = null; LW.typing = false; }
            return; }
          LW.tx(ctx, LW.t('ui.chars.empty', { n: i + 1 }), x + 8, y + 16, U.dim);
          if (UI.btn(ctx, x + w - 172, y + 12, 80, 16, LW.t('ui.chars.new'))) this.naming = { slot: i, hc: false, name: '' };
          if (UI.btn(ctx, x + w - 86, y + 12, 80, 16, LW.t('ui.chars.newHc'))) this.naming = { slot: i, hc: true, name: '' };
          return; }
        const pr = s.prog, dead = pr.dead, zone = id => LW.has('zone.' + id + '.name') ? LW.t('zone.' + id + '.name') : id;
        LW.tx(ctx, LW.t('ui.chars.row', { n: i + 1, name: pr.name || LW.t('ui.chars.defName'), lvl: dead ? dead.lvl : s.p.lvl }), x + 8, y + 7, dead ? '#8a7a8a' : U.goldHi);
        if (pr.hc) LW.tx(ctx, LW.t('ui.chars.hc'), x + 8 + LW.textW(LW.t('ui.chars.row', { n: i + 1, name: pr.name || LW.t('ui.chars.defName'), lvl: dead ? dead.lvl : s.p.lvl })) + 6, y + 7, dead ? '#804040' : U.red);
        LW.tx(ctx, dead ? LW.t('ui.chars.fallen', { zone: zone(dead.zone) }) : zone(pr.zone), x + 8, y + 18, dead ? '#a05050' : U.text);
        if (!pr.hc) LW.tx(ctx, LW.t('ui.chars.deaths', { n: (pr.flags && pr.flags.deaths) || 0 }), x + 8, y + 28, U.dim);
        if (!dead && UI.btn(ctx, x + w - 172, y + 12, 80, 16, LW.t('ui.chars.play'))) LW.Game.start(true, i);
        const c = this.confirm === i;
        if (UI.btn(ctx, x + w - 86, y + 12, 80, 16, LW.t(c ? 'ui.chars.sure' : 'ui.chars.del'))) { if (c) { LW.Store.clear(i); this.open(); } else this.confirm = i; } });
      const by = y0 + n * rh + 6, ci = this.confirm === 'imp';
      if (UI.btn(ctx, W / 2 - 160, by, 100, 16, LW.t('ui.chars.export'))) this.msg = LW.Store.exportAll() ? null : { k: 'ui.chars.expFail', ok: false };
      if (UI.btn(ctx, W / 2 - 50, by, 100, 16, LW.t(ci ? 'ui.chars.impSure' : 'ui.chars.import'))) { if (ci) { this.confirm = -1;
        // reload so options, stashes and the last-played slot are all re-read from the imported save
        LW.Store.importAll((ok, k) => { if (ok) location.reload(); else this.msg = { k, ok }; }); } else { this.confirm = 'imp'; this.msg = { k: 'ui.chars.impWarn', ok: false }; } }
      if (UI.btn(ctx, W / 2 + 60, by, 100, 16, LW.t('ui.back'))) UI.open('title');
      if (this.msg) LW.txs(LW.t(this.msg.k), W / 2, by + 24, this.msg.ok ? U.goldHi : U.red, 1, 1); }
  });

  // ---------------------------------------------------------- pause / options / controls
  UI.register('pause', {
    update() {},
    draw(ctx) { UI.dim(ctx); const x = W / 2 - 70, y = 30; LW.panel(ctx, x, y, 140, 212, LW.t('ui.pause.title'));
      if (UI.btn(ctx, x + 15, y + 16, 110, 16, LW.t('ui.pause.resume'))) UI.close();
      if (UI.btn(ctx, x + 15, y + 38, 110, 16, LW.t('ui.pause.options'))) UI.open('options', { back: 'pause' });
      if (UI.btn(ctx, x + 15, y + 60, 110, 16, LW.t('ui.pause.controls'))) UI.open('controls');
      if (UI.btn(ctx, x + 15, y + 82, 110, 16, LW.t('ui.map.title'))) UI.open('map');
      if (UI.btn(ctx, x + 15, y + 104, 110, 16, (LW.Run && LW.Run.on ? '* ' : '') + LW.t('ui.pause.runlog'))) UI.open('runlog');
      if (UI.netPause) UI.netPause(ctx, x + 15, y + 128);   // online co-op (js/ui/online.js)
      if (UI.btn(ctx, x + 15, y + 186, 110, 16, LW.t('ui.pause.save'))) { LW.Game.save(); UI.close(true); LW.G.mode = 'title'; UI.open('title'); } }
  });
  const LOOTR = () => LW.TEXT.rarity || ['Normal', 'Magic', 'Rare', 'Unique'];
  UI.register('options', {
    open(a) { this.back = a && a.back; },
    update() {},
    close() { LW.Game.saveOpts(); },
    // two tabs: General, and the advanced Loot filter (js/lootfilter.js)
    draw(ctx) { if (G().mode === 'title') { ctx.fillStyle = '#07050c'; ctx.fillRect(0, 0, W, VH); } else UI.dim(ctx); const x = W / 2 - 110, y = 24, o = LW.opts; LW.panel(ctx, x, y, 220, 222, LW.t('ui.opt.title'));
      this.tab = this.tab || 'gen';
      ['gen', 'loot'].forEach((t, i) => { const bx = x + 12 + i * 100; if (UI.btn(ctx, bx, y + 10, 96, 13, LW.t('ui.opt.tab.' + t))) { this.tab = t; LW.snd('ui'); } if (this.tab === t) LW.R(bx + 2, y + 23, 92, 1, U.goldHi); });
      const row = (i, label, val, fn, bw = 50) => { const yy = y + 30 + i * 20; LW.tx(ctx, label, x + 12, yy + 5, U.text); if (UI.btn(ctx, x + 208 - bw, yy, bw, 16, val)) { fn(); LW.Game.saveOpts(); } };
      const on = v => LW.t(v ? 'ui.opt.on' : 'ui.opt.off');
      if (this.tab === 'gen') {
        row(0, LW.t('ui.opt.skipDlg'), on(o.skipDlg), () => o.skipDlg = !o.skipDlg);   // auto-fire is toggled by right-clicking the primary slot
        row(1, LW.t('ui.opt.autoLoot'), on(o.autoLoot), () => o.autoLoot = !o.autoLoot);
        row(2, LW.t('ui.opt.autoFlask'), on(o.autoFlask), () => o.autoFlask = !o.autoFlask);
        row(3, LW.t('ui.opt.shake'), on(o.shake), () => o.shake = !o.shake);
        row(4, LW.t('ui.opt.sound'), on(o.sound), () => { o.sound = !o.sound; LW.audioOn = o.sound; });
        row(5, LW.t('ui.opt.pixelFont'), LW.t(o.pixelFont ? 'ui.opt.fontPixel' : 'ui.opt.fontClear'), () => o.pixelFont = !o.pixelFont);
        LW.wrap(LW.t('ui.opt.comfort'), 50).forEach((s, i) => LW.tx(ctx, s, x + 12, y + 172 + i * 8, U.dim));
      } else {
        const md = o.upFilter || 0, LT = LW.Loot;
        row(0, LW.t('ui.opt.lootMin', { rar: LOOTR()[o.lootMin || 0] }), LOOTR()[o.lootMin || 0], () => o.lootMin = ((o.lootMin || 0) + 1) % 4, 90);
        row(1, LW.t('ui.opt.up.mode'), LW.t('ui.opt.up.m' + md), () => o.upFilter = (md + 1) % 3, 90);
        // the skill whose sustained DPS is compared: cycles through the damage skills on the bar (needs a character)
        const ch = G().p && LT ? LT.choices() : [], cur = G().p && LT ? LT.skill() : null;
        if (ch.length) row(2, LW.t('ui.opt.up.skill'), LW.t('skill.' + cur + '.name'), () => { o.upSkill = ch[(ch.indexOf(cur) + 1) % ch.length]; }, 90);
        else LW.tx(ctx, LW.t('ui.opt.up.noChar'), x + 12, y + 75, U.dim);
        let ty = y + 98; for (const k of ['m' + md + 'Tip', 'how', 'rar']) { LW.wrap(LW.t('ui.opt.up.' + k), 50).forEach(s => { LW.tx(ctx, s, x + 12, ty, k === 'm' + md + 'Tip' ? U.text : U.dim); ty += 8; }); ty += 5; }
      }
      if (UI.btn(ctx, x + 60, y + 200, 100, 16, LW.t('ui.back')) || LW.pressed.Escape) { if (this.back) UI.open(this.back); else UI.close(); } }
  });
  UI.register('controls', {
    update() { if (LW.pressed.Escape) UI.open('pause'); },
    draw(ctx) { UI.dim(ctx); const x = W / 2 - 130, y = 40; LW.panel(ctx, x, y, 260, 150, LW.t('ui.pause.controls')); const k = LW.TEXT.ui.keys; let i = 0; for (const id in k) LW.tx(ctx, k[id], x + 12, y + 14 + (i++) * 12, U.text);
      LW.wrap(LW.t('tip.hold'), 60).forEach((s, j) => LW.tx(ctx, s, x + 12, y + 100 + j * 8, U.dim));
      if (UI.btn(ctx, x + 80, y + 128, 100, 16, LW.t('ui.back'))) UI.open('pause'); }
  });

  // ---------------------------------------------------------- ending
  UI.register('ending', {
    open() { this.t = 0; },
    update(dt) { this.t += dt; },
    draw(ctx) { ctx.globalAlpha = Math.min(.9, this.t * .5); ctx.fillStyle = '#07040a'; ctx.fillRect(0, 0, W, VH); ctx.globalAlpha = 1;
      const E0 = (LW.Game.route && LW.Game.route() === 'b' && LW.TEXT.endingB) || LW.TEXT.ending || { lines: [] }, E = { lines: LW.cast(E0.lines || []), credits: LW.cast(E0.credits) }; LW.txs(LW.t('ui.end.title'), W / 2, 20, U.goldHi, 2, 1);
      E.lines.forEach((l, i) => { const a = LW.clamp(this.t - 1 - i * 1.2, 0, 1); if (a <= 0) return; ctx.globalAlpha = a; LW.wrap(l, 90).forEach((s, j) => LW.txs(s, W / 2, 44 + i * 18 + j * 7, U.text, 1, 1)); ctx.globalAlpha = 1; });
      const done = this.t > 2 + E.lines.length * 1.2; if (!done) { if (M.click[0] || LW.pressed.Enter) this.t = 99; return; }
      if (E.credits) LW.wrap(E.credits, 90).forEach((s, j) => LW.txs(s, W / 2, 200 + j * 7, U.dim, 1, 1));
      const g = G();
      // the campaign leads straight on to the endgame town (the Rune Gate / maps)
      const name = LW.t('zone.endcamp.name'); if (UI.btn(ctx, W / 2 - 70, 230, 140, 16, LW.t('ui.end.town', { name }))) LW.Game.toEndgame();
      LW.tx(ctx, LW.t('ui.end.townHint', { name }), W / 2, 252, U.dim, 1, 1); }
  });
  UI.init = () => {};
})();
