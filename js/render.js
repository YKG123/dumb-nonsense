'use strict';
// ============================================================ LW.Render — one frame: world, ground fx, depth-sorted sprites, lighting, overlays, HUD, UI.
(function () {
  const ctx = LW.ctx, W = LW.W, VH = LW.VH, C = LW.Combat, Wd = LW.World;
  const R = LW.Render = {};
  const G = () => LW.G;
  let vign = null;
  function vignette() { if (vign) return vign; vign = LW.mk(W, VH); const g = vign.getContext('2d'), gr = g.createRadialGradient(W / 2, VH / 2, 120, W / 2, VH / 2, 290); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = gr; g.fillRect(0, 0, W, VH); return vign; }

  // the witch (ported drawP from the legacy game)
  // the witch, wearing her equipped gear (LW.Doll bakes the look from the items' icon palettes; see sprites_player.js)
  function drawPlayer(c) { const g = G(), p = g.p, [sx, sy] = Wd.w2s(p.x, p.y), D = LW.Doll && LW.Doll.get(p); if (!D) return;
    const fr = p.walk > 0 ? (Math.floor(p.walk) & 3) : 0, fl = p.dx > 0, V = p.back ? D.back : D.front, img = (fl ? V.ff : V.f)[fr], H = D.held;
    if (p.inv > 0 && Math.floor(g.t * 20) & 1) c.globalAlpha = .45;
    const X = Math.round(sx) - 12, Y = Math.round(sy) - 30, by = fr & 1 ? 0 : 1, lift = p.cast > 0 ? 4 : 0;
    const hx = fl ? X + 24 - H.x - H.w : X + H.x, hy = Y + H.y + by - lift, held = fl ? H.ff : H.f;
    if (p.back) c.drawImage(held, hx, hy); c.drawImage(img, X - 4, Y); if (!p.back) c.drawImage(held, hx, hy); c.globalAlpha = 1;
    const ai = p.ail; if (ai && ai.freeze > 0) { c.globalAlpha = .45; LW.R(X - 1, Y + 6, 26, 25, '#8fd8f8'); c.globalAlpha = .8; LW.R(X - 1, Y + 6, 26, 1, '#f0fcff'); LW.R(X - 1, Y + 6, 1, 25, '#f0fcff'); LW.R(X + 24, Y + 6, 1, 25, '#4a90c8'); LW.R(X - 1, Y + 30, 26, 1, '#4a90c8'); c.globalAlpha = 1; }   // ice block
    else if (ai && ai.chill > 0) { c.globalAlpha = .18; LW.R(X + 2, Y + 8, 20, 22, '#8fd8f8'); c.globalAlpha = 1; }
    if (p.cast > 0) { const tx = fl ? hx + H.w - 1 - H.tx : hx + H.tx; LW.R(tx - 1, hy + H.ty - 1, 3, 3, H.glow); LW.R(tx, hy + H.ty, 1, 1, '#ffffff'); }
    p.topY = Y; }
  function drawNpc(n, c) { const S = LW.SPR[n.spr]; if (!S) return; const [sx, sy] = Wd.w2s(n.x, n.y), p = G().p, right = p.x - p.y > n.x - n.y, fi = S.f.length > 1 ? Math.floor(G().t * 1.5 + n.ph) % S.f.length : 0;
    c.drawImage((right ? S.ff : S.f)[fi], Math.round(sx) - (S.w >> 1), Math.round(sy) - S.h + (S.oy || 0)); }

  R.world = () => {
    const g = G(), p = g.p, sh = g.shake > 0 ? g.shake * 6 : 0;
    Wd.focus(p.x, p.y, Math.round(LW.rnd(sh, -sh)), Math.round(LW.rnd(sh, -sh)));
    Wd.draw(ctx);
    C.drawGround(ctx);
    // shadows for player + npcs
    { const [sx, sy] = Wd.w2s(p.x, p.y); LW.ell(ctx, sx, sy, 6, 3, 'rgba(4,6,14,.45)'); }
    for (const n of g.npcs) { const [sx, sy] = Wd.w2s(n.x, n.y); LW.ell(ctx, sx, sy, 6, 3, 'rgba(4,6,14,.4)'); }
    // interact ring under the target
    const dl = []; Wd.depth(dl, g.mode === 'dead' ? null : p); C.depth(dl);
    if (g.mode !== 'dead') dl.push({ k: p.x + p.y, fn: drawPlayer });
    for (const n of g.npcs) dl.push({ k: n.x + n.y, fn: c => drawNpc(n, c) });
    dl.sort((a, b) => a.k - b.k);
    for (const d of dl) { if (d.fn) d.fn(ctx); else if (d.a !== undefined) { ctx.globalAlpha = d.a; ctx.drawImage(d.img, d.x, d.y); ctx.globalAlpha = 1; } else ctx.drawImage(d.img, d.x, d.y); }
    // lighting
    LW.Light.begin(Wd.cur.theme.ambient); Wd.lights(); C.lights();
    LW.Light.add(p.x, p.y, 1.2, 96, '#ffbe6e', .95); LW.Light.add(p.x, p.y, 1.2, 40, '#fff0d0', .5);
    { const D = LW.Doll && LW.Doll.get(p); if (D && D.glow) LW.Light.add(p.x, p.y, .6, 34, D.glow, .45); }
    for (const n of g.npcs) LW.Light.add(n.x, n.y, 1, 30, '#ffbe6e', .35);
    if (g.flash > 0) LW.Light.addS(W / 2, VH / 2, 400, '#ffffff', g.flash * .6);
    LW.Light.apply(ctx);
    Wd.drawEmissive(ctx);
    C.drawOver(ctx);
    Wd.drawWeather(ctx);
    ctx.drawImage(vignette(), 0, 0);
    if (g.hurt > 0) { ctx.globalAlpha = Math.min(.35, g.hurt); ctx.fillStyle = '#a01020'; ctx.fillRect(0, 0, W, VH); ctx.globalAlpha = 1; }
    const lowHp = p.hp < p.st.maxLife * .3 && g.mode === 'play'; if (lowHp) { ctx.globalAlpha = .15 + .1 * Math.sin(g.t * 6); ctx.strokeStyle = '#c01020'; ctx.lineWidth = 6; ctx.strokeRect(0, 0, W, VH); ctx.globalAlpha = 1; }
  };
  R.loading = () => { const g = G(), l = g.load; ctx.fillStyle = '#05040a'; ctx.fillRect(0, 0, W, VH);
    const name = LW.t('zone.' + l.id + '.name'); LW.txs(LW.t('msg.loading', { zone: name }), W / 2, VH / 2 - 16, LW.UIC.goldHi, 1, 1);
    LW.R(W / 2 - 80, VH / 2, 160, 6, '#1a1420'); LW.frame(ctx, W / 2 - 81, VH / 2 - 1, 162, 8, LW.UIC.goldLo); LW.R(W / 2 - 80, VH / 2, Math.round(160 * (l.p || 0)), 6, '#f0a030');
    if (LW.has('zone.' + l.id + '.sub')) LW.txs(LW.t('zone.' + l.id + '.sub'), W / 2, VH / 2 + 16, LW.UIC.dim, 1, 1); };
  R.frame = () => {
    const g = G(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false;
    if (g.mode === 'loading') R.loading();
    else if ((g.mode === 'play' || g.mode === 'dead' || g.mode === 'ending') && Wd.cur && g.p) { R.world(); if (g.mode !== 'ending') LW.UI.drawHud(ctx); }
    else { ctx.fillStyle = '#05040a'; ctx.fillRect(0, 0, W, VH); }
    LW.UI.draw(ctx);
  };
})();
