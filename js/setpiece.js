'use strict';
// ============================================================================================================
// LW.Setpiece — big, hand-sculpted SET PIECES at the exits of campaign zones: the facade / gate / stairwell of the NEXT area,
// standing behind the exit so you walk up to it (the Head Lodge's front porch at the end of Jong Ai, the reactor's gate at the end
// of the Fields of Regret). Same piece every visit; it is placed fresh around each instance's exit. Campaign only: endgame maps
// (def.map / layout.endgame) never get one, even when they borrow a campaign template.
//
// A set piece is not a sprite: it is a HEIGHTFIELD SCULPTURE rendered by the terrain raymarcher (js/world.js) with its own shader,
// so it gets the zone's lighting, cast shadows, dithering, ledge occlusion and see-through fading like every wall.
//
// LW.Setpiece.reg(id, {
//   zone: 'jongai',            the campaign zone whose EXIT it frames (it shows the next zone). Sets LW.ZONES[zone].setpiece = id.
//   w, d,                      footprint in tiles: w along the facade (odd: the door sits on a cell centre), d deep (away from the player)
//   door: (w/2),               local u of the door centre (snapped to a cell centre)
//   exitV: -.5,                local v of the exit trigger (< 0 in front of the facade, > 0 inside a walkable recess / doorway)
//   ramps: {...}, emissive: [...]     palette (like a theme; emissive ramps ignore darkness: windows, signs, glow)
//   h(u, v) -> height (world units, 1 = 16 px) of the sculpture at LOCAL u (0..w, along the facade, left -> right on screen)
//                and v (0..d, 0 = the facade line facing the player, growing away from the camera). <= .15 = walkable ground,
//                < -.15 = a pit / stairwell (blocks walking, not shots), above = solid.
//   shade(o, u, v, z, face) -> set o.m (ramp) / o.s (0..1). face 0 = top, 1 = front (faces the player), 2 = the visible side end.
//                z = height of the pixel above the ground. o.hp = per-pixel hash. o.raw = 1 skips the engine's face darkening.
//   kind(u, v, h) -> 'wall'|'floor'|'low'|'pit'   optional per-cell override (cell centre); default from the height as above
//   deco:   [{ spr, u, v, z, light:[col, r, a], glow, fps, dk }]   sprites stuck onto it (signs, lamps, smoke). dk = depth bias
//   lights: [{ u, v, z, col, r, a, flick }]                          static glows
//   portal: true               keep the exit portal in the doorway (false = the door itself is the exit; a light marks it)
//   pad: tiles                 extra map margin a drawn template reserves behind the exit (default from d)
// })
// Placement (LW.Setpiece.place, from LW.Layouts.build after the exit is known): the facade faces +y (lit) or +x (shaded): the two
// faces the camera sees. Every door spot near the exit is scored: playfield the footprint would swallow, open ground in front of the
// door, distance to the drawn exit; connectivity entry -> door and entry -> boss is checked; the best spot wins. Mapdef templates
// (js/terrain.js mkXf) also pick a rotation that puts the exit toward the top of the screen, so the piece rises behind it.
// Sculpting helpers: LW.SP (boxes, gables, cylinders, steps, window grids). Art: js/art/setpieces_*.js.
// ============================================================================================================
(function () {
  const LW = window.LW, clamp = LW.clamp, hash = LW.hash, vn = LW.vn;
  const VOID = 0, FLOOR = 1, PATH = 2, WALL = 3, LOW = 4, PIT = 5;
  const walk = k => k === FLOOR || k === PATH;
  const DEFS = LW.SETPIECES = LW.SETPIECES || {};
  const SPM = LW.Setpiece = {};

  SPM.reg = (id, d) => {
    d.id = id; d.door = Math.floor(d.door !== undefined ? d.door : d.w / 2) + .5; d.exitV = d.exitV !== undefined ? d.exitV : -.5;
    DEFS[id] = d; const Zd = d.zone && LW.ZONES && LW.ZONES[d.zone];
    if (Zd && !d.landmark) Zd.setpiece = id; if (Zd && d.landmark) (Zd.landmarks = Zd.landmarks || []).includes(id) || Zd.landmarks.push(id); return d; };
  // the set piece a zone instance gets (null on endgame maps / camps / arenas). layout.setpiece forces one (tools, dev zones).
  SPM.forDef = (def, L) => { if (!def || def.map || L.endgame || L.setpiece === false) return null; const id = L.setpiece || def.setpiece; return id && DEFS[id] || null; };
  SPM.pad = sp => sp.pad !== undefined ? sp.pad : Math.max(0, Math.ceil(sp.d) - 5);

  // ---------------------------------------------------------------------------------------------- local <-> world
  // o = 0: facade faces +y (front line y = cy, the piece occupies y < cy); o = 1: faces +x (front line x = cx, piece at x < cx).
  // (cx, cy) = the door-front cell. Both frames have the same handedness, so u runs left -> right on screen either way.
  const frame = (o, cx, cy, door) => o === 0
    ? { toL: (x, y) => [door + (x - cx - .5), cy - y], toW: (u, v) => [cx + .5 + (u - door), cy - v] }
    : { toL: (x, y) => [door + (cy + .5 - y), cx - x], toW: (u, v) => [cx - v, cy + .5 - (u - door)] };
  const cellKind = (sp, u, v) => { const h = sp.h(u, v); const k = sp.kind ? sp.kind(u, v, h) : null; if (k) return { wall: WALL, floor: FLOOR, path: PATH, low: LOW, pit: PIT }[k]; return h > .15 ? WALL : h < -.15 ? PIT : FLOOR; };

  // every footprint cell (world index + kind) for a placement, or null when it leaves the safe map area
  function footprint(G, sp, o, cx, cy) {
    const N = G.N, F = frame(o, cx, cy, sp.door), out = [];
    for (let iv = 0; iv < Math.ceil(sp.d); iv++) for (let iu = 0; iu < sp.w; iu++) {
      const [x, y] = F.toW(iu + .5, iv + .5), X = Math.floor(x), Y = Math.floor(y);
      if (X < 3 || Y < 3 || X >= N - 3 || Y >= N - 3) return null;
      // only the front row and the doorway stay walkable: ground INSIDE the piece (a camp behind its palisade, a yard) is backdrop,
      // blocked like rubble, so no pack / chest / wandering monster ends up in there (it still renders as the piece's ground)
      let k = cellKind(sp, iu + .5, iv + .5); const u = iu + .5, v = iv + .5;
      if (walk(k) && v > 1 && !(Math.abs(u - sp.door) < 1.6 && v < Math.max(1, sp.exitV + .8))) k = LOW;
      out.push({ i: Y * N + X, k }); }
    return out;
  }

  // ---------------------------------------------------------------------------------------------- placement
  // f = flood from the entry (reachability) and the grid's helpers from world.js (flood). Returns true when placed.
  SPM.place = (G, sp, flood) => {
    const N = G.N, K = G.K, ex = G.exit; if (!ex) return false;
    const f0 = flood(G, G.entry.x, G.entry.y), seen = f0.seen;
    const keyPts = [G.entry, G.boss, G.fire].concat(G.chest || [], G.npc || [], G.tents || []).filter(Boolean);
    const R = 9, ecx = Math.floor(ex.x), ecy = Math.floor(ex.y), cands = [];
    for (let o = 0; o < 2; o++) for (let cy = ecy - R; cy <= ecy + R; cy++) for (let cx = ecx - R; cx <= ecx + R; cx++) {
      if (cx < 3 || cy < 3 || cx >= N - 3 || cy >= N - 3 || !seen[cy * N + cx]) continue;
      const dd = Math.hypot(cx + .5 - ex.x, cy + .5 - ex.y); if (dd > R) continue;
      const fp = footprint(G, sp, o, cx, cy); if (!fp) continue;
      let lost = 0, bad = false; const F = frame(o, cx, cy, sp.door);
      for (const c of fp) { if (seen[c.i] && !walk(c.k)) lost++; }
      for (const p of keyPts) { const [u, v] = F.toL(p.x, p.y); if (u > -1.5 && u < sp.w + 1.5 && v > -1.5 && v < sp.d + 1) { bad = true; break; } }
      if (bad) continue;
      // open ground in front of the door (where you see it from), and that the door is not jammed into a corner
      let plaza = 0; for (let v = -.5; v > -5; v -= 1) for (let u = sp.door - 3; u <= sp.door + 3; u += 1) { const [x, y] = F.toW(u, v), X = Math.floor(x), Y = Math.floor(y); if (X >= 0 && Y >= 0 && X < N && Y < N && seen[Y * N + X]) plaza++; }
      cands.push({ o, cx, cy, fp, sc: lost * 3 - Math.min(plaza, 24) * 1.2 + dd * .8 + (lost > 30 ? 60 : 0) });
    }
    cands.sort((a, b) => a.sc - b.sc);
    // connectivity on the best few: the door and the boss stay reachable once the footprint is stamped
    const K0 = K.slice();
    for (let t = 0; t < Math.min(cands.length, 24); t++) { const c = cands[t];
      for (const q of c.fp) K[q.i] = q.k;
      const dI = c.cy * N + c.cx; if (!walk(K[dI])) K[dI] = FLOOR;
      const f = flood(G, G.entry.x, G.entry.y), bI = G.boss ? Math.floor(G.boss.y) * N + Math.floor(G.boss.x) : dI;
      if (f.seen[dI] && f.seen[bI] && (G.chest || []).every(p => f.seen[Math.floor(p.y) * N + Math.floor(p.x)])) { apply(G, sp, c); return true; }
      K.set(K0); }
    return false;
  };

  function apply(G, sp, c) {
    const N = G.N, NN = N * N, F = frame(c.o, c.cx, c.cy, sp.door), dI = c.cy * N + c.cx;
    for (const k of ['HS', 'noFront', 'keep', 'noProp', 'skin']) if (!G[k]) G[k] = k === 'HS' ? new Float32Array(NN).fill(1) : new Uint8Array(NN);
    if (!G.skins) G.skins = [];
    const tid = SPM.theme(sp, c.o, c.cx, c.cy); let si = G.skins.indexOf(tid); if (si < 0) { G.skins.push(tid); si = G.skins.length - 1; } si++;
    const M = G.spMask = G.spMask || new Uint8Array(NN);
    // the ground in front of the door stays open
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const [x, y] = F.toW(sp.door + dx, -.5 - (dy + 1) * .9), X = Math.floor(x), Y = Math.floor(y); if (X > 2 && Y > 2 && X < N - 3 && Y < N - 3) { const j = Y * N + X; if (!walk(G.K[j]) && !M[j]) G.K[j] = FLOOR; } }
    const lv = G.EL ? G.EL[dI] : 0;
    for (const q of c.fp) { G.K[q.i] = q.k; G.skin[q.i] = si; G.noFront[q.i] = 1; G.keep[q.i] = 1; G.noProp[q.i] = 1; G.HS[q.i] = 1; M[q.i] = 1; if (G.lowCol) G.lowCol[q.i] = 0;
      if (G.EL) { G.EL[q.i] = lv; if (G.RAMP) G.RAMP[q.i] = 0; } }
    G.K[dI] = walk(G.K[dI]) ? G.K[dI] : FLOOR;
    // the exit trigger must stand on walkable ground: slide it toward the player until it does (a recess cell whose centre is solid)
    let ev = sp.exitV, ex, ey; for (; ev > -2; ev -= .25) { [ex, ey] = F.toW(sp.door, ev); const j = Math.floor(ey) * N + Math.floor(ex); if (walk(G.K[j])) break; }
    G.exit = { x: ex, y: ey };
    G.setpiece = { id: sp.id, o: c.o, cx: c.cx, cy: c.cy, toW: F.toW, toL: F.toL };
    // walkable RAISED cells (a stair up to the door, a terrace): the ground there is the sculpture's height (SPM.walkH -> Z.gz)
    const up = new Set(); for (const q of c.fp) if (walk(G.K[q.i])) { const X = q.i % N, Y = (q.i / N) | 0, [u, v] = F.toL(X + .5, Y + .5); if (sp.h(u, v) > .05) up.add(q.i); }
    G.spUp = up.size ? { cells: up, sp, toL: F.toL } : null;
    G.spDeco = (sp.deco || []).map(d => { const [x, y] = F.toW(d.u, d.v); return Object.assign({}, d, { x, y }); });
    G.spLights = (sp.lights || []).map(l => { const [x, y] = F.toW(l.u, l.v); return Object.assign({}, l, { x, y }); });
  }

  // ground height added by a set piece's walkable raised cells (0 elsewhere); null when the piece has none. Composed into Z.gz.
  SPM.walkH = G => { const U = G.spUp; if (!U) return null; const N = G.N;
    return (x, y) => { const ix = Math.floor(x), iy = Math.floor(y); if (!U.cells.has(iy * N + ix)) return 0; const [u, v] = U.toL(x, y); return Math.max(0, U.sp.h(u, v)); }; };

  // ---------------------------------------------------------------------------------------------- LANDMARKS
  // A landmark is a set piece that is NOT an exit: a free-standing sculpture centred on a mapdef node (the Christmas tree in the
  // town square, a planet in the planetarium, the vampire statue). LW.Setpiece.reg(id, { landmark: true, zone, node: '<mapdef node id>',
  // w, d, h, shade, ramps, emissive, deco, lights, offR:[x,y] / off:[x,y] }) - u/v are local as usual, the footprint is centred on the node
  // (moved by offR x the node's room radius + off tiles: offR [0,-1.3] = against the top wall of a 'y'-axis box room). Cells under the
  // sculpture (h > .15) block; the ground around it stays walkable (shaded by the piece's shade at z = 0 inside its footprint).
  // Landmarks belong to the TEMPLATE, not just the zone: they stand wherever their mapdef is drawn, so an endgame map that borrows the
  // planetarium template gets its planets, and map-only signature templates name theirs with `mapdef: '<template id>'` instead of a
  // zone. Several per zone allowed (each names its node). Connectivity is checked; a bad spot is skipped.
  const tmplOf = d => d.mapdef || (d.zone && LW.ZONES && LW.ZONES[d.zone] && LW.ZONES[d.zone].layout && LW.ZONES[d.zone].layout.mapdef) || null;
  SPM.landmarks = (G, def, L, flood) => {
    if (!def || !G.nodes || L.landmarks === false) return false;
    const list = (def.landmarks || []).map(id => DEFS[id]).concat(Object.values(DEFS).filter(d => d.landmark && ((def.id && d.zone === def.id) || (G.mapdef && tmplOf(d) === G.mapdef))))
      .filter((d, i, a) => d && a.indexOf(d) === i); if (!list.length) return false;
    const N = G.N, K = G.K; let any = false;
    for (const sp0 of list) { const nd = G.nodes.find(q => q.id === sp0.node); if (!nd) continue;
      // axis: which way the walkable ground runs through the node ('u' = along x, 'v' = along y). A landmark you walk THROUGH (the
      // giant washers) reads this.axis in h()/shade() to cut its tunnel the right way.
      let ax = 0, ay = 0; for (let t = -7; t <= 7; t++) { const X = Math.floor(nd.x) + t, Y = Math.floor(nd.y) + t; if (X >= 0 && X < N && walk(K[Math.floor(nd.y) * N + X])) ax++; if (Y >= 0 && Y < N && walk(K[Y * N + Math.floor(nd.x)])) ay++; }
      const sp = Object.assign({}, sp0, { axis: ax >= ay ? 'u' : 'v' });
      // anchor: the node centre, moved by offR (x the node's room radius) + off (tiles): a stage set against the top wall of its hall
      const bx = nd.x + (sp.offR ? sp.offR[0] * (nd.R || 0) : 0) + (sp.off ? sp.off[0] : 0), by = nd.y + (sp.offR ? sp.offR[1] * (nd.R || 0) : 0) + (sp.off ? sp.off[1] : 0);
      const door = sp.w / 2, best = []; for (const [ox, oy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 1], [-2, -1]]) best.push([Math.floor(bx) + ox, Math.floor(by + sp.d / 2) + oy]);
      const K0 = K.slice();
      for (const [cx, cy] of best) { const F = { toW: (u, v) => [cx + .5 + (u - door), cy - v], toL: (x, y) => [door + (x - cx - .5), cy - y] }, fp = [];
        let ok = true; for (let iv = 0; iv < Math.ceil(sp.d) && ok; iv++) for (let iu = 0; iu < sp.w; iu++) { const [x, y] = F.toW(iu + .5, iv + .5), X = Math.floor(x), Y = Math.floor(y);
          if (X < 3 || Y < 3 || X >= N - 3 || Y >= N - 3) { ok = false; break; } const h = sp.h(iu + .5, iv + .5); fp.push({ i: Y * N + X, solid: h > .15, k: h > .15 ? WALL : h < -.15 ? PIT : null }); }
        if (!ok) continue;
        for (const q of fp) if (q.k !== null) K[q.i] = q.k; else if (!walk(K[q.i]) && K[q.i] !== PIT) K[q.i] = FLOOR;
        const f = flood(G, G.entry.x, G.entry.y), need = [G.exit, G.boss].concat(G.chest || []).filter(Boolean);
        if (!need.every(p => f.seen[Math.floor(p.y) * N + Math.floor(p.x)])) { K.set(K0); continue; }
        const o = 0, c = { o, cx, cy, fp: fp.map(q => ({ i: q.i, k: K[q.i] })) }, sp2 = sp;
        applyLandmark(G, sp2, c, F); any = true; break; } }
    return any; };
  function applyLandmark(G, sp, c, F) {
    const N = G.N, NN = N * N; for (const k of ['HS', 'noFront', 'keep', 'noProp', 'skin']) if (!G[k]) G[k] = k === 'HS' ? new Float32Array(NN).fill(1) : new Uint8Array(NN);
    if (!G.skins) G.skins = []; const tid = SPM.theme(sp, c.o, c.cx, c.cy); let si = G.skins.indexOf(tid); if (si < 0) { G.skins.push(tid); si = G.skins.length - 1; } si++;
    const M = G.spMask = G.spMask || new Uint8Array(NN), lv = G.EL ? G.EL[c.cy * N + c.cx] : 0;
    for (const q of c.fp) { G.skin[q.i] = si; G.noFront[q.i] = 1; G.keep[q.i] = 1; G.noProp[q.i] = 1; G.HS[q.i] = 1; if (G.lowCol) G.lowCol[q.i] = 0; if (!walk(q.k)) M[q.i] = 1;
      if (G.EL) { G.EL[q.i] = lv; if (G.RAMP) G.RAMP[q.i] = 0; } }
    G.spDeco = (G.spDeco || []).concat((sp.deco || []).map(d => { const [x, y] = F.toW(d.u, d.v); return Object.assign({}, d, { x, y }); }));
    G.spLights = (G.spLights || []).concat((sp.lights || []).map(l => { const [x, y] = F.toW(l.u, l.v); return Object.assign({}, l, { x, y }); }));
    (G.landmarks = G.landmarks || []).push({ id: sp.id, cx: c.cx, cy: c.cy }); }

  // ---------------------------------------------------------------------------------------------- the skin theme
  // one theme per placement (its shaders map world -> local); cached by key, so revisiting a cached instance costs nothing
  SPM.theme = (sp, o, cx, cy) => {
    const id = 'sp:' + sp.id + ':' + o + ':' + cx + ':' + cy + (sp.axis ? ':' + sp.axis : ''); if (LW.Themes.all[id]) return id;
    const F = frame(o, cx, cy, sp.door), H = (x, y) => { const L = F.toL(x, y); return sp.h(L[0], L[1]); };
    const hg = { wall: H, floor: H, path: H, low: H, pit: H, rock: H, void: H };
    const sh = (o2, face) => { const [u, v] = F.toL(o2.x, o2.y); sp.shade(o2, u, v, o2.z, face); };
    LW.Themes.reg(id, { ramps: sp.ramps, emissive: sp.emissive || [], hgt: hg, smooth: sp.smooth || {}, falls: false, cliff: 'wall',
      top(kind, x, y, c, o2) { o2.z = o2.hh; sh(o2, 0); },
      side(kind, u, z, c, o2) { sh(o2, o2.f === 0 ? 0 : ((o2.f === 1) === (o === 0) ? 1 : 2)); } });
    return id;
  };

  // ---------------------------------------------------------------------------------------------- render-side extras (world.js finish)
  SPM.decorate = (Z, G, addProp) => {
    if (!G.setpiece && !G.landmarks) return; const sp = G.setpiece ? DEFS[G.setpiece.id] : null; Z.setpiece = G.setpiece; Z.landmarks = G.landmarks || [];
    for (const d of G.spDeco || []) { const p = addProp(Z, { spr: d.spr, x: d.x, y: d.y, z: d.z || 0, r: 0, light: d.light, glow: d.glow, fps: d.fps, fade: d.fade }); if (p && d.dk) p.k += d.dk; }
    for (const l of G.spLights || []) Z.lights.push({ x: l.x, y: l.y, z: l.z || 0, col: l.col, r: l.r || 30, a: l.a || .5, flick: l.flick || 0 });
    if (sp && sp.portal === false && Z.exitProp) Z.exitProp.noDraw = true;
  };

  // ---------------------------------------------------------------------------------------------- sculpting helpers
  // all in local (u, v) units; heights in world units. Shapes return 0 outside.
  const SP = LW.SP = {
    // axis box [u0,u1) x [v0,v1)
    box: (u, v, u0, v0, u1, v1, h) => u >= u0 && u < u1 && v >= v0 && v < v1 ? h : 0,
    inR: (u, v, u0, v0, u1, v1) => u >= u0 && u < u1 && v >= v0 && v < v1,
    // gable roof over [u0,u1)x[v0,v1): eaves at h0, ridge at h1. ridge 'u' runs along u (slopes face the player / away), 'v' along v
    gable: (u, v, u0, v0, u1, v1, h0, h1, ridge = 'u') => { if (u < u0 || u >= u1 || v < v0 || v >= v1) return 0;
      const t = ridge === 'u' ? 1 - Math.abs((v - (v0 + v1) / 2) / ((v1 - v0) / 2)) : 1 - Math.abs((u - (u0 + u1) / 2) / ((u1 - u0) / 2)); return h0 + (h1 - h0) * t; },
    // hip / pyramid roof
    hip: (u, v, u0, v0, u1, v1, h0, h1) => { if (u < u0 || u >= u1 || v < v0 || v >= v1) return 0; const t = Math.min((u - u0) / ((u1 - u0) / 2), (u1 - u) / ((u1 - u0) / 2), (v - v0) / ((v1 - v0) / 2), (v1 - v) / ((v1 - v0) / 2)); return h0 + (h1 - h0) * Math.min(1, t); },
    cyl: (u, v, cu, cv, r, h) => (u - cu) * (u - cu) + (v - cv) * (v - cv) < r * r ? h : 0,
    dist: (u, v, cu, cv) => Math.hypot(u - cu, v - cv),
    // dome cap of radius r rising h above base
    dome: (u, v, cu, cv, r, base, h) => { const d2 = ((u - cu) * (u - cu) + (v - cv) * (v - cv)) / (r * r); return d2 < 1 ? base + h * Math.sqrt(1 - d2) : 0; },
    // steps climbing along +v from v0 (height 0) to v1 (height top), n steps
    steps: (v, v0, v1, top, n) => { if (v < v0) return 0; if (v >= v1) return top; return Math.floor((v - v0) / (v1 - v0) * n + 1) / n * top; },
    // steps going DOWN into the ground along +v (a stairwell): 0 at v0, -depth at v1
    down: (v, v0, v1, depth, n) => { if (v < v0) return 0; if (v >= v1) return -depth; return -Math.floor((v - v0) / (v1 - v0) * n + 1) / n * depth; },
    max: (...a) => { let m = 0; for (const x of a) if (x > m) m = x; return m; },
    fr: x => x - Math.floor(x),
    // window grid on a face: returns 0 frame/wall, 1 glass. cu = cell along, cz = cell up, gw/gh = glass fraction
    win: (a, z, ca, cz, gw, gh, a0 = 0, z0 = 0) => { const p = (a - a0) / ca, q = (z - z0) / cz; if (p < 0 || q < 0) return 0; const fa = p - Math.floor(p), fz = q - Math.floor(q); return fa > (1 - gw) / 2 && fa < 1 - (1 - gw) / 2 && fz > (1 - gh) / 2 && fz < 1 - (1 - gh) / 2 ? 1 : 0; },
    hash, vn, clamp,
  };
})();
