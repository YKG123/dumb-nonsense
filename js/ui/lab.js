'use strict';
// ============================================================ UI screens: 'dpslab' (LW.DpsLab on the live build) and 'runlog' (LW.Run controls)
(function () {
  const UI = LW.UI, W = LW.W, VH = LW.VH, U = LW.UIC, M = LW.mouse, G = () => LW.G;
  const fmt = v => v == null ? '-' : v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : v >= 1e4 ? Math.round(v / 1e3) + 'K' : v >= 1e3 ? (v / 1e3).toFixed(1) + 'K' : String(Math.round(v));
  const fmtT = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + 'H ' : '') + (h || m ? m + 'M ' : '') + x + 'S'; };
  const name = id => id ? LW.t('skill.' + id + '.name') : LW.t('ui.lab.primOnly');
  const RES = [0, 25, 50], TGT = [1, 3, 6];

  // ---------------------------------------------------------- DPS lab
  UI.register('dpslab', {
    open(a) { this.back = a && a.back; this.o = this.o || { targets: 1, res: 0, moving: false, utility: true, floor: 0 }; this.sel = null; this.run(); },
    run() { const p = G().p, g = G(), b = { lvl: p.lvl, equip: p.equip, tree: p.tree, bar: p.bar, resPen: LW.Game.resPenalty(), extra: g.zone && g.zone.map && g.zone.pstats ? [g.zone.pstats] : [] };
      this.a = LW.DpsLab.analyze(b, Object.assign({ areaLvl: g.zone ? LW.Game.zoneLvl(g.zone) : p.lvl }, this.o));
      if (this.sel == null || !this.a.rows[this.sel]) this.sel = this.a.rows.indexOf(this.a.best); },
    update() { if (LW.pressed.Escape) this.leave(); },
    leave() { if (this.back) UI.open(this.back); else UI.close(); },
    draw(ctx) { UI.dim(ctx); const x = 6, y = 4, w = W - 12, h = VH - 8, a = this.a, o = this.o; LW.panel(ctx, x, y, w, h, LW.t('ui.lab.title'));
      // toggles
      let bx = x + 8; const tog = (label, val, fn, bw = 60) => { if (UI.btn(ctx, bx, y + 13, bw, 13, label + ' ' + val)) { fn(); this.run(); } bx += bw + 4; };
      tog(LW.t('ui.lab.targets'), o.targets, () => o.targets = TGT[(TGT.indexOf(o.targets) + 1) % TGT.length], 62);
      tog(LW.t('ui.lab.res'), o.res + '%', () => o.res = RES[(RES.indexOf(o.res) + 1) % RES.length], 70);
      tog(LW.t('ui.lab.moving'), LW.t(o.moving ? 'ui.opt.on' : 'ui.opt.off'), () => o.moving = !o.moving, 66);
      tog(LW.t('ui.lab.utility'), LW.t(o.utility ? 'ui.opt.on' : 'ui.opt.off'), () => o.utility = !o.utility, 74);
      if (a.st.raw.ks_bloodMagic) tog(LW.t('ui.lab.floor'), Math.round(o.floor * 100) + '%', () => o.floor = o.floor ? 0 : .35, 84);
      // table
      const cols = [[x + 8, 'rot'], [x + 112, 'max'], [x + 150, 'sus'], [x + 196, 'full'], [x + 290, 'pools'], [x + 360, 'net'], [x + 410, 'leech']];
      const ty = y + 32; for (const [cx, k] of cols) LW.tx(ctx, LW.t('ui.lab.col.' + k), cx, ty, U.dim);
      a.rows.forEach((r, i) => { const ry = ty + 9 + i * 10, hv = UI.hov(x + 4, ry - 2, w - 8, 10); if (hv && M.click[0]) this.sel = i;
        if (i === this.sel) LW.R(x + 4, ry - 2, w - 8, 9, '#3a2c48'); else if (hv) LW.R(x + 4, ry - 2, w - 8, 9, '#221a2c');
        const best = r === a.best, c = best ? U.goldHi : U.text, res = r.blood ? LW.t('ui.lab.life') : LW.t('ui.lab.mana');
        LW.tx(ctx, (best ? '* ' : '') + name(r.main), cols[0][0], ry, c);
        LW.tx(ctx, fmt(r.max), cols[1][0], ry, c); LW.tx(ctx, fmt(r.sustained), cols[2][0], ry, r.sustainable ? '#80f060' : '#ff9a60');
        LW.tx(ctx, r.sustainable ? LW.t('ui.lab.never', { r: res }) : LW.t('ui.lab.burst', { s: r.burstT, d: fmt(r.burstDmg) }), cols[3][0], ry, r.sustainable ? '#80f060' : U.text);
        LW.tx(ctx, r.maxPools ? r.maxPools + ' / ' + r.avgPools : '-', cols[4][0], ry, U.text);
        LW.tx(ctx, (r.net >= 0 ? '+' : '-') + fmt(Math.abs(r.net)), cols[5][0], ry, r.net >= 0 ? '#80f060' : '#ff7060');
        LW.tx(ctx, r.blood ? fmt(r.leechPerSec) : '-', cols[6][0], ry, U.text); });
      // chart of the selected rotation: dps from a full pool, max + sustained lines, resource %, pools
      const r = a.rows[this.sel], cy = ty + 14 + a.rows.length * 10; if (r) this.chart(ctx, r, x + 8, cy, w - 16, y + h - 44 - cy);
      // effective hp
      const e = a.ehp, ey = y + h - 30; LW.tx(ctx, LW.t('ui.lab.ehp', { life: fmt(a.st.maxLife), ward: fmt(a.st.maxWard), hit: fmt(e.hit) }), x + 8, ey, U.dim);
      let ex = x + 8; for (const el of ['phys', 'fire', 'cold', 'light', 'shadow']) { const s = LW.t('ui.lab.el.' + el) + ' ' + fmt(e[el]) + ' (' + e[el + 'Hits'] + ')'; LW.tx(ctx, s, ex, ey + 8, el === 'phys' ? '#d8d0c0' : U.elem[el] || U.text); ex += LW.textW(s) + 10; }
      LW.tx(ctx, LW.t('ui.lab.note'), x + 8, ey + 17, '#5a5068');
      if (UI.btn(ctx, x + w - 30, y + h - 18, 24, 14, 'X')) this.leave(); },
    chart(ctx, r, x, y, w, h) { const n = r.curve.length; if (!n || h < 30) return; LW.R(x, y, w, h, '#0c0912'); LW.frame(ctx, x, y, w, h, '#2a2236');
      const top = Math.max(r.max, ...r.curve, 1) * 1.1, px = i => x + 1 + i / (n - 1) * (w - 2), py = v => y + h - 1 - v / top * (h - 2);
      // pools (faint bars)
      const pm = Math.max(1, ...r.poolsCurve); if (r.maxPools) for (let i = 0; i < n; i++) { const bh = r.poolsCurve[i] / pm * (h - 2) * .5; LW.R(px(i), y + h - 1 - bh, Math.max(1, (w - 2) / n), bh, '#2a2040'); }
      // resource % line
      for (let i = 1; i < n; i++) LW.pline(ctx, px(i - 1), y + h - 1 - r.resCurve[i - 1] / 100 * (h - 2), px(i), y + h - 1 - r.resCurve[i] / 100 * (h - 2), r.blood ? '#a03040' : '#3a68b0');
      // max (dashed) + sustained
      for (let xx = x + 1; xx < x + w - 1; xx += 4) LW.R(xx, py(r.max), 2, 1, U.goldHi);
      for (let xx = x + 1; xx < x + w - 1; xx += 2) LW.R(xx, py(r.sustained), 1, 1, r.sustainable ? '#80f060' : '#ff9a60');
      // dps from full
      for (let i = 1; i < n; i++) LW.pline(ctx, px(i - 1), py(r.curve[i - 1]), px(i), py(r.curve[i]), '#f0e4c8');
      if (r.burstT != null) { const bx = px(Math.min(n - 1, r.burstT)); for (let yy = y + 1; yy < y + h - 1; yy += 3) LW.R(bx, yy, 1, 1, '#ff7060'); }
      LW.tx(ctx, fmt(top), x + 3, y + 3, '#7a7088'); LW.tx(ctx, LW.t('ui.lab.legend', { res: r.blood ? LW.t('ui.lab.life') : LW.t('ui.lab.mana') }), x + w - 3, y + 3, '#7a7088', 1, 2);
      LW.tx(ctx, n + 'S', x + w - 3, y + h - 8, '#5a5068', 1, 2); }
  });

  // ---------------------------------------------------------- run log
  UI.register('runlog', {
    open() { this.confirm = false; this.msg = null; },
    update() { if (LW.pressed.Escape) UI.open('pause'); },
    draw(ctx) { UI.dim(ctx); const R = LW.Run, d = R.data, x = W / 2 - 150, y = 22, w = 300, h = 222; LW.panel(ctx, x, y, w, h, LW.t('ui.run.title'));
      let ly = y + 16; const line = (s, c = U.text) => { LW.tx(ctx, s, x + 12, ly, c); ly += 9; };
      line(d ? LW.t(R.on ? 'ui.run.on' : 'ui.run.off') : LW.t('ui.run.none'), R.on ? '#ff6060' : U.dim);
      if (d) { const kills = d.bosses.filter(b => b.kill != null).length, deaths = d.events.filter(e => e[1] === 'death').length, kb = Math.round(JSON.stringify(d).length / 1024);
        line(LW.t('ui.run.since', { d: d.started.slice(0, 16).replace('T', ' '), lvl: d.startLvl }), U.dim);
        line(LW.t('ui.run.time', { t: fmtT(d.t), w: fmtT(d.wall / 1000) }));
        line(LW.t('ui.run.counts', { a: d.areas.length, b: d.builds.length, k: kills, n: d.bosses.length, x: deaths, kb }));
        ly += 3; LW.tx(ctx, LW.t('ui.run.recent'), x + 12, ly, U.dim); ly += 9;
        for (const a of d.areas.slice(-7).reverse()) { const dur = a.dur != null ? a.dur : d.t - a.t0; line(LW.t('zone.' + a.zid + '.name').slice(0, 24) + '  ' + fmtT(dur) + '  LV ' + a.lvl0 + (a.lvl1 && a.lvl1 !== a.lvl0 ? '-' + a.lvl1 : '') + (a.deaths ? '  ' + LW.t('ui.run.deaths', { n: a.deaths }) : ''), '#c8c0e0'); } }
      const by = y + h - 54;
      if (d && UI.btn(ctx, x + 12, by, 88, 15, LW.t(R.on ? 'ui.run.stop' : 'ui.run.resume'))) { if (R.on) R.stop(); else R.resume(); }
      if (UI.btn(ctx, x + 106, by, 88, 15, LW.t(this.confirm ? 'ui.run.sure' : 'ui.run.new'))) { if (this.confirm || !d) { R.start(); this.confirm = false; } else this.confirm = true; }
      if (d && UI.btn(ctx, x + 200, by, 88, 15, LW.t('ui.run.dump'))) this.msg = LW.t('ui.run.dumped', { f: R.dump() });
      if (UI.btn(ctx, x + 12, by + 19, 88, 15, LW.t('ui.lab.title'))) UI.open('dpslab', { back: 'runlog' });
      if (UI.btn(ctx, x + 106, by + 19, 182, 15, LW.t('ui.run.auto', { v: LW.t(LW.opts.recordRuns !== false ? 'ui.opt.on' : 'ui.opt.off') }))) { LW.opts.recordRuns = LW.opts.recordRuns === false; LW.Game.saveOpts(); }
      if (this.msg) LW.wrap(this.msg, 72).forEach((s, i) => LW.tx(ctx, s, x + 12, by - 18 + i * 7, '#80f060'));
      if (UI.btn(ctx, x + w / 2 - 40, y + h - 16, 80, 13, LW.t('ui.back'))) UI.open('pause'); }
  });
})();
