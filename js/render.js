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
    if (p.ghost) c.globalAlpha = .35 + .1 * Math.sin(g.t * 3);   // fallen online: a ghost until revived
    else if (p.inv > 0 && Math.floor(g.t * 20) & 1) c.globalAlpha = .45;
    const X = Math.round(sx) - 12, Y = Math.round(sy) - 30, by = fr & 1 ? 0 : 1, lift = p.cast > 0 ? 4 : 0;
    const hx = fl ? X + 24 - H.x - H.w : X + H.x, hy = Y + H.y + by - lift, held = fl ? H.ff : H.f;
    if (p.back) c.drawImage(held, hx, hy); c.drawImage(img, X - 4, Y); if (!p.back) c.drawImage(held, hx, hy); c.globalAlpha = 1;
    const ai = p.ail; if (ai && ai.freeze > 0) { c.globalAlpha = .45; LW.R(X - 1, Y + 6, 26, 25, '#8fd8f8'); c.globalAlpha = .8; LW.R(X - 1, Y + 6, 26, 1, '#f0fcff'); LW.R(X - 1, Y + 6, 1, 25, '#f0fcff'); LW.R(X + 24, Y + 6, 1, 25, '#4a90c8'); LW.R(X - 1, Y + 30, 26, 1, '#4a90c8'); c.globalAlpha = 1; }   // ice block
    else if (ai && ai.chill > 0) { c.globalAlpha = .18; LW.R(X + 2, Y + 8, 20, 22, '#8fd8f8'); c.globalAlpha = 1; }
    if (p.cast > 0) { const tx = fl ? hx + H.w - 1 - H.tx : hx + H.tx; LW.R(tx - 1, hy + H.ty - 1, 3, 3, H.glow); LW.R(tx, hy + H.ty, 1, 1, '#ffffff'); }
    p.topY = Y; }
  function drawNpc(n, c) { const S = LW.SPR[n.spr]; if (!S) return; const [sx, sy] = Wd.w2s(n.x, n.y), p = G().p, right = p.x - p.y > n.x - n.y, fi = S.f.length > 1 ? Math.floor(G().t * 1.5 + n.ph) % S.f.length : 0;
    c.drawImage((right ? S.ff : S.f)[fi], Math.round(sx) - (S.w >> 1), Math.round(sy) - S.h + (S.oy || 0)); }

  // ELEVATION: terrain standing higher IN FRONT of a sprite (a terrace edge, a cliff) hides the part of it that is behind. The
  // sprite is drawn into a scratch layer, the ledge masks (js/elev.js) are cut out of it, the rest goes on screen. The player
  // also shows a faint ghost through the rock, so she is never lost behind a cliff.
  let mcv = null; const MB = [];
  function drawItem(d, c) { if (d.fn) d.fn(c); else if (d.a !== undefined) { c.globalAlpha = d.a; c.drawImage(d.img, d.x, d.y); c.globalAlpha = 1; } else c.drawImage(d.img, d.x, d.y); }
  function drawSorted(dl) { const Z = Wd.cur, cam = LW.cam, led = Z.ledges && Z.ledges.length;
    for (const d of dl) {
      if (led && d.wx !== undefined) { const eg = Z.gz(d.wx, d.wy); let x0, y0, x1, y1;
        if (d.img) { x0 = d.x + cam.x; y0 = d.y + cam.y; x1 = x0 + d.img.width; y1 = y0 + d.img.height; }
        else { const sx = (d.wx - d.wy) * 16 + Z.OX, sy = (d.wx + d.wy) * 8 + Z.OY - eg * 16; x0 = sx - 44; x1 = sx + 44; y0 = sy - 104; y1 = sy + 10; }
        const ms = LW.Elev.masks(Z, d.wx, d.wy, eg, x0, y0, x1, y1, MB);
        if (ms.length) { const rx = Math.max(0, Math.floor(x0 - cam.x)), ry = Math.max(0, Math.floor(y0 - cam.y)), rw = Math.min(W, Math.ceil(x1 - cam.x)) - rx, rh = Math.min(VH, Math.ceil(y1 - cam.y)) - ry;
          if (rw <= 0 || rh <= 0) continue;
          if (!mcv) mcv = LW.mk(W, VH); const g = mcv.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(rx, ry, rw, rh);
          g.save(); g.beginPath(); g.rect(rx, ry, rw, rh); g.clip(); drawItem(d, g); g.restore();
          if (d.ghost) { ctx.globalAlpha = .42; ctx.drawImage(mcv, rx, ry, rw, rh, rx, ry, rw, rh); ctx.globalAlpha = 1; }
          g.globalCompositeOperation = 'destination-out'; for (const m of ms) g.drawImage(m.img, m.x - cam.x, m.y - cam.y); g.globalCompositeOperation = 'source-over';
          ctx.drawImage(mcv, rx, ry, rw, rh, rx, ry, rw, rh); if (d.ent) d.ent._gl = null; continue; } }
      drawItem(d, ctx); } }

  R.world = () => {
    const g = G(), p = g.p, sh = g.shake > 0 ? g.shake * 6 : 0;
    Wd.focus(p.x, p.y, Math.round(LW.rnd(sh, -sh)), Math.round(LW.rnd(sh, -sh)));
    Wd.draw(ctx);
    if (LW.ZoneFx) LW.ZoneFx.ground(ctx);   // animated liquids (js/zonefx.js)
    C.drawGround(ctx);
    // shadows for player + npcs
    { const [sx, sy] = Wd.w2s(p.x, p.y); LW.ell(ctx, sx, sy, 6, 3, 'rgba(4,6,14,.45)'); }
    for (const n of g.npcs) { const [sx, sy] = Wd.w2s(n.x, n.y); LW.ell(ctx, sx, sy, 6, 3, 'rgba(4,6,14,.4)'); }
    // interact ring under the target
    const dl = []; Wd.depth(dl, g.mode === 'dead' ? null : p); C.depth(dl);
    if (g.mode !== 'dead') dl.push({ k: p.x + p.y, fn: drawPlayer, wx: p.x, wy: p.y, ghost: true, reflect: c => { const t = p.topY; p.back = !p.back; try { drawPlayer(c); } finally { p.back = !p.back; p.topY = t; } } });   // in a mirror: the other side of her
    for (const n of g.npcs) dl.push({ k: n.x + n.y, fn: c => drawNpc(n, c), wx: n.x, wy: n.y });
    if (LW.ZoneFx) LW.ZoneFx.depth(dl);   // bells, doors, eyes, chains, crystal lenses
    Wd.mirrors(dl);   // gym mirrors etc. (theme.mirror): a reflection slice per mirror cell, sorted in right after its wall
    dl.sort((a, b) => a.k - b.k);
    drawSorted(dl);
    // lighting
    LW.Light.begin(Wd.cur.theme.ambient); Wd.lights(); if (LW.ZoneFx) LW.ZoneFx.lights(); C.lights();
    LW.Light.add(p.x, p.y, 1.2, 96, '#ffbe6e', .95); LW.Light.add(p.x, p.y, 1.2, 40, '#fff0d0', .5);
    { const D = LW.Doll && LW.Doll.get(p); if (D && D.glow) LW.Light.add(p.x, p.y, .6, 34, D.glow, .45); }
    for (const n of g.npcs) LW.Light.add(n.x, n.y, 1, 30, '#ffbe6e', .35);
    if (g.flash > 0) LW.Light.addS(W / 2, VH / 2, 400, '#ffffff', g.flash * .6);
    LW.Light.apply(ctx);
    Wd.drawEmissive(ctx);
    if (LW.ZoneFx) LW.ZoneFx.over(ctx);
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
  // ?fps=1: a frame counter in the bottom-right corner: frames per second (over the last second), the average and worst frame time,
  // and how long drawing the frame took (DRAW, ms of work, not of waiting for the screen)
  const FPS = LW.Q && LW.Q.get('fps') ? { last: 0, n: 0, acc: 0, worst: 0, show: '' } : null;
  R.fpsTick = (now, work) => { const f = FPS; if (!f) return; if (f.last) { const dt = now - f.last; f.n++; f.acc += dt; f.worst = Math.max(f.worst, dt); f.work = (f.work || 0) + work;
      if (f.acc >= 1000) { f.show = Math.round(f.n * 1000 / f.acc) + ' FPS  ' + (f.acc / f.n).toFixed(1) + 'MS  MAX ' + f.worst.toFixed(0) + '  DRAW ' + (f.work / f.n).toFixed(1); f.n = 0; f.acc = 0; f.worst = 0; f.work = 0; } }
    f.last = now; if (f.show) { ctx.globalAlpha = 1; const w = LW.textW(f.show) + 4; LW.R(W - w - 2, VH - 10, w, 9, 'rgba(0,0,0,.6)'); LW.tx(ctx, f.show, W - 4, VH - 8, '#9cff9c', 1, 2); } };
  R.frame = () => {
    const g = G(), t0 = FPS ? performance.now() : 0; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false;
    if (g.mode === 'loading') R.loading();
    else if ((g.mode === 'play' || g.mode === 'dead' || g.mode === 'ending') && Wd.cur && g.p) { R.world(); if (g.mode !== 'ending') { LW.UI.drawHud(ctx); if (LW.Net) LW.Net.drawHud(ctx); } }
    else { ctx.fillStyle = '#05040a'; ctx.fillRect(0, 0, W, VH); }
    LW.UI.draw(ctx);
    if (LW.Chat) LW.Chat.draw(ctx);
    if (FPS) R.fpsTick(performance.now(), performance.now() - t0);
  };
})();
