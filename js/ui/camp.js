'use strict';
// ============================================================ camp services: the Stash (shared item storage, a tab just for maps) and the
// Grafting Loom (late game item breeding, see LW.Items.graft). Both stand in every camp; the Loom wakes with the Rune Gate (campaign done).
//   Stash: right click = quick move (satchel <-> stash; maps always go to the MAPS tab), left click = pick up / place / swap.
//   Saved under its own key (LW.Store.stash), shared by every character; hardcore characters share a separate one.
(function () {
  const UI = LW.UI, U = LW.UIC, M = LW.mouse, CELL = 19;
  const G = () => LW.G, P = () => LW.G.p;
  const TABS = 4, COLS = 12, ROWS = 8, N = COLS * ROWS, MAPTAB = 0;

  // ---------------------------------------------------------- stash data
  const St = LW.Stash = { data: null, hc: null,
    get() { const hc = !!(G().prog && G().prog.hc); if (!this.data || this.hc !== hc) { this.hc = hc; const s = LW.Store.stash(hc); this.data = { tabs: [] }; for (let t = 0; t < TABS; t++) { const a = (s && s.tabs && s.tabs[t]) || []; while (a.length < N) a.push(null); this.data.tabs.push(a.slice(0, N)); } } return this.data; },
    save() { if (this.data && !(LW.Game && LW.Game.noSave)) LW.Store.saveStash(this.hc, this.data); },
    tab(t) { return this.get().tabs[t]; },
    maps() { return this.tab(MAPTAB).filter(it => it && it.map); },
    // put an item into a tab (maps prefer the map tab) -> bool
    put(it, t) { const order = it.map ? [MAPTAB, t, 1, 2, 3] : [t === MAPTAB ? 1 : t, 1, 2, 3, MAPTAB]; for (const k of order) { const a = this.tab(k), i = a.indexOf(null); if (i >= 0) { a[i] = it; this.save(); return true; } } return false; },
    remove(it) { for (const a of this.get().tabs) { const i = a.indexOf(it); if (i >= 0) { a[i] = null; this.save(); return true; } } return false; } };

  // ---------------------------------------------------------- camp props (called by LW.Game when a camp is entered)
  // Loom sprite: an iron crucible with two wax wicks, teal graft-light inside
  LW.Sprites.reg('prop_loom', { r: .5, pal: { k: '#160f1e', i: '#3a3448', I: '#5c5270', d: '#241d30', g: '#5ec8b8', G: '#c8fff0', w: '#e8dcc0', W: '#a89878', f: '#ff9a38', F: '#fff0b0' }, frames: [[
    '....F........F....',
    '...fFf......fFf...',
    '...fFf......fFf...',
    '....f........f....',
    '...kwk......kwk...',
    '...kwk......kwk...',
    '...kWk......kWk...',
    '.kkkWkkkkkkkkWkkk.',
    'kIIIIIIIIIIIIIIIik',
    'kIgGGgggGgggggGgik',
    'kIiggGgggggGggiiik',
    '.kIIiiiiiiiiiiiik.',
    '.kIiiiiiiiiiiiidk.',
    '.kIiiiiIIiiiiiidk.',
    '..kIiiiiiiiiiidk..',
    '..kIiiiiiiiiiidk..',
    '...kIiiiiiiiddk...',
    '...kkiddddddkk....',
    '....kdk....kdk....',
    '...kddk....kddk...',
    '...kkkk....kkkk...'.padEnd(18, '.'),
  ]] });
  LW.Camp = {
    // fixed spots for the town services, worked out once per camp layout: the rune gate, stash and loom sit on a ring around the
    // fire (~4.5 tiles out, 120 degrees apart) and at least 4 tiles from each other and from the NPCs, so their 1.6-tile use
    // ranges never overlap. Deterministic: same camp, same spots every visit.
    spots(Z) { if (Z._campSpots) return Z._campSpots; const c = Z.fire || Z.entry, g = G(), npcs = Z.npcSpots || [], out = [];
      const ok = (x, y) => !Z.blocked(x, y, .9) && Math.hypot(x - Z.entry.x, y - Z.entry.y) > 2 && Math.hypot(x - Z.exit.x, y - Z.exit.y) > 2 && Math.hypot(x - c.x, y - c.y) > 2.2
        && npcs.every(n => Math.hypot(x - n.x, y - n.y) > 2.6) && out.every(o => Math.hypot(x - o.x, y - o.y) > 4);
      const a0 = Math.atan2(Z.exit.y - c.y, Z.exit.x - c.x) + Math.PI / 3;   // first spot a little off the line toward the exit
      for (let k = 0; k < 3; k++) { let at = null;
        for (const R of [4.5, 5.5, 3.6, 6.5, 7.5]) { for (let j = 0; j < 12 && !at; j++) { const a = a0 + k * 2.094 + (j & 1 ? 1 : -1) * Math.ceil(j / 2) * .26, x = c.x + Math.cos(a) * R, y = c.y + Math.sin(a) * R; if (ok(x, y)) at = { x, y }; } if (at) break; }
        if (!at) { for (let t = 0; t < 400 && !at; t++) { const q = Z.randomFloor(LW.RNG(t * 31 + k)); if (ok(q.x, q.y)) at = q; } }   // seeded, so still the same every visit
        out.push(at || Z.randomFloor(LW.RNG(k + 1))); }
      return (Z._campSpots = { gate: out[0], stash: out[1], loom: out[2] }); },
    place(Z) { const g = G(); g.stashAt = null; g.loomAt = null; const S = LW.Camp.spots(Z);
      g.stashAt = { x: S.stash.x, y: S.stash.y }; LW.World.addProp({ spr: 'prop_chest', x: S.stash.x, y: S.stash.y, r: .35, dyn: true, light: ['#ffc870', 26, .35] });
      if (LW.Maps.unlocked()) { const l = S.loom; g.loomAt = { x: l.x, y: l.y }; LW.World.addProp({ spr: 'prop_loom', x: l.x, y: l.y, r: .5, dyn: true, light: ['#7fe0d0', 40, .55] }); } },
    interact(consider) { const g = G();
      if (g.stashAt) consider(g.stashAt.x, g.stashAt.y, { label: LW.t('stash.use'), fn: () => UI.open('stash') });
      if (g.loomAt) consider(g.loomAt.x, g.loomAt.y, { label: LW.t('loom.use'), fn: () => UI.open('loom') }); } };

  // ---------------------------------------------------------- stash screen
  UI.register('stash', {
    open() { this.tab = this.tab || 0; this.sel = null; St.get(); },
    close() { this.sel = null; St.save(); LW.Game.save(); },
    update() { if (LW.pressed.Escape) { if (this.sel) this.sel = null; else UI.close(); } },
    arr(w) { return w.bag ? P().bag : St.tab(w.tab); },
    held() { const s = this.sel; return s ? this.arr(s)[s.i] : null; },
    // right click: quick move between the satchel and the stash
    quick(w) { const p = P(), a = this.arr(w), it = a[w.i]; if (!it) return;
      if (w.bag) { if (St.put(it, this.tab)) { a[w.i] = null; LW.snd('pick'); } else { LW.Game.toast(LW.t('stash.full'), U.red); LW.snd('deny'); } }
      else { const b = LW.Game.bagFree(); if (b < 0) { LW.Game.toast(LW.t('msg.bagFull'), U.red); LW.snd('deny'); return; } p.bag[b] = it; a[w.i] = null; St.save(); LW.snd('pick'); }
      this.sel = null; },
    click(w) { const a = this.arr(w), it = a[w.i];
      if (!this.sel) { if (it) { this.sel = w; LW.snd('ui'); } return; }
      const s = this.sel, sa = this.arr(s), h = sa[s.i]; if (s.bag === w.bag && s.tab === w.tab && s.i === w.i) { this.sel = null; return; }
      sa[s.i] = it || null; a[w.i] = h; this.sel = null; St.save(); LW.snd('pick'); },
    draw(ctx) { const p = P(), x0 = 4, y0 = 6; UI.dim(ctx); LW.panel(ctx, x0, y0, 472, 258, LW.t('stash.title')); let hover = null;
      // tabs
      for (let t = 0; t < TABS; t++) { const x = 12 + t * 46, on = this.tab === t; if (UI.btn(ctx, x, 16, 44, 14, LW.t(t === MAPTAB ? 'stash.mapTab' : 'stash.tab', { n: t }))) { this.tab = t; LW.snd('ui'); }
        if (on) LW.frame(ctx, x, 16, 44, 14, U.goldHi); }
      const tab = St.tab(this.tab), sx = 12, sy = 34;
      for (let i = 0; i < N; i++) { const x = sx + (i % COLS) * CELL, y = sy + ((i / COLS) | 0) * CELL, sel = this.sel && !this.sel.bag && this.sel.tab === this.tab && this.sel.i === i;
        if (UI.itemCell(ctx, tab[i], x, y, CELL - 1, sel)) { const w = { tab: this.tab, i }; if (tab[i] && !sel) hover = tab[i]; if (M.click[0]) this.click(w); else if (M.click[2]) { if (this.sel) this.sel = null; else this.quick(w); } } }
      const used = tab.filter(Boolean).length; LW.tx(ctx, LW.t('stash.count', { n: used, m: N }), sx + COLS * CELL, 20, U.dim, 1, 2);
      // satchel
      const bx = 252, by = 34; LW.tx(ctx, LW.t('ui.inv.title'), bx, 26, U.dim);
      for (let i = 0; i < 40; i++) { const x = bx + (i % 8) * CELL, y = by + ((i / 8) | 0) * CELL, sel = this.sel && this.sel.bag && this.sel.i === i;
        if (UI.itemCell(ctx, p.bag[i], x, y, CELL - 1, sel)) { const w = { bag: 1, i }; if (p.bag[i] && !sel) hover = p.bag[i]; if (M.click[0]) this.click(w); else if (M.click[2]) { if (this.sel) this.sel = null; else this.quick(w); } } }
      if (UI.btn(ctx, bx, 132, 74, 15, LW.t('stash.storeMaps'))) { let n = 0; p.bag.forEach((it, i) => { if (it && it.map && St.put(it, MAPTAB)) { p.bag[i] = null; n++; } }); if (n) LW.snd('pick'); this.sel = null; }
      if (UI.btn(ctx, bx + 78, 132, 74, 15, LW.t('ui.inv.sort'))) { LW.Game.sortBag(); this.sel = null; LW.snd('ui'); }
      LW.wrap(LW.t('stash.help'), 38).forEach((s, i) => LW.tx(ctx, s, bx, 154 + i * 7, '#6a5e78'));
      const h = this.held(); if (h) { const ic = LW.Items.icon(h); ctx.globalAlpha = .85; ctx.drawImage(ic, Math.round(M.x - ic.width / 2), Math.round(M.y - ic.height / 2)); ctx.globalAlpha = 1; }
      if (hover) UI.itemTip(ctx, hover, M.x, M.y, true);
      if (UI.btn(ctx, 446, 244, 24, 14, 'X')) UI.close(); } });

  // ---------------------------------------------------------- grafting loom screen
  UI.register('loom', {
    open() { this.a = null; this.b = null; this.res = null; this.msg = ''; this.msgT = 0; },
    update(dt) { this.msgT -= dt; if (LW.pressed.Escape) UI.close(); },
    say(m, ok) { this.msg = m; this.msgOk = ok; this.msgT = 3; },
    pick(it) { this.res = null; if (this.a === it) { this.a = null; return; } if (this.b === it) { this.b = null; return; } if (!this.a) this.a = it; else if (!this.b) this.b = it; else this.b = it; LW.snd('ui'); },
    graft() { const p = P(), I = LW.Items, why = I.graftWhy(this.a, this.b), c = I.graftCost(p.lvl);
      if (why) { this.say(LW.t('loom.why.' + why)); LW.snd('deny'); return; }
      if ((p.cur[c.cur] || 0) < c.n || p.gold < c.gold) { this.say(LW.t('loom.poor')); LW.snd('deny'); return; }
      const ia = p.bag.indexOf(this.a), ib = p.bag.indexOf(this.b); if (ia < 0 || ib < 0) { this.a = this.b = null; return; }
      const r = I.graft(this.a, this.b); p.cur[c.cur] -= c.n; p.gold -= c.gold; LW.Run && LW.Run.cur('used', c.cur, c.n, { what: 'graft', target: this.a.base || null }); p.bag[ib] = null; p.bag[ia] = r.child;
      this.res = r; this.a = this.b = null; LW.snd('craft'); LW.snd('rare'); LW.Game.save();
      this.say(LW.t(r.mutated ? 'loom.mutated' : r.wild ? 'loom.wild' : 'loom.done'), true); },
    draw(ctx) { const p = P(), I = LW.Items, x0 = 4, y0 = 6; UI.dim(ctx); LW.panel(ctx, x0, y0, 472, 258, LW.t('loom.title')); let hover = null;
      // satchel: eligible items lit, others dimmed
      LW.tx(ctx, LW.t('ui.inv.title'), 12, 16, U.dim);
      for (let i = 0; i < 40; i++) { const it = p.bag[i], x = 12 + (i % 8) * CELL, y = 24 + ((i / 8) | 0) * CELL, on = it === this.a || it === this.b, ok = it && !it.map && !it.uq && (it.rar === 1 || it.rar === 2) && (!this.a || this.a === it || !I.graftWhy(it, this.a));
        if (UI.itemCell(ctx, it, x, y, CELL - 1, on)) { if (it) hover = it; if (it && M.click[0]) { if (ok) this.pick(it); else LW.snd('deny'); } }
        if (it && !ok && !on) { ctx.globalAlpha = .65; LW.R(x, y, CELL - 1, CELL - 1, '#05040a'); ctx.globalAlpha = 1; } }
      LW.wrap(LW.t('loom.help'), 38).forEach((s, i) => LW.tx(ctx, s, 12, 124 + i * 7, '#6a5e78'));
      // parents -> child (after a graft the consumed parents stay on show, greyed, so you can read what each gave)
      const R = this.res, par = R && !this.a && !this.b ? R.parents : [this.a, this.b], cx = 176, cy = 30; LW.tx(ctx, LW.t('loom.parents'), cx, 16, U.dim);
      par.forEach((it, k) => { const x = cx + k * 30; if (UI.itemCell(ctx, it, x, cy, 24, false) && it) { hover = it; if (M.click[0] && !R) this.pick(it); }
        if (it && R && par === R.parents) { ctx.globalAlpha = .55; LW.R(x, cy, 24, 24, '#05040a'); ctx.globalAlpha = 1; }
        if (it) LW.tx(ctx, 'AB'[k], x + 1, cy + 1, U.goldHi); });
      LW.tx(ctx, '+', cx + 27, cy + 9, U.text, 1, 1); LW.tx(ctx, '=', cx + 66, cy + 9, U.text, 1, 1);
      const ch = R && R.child; if (UI.itemCell(ctx, ch, cx + 74, cy, 24, false) && ch) hover = ch;
      if (ch) { const n = { a: 0, b: 0 }; for (const e of R.pool) if (e.took) n[e.from === 'ab' ? (e.a === e.src.a ? 'a' : 'b') : e.from]++;
        LW.tx(ctx, LW.t('loom.sum', { n: ch.aff.length, a: n.a, b: n.b, w: R.wild ? LW.t('loom.sumWild') : '' }), cx + 104, cy + 4, U.text);
        LW.tx(ctx, LW.t('loom.hoverKid'), cx + 104, cy + 13, '#6a5e78'); }
      const why = I.graftWhy(this.a, this.b);
      if (!why || R && par === R.parents) this.cols(ctx, par[0], par[1], R && par === R.parents ? R : null, cx);
      else if (this.a || this.b) LW.wrap(LW.t('loom.why.' + why), 36).forEach((s, i) => LW.tx(ctx, s, cx, 70 + i * 7, U.red));
      // cost + button
      const c = I.graftCost(p.lvl), have = p.cur[c.cur] || 0, can = !why && have >= c.n && p.gold >= c.gold, ic = I.curIcon(c.cur);
      LW.tx(ctx, LW.t('loom.cost'), cx, 208, U.dim); if (ic) ctx.drawImage(ic, cx, 214);
      LW.tx(ctx, c.n + ' ' + LW.t('cur.' + c.cur + '.name') + ' (' + have + ')', cx + 16, 218, have >= c.n ? U.text : U.red); LW.tx(ctx, c.gold + ' ' + LW.t('ui.inv.gold'), cx + 16, 226, p.gold >= c.gold ? U.goldHi : U.red);
      if (UI.btn(ctx, cx, 236, 100, 16, LW.t('loom.go'), !can)) this.graft();
      if (this.msgT > 0) LW.tx(ctx, this.msg, cx + 106, 244, this.msgOk ? U.green : U.red);
      if (hover) UI.itemTip(ctx, hover, M.x, M.y, true);
      if (UI.btn(ctx, 446, 244, 24, 14, 'X')) UI.close(); },
    // one column per parent: every affix it carries and its fate. Before grafting: the odds it carries over (gold = both parents carry
    // that group: 90% the group comes over, then a coin flip for whose roll, so each line reads 45%; '!' marks the worse roll). After (res given): kept lines lit green, lost ones struck through.
    cols(ctx, a, b, res, cx) { const I = LW.Items, W = 146, y0 = 64, pool = res ? res.pool : I.graftPool(a, b);
      const cut = (s, n) => s.length > n ? s.slice(0, n - 1) + '.' : s; let yMax = y0;
      [a, b].forEach((it, k) => { const tag = 'ab'[k], x = cx + k * (W + 2); let y = y0;
        LW.tx(ctx, 'AB'[k] + ' ' + cut(I.name(it), 33), x, y, U.rar[it.rar]); y += 8;
        const bl = cut(LW.t('loom.base', { b: I.baseName(it) }), 30), bLost = res && res.base !== tag; LW.tx(ctx, bl, x + 4, y, !res ? U.text : bLost ? '#806c70' : U.green);
        if (bLost) LW.R(x + 4, y + 2, LW.textW(bl), 1, '#c05048'); if (!res) LW.tx(ctx, '50%', x + W - 4, y, U.dim, 1, 2); y += 8;
        for (const af of [...it.aff].sort((m, n) => (m.kind > n.kind ? 1 : -1))) { const e = pool.find(q => q.src[tag] === af); if (!e) continue;
          const mine = res ? e.a === af : e.a === af || !e.src[tag === 'a' ? 'b' : 'a']; let col = U.blue, t = '', tc = U.dim, strike = false;
          if (!res) { t = Math.round(100 * (e.both ? I.GRAFT.both / 2 : I.GRAFT.inherit)) + '%'; tc = e.both ? U.goldHi : U.dim; if (e.both && !mine) t += '!'; }
          else if (e.took && mine) { col = U.green; if (e.kid && e.kid === res.mutated) { t = LW.t('loom.tag.mutated'); tc = U.goldHi; } }
          else { col = '#806c70'; strike = true; }
          if (t) LW.tx(ctx, t, x + W - 4, y, tc, 1, 2);
          LW.wrap(LW.statLine(af.stat, af.v), ((W - 14 - (t ? LW.textW(t) : 0)) / 4) | 0).forEach((line, i) => { LW.tx(ctx, line, x + 6 + (i ? 4 : 0), y, col);
            if (strike) LW.R(x + 6 + (i ? 4 : 0), y + 2, LW.textW(line), 1, '#c05048'); y += 7; }); y += 1; }
        yMax = Math.max(yMax, y); });
      LW.R(cx + W, y0 - 2, 1, yMax - y0 + 2, U.goldLo);
      let y = yMax + 4;
      if (res) { if (res.mutated) { LW.tx(ctx, LW.t('loom.mutLine', { s: LW.statLine(res.mutated.stat, res.mutated.v) }), cx, y, U.goldHi); y += 7; }
        if (res.wild) { LW.tx(ctx, LW.t('loom.wildLine', { s: LW.statLine(res.wild.stat, res.wild.v) }), cx, y, U.green); y += 7; } }
      else LW.wrap(LW.t('loom.odds', { m: Math.round(I.GRAFT.mutate * 100), w: Math.round(I.GRAFT.wild * 100), n: I.GRAFT.min }), 72).forEach(s => { LW.tx(ctx, s, cx, y, U.dim); y += 7; }); } });
})();
