'use strict';
// ============================================================ LW.Skills, part 4: Storm Rain (added 2026-12-02; data + budget: js/data/skills.js)
//   Storm Rain  kind 'arrowrain': the witch looses a volley of lightning arrows straight up; a moment later they come down one by one
//               over the target area (spread evenly over the circle, landing at random moments). Every arrow is its OWN small hitbox
//               where it lands (hitR tiles + the enemy's radius), and throws a little arc of lightning as it strikes.
// Plugs into js/skills.js through K.KIND. Lives in one G().fx object, so another player's cast (online phantom) animates the same
// and deals nothing. projSpeed shortens the rise (up) and each fall; spread is untouched. Mirror number changes in js/dpslab.js ('arrowrain' is dealt like 'grenade': hits per cast).
(function () {
  const C = LW.Combat, K = LW.Skills, KIND = K.KIND, rnd = LW.rnd;
  const G = () => LW.G, P = () => LW.G.p, raw = () => P().st.raw || {};
  const area = r => r * P().st.areaMult;
  const w2s = (x, y, z) => LW.World.w2s(x, y, z);
  const ZAP = ['#ffffff', '#fffbd0', '#f8ec70', '#c8b8ff', '#8a78e0'];
  const pt = o => { const g = G(); if (g.pt.length < 600) g.pt.push(o); };
  let sndT = {}; const sndOnce = (id, gap) => { const t = G().t; if ((sndT[id] || -9) > t - gap) return; sndT[id] = t; LW.snd(id); };
  const UP = 26, TOP = 11;   // launch speed (world units/s straight up) and the height the falling arrows drop from

  // params: range (max cast distance), r (rain radius, x area), count (arrows; +2 per projCount), up (s before the first lands),
  // spread (s over which they land), fall (s each one takes to come down from TOP), hitR (each arrow's own hit radius, x sqrt area), kb
  KIND.arrowrain = (sk, a) => { const p = P(), pr = sk.params, hit = K.hit(sk);
    let dx = a.x - p.x, dy = a.y - p.y; const l = Math.hypot(dx, dy); if (l > pr.range) { dx *= pr.range / l; dy *= pr.range / l; }
    const cx = p.x + dx, cy = p.y + dy, R = area(pr.r), n = pr.count + 2 * (raw().projCount || 0), hr = pr.hitR * Math.sqrt(P().st.areaMult), a0 = rnd(6.283);
    const ps = Math.max(.25, 1 + (raw().projSpeed || 0) / 100);   // projectile speed: the volley flies up and drops down faster (spread untouched)
    const arrows = [];
    for (let i = 0; i < n; i++) { const ang = a0 + i * 2.39996, d = Math.min(R, R * Math.sqrt((i + .5) / n) * rnd(1.12, .88));   // golden-angle spiral: even cover
      arrows.push({ x: cx + Math.cos(ang) * d, y: cy + Math.sin(ang) * d, tl: pr.up / ps + rnd(pr.spread), launch: i * .012, lx: rnd(5, -5), done: false, arcs: null }); }
    C.addFx(rainFx(sk, hit, { x0: p.x, y0: p.y, cx, cy, R, hr, arrows, ps }));
    LW.snd('whoosh'); };

  function rainFx(sk, hit, v) { const pr = sk.params, ps = v.ps, FALL = pr.fall / ps, UPT = .5 / ps, END = pr.up / ps + pr.spread + .6;
    return { x: v.cx, y: v.cy,
      upd(f, dt) {
        for (const q of v.arrows) { if (q.done || f.t < q.tl) continue; q.done = true; q.at = f.t;
          K.aoe(q.x, q.y, v.hr, sk, hit, { kb: pr.kb || 0, quietSnd: true });   // its own little hitbox
          q.arcs = []; const na = 2 + ((Math.random() * 2) | 0); for (let k = 0; k < na; k++) { const an = rnd(6.283), d = rnd(.8, .45); q.arcs.push({ x: q.x + Math.cos(an) * d, y: q.y + Math.sin(an) * d }); }
          for (let k = 0; k < 5; k++) pt({ x: q.x, y: q.y, z: .1, vx: rnd(2.2, -2.2), vy: rnd(2.2, -2.2), vz: rnd(2.2, .6), l: rnd(.3, .12), c: ZAP[(Math.random() * 3) | 0], g: 4 });
          sndOnce('zap', .07); }
        return f.t < END; },
      // where each arrow will come down: a faint ring that tightens as it falls
      ground(f, ctx) { for (const q of v.arrows) { const u = (f.t - (q.tl - FALL * 1.6)) / (FALL * 1.6); if (q.done || u < 0) continue; const [gx, gy] = w2s(q.x, q.y), s = 1 - u * .6;
        ctx.globalAlpha = .18 + .3 * u; LW.ell(ctx, Math.round(gx), Math.round(gy), Math.round(5 * s), Math.max(1, Math.round(2.5 * s)), '#1a1430'); ctx.globalAlpha = 1; } },
      light(f) { for (const q of v.arrows) { if (q.done && f.t - q.at < .18) LW.Light.add(q.x, q.y, .3, 26, '#f8ec70', .7 * (1 - (f.t - q.at) / .18));
        else if (!q.done && q.tl - f.t < FALL) LW.Light.add(q.x, q.y, TOP * (q.tl - f.t) / FALL, 12, '#c8b8ff', .35); } },
      over(f, ctx) { ctx.globalCompositeOperation = 'lighter';
        for (const q of v.arrows) {
          // going up from the witch's bow, fanning a little, gone off the top of the screen
          const tu = f.t - q.launch; if (tu > 0 && tu < UPT) { const z = .8 + tu * UP * ps; const [sx, sy] = w2s(v.x0, v.y0, z); arrow(ctx, sx + q.lx * tu * ps * 14, sy, -1, .9); }
          // coming down
          const tf = q.tl - f.t; if (!q.done && tf < FALL) { const z = TOP * Math.max(0, tf) / FALL, [sx, sy] = w2s(q.x, q.y, z); arrow(ctx, sx, sy, 1, 1); }
          // landed: the arc, then the arrow stuck in the ground, fading
          if (q.done) { const age = f.t - q.at;
            if (age < .18) { ctx.globalAlpha = 1 - age / .18; for (const e of q.arcs) jag(ctx, q.x, q.y, e.x, e.y); }
            if (age < .5) { ctx.globalAlpha = 1 - age / .5; const [sx, sy] = w2s(q.x, q.y, 0); ctx.globalCompositeOperation = 'source-over'; LW.pline(ctx, sx, sy - 6, sx, sy, '#e8e0a0'); LW.R(Math.round(sx) - 1, Math.round(sy) - 7, 3, 1, '#c8b8ff'); ctx.globalCompositeOperation = 'lighter'; } } }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } }; }
  // a lightning arrow on screen, vertical: dir -1 = point up, 1 = point down; head at (sx, sy)
  function arrow(ctx, sx, sy, dir, a) { const X = Math.round(sx), Y = Math.round(sy), L = 9, t = Y - dir * L;
    ctx.globalAlpha = .35 * a; LW.R(X - 1, Math.min(Y, t), 3, L + 1, '#8a78e0');   // the glow round the shaft
    ctx.globalAlpha = a; LW.pline(ctx, X, t, X, Y, '#f8ec70'); LW.R(X, Y + dir, 1, 1, '#ffffff'); LW.R(X - 1, Y, 3, 1, '#fffbd0');   // shaft, bright point
    LW.R(X - 1, t, 1, 1, '#c8b8ff'); LW.R(X + 1, t, 1, 1, '#c8b8ff'); }   // fletching
  // a short jagged spark from (x0,y0) to (x1,y1), re-rolled every frame (it flickers)
  function jag(ctx, x0, y0, x1, y1) { const [ax, ay] = w2s(x0, y0, .15), [bx, by] = w2s(x1, y1, .05); let px = ax, py = ay; const n = 4;
    for (let i = 1; i <= n; i++) { const u = i / n, x = ax + (bx - ax) * u + (i < n ? rnd(3, -3) : 0), y = ay + (by - ay) * u + (i < n ? rnd(3, -3) : 0);
      LW.pline(ctx, Math.round(px), Math.round(py), Math.round(x), Math.round(y), i < 3 ? '#ffffff' : '#f8ec70'); px = x; py = y; } }
})();
