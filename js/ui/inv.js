'use strict';
// ============================================================ Satchel (inventory + paper doll + character sheet + reagent belt) and Bram's vendor screen.
// Click = select / use armed reagent, right click = quick action (equip / unequip / buy / sell). Armed reagent stays armed.
(function () {
  const UI = LW.UI, W = LW.W, VH = LW.VH, U = LW.UIC, M = LW.mouse, D = LW.ITEMDATA;
  const G = () => LW.G, P = () => LW.G.p;
  const DOLL = { ring: [0, 0], hat: [1, 0], amulet: [2, 0], weapon: [0, 1], robe: [1, 1], lantern: [2, 1], gloves: [0, 2], boots: [1, 2] };
  const CELL = 19;

  // item tooltip with an optional comparison to what is equipped in that slot
  // Comparison only while Shift is held: +/- stat changes go into the main box, the equipped item(s) stack beside it on the side away from the cursor.
  const shiftHeld = () => !!(LW.K.ShiftLeft || LW.K.ShiftRight), altHeld = () => !!(LW.K.AltLeft || LW.K.AltRight);
  const fits = (it, slot) => it.slot === slot && LW.Items.canWear(it, LW.G.p.lvl);
  // stat changes if `it` replaced `old`: [{t, c}]
  // '+x% to all Resistances' is split into the four element resists first, so +8 all vs +10 shadow reads +8 fire/cold/light, -2 shadow
  // (and collapses back into one 'all' line when the four come out equal)
  const RES = ['resFire', 'resCold', 'resLight', 'resShadow'];
  const splitRes = s => { if (!s.resAll) return s; s = Object.assign({}, s); for (const r of RES) s[r] = (s[r] || 0) + s.resAll; delete s.resAll; return s; };
  UI.statDiff = (it, old) => { let a = LW.Items.stats(it), b = LW.Items.stats(old); const out = [];
    if (a.resAll || b.resAll) { a = splitRes(a); b = splitRes(b); const d = RES.map(r => (a[r] || 0) - (b[r] || 0));
      if (d.every(v => Math.abs(v - d[0]) < 1e-6) && Math.abs(d[0]) > 1e-6) { a = Object.assign({}, a, { resAll: d[0] }); b = Object.assign({}, b, { resAll: 0 }); for (const r of RES) { delete a[r]; delete b[r]; } } }
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (k.startsWith('ks_')) { if (a[k] && !b[k]) out.push({ t: '+ ' + LW.t('stat.' + k), c: U.green }); else if (!a[k] && b[k]) out.push({ t: '- ' + LW.t('stat.' + k), c: U.red }); continue; }
      const d = (a[k] || 0) - (b[k] || 0); if (Math.abs(d) < 1e-6) continue; out.push({ t: LW.statLine(k, d), c: d > 0 ? U.green : U.red }); }
    return out.length ? out : [{ t: LW.t('ui.inv.same'), c: U.dim }]; };
  // top: lines put above the item's own (the chat's item links put the item's picture there)
  UI.itemTip = (ctx, it, x, y, cmp, extra, top) => { if (LW.Chat) LW.Chat.offer(it, x, y); const p = P(), adv = altHeld(), L = LW.Items.tooltip(it, adv); if (extra) L.push(...extra); if (top) L.unshift(...top);
    const worn = Object.values(p.equip).includes(it), eqs = cmp && !worn ? [it.slot].map(s => p.equip[s]).filter(e => e && e !== it) : [], sh = eqs.length && shiftHeld();
    const hint = [eqs.length && !sh && LW.t('ui.inv.shiftCmp'), !adv && (it.aff.length || it.mods) && LW.t('itemUi.altHint')].filter(Boolean); if (hint.length) L.push({ t: hint.join('   '), c: U.dim });
    if (sh) for (const e of eqs) { L.push({ t: '-', sep: 1 }, { t: LW.t('ui.inv.vs', { name: LW.Items.name(e) }), c: U.dim }); L.push(...UI.statDiff(it, e)); }
    const r = UI.tip(ctx, L, x, y); if (!sh || !r) return r;
    const boxes = eqs.map(e => [{ t: LW.t('ui.inv.compare'), c: U.dim }].concat(LW.Items.tooltip(e, adv))), wMax = Math.max(...boxes.map(b => UI.tipSize(b).w));
    const right = r.x >= x; let X = right ? r.x + r.w + 4 : r.x - wMax - 4;          // beside the main box, away from the cursor
    if (X < 2 || X + wMax > W - 2) X = right ? x - wMax - 12 : x + 12;               // no room: other side of the cursor
    let Y = r.y; for (const b of boxes) { const q = UI.tipAt(ctx, b, X, Y); Y = q.y + q.h + 3; }
    return r; };
  // a grid of items; returns {hover index, cell rect}
  function grid(ctx, items, x0, y0, cols, n, sel) { let hv = -1; for (let i = 0; i < n; i++) { const x = x0 + (i % cols) * CELL, y = y0 + ((i / cols) | 0) * CELL; if (UI.itemCell(ctx, items[i], x, y, CELL - 1, sel === i)) hv = i; } return hv; }
  UI.grid = grid;
  const fmtN = v => v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + 'M' : v >= 1e4 ? (v / 1e3).toFixed(v >= 1e5 ? 0 : 1) + 'k' : String(Math.round(v));
  function drawSheet(ctx, x, y) { const p = P(), st = p.st, sk = LW.SKILLS[p.bar[0]], g = G(), lines = [];
    const L = LW.Game.zoneLvl(g.zone || { lvl: p.lvl }), hit = LW.Bal.mDmg(L), dr = Math.round(100 * (1 - LW.Bal.mitigate(hit, 'phys', Object.assign({}, st, { taken: 1 })) / hit));
    const S = (k, v) => lines.push([LW.t('ui.sheet.' + k), v]);
    S('life', st.maxLife); S('mana', st.maxMana); if (st.maxWard) S('ward', st.maxWard); S('armour', st.armour + '  (' + dr + '%)');
    S('res', ['fire', 'cold', 'light', 'shadow'].map(e => [String(st.res[e]), U.elem[e]]));   // each number in its element's colour
    S('crit', Math.round(st.critChance) + '% x' + (st.critMulti / 100).toFixed(1)); if (sk) S('cast', (st.castMult / (sk.cast || LW.Bal.PRIMARY_CAST)).toFixed(1));
    S('move', Math.round(st.moveSpeed / LW.Bal.BASE.moveSpeed * 100) + '%'); S('regen', [[st.lifeRegen.toFixed(1), '#ff6a5a'], [st.manaRegen.toFixed(1), U.blue]]);
    lines.forEach((l, i) => { LW.tx(ctx, l[0], x, y + i * 8, U.dim);
      if (Array.isArray(l[1])) { let rx = x + 108; for (let j = l[1].length - 1; j >= 0; j--) { const [t, c] = l[1][j]; LW.tx(ctx, t, rx, y + i * 8, c, 1, 2); rx -= t.length * 4; if (j) { LW.tx(ctx, '/', rx, y + i * 8, '#5a5068', 1, 2); rx -= 4; } } }
      else LW.tx(ctx, String(l[1]), x + 108, y + i * 8, U.text, 1, 2); }); }

  // ---------------------------------------------------------- satchel
  UI.register('inv', {
    // this.sel = the picked-up item's home ({eq} or {bag}); it stays there until placed, so nothing can be lost
    open() { this.sel = null; this.drag = null; this.msg = ''; this.msgT = 0; this.q = this.q || ''; this.focus = false; },
    close() { this.armed = null; this.sel = null; this.focus = false; LW.typing = false; },
    update(dt) { this.msgT -= dt;
      // search box: '/' or click focuses it, typing filters the bag, Enter / Escape leaves it
      if (!this.focus && LW.typed.includes('/')) { this.focus = true; LW.typed.length = 0; }
      LW.typing = this.focus;
      if (this.focus) { for (const k of LW.typed) { if (k === 'Backspace') this.q = this.q.slice(0, -1); else if (k === 'Enter') this.focus = false; else if (this.q.length < 20) this.q += k; }
        if (LW.pressed.Escape) { this.focus = false; delete LW.pressed.Escape; } LW.typing = this.focus; return; }
      if (LW.pressed.Escape) { if (this.sel) this.sel = null; else UI.close(); } },
    // does an item match the search? (name, base, slot and every tooltip line)
    hit(it, q) { if (!it) return false; const txt = LW.Items.tooltip(it, true).map(l => l.t).concat(LW.Items.name(it)).join(' ').toLowerCase(); return q.split(/\s+/).every(w => txt.includes(w)); },
    held() { const p = P(), s = this.sel; return s ? (s.eq ? p.equip[s.eq] : p.bag[s.bag]) : null; },
    same(a, b) { return !!a && !!b && a.eq === b.eq && a.bag === b.bag; },
    // click on a cell: craft with armed reagent, pick up, or place the held item
    clickCell(t, it) { if (this.armed && it && !this.sel) { this.craft(it); return; }
      if (!this.sel) { if (it) { this.sel = t; this.drag = t; LW.snd('ui'); } return; }
      if (this.same(this.sel, t)) { this.sel = null; return; }
      this.place(t); },
    place(t) { const p = P(), s = this.sel, h = this.held(); if (!h) { this.sel = null; return; }
      const deny = () => LW.snd('deny');
      if (t.eq) { if (!fits(h, t.eq)) return deny();
        if (s.bag !== undefined) LW.Game.equip(s.bag, t.eq);
        else { const o = p.equip[t.eq]; if (o && !fits(o, s.eq)) return deny(); p.equip[t.eq] = h; p.equip[s.eq] = o || null; LW.Game.recalc(); LW.snd('equip'); } }
      else if (s.bag !== undefined) { const o = p.bag[t.bag]; p.bag[t.bag] = h; p.bag[s.bag] = o || null; LW.snd('pick'); }
      else { const o = p.bag[t.bag]; if (o && !fits(o, s.eq)) return deny(); p.bag[t.bag] = h; p.equip[s.eq] = o || null; LW.Game.recalc(); LW.snd('equip'); }
      this.sel = null; },
    draw(ctx) {
      const p = P(), x0 = 4, y0 = 6; UI.dim(ctx); LW.panel(ctx, x0, y0, 472, 258, LW.t('ui.inv.title'));
      let hover = null;
      // paper doll
      const held = this.held(); if (this.sel && !held) this.sel = null; let target = null;
      for (const s in DOLL) { const [c, r] = DOLL[s], x = 16 + c * 24, y = 22 + r * 24, it = p.equip[s], sel = this.sel && this.sel.eq === s;
        if (UI.itemCell(ctx, it, x, y, 20, sel)) { target = { eq: s }; if (it !== held) hover = it; if (!it) UI.tip(ctx, [{ t: LW.t('slot.' + s), c: U.dim }], M.x, M.y);
          if (M.click[0]) this.clickCell(target, it); else if (M.click[2]) { if (this.sel) this.sel = null; else if (it) LW.Game.unequip(s); } }
        if (!it) LW.tx(ctx, LW.t('slot.' + s).slice(0, 3), x + 10, y + 8, '#4a4058', 1, 1);
        if (held && fits(held, s) && !sel) LW.frame(ctx, x, y, 20, 20, U.green);
        if (sel) { ctx.globalAlpha = .6; LW.R(x + 1, y + 1, 18, 18, '#05040a'); ctx.globalAlpha = 1; } }
      drawSheet(ctx, 12, 100);
      // bag
      LW.tx(ctx, LW.t('ui.inv.title'), 130, 16, U.dim);
      const hb = grid(ctx, p.bag, 130, 24, 8, 40, this.sel && this.sel.bag !== undefined ? this.sel.bag : -1);
      // search: box beside the Sort button, non-matching bag cells are dimmed
      const sb = [326, 24, 120, 14], sh = UI.hov(...sb), q = this.q.trim().toLowerCase(); LW.R(...sb, this.focus ? '#1c1428' : '#120c1a'); LW.frame(ctx, ...sb, this.focus ? U.goldHi : sh ? U.gold : U.goldLo);
      if (M.click[0] && !this.sel) this.focus = sh;
      LW.tx(ctx, this.q || this.focus ? this.q + (this.focus && Math.floor(UI.t * 2) & 1 ? '_' : '') : LW.t('ui.inv.search'), sb[0] + 4, sb[1] + 5, this.q || this.focus ? U.text : U.dim);
      if (q) { let n = 0; for (let i = 0; i < 40; i++) { if (this.hit(p.bag[i], q)) { n++; LW.frame(ctx, 130 + (i % 8) * CELL, 24 + ((i / 8) | 0) * CELL, CELL - 1, CELL - 1, U.goldHi); continue; }
          ctx.globalAlpha = .7; LW.R(130 + (i % 8) * CELL, 24 + ((i / 8) | 0) * CELL, CELL - 1, CELL - 1, '#05040a'); ctx.globalAlpha = 1; }
        if (!this.focus) LW.tx(ctx, LW.t('ui.tree.found', { n }), sb[0] + sb[2] - 4, sb[1] + 5, n ? U.goldHi : U.red, 1, 2); }
      if (this.sel && this.sel.bag !== undefined) { const x = 130 + (this.sel.bag % 8) * CELL, y = 24 + ((this.sel.bag / 8) | 0) * CELL; ctx.globalAlpha = .6; LW.R(x + 1, y + 1, CELL - 3, CELL - 3, '#05040a'); ctx.globalAlpha = 1; }
      if (hb >= 0) { const it = p.bag[hb]; target = { bag: hb }; if (it && it !== held) hover = it;
        if (M.click[0]) this.clickCell(target, it); else if (M.click[2]) { if (this.sel) this.sel = null; else if (it) LW.Game.equip(hb); } }
      // drag and drop: releasing over a different cell places the item; releasing on the same cell keeps it held (click mode)
      if (M.up[0] && this.drag) { if (this.sel && target && !this.same(this.drag, target) && this.same(this.drag, this.sel)) this.place(target); this.drag = null; }
      LW.tx(ctx, LW.t('ui.inv.gold') + ': ' + p.gold, 282, 16, U.goldHi, 1, 2);
      if (UI.btn(ctx, 288, 24, 34, 14, LW.t('ui.inv.sort'))) { LW.Game.sortBag(); this.sel = null; this.drag = null; LW.snd('ui'); }
      // reagent belt
      LW.tx(ctx, LW.t('ui.inv.reagents'), 130, 124, U.dim);
      D.curOrder.forEach((id, i) => { const x = 130 + i * 15, y = 132, n = p.cur[id] || 0, arm = this.armed === id, hv = UI.hov(x, y, 14, 18);
        LW.R(x, y, 14, 14, arm ? '#3a5040' : '#140e1c'); LW.frame(ctx, x, y, 14, 14, arm ? '#80f060' : hv ? U.gold : '#3a3048'); const ic = LW.Items.curIcon(id); if (ic) { if (!n) ctx.globalAlpha = .3; ctx.drawImage(ic, x + 1, y + 1); ctx.globalAlpha = 1; }
        LW.tx(ctx, String(n), x + 7, y + 16, n ? U.text : '#4a4058', 1, 1);
        if (hv) { UI.tip(ctx, [{ t: LW.t('cur.' + id + '.name'), c: '#7fe0d0' }, { t: LW.t('cur.' + id + '.desc'), c: U.text }, { t: LW.t('ui.inv.armHint'), c: U.dim }], M.x, M.y); if (M.click[0]) { this.armed = arm || !n ? null : id; LW.snd('ui'); } if (M.click[2]) this.armed = null; } });
      if (this.armed) { LW.tx(ctx, LW.t('ui.inv.armed', { name: LW.t('cur.' + this.armed + '.name') }), 130, 156, '#80f060'); LW.tx(ctx, LW.t('ui.inv.disarm'), 130, 163, U.dim); if (M.click[2] && hb < 0) this.armed = null; }
      if (this.msgT > 0) LW.tx(ctx, this.msg, 130, 172, this.msgOk ? U.green : U.red);
      // selection actions
      const sel = this.sel, it = sel && (sel.eq ? p.equip[sel.eq] : p.bag[sel.bag]);
      if (it) { const bx = 130, by = 184; LW.tx(ctx, LW.Items.name(it), bx, by - 6, U.rar[it.rar]);
        if (sel.bag !== undefined) { if (!it.map && UI.btn(ctx, bx, by + 2, 60, 15, LW.t('ui.inv.equip'))) { LW.Game.equip(sel.bag); this.sel = null; } }
        else if (UI.btn(ctx, bx, by + 2, 60, 15, LW.t('ui.inv.unequip'))) { LW.Game.unequip(sel.eq); this.sel = null; }
        if (this.sel && UI.btn(ctx, bx + 64, by + 2, 60, 15, LW.t('ui.inv.drop'))) { this.dropSel(); } }   // no auto stats box for the held item: wide ones (wands) flipped left over the bag
      // effective HP (averaged over the five elements; per element in the DPS lab), then the spell bar with the DPS lab's numbers under
      // each slot: burst (while the mana lasts) over sustained (once you are out of mana: green = never runs out), each row labelled at
      // its right. Lab analysis is cached and only redone when the build changes.
      const B = UI.buildDps(), fk = UI.fmtK, eh = B.ehp, EL = ['phys', 'fire', 'cold', 'light', 'shadow'];
      if (eh) { const avg = EL.reduce((a, el) => a + eh[el], 0) / EL.length, hits = EL.reduce((a, el) => a + eh[el + 'Hits'], 0) / EL.length, hv = UI.hov(128, 200, 120, 10);
        LW.tx(ctx, LW.t('ui.inv.ehp'), 130, 204, U.dim); LW.tx(ctx, fk(avg), 130 + LW.textW(LW.t('ui.inv.ehp')) + 6, 204, U.text);
        if (hv && !hover && !held) UI.tip(ctx, [{ t: LW.t('ui.inv.ehpTip', { v: fk(avg), n: Math.round(hits * 10) / 10 }), c: U.text }, { t: LW.t('ui.inv.ehpNote'), c: U.dim }], M.x, M.y); }
      for (let i = 0; i < 6; i++) { const x = 130 + i * 36, y = 212, id = p.bar[i], sk = id && LW.SKILLS[id], hv = UI.hov(x, y, 20, 20); UI.slot(ctx, x, y, 20, false, hv);
        LW.tx(ctx, LW.Skills.slotKey(i), x + 26, y + 3, '#5a5068', 1, 1);
        if (!sk) continue; UI.icon(ctx, sk.icon, x + 2, y + 2); if (!LW.Skills.known(id)) { ctx.globalAlpha = .6; LW.R(x + 1, y + 1, 18, 18, '#05040a'); ctx.globalAlpha = 1; }
        const r = B.rows && B.rows[id];
        if (r) { LW.tx(ctx, fk(r.max), x + 10, y + 24, '#ffd890', 1, 1); LW.tx(ctx, fk(r.sustained), x + 10, y + 31, r.sustainable ? '#80f060' : '#ff9a60', 1, 1); }
        else LW.tx(ctx, '-', x + 10, y + 24, '#5a5068', 1, 1);
        if (hv && !hover && !held) UI.tip(ctx, LW.Skills.desc(id).concat(r ? [{ sep: true },
          { t: r.burstT != null ? LW.t('ui.hud.dpsBurstFor', { d: fk(r.max), s: r.burstT }) : LW.t('ui.hud.dpsBurst', { d: fk(r.max) }), c: '#ffd890' },
          { t: LW.t(r.sustainable ? 'ui.hud.dpsSusOk' : 'ui.hud.dpsSus', { d: fk(r.sustained) }), c: r.sustainable ? '#80f060' : '#ff9a60' }, { t: LW.t('ui.inv.dpsNote'), c: U.dim }] : []), M.x, M.y); }
      LW.tx(ctx, LW.t('ui.inv.dpsFull'), 348, 236, '#ffd890'); LW.tx(ctx, LW.t('ui.inv.dpsSus'), 348, 243, '#80f060');
      if (UI.btn(ctx, 380, 249, 60, 13, LW.t('ui.inv.lab'))) UI.open('dpslab', { back: 'inv' });
      if (hover) UI.itemTip(ctx, hover, M.x, M.y, true);
      // the held item follows the cursor
      if (held) { const ic = LW.Items.icon(held); ctx.globalAlpha = .85; ctx.drawImage(ic, Math.round(M.x - ic.width / 2), Math.round(M.y - ic.height / 2)); ctx.globalAlpha = 1; }
      if (UI.btn(ctx, 446, 249, 24, 13, 'X')) UI.close();
    },
    craft(it) { const r = LW.Items.craft(it, this.armed, P().lvl); this.msg = r.msg; this.msgOk = r.ok; this.msgT = 2;
      if (r.ok) { const p = P(); LW.Run && LW.Run.cur('used', this.armed, 1, { what: 'craft', target: it.base || it.slot || null }); p.cur[this.armed]--; if (p.cur[this.armed] <= 0) this.armed = null; LW.Game.recalc(); LW.snd('craft'); C().part(p.x, p.y, 1, 10, C().COL.teal, 1.5, .5); } else LW.snd('deny'); },
    dropSel() { const p = P(), s = this.sel; let it; if (s.eq) { it = p.equip[s.eq]; p.equip[s.eq] = null; LW.Game.recalc(); } else { it = p.bag[s.bag]; p.bag[s.bag] = null; }
      if (it) { C().drop('item', p.x, p.y, it); G().drops[G().drops.length - 1].mine = true; } this.sel = null; LW.snd('pick'); },
  });
  const C = () => LW.Combat;

  // ---------------------------------------------------------- vendor
  UI.register('vendor', {
    open() { this.sel = null; this.msg = ''; this.msgT = 0; if (!G().stock) G().stock = LW.Items.vendorStock(P().lvl); },
    update(dt) { this.msgT -= dt; if (LW.pressed.Escape) UI.close(); },
    say(m, ok) { this.msg = m; this.msgOk = ok; this.msgT = 2; },
    buy(i) { const p = P(), st = G().stock, it = st[i]; if (!it) return; const c = LW.Items.buyPrice(it); if (p.gold < c) { this.say(LW.t('ui.vendor.poor')); LW.snd('deny'); return; } const b = LW.Game.bagFree(); if (b < 0) { this.say(LW.t('msg.bagFull')); LW.snd('deny'); return; }
      p.gold -= c; p.bag[b] = it; st[i] = null; this.sel = null; LW.snd('gold'); },
    sell(i) { LW.Game.sell(i); this.sel = null; },
    draw(ctx) {
      const p = P(), g = G(), x0 = 4, y0 = 6; UI.dim(ctx); LW.panel(ctx, x0, y0, 472, 258, LW.t('ui.vendor.title')); let hover = null, price = null;
      LW.tx(ctx, LW.t('ui.vendor.stock'), 14, 16, U.dim);
      const hs = grid(ctx, g.stock, 14, 24, 7, 14, this.sel && this.sel.st !== undefined ? this.sel.st : -1);
      if (hs >= 0 && g.stock[hs]) { hover = g.stock[hs]; price = LW.Items.buyPrice(hover); if (M.click[0]) this.sel = { st: hs }; if (M.click[2]) this.buy(hs); }
      // reagents for sale
      LW.tx(ctx, LW.t('ui.inv.reagents'), 14, 70, U.dim);
      D.curOrder.forEach((id, i) => { const x = 14 + (i % 5) * 27, y = 78 + ((i / 5) | 0) * 26, pr = LW.Items.curPrice(id, p.lvl), hv = UI.hov(x, y, 25, 24); LW.R(x, y, 25, 24, hv ? '#2c2238' : '#140e1c'); LW.frame(ctx, x, y, 25, 24, hv ? U.gold : '#3a3048'); const ic = LW.Items.curIcon(id); if (ic) ctx.drawImage(ic, x + 7, y + 2);
        LW.tx(ctx, String(pr), x + 13, y + 17, p.gold >= pr ? U.goldHi : U.red, 1, 1);
        if (hv) { UI.tip(ctx, [{ t: LW.t('cur.' + id + '.name'), c: '#7fe0d0' }, { t: LW.t('cur.' + id + '.desc'), c: U.text }, { t: LW.t('ui.vendor.buy') + ': ' + pr, c: U.goldHi }], M.x, M.y);
          if (M.click[0] || M.click[2]) { if (p.gold >= pr) { p.gold -= pr; p.cur[id] = (p.cur[id] || 0) + 1; LW.Run && LW.Run.cur('bought', id, 1, { gold: pr }); LW.snd('gold'); } else { this.say(LW.t('ui.vendor.poor')); LW.snd('deny'); } } } });
      // player bag
      LW.tx(ctx, LW.t('ui.vendor.yours'), 170, 16, U.dim); LW.tx(ctx, LW.t('ui.inv.gold') + ': ' + p.gold, 322, 16, U.goldHi, 1, 2);
      const hb = grid(ctx, p.bag, 170, 24, 8, 40, this.sel && this.sel.bag !== undefined ? this.sel.bag : -1);
      if (hb >= 0 && p.bag[hb]) { hover = p.bag[hb]; price = null; if (M.click[0]) this.sel = { bag: hb }; if (M.click[2]) this.sell(hb); }
      // bulk sell
      ['normal', 'magic', 'rare'].forEach((r, i) => { const rn = (LW.TEXT.rarity || [])[i] || r; if (UI.btn(ctx, 170 + i * 52, 124, 50, 15, LW.t('ui.vendor.sellRar', { rar: rn }))) { let n = 0; p.bag.forEach((it, k) => { if (it && it.rar === i && !it.map) { LW.Game.sell(k); n++; } });   /* maps are never bulk-sold */ if (n) LW.snd('gold'); this.sel = null; } });
      // what you're wearing (look only; hover for the tooltip)
      LW.tx(ctx, LW.t('ui.vendor.worn'), 338, 16, U.dim);
      for (const sl in DOLL) { const [c, r] = DOLL[sl], x = 338 + c * 24, y = 24 + r * 24, it = p.equip[sl];
        if (UI.itemCell(ctx, it, x, y, 20, false) && it) { hover = it; price = null; }
        if (!it) LW.tx(ctx, LW.t('slot.' + sl).slice(0, 3), x + 10, y + 8, '#4a4058', 1, 1); }
      // buy back: the last few things you sold, at the price you got for them
      const sold = g.sold || []; LW.tx(ctx, LW.t('ui.vendor.buyback'), 170, 146, U.dim);
      for (let i = 0; i < 8; i++) { const e = sold[i], x = 170 + i * CELL, y = 154; if (UI.itemCell(ctx, e && e.it, x, y, CELL - 1, false) && e) { hover = e.it; price = e.v;
          if (M.click[0] || M.click[2]) { const why = LW.Game.buyBack(i); if (why) { this.say(why === 'poor' ? LW.t('ui.vendor.poor') : LW.t('msg.bagFull')); LW.snd('deny'); } this.sel = null; } } }
      // selection
      const s = this.sel; if (s) { const it = s.st !== undefined ? g.stock[s.st] : p.bag[s.bag]; if (it) { LW.tx(ctx, LW.Items.name(it), 14, 136, U.rar[it.rar]);
        if (s.st !== undefined) { const c = LW.Items.buyPrice(it); if (UI.btn(ctx, 14, 144, 70, 15, LW.t('ui.vendor.buy') + ' ' + c, p.gold < c)) this.buy(s.st); }
        else if (UI.btn(ctx, 14, 144, 70, 15, LW.t('ui.vendor.sell') + ' ' + LW.Items.value(it))) this.sell(s.bag);
        if (!hover) UI.itemTip(ctx, it, 330, 180, true); } }
      if (this.msgT > 0) LW.tx(ctx, this.msg, 14, 164, this.msgOk ? U.green : U.red);
      LW.wrap(LW.t('ui.vendor.help'), 36).forEach((t, i) => LW.tx(ctx, t, 14, 176 + i * 7, '#6a5e78'));
      LW.wrap(LW.t('ui.vendor.restock'), 36).forEach((t, i) => LW.tx(ctx, t, 14, 206 + i * 7, '#6a5e78'));
      if (hover) UI.itemTip(ctx, hover, M.x, M.y, true, price !== null ? [{ t: LW.t('ui.vendor.buy') + ': ' + price, c: p.gold >= price ? U.goldHi : U.red }] : [{ t: LW.t('ui.inv.worth', { n: LW.Items.value(hover) }), c: U.goldHi }]);
      if (UI.btn(ctx, 446, 249, 24, 13, 'X')) UI.close();
    },
  });
})();
