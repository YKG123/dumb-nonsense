'use strict';
// ============================================================ boss moves added for the map rulers (js/data/foes_maps*.js). Loaded after js/boss_moves.js.
//   anchor   (the Diving Bell)  an anchor on a chain hurled along a line, then hauled back: it hits going out AND coming back.
//            {len, mult, n (anchors one after another), gap, speed, elem}
//   bubbles  (the Frothking)    big slow bubbles drift after you and pop where they end (on you, a wall, or when they run out).
//            {n, speed, spread (radians of the fan), life, mult (touching one), pop (pop damage), r (pop radius), elem}
// Map rulers don't speak: these moves shout no lines.
(function () {
  const C = LW.Combat, Bo = LW.Boss, M = Bo.MOVES, rnd = LW.rnd, COL = C.COL;
  const { proj, later, hurt, aimAt } = Bo.H;
  const P = () => LW.G.p;
  // extra particle / projectile colours for the map rulers (the base set lives in js/combat.js)
  if (!COL.brick) COL.brick = ['#ffc0a0', '#ec7050', '#a83226'];
  if (!COL.steam) COL.steam = ['#ffffff', '#e8f0f4', '#a8b8c4'];
  if (!COL.iron) COL.iron = ['#e0e4ec', '#9aa0aa', '#4a4e58'];

  M.anchor = (e, m) => { const n = m.n || 1, gap = m.gap || .55, len = m.len || 9, sp = m.speed || 13, el = m.elem || 'phys', c = COL[m.col || 'iron'];
    Bo.pose(e, 'crouch', .45);
    for (let k = 0; k < n; k++) later(e, .45 + k * gap, () => { const a = aimAt(e) + (k ? rnd(.25, -.25) : 0), sx = e.x, sy = e.y; LW.snd('swing');
      // out: flies to full length (through walls: it is on a chain), then a second shot hauls it back to where the boss is now
      proj(e, sx, sy, a, sp, m.mult || 1.8, el, { life: len / sp, r: .45, pierce: 9, wallPass: true, gfx: { c, size: 5, kind: 'shard', trail: true },
        onEnd: q => { if (e.dead) return; const back = Math.atan2(e.y - q.y, e.x - q.x), d = Math.hypot(e.x - q.x, e.y - q.y);
          LW.snd('chain'); proj(e, q.x, q.y, back, sp * .9, (m.mult || 1.8) * .75, el, { life: Math.max(.2, d / (sp * .9) - .1), r: .45, pierce: 9, wallPass: true, gfx: { c, size: 5, kind: 'shard', trail: true } }); } }); });
    return .45 + (n - 1) * gap + .5; };

  M.bubbles = (e, m) => { const n = m.n || 6, el = m.elem || 'cold', c = COL[m.col || el] || COL.cold, spread = m.spread === undefined ? .9 : m.spread, R = m.r || 1.3;
    Bo.pose(e, 'inflate', .5); LW.snd('slurp');
    for (let i = 0; i < n; i++) later(e, .4 + i * .09, () => { const a = aimAt(e) + (n > 1 ? (i / (n - 1) - .5) * 2 * spread : 0) + rnd(.12, -.12), s = (m.speed || 1.8) * (.8 + Math.random() * .4);
      proj(e, e.x, e.y, a, s, m.mult || .4, el, { life: m.life || 4.5, r: .5, z: 1, gfx: { c, size: 6, kind: 'orb' },
        // a gentle drift towards you, at the same speed
        upd(q, dt) { const p = P(), b = Math.atan2(p.y - q.y, p.x - q.x), v = Math.hypot(q.vx, q.vy) || 1; q.vx += Math.cos(b) * dt * 1.1; q.vy += Math.sin(b) * dt * 1.1; const k = v / (Math.hypot(q.vx, q.vy) || 1); q.vx *= k; q.vy *= k; },
        onEnd: q => { C.enemyAoe(q.x, q.y, R, hurt(e, m.pop || 1.1), el, e); C.addFx(C.ringFx(q.x, q.y, R, c[1], .25)); C.part(q.x, q.y, .6, 10, c, 2.5, .4); LW.snd('pick'); } }); });
    return .5 + n * .09; };
})();
