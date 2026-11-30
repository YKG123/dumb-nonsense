'use strict';
// LW.ThemeAudit — checks every theme's pit + rock (pillar) shading, because endgame maps put ANY theme's pits / pillars into ANY
// layout (the dress theme shades path / pit / rock). Load after the game scripts (headless page or the browser console):
//   LW.ThemeAudit.run()            -> { errors, lines }   all registered themes (map_* remixes skipped)
// Errors:
//   pit:default   top('pit') gives the same as top('void'): the switch fell into its default branch (black / dark holes)
//   rock:default  top('rock') same as void / floor / wall: no pillar look of its own
//   rock:wallside side('rock') same as side('wall') (non-smooth rocks): a pillar wearing the wall texture
//   X:flat        one ramp + nearly constant brightness: the engine's Bayer dither turns it into a hatched smear
//   X:unset / X:badramp / X:throws   o.m never set (paints theme.bg) / unknown ramp / shader crashed
// theme.chasm = true: pits are DELIBERATELY the void / sky look (skip pit:default).   theme.flatOk = ['pit']: a deliberately flat fill.
(function () {
  const LW = window.LW, A = LW.ThemeAudit = {};
  const cellAt = (k, i) => ({ ix: 7, iy: 9, kind: k, h: (i * .37) % 1, h2: (i * .61) % 1, h3: (i * .23) % 1, dist: 1 + (i % 3), front: 0, nb: i % 16, same: (i * 7) % 16, pd: i % 4 });
  function topRun(th, k) { const r = { fp: [], s: [], ms: new Set(), unset: 0, bad: 0, err: 0 };
    for (let i = 0; i < 36; i++) { const a = i * 2.39996, rr = (k === 'pit' || k === 'void' || k === 'floor' ? 2.5 : .17) * ((i * .618) % 1) + .05, x = 7.5 + Math.cos(a) * rr, y = 9.5 + Math.sin(a) * rr, c = cellAt(k, i % 6);
      const o = { m: undefined, s: .5, hp: (i * .13) % 1, x, y, z: 0, hh: 1, f: 0, px: i, py: i };
      try { th.top(k, x, y, c, o); } catch (e) { r.err++; continue; }
      if (!o.m) r.unset++; else if (!(o.m in th._ri)) r.bad++; r.ms.add(o.m); r.s.push(+o.s || 0); r.fp.push(o.m + ':' + (+o.s).toFixed(3)); }
    r.key = r.fp.join(','); return r; }
  function sideRun(th, k) { const r = { fp: [], s: [], ms: new Set(), unset: 0, bad: 0, err: 0 }; if (!th.side) { r.none = 1; return r; }
    for (let i = 0; i < 36; i++) { const u = 7 + (i % 9) * .11, z = k === 'pit' ? -.04 - .03 * (i % 8) : .08 + .13 * (i % 12), c = cellAt(k, i % 6);
      const o = { m: undefined, s: .5, hp: (i * .13) % 1, x: u, y: 9.5, z, hh: k === 'pit' ? 0 : 1.7, f: 1 + (i & 1), px: i, py: i };
      try { th.side(k, u, z, c, o); } catch (e) { r.err++; continue; }
      if (!o.m) r.unset++; else if (!(o.m in th._ri)) r.bad++; r.ms.add(o.m); r.s.push(+o.s || 0); r.fp.push(o.m + ':' + (+o.s).toFixed(3)); }
    r.key = r.fp.join(','); return r; }
  const sd = a => { if (!a.length) return 0; const m = a.reduce((p, q) => p + q, 0) / a.length; return Math.sqrt(a.reduce((p, q) => p + (q - m) * (q - m), 0) / a.length); };
  const flat = r => r.ms.size <= 1 && sd(r.s) < .025;
  A.theme = th => { const E = [];
    const T = {}; for (const k of ['void', 'floor', 'wall', 'pit', 'rock']) T[k] = topRun(th, k);
    const Sd = {}; for (const k of ['wall', 'pit', 'rock']) Sd[k] = sideRun(th, k);
    for (const k of ['pit', 'rock']) { const r = T[k]; if (r.err) E.push(k + ':throws'); if (r.unset) E.push(k + ':unset'); if (r.bad) E.push(k + ':badramp'); }
    if (!th.chasm && T.pit.key === T.void.key) E.push('pit:default');
    // smooth rocks (default) only get top(); non-smooth rocks also show their sides (a wall-coloured cap is fine over sides of their own)
    const sm = !!(th.smooth || { rock: true }).rock;   // same rule as world.js
    if (T.rock.key === T.void.key || T.rock.key === T.floor.key || T.rock.key === T.wall.key && (sm || Sd.rock.key === Sd.wall.key)) E.push('rock:default');
    const okFlat = th.flatOk || [];   // theme.flatOk = ['pit']: a deliberately flat fill (MS Word's teal desktop)
    if (flat(T.pit) && !th.chasm && !okFlat.includes('pit')) E.push('pit:flat');
    if (sm) { if (flat(T.rock)) E.push('rock:flat'); }
    else { const r = Sd.rock; if (r.none) E.push('rock:noside'); else { if (r.err) E.push('rock:side-throws'); if (r.unset) E.push('rock:side-unset'); if (r.bad) E.push('rock:side-badramp');
      if (r.key === Sd.wall.key) E.push('rock:wallside'); if (flat(r) && flat(T.rock)) E.push('rock:flat'); } }
    { const r = Sd.pit; if (!r.none) { if (r.err) E.push('pit:side-throws'); if (r.unset) E.push('pit:side-unset'); if (r.bad) E.push('pit:side-badramp'); } }
    return E; };
  A.run = (o = {}) => { const lines = [], errors = {}; let n = 0;
    // Pat.slope reads the LOADED zone's heights (flat without one): fake a lit dome so slope-shaded rocks are not 'flat'
    const P = LW.Pat, slope0 = P.slope; P.slope = (x, y) => .55 + .9 * Math.max(0, (.5 - Math.hypot(x - Math.floor(x) - .3, y - Math.floor(y) - .3)));
    for (const id of Object.keys(LW.Themes.all)) { if (id.startsWith('map_') || id === '_fallback') continue; const E = A.theme(LW.Themes.all[id]);
      if (E.length) { errors[id] = E; n++; } if (E.length || o.all) lines.push((E.length ? 'FAIL ' : 'ok   ') + id + (E.length ? '  ' + E.join(' ') : '')); }
    P.slope = slope0; lines.push(n + ' theme(s) with problems'); return { errors, lines, n }; };
})();
