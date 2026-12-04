'use strict';
// ============================================================ Online co-op screens (logic: js/net.js)
//   online   from the title: pick a witch, then Host (play, and open a room at once) or Join (type the 4-letter code).
//            Empty slots can make a new witch right here (LW.Game.create), so nobody has to start a single-player game first.
//   netwait  looking for the room / why it failed
// The pause menu's online buttons are drawn by LW.UI.netPause (called from the pause screen in js/ui/ui.js).
(function () {
  const UI = LW.UI, W = LW.W, VH = LW.VH, U = LW.UIC, N = LW.Net;
  const zoneName = id => LW.has('zone.' + id + '.name') ? LW.t('zone.' + id + '.name') : id;

  UI.register('online', {
    open() { this.L = LW.Store.list(); this.join = null; this.naming = null; LW.typing = false; },
    update() { const j = this.join, nm = this.naming;
      if (nm) { LW.typing = true; for (const k of LW.typed) { if (k === 'Backspace') nm.name = nm.name.slice(0, -1); else if (k === 'Enter') { this.make(); return; } else if (nm.name.length < 14 && /^[a-zA-Z0-9 '\-]$/.test(k)) nm.name += k.toUpperCase(); }
        if (LW.pressed.Escape) { this.naming = null; LW.typing = false; } return; }
      if (j) { LW.typing = true; for (const k of LW.typed) { if (k === 'Backspace') j.code = j.code.slice(0, -1); else if (k === 'Enter') { this.go(); return; } else j.code = N.clean(j.code + k); }
        if (LW.pressed.Escape) { this.join = null; LW.typing = false; } return; }
      if (LW.pressed.Escape) UI.open('title'); },
    make() { const nm = this.naming; if (!nm) return; const name = nm.name.trim().replace(/\s+/g, ' '); this.naming = null; LW.typing = false;
      LW.Game.create(nm.slot, nm.hc, name || LW.t('ui.chars.defName')); this.L = LW.Store.list(); LW.snd('pick'); },
    go() { const j = this.join; if (!j || j.code.length !== 4) { LW.snd('deny'); return; } this.join = null; LW.typing = false; if (N.join(j.code, j.slot)) UI.open('netwait'); else UI.open('netwait'); },
    draw(ctx) { ctx.fillStyle = '#07050c'; ctx.fillRect(0, 0, W, VH); const rh = 40, x = 50, w = W - 100, y0 = 30;
      const empty = s => !s || !s.p || !s.prog;
      const rows = this.L.map((s, i) => ({ s, i })).filter(r => LW.Game.playable(r.s) || empty(r.s));
      LW.panel(ctx, x - 8, y0 - 20, w + 16, Math.max(1, rows.length) * rh + 54, LW.t('net.title'));
      LW.txs(LW.t('net.pick'), W / 2, y0 - 4, U.dim, 1, 1);
      if (!rows.length) LW.txs(LW.t('ui.chars.empty', { n: 1 }), W / 2, y0 + 16, U.dim, 1, 1);
      rows.forEach(({ s, i }, k) => { const y = y0 + 8 + k * rh;
        LW.R(x, y, w, rh - 4, '#120c1a'); LW.frame(ctx, x, y, w, rh - 4, U.goldLo);
        // an empty slot: make a new witch here (same name box as the Lanterns screen)
        if (empty(s)) { const nm = this.naming && this.naming.slot === i ? this.naming : null;
          if (nm) { const bx = x + 8, by = y + 18, bw = w - 196; LW.tx(ctx, LW.t(nm.hc ? 'ui.chars.nameHc' : 'ui.chars.name'), bx, y + 6, U.goldHi);
            LW.R(bx, by, bw, 12, '#1c1428'); LW.frame(ctx, bx, by, bw, 12, U.goldHi); LW.tx(ctx, nm.name + (Math.floor(UI.t * 2) & 1 ? '_' : ''), bx + 4, by + 3, U.text);
            if (UI.btn(ctx, x + w - 172, y + 10, 80, 16, LW.t('ui.chars.begin'))) this.make();
            if (UI.btn(ctx, x + w - 86, y + 10, 80, 16, LW.t('net.back'))) { this.naming = null; LW.typing = false; }
            return; }
          LW.tx(ctx, LW.t('ui.chars.empty', { n: i + 1 }), x + 8, y + 14, U.dim);
          if (!this.join && UI.btn(ctx, x + w - 172, y + 10, 80, 16, LW.t('ui.chars.new'))) this.naming = { slot: i, hc: false, name: '' };
          if (!this.join && UI.btn(ctx, x + w - 86, y + 10, 80, 16, LW.t('ui.chars.newHc'))) this.naming = { slot: i, hc: true, name: '' };
          return; }
        const pr = s.prog, j = this.join && this.join.slot === i ? this.join : null;
        LW.tx(ctx, LW.t('ui.chars.row', { n: i + 1, name: pr.name || LW.t('ui.chars.defName'), lvl: s.p.lvl }) + (pr.hc ? '  ' + LW.t('ui.chars.hc') : ''), x + 8, y + 7, pr.hc ? U.red : U.goldHi);
        if (j) { const bx = x + 8, by = y + 18, bw = 90; LW.tx(ctx, LW.t('net.code'), bx + bw + 8, by + 3, U.dim);
          LW.R(bx, by, bw, 12, '#1c1428'); LW.frame(ctx, bx, by, bw, 12, U.goldHi); LW.tx(ctx, j.code.split('').join(' ') + (Math.floor(UI.t * 2) & 1 ? '_' : ''), bx + 4, by + 3, U.text);
          if (UI.btn(ctx, x + w - 172, y + 10, 80, 16, LW.t('net.connect'), j.code.length !== 4)) this.go();
          if (UI.btn(ctx, x + w - 86, y + 10, 80, 16, LW.t('net.back'))) { this.join = null; LW.typing = false; }
          return; }
        LW.tx(ctx, zoneName(pr.zone), x + 8, y + 19, U.text);
        if (!this.naming && UI.btn(ctx, x + w - 172, y + 10, 80, 16, LW.t('net.host'))) { LW.Game.start(true, i); N.openHost(); }
        if (!this.naming && UI.btn(ctx, x + w - 86, y + 10, 80, 16, LW.t('net.join'))) this.join = { slot: i, code: '' }; });
      const by = y0 + 8 + Math.max(1, rows.length) * rh + 4;
      if (UI.btn(ctx, W / 2 - 50, by, 100, 16, LW.t('net.back'))) UI.open('title'); }
  });

  UI.register('netwait', {
    open() { this.code = N.code; },
    update() { if (LW.pressed.Escape) this.back(); },
    back() { N.leave(true); N.status = null; UI.open('online'); },
    draw(ctx) { ctx.fillStyle = '#07050c'; ctx.fillRect(0, 0, W, VH); const t = UI.t, err = N.status === 'err' || (!N.open && N.err);
      LW.panel(ctx, W / 2 - 150, VH / 2 - 50, 300, 100, LW.t('net.title'));
      if (err) { const lines = LW.wrap(LW.t('net.err.' + (N.err || 'notFound'), { code: this.code || '' }), 46); lines.forEach((l, i) => LW.txs(l, W / 2, VH / 2 - 26 + i * 10, U.red, 1, 1)); }
      else { LW.txs(LW.t('net.finding', { code: this.code || N.code || '' }) + '.'.repeat(Math.floor(t * 2) % 3), W / 2, VH / 2 - 22, U.goldHi, 1, 1);
        LW.txs(LW.t('net.findHint'), W / 2, VH / 2 - 8, U.dim, 1, 1); }
      if (UI.btn(ctx, W / 2 - 50, VH / 2 + 22, 100, 16, LW.t('net.back'))) this.back(); }
  });

  // the online part of the pause menu: open a room / show its code / close it (host) or leave (guest). Returns the height used.
  UI.netPause = (ctx, x, y) => {
    if (!N.open) { if (UI.btn(ctx, x, y, 110, 16, LW.t('net.pause.open'))) N.openHost(); return 20; }
    if (N.host) { LW.txs(LW.t('net.pause.code', { code: N.code }), x + 55, y + 2, U.goldHi, 1, 1); LW.txs(LW.t('net.pause.share'), x + 55, y + 11, U.dim, 1, 1);
      if (UI.btn(ctx, x, y + 20, 110, 16, LW.t('net.pause.close'))) N.leave(); return 40; }
    LW.txs(LW.t('net.pause.guest', { code: N.code }), x + 55, y + 2, U.dim, 1, 1);
    if (UI.btn(ctx, x, y + 11, 110, 16, LW.t('net.pause.leave'))) { N.leave(); UI.close(true); } return 31; };
})();
