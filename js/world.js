'use strict';
// ============================================================================================================
// LW.World / LW.Themes / LW.Pat / LW.Light — zone layout generation + heightfield raymarch renderer.
// ============================================================================================================
// THE THEME CONTRACT (as implemented here — write themes from this comment + js/art/themes_core.js)
//
// A zone is an N x N tile grid. One tile = 32x16 px diamond, one height unit = 16 px. +x runs screen down-right,
// +y runs screen down-left, the camera looks along (-1,-1). The zone is rendered ONCE into a big image by a
// per-pixel heightfield raymarch, shaded through named palette ramps with 4x4 Bayer dithering.
//
// TILE KINDS (layouts emit these, the theme decides the look)
//   'floor' walkable            'path'  walkable alt surface (road / carpet / rail)
//   'wall'  tall, blocks all    'low'   waist-high ledge / rubble: blocks walking, NOT projectiles
//   'pit'   liquid / chasm: blocks walking, NOT projectiles (height must be negative, >= -1)
//   'rock'  free-standing obstacle, one per cell (boulder / pillar / stump); blocks where its height > 0.15
//   'void'  outside the playable area (still shaded by the theme; fades to theme.bg with distance)
//
// LW.Themes.reg(id, {
//   ramps:   { name:['#dark', ... ,'#light'] }  4-8 colours each, dark -> light. Referenced by NAME via o.m.
//   emissive:['ember']        optional ramp names that glow: receive no cast/contact shadows.
//   ambient: '#687a92'        multiply colour of unlit areas (darker = moodier).
//   bg:      '#05070c'        colour beyond the map (distant void/wall fades into it automatically).
//   fogCol:  '#203040'        optional soft screen-edge haze colour (drawn by drawWeather).
//   blend:   0.8              optional. Organic jitter (tiles) of the floor<->path border. 0 = crisp (carpets).
//   frontScale: 0.3           optional. Walls that stand in FRONT of walkable tiles (they would hide the
//                             playfield) get their height multiplied by this. c.front tells the shader.
//   smooth:  {rock:true}      optional. Kinds shaded as one continuous surface (domes, mounds): only top() is
//                             called for them, use LW.Pat.slope(x,y) for form shading. Default {rock:true}.
//   hgt: { wall:(x,y,c)=>2+c.h*.4, low:()=>.4, pit:()=>-.5, rock:(x,y,c)=>LW.Pat.dome(x,y,c,.36,1.1) }
//        height in world units per kind (defaults: wall 2, low .4, pit -.5, rock dome). x,y are continuous
//        world coords, c is the CELL RECORD:
//          c.ix,c.iy  tile coords          c.kind  kind name          c.h,c.h2,c.h3  stable hashes 0..1
//          c.dist     tiles to the nearest walkable tile (wall/void...) or to the nearest blocker (floor/path)
//          c.front    1 if this blocker stands in front of the playfield (its height is scaled down), else 0
//          c.nb       bitmask of walkable 4-neighbours: 1 = x-1, 2 = y-1, 4 = x+1, 8 = y+1
//          c.same     bitmask (same bits) of 4-neighbours of the SAME kind (carpet borders, pool rims...)
//        Keep walls <= ~2.2. 'void' and 'floor'/'path' may also be given (bumpy ground), default flat 0.
//   top(kind,x,y,c,o)     shade a top face.  Write o.m = ramp name, o.s = brightness 0..1.
//   side(kind,u,z,c,o)    shade a vertical face. u = coordinate along the wall, z = height above ground.
//        kind 'pit' = the inner bank of a pit/pond (z < 0).   Shared, pre-filled fields of o:
//          o.x,o.y  world coords   o.z  height of the pixel   o.hh  height of the surface top at this spot
//          o.f      0 top, 1 = face looking +y (screen left, LIT), 2 = face looking +x (screen right, SHADED)
//          o.hp     per-pixel hash 0..1 (grain)   o.px,o.py  world-image pixel
//          o.raw    set to 1 in side() to skip the automatic face darkening (x0.8 / x0.52), e.g. windows.
//        Leaving o.m unset paints theme.bg. Ground around a rock inside its cell arrives as kind 'floor'.
//        The engine adds: cast shadows (light from the upper-left), a highlight on top edges of side faces,
//        contact shadows under walls, Bayer-dithered quantisation into the ramp.
//   props: [ { spr:'prop_x' | ['prop_a','prop_b'],   sprite id(s) (LW.SPR), anchor bottom-centre
//              on:'floor' | ['wall','void'],         kinds the prop may stand on
//              density:.02,                          chance per matching tile
//              bake:true,                            baked into the image (depth-tested): no collision, free
//              front:false|true,                     optional: only on non-front / only on front cells
//              near:'wall',                          optional (dynamic props): only tiles touching a blocker
//              r:.25,                                collision radius in tiles (dynamic props; 0 = none)
//              light:['#ffbe6e',38,.6],              [colour, radius px, alpha] flickering light
//              flame:{x:0,y:-9,size:1},              animated flame drawn after lighting, px from the anchor
//              glow:true,                            sprite is re-drawn after lighting (self-lit)
//              fps:4, z:0 } ],                       animation speed for multi-frame sprites / lift
//        (light, flame, glow, fps, r may also be set on the sprite itself in LW.Sprites.reg.)
//   lights:  { pit:['#ff7030',40,.35,.1] }   kind -> [colour, radius px, alpha, density] static ambient glows
//   sparkle: { ramp:'water', col:'#8ab8d8', density:.012 }   optional twinkling pixels on one ramp
//   weather: { kind:'leaf'|'snow'|'ember'|'spore'|'ash'|'mote'|'rain'|'glitch', cols:['#..'], rate:6 }
//   mini:    { floor:'#..', path:'#..', wall:'#..', pit:'#..' }  optional minimap colours (default: sampled)
// });
//
// LW.Pat — pattern helpers for shaders. All take (x,y,o,...) and write o.s; ramp arguments are optional
// (when given they set o.m):
//   noise(x,y,o,m,scale,base,amp)   flag(x,y,o,m,moss)   cobble(x,y,o,m,gap)   brick(u,v,o,m)
//   planks(x,y,o,m)   dirt(x,y,o,m)   grass(x,y,o,m)   tiles(x,y,o,m,m2,size)   cracks(x,y,o,amount)
//   snow(x,y,o,m)   ice(x,y,o,m)   water(x,y,o,m)   lava(x,y,o,m)   rockface(u,z,o,m)
//   slope(x,y) -> light factor ~0.5..1.3 from the height gradient (for smooth kinds)
//   dome(x,y,c,r,h) -> height of a jittered boulder dome    pillar(x,y,c,r,h,base) -> round pillar on a plinth
//   mound(x,y,c,h,amp) -> lumpy bank height (walls of earth / snow / flesh)
//
// LAYOUT PARAMS (zone.layout) — all generators are deterministic for a given seed
//   common: type, size (32..96), seed, packDensity (packs per 100 walkable tiles; overrides packs), classic (old generator), rocks (density 0..1), pits (count), lows (count), clumps (count),
//           rim (wall thickness kept around the playfield before it becomes void, default 3), chests (count)
//   path:   rooms (clearings, default 7), width (corridor width >= 3, default 4), spurs (dead ends, default 2)
//   cave:   fill (initial rock ratio .40-.50, default .45)
//   rooms:  rooms (default 7), width (corridor width, default 3), pillars (default true)
//   open:   (uses the common scatter params)
//   arena:  radius (default 10), pillars (default 6), approach (corridor length, default 7), width (default 4)
//   camp:   radius (default 6.5)
//   shapes / shape / plan: free-form spine layouts (winding, loop, lakeside, open, halls, cave, grid) and hand-written plans like
//           'twin halls -> stage -> hall -> casino' — see "plan layouts" below. A shape is rolled per visit from `shapes` (default pool per type).
//
// RUNTIME API
//   LW.World.beginLoad(zoneDef[, id]); LW.World.stepLoad(budgetMs) -> 0..1 (1 = LW.World.cur ready)
//   LW.World.cur = { id, def, theme, N, W, H, entry, exit, entryGate, bossSpot, fire, packSpots, npcSpots,
//                    chestSpots, tentSpots, kindAt(x,y), hgt(x,y), solid(x,y), blocked(x,y,r),
//                    randomFloor(rng), props, lights, minimap, mm(x,y) }
//   LW.cam, LW.World.w2s(x,y,z) / s2w(sx,sy) / focus(x,y) / draw(ctx) / depth(dl) / lights() /
//   drawEmissive(ctx) / updateWeather(dt) / drawWeather(ctx) / addProp({spr,x,y,r,light,flame,glow}) /
//   removeProp(p).   LW.Light.begin(ambient?) / add(x,y,z,r,col,alpha) / addS(sx,sy,r,col,alpha) / apply(ctx)
// ============================================================================================================
(function () {
  const LW = window.LW, W = LW.W, VH = LW.VH, hash = LW.hash, vn = LW.vn, clamp = LW.clamp, fr = LW.fr;
  const KN = ['void', 'floor', 'path', 'wall', 'low', 'pit', 'rock'];
  const VOID = 0, FLOOR = 1, PATH = 2, WALL = 3, LOW = 4, PIT = 5, ROCK = 6;
  const KI = {}; KN.forEach((k, i) => KI[k] = i);
  const now = () => performance.now();

  // ------------------------------------------------------------------------------------------------ themes
  const THEMES = {};
  LW.Themes = {
    all: THEMES,
    reg(id, th) {
      th.id = id; th._names = Object.keys(th.ramps || {}); th._ri = {}; th._rgb = [];
      th._names.forEach((n, i) => { th._ri[n] = i; th._rgb.push(th.ramps[n].map(LW.hex)); });
      th._em = th._names.map(n => (th.emissive || []).includes(n));
      th.hgt = th.hgt || {}; th.props = th.props || [];
      THEMES[id] = th; return th;
    },
    get(id) { if (!THEMES[id]) { console.warn('LW.Themes: unknown theme "' + id + '", using fallback'); return THEMES._fallback; } return THEMES[id]; },
  };

  // ------------------------------------------------------------------------------------------------ patterns
  let HGT = () => 0; // height function of the zone being rendered / current zone
  const Pat = LW.Pat = {
    noise(x, y, o, m, sc = 1.7, base = .3, amp = .5) { if (m) o.m = m; o.s = base + amp * vn(x * sc, y * sc) + (o.hp - .5) * .05; },
    // irregular flagstones (legacy floor). moss = optional ramp for mossy patches
    flag(x, y, o, m, moss) {
      const row = Math.floor(y), off = (row & 1) + hash(row, 7) * .7, u = (x + off) * .5, id = Math.floor(u), fu = (u - id) * 2, fv = y - row;
      if (m) o.m = m; o.s = .64 + .24 * hash(id, row) + (o.hp - .5) * .07 + (vn(x * 3, y * 3) - .5) * .1;
      if (fv < .09 || fu < .09) o.s *= .55; else if (fv < .18 || fu < .18) o.s *= 1.12;
      if (moss && vn(x * .7 + 3.3, y * .7 + 1.1) + (o.hp - .5) * .25 > .68) { o.m = moss; o.s *= .8; }
    },
    // rounded cobbles; gap = optional ramp for the gaps (moss / dirt)
    cobble(x, y, o, m, gap) {
      const X = x * 2, Y = y * 2, ix = Math.floor(X), iy = Math.floor(Y); let d1 = 9, d2 = 9, id = 0, ox = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = ix + i + .5 + (hash(ix + i, iy + j) - .5) * .6, cy = iy + j + .5 + (hash(ix + i + 17, iy + j + 31) - .5) * .6, d = (X - cx) * (X - cx) + (Y - cy) * (Y - cy); if (d < d1) { d2 = d1; d1 = d; id = hash(ix + i + 5, iy + j + 3); ox = X - cx; } else if (d < d2) d2 = d; }
      const e = Math.sqrt(d2) - Math.sqrt(d1); if (m) o.m = m;
      if (e < .13) { if (gap) o.m = gap; o.s = .22; } else { o.s = .6 + .3 * id - ox * .3 + (o.hp - .5) * .06; if (e < .26) o.s -= .12; }
    },
    // brick courses: u along the wall, v up. 4 courses per unit
    brick(u, v, o, m) { const r = Math.floor(v * 4 + 1e-6), fu = u * 2 + (r & 1) * .5, id = Math.floor(fu); if (m) o.m = m; o.s = .74 + .24 * hash(id, r + 31) + (o.hp - .5) * .06; if (v * 4 - r < .2 || fu - id < .13) o.s *= .6; },
    planks(x, y, o, m) { const r = Math.floor(y * 3), off = hash(r, 3) * 2, id = Math.floor((x + off) * .5); if (m) o.m = m; o.s = .5 + .25 * hash(id, r) + (vn(x * 9, y * 1.5 + r) - .5) * .16 + (o.hp - .5) * .05; if (fr(y * 3) < .14 || fr((x + off) * .5) < .04) o.s *= .55; },
    dirt(x, y, o, m) { if (m) o.m = m; o.s = .42 + .3 * vn(x * 1.9, y * 1.9) + .14 * vn(x * 5.1, y * 5.1) + (o.hp > .94 ? .2 : o.hp < .07 ? -.14 : 0); },
    grass(x, y, o, m) { if (m) o.m = m; o.s = .3 + .5 * vn(x * 1.7, y * 1.7) + (o.hp > .92 ? .22 : o.hp < .06 ? -.12 : 0); },
    // square tiles with grout; m2 = optional second ramp for a checker
    tiles(x, y, o, m, m2, size = 1) { const X = x / size, Y = y / size, ix = Math.floor(X), iy = Math.floor(Y), fx = X - ix, fy = Y - iy; o.m = m2 && ((ix + iy) & 1) ? m2 : (m || o.m); o.s = .62 + .2 * hash(ix, iy) + (o.hp - .5) * .06; const e = .07 / size; if (fx < e || fy < e) o.s *= .5; else if (fx < e * 2 || fy < e * 2) o.s *= 1.13; },
    // darkens o.s along thin crack lines (call after another pattern)
    cracks(x, y, o, amt = .5) { const a = vn(x * 1.3 + 7.7, y * 1.3 + 2.1), b = vn(x * 2.9 + 1.3, y * 2.9 + 8.4); if (Math.abs(a - .5) < .018 || Math.abs(b - .5) < .012 * amt * 2) o.s *= .5; },
    snow(x, y, o, m) { if (m) o.m = m; o.s = .7 + .22 * vn(x * 1.1, y * 1.1) + .08 * vn(x * 4, y * 4) + (o.hp > .95 ? .12 : 0); },
    ice(x, y, o, m) { if (m) o.m = m; const d = x * .8 - y * .6; o.s = .45 + .25 * vn(x * .9, y * .9) + (fr(d * 1.5 + vn(x * 2, y * 2) * .6) < .08 ? .3 : 0) + (o.hp - .5) * .04; Pat.cracks(x + 31, y + 17, o, .4); },
    water(x, y, o, m) { if (m) o.m = m; o.s = .32 + .3 * vn(x * 1.3, y * 2.6) + (Math.sin((x + y) * 10 + vn(x * 2, y * 2) * 7) > .9 ? .28 : 0) + (o.hp - .5) * .05; },
    lava(x, y, o, m) { if (m) o.m = m; const v = vn(x * 1.6, y * 1.6), w = vn(x * 4.1 + 9, y * 4.1); o.s = .25 + .75 * Math.pow(Math.abs(v - .5) * 2, .6) * (.6 + .4 * w); o.s = 1 - o.s * .8 + (o.hp - .5) * .06; },
    // craggy natural rock face for side(): strata + vertical fissures
    rockface(u, z, o, m) { if (m) o.m = m; o.s = .5 + .3 * vn(u * 2.3, z * 5) + .12 * vn(u * 7, z * 2) + (o.hp - .5) * .07; if (fr(z * 2.6 + vn(u * 1.5, 3) * .8) < .14) o.s *= .68; if (vn(u * 3.7, z * .7 + 5) > .72) o.s *= .7; },
    slope(x, y) { const e = .04; let gx = (HGT(x + e, y) - HGT(x - e, y)) / (2 * e), gy = (HGT(x, y + e) - HGT(x, y - e)) / (2 * e); gx = clamp(gx, -2.5, 2.5); gy = clamp(gy, -2.5, 2.5); return .5 + .8 * Math.max(0, (.6 * gx - .5 * gy + .62) / Math.sqrt(gx * gx + gy * gy + 1)); },
    dome(x, y, c, r = .34, h = 1.3) { const cx = c.ix + .5 + (c.h2 - .5) * .12, cy = c.iy + .5 + (c.h3 - .5) * .12, rr = r * (.8 + .4 * c.h), d = (x - cx) * (x - cx) + (y - cy) * (y - cy); return d < rr * rr ? Math.sqrt(rr * rr - d) * h / r * .8 + .03 : 0; },
    pillar(x, y, c, r = .28, h = 2, base = .25) { const u = x - c.ix - .5, v = y - c.iy - .5; if (u * u + v * v < r * r) return h; return Math.abs(u) < r + .12 && Math.abs(v) < r + .12 ? base : 0; },
    mound(x, y, c, h = 1, amp = .5) { return h * (1 - amp + amp * (vn(x * 1.3 + 5.5, y * 1.3 + 2.5) * .7 + vn(x * 3.1, y * 3.1) * .3) * 1.4); },
  };

  // fallback theme so a missing theme never crashes a zone
  LW.Themes.reg('_fallback', {
    ramps: { stone: ['#141c26', '#1c2b33', '#2a3f40', '#3f5548', '#5d6e54', '#7f8762', '#a39f77', '#c4bb8e'], dark: ['#07080c', '#0c0e14', '#12151c', '#181c24'], water: ['#0b1224', '#101b33', '#162744', '#1f3657', '#2c4a6b', '#44688a'] },
    ambient: '#687a92', bg: '#05070c',
    top(kind, x, y, c, o) { if (kind === 'pit') return Pat.water(x, y, o, 'water'); if (kind === 'void') { o.m = 'dark'; o.s = .4; return; } if (kind === 'rock') { o.m = 'stone'; o.s = Pat.slope(x, y) * .8; return; } Pat.flag(x, y, o, 'stone'); if (kind === 'path') o.s *= .8; if (kind === 'wall' || kind === 'low') o.s = .75 + .15 * c.h; },
    side(kind, u, z, c, o) { Pat.brick(u, z + 2, o, 'stone'); },
  });

  // ------------------------------------------------------------------------------------------------ layouts
  // G = {N, K:Uint8Array, entry, exit, boss, fire, npc:[], chest:[], tents:[], rng}
  function mkGrid(N, rng) {
    const G = { N, K: new Uint8Array(N * N).fill(WALL), rng, npc: [], chest: [], tents: [], prot: [] }, B = 3;
    G.inb = (x, y) => x >= B && y >= B && x < N - B && y < N - B;
    G.get = (x, y) => (x < 0 || y < 0 || x >= N || y >= N) ? VOID : G.K[y * N + x];
    G.set = (x, y, k) => { if (G.inb(x, y)) G.K[y * N + x] = k; };
    // disc of kind k; noise = edge wobble in tiles; only = kind that may be overwritten (0 = any)
    G.disc = (cx, cy, r, k, noise = 0, only = -1) => {
      const R = Math.ceil(r + noise + 1);
      for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        if (!G.inb(x, y)) continue; const d = Math.hypot(x + .5 - cx, y + .5 - cy), rr = r + (noise ? (vn(x * .55 + cx * 3.1, y * .55 + cy * 1.7) - .5) * 2 * noise : 0);
        if (d < rr && (only < 0 || G.K[y * N + x] === only)) G.K[y * N + x] = k;
      }
    };
    G.line = (x0, y0, x1, y1, w, k, only = -1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) + 1; for (let i = 0; i <= n; i++) { const t = i / n; G.disc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, w / 2, k, 0, only); } };
    G.curve = (x0, y0, x1, y1, bend, w, k, only = -1) => { const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend, n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.5) + 1; for (let i = 0; i <= n; i++) { const t = i / n, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; G.disc(a * x0 + b * mx + c * x1, a * y0 + b * my + c * y1, w / 2, k, 0, only); } };
    G.rect = (x0, y0, x1, y1, k, only = -1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (G.inb(x, y) && (only < 0 || G.K[y * N + x] === only)) G.K[y * N + x] = k; };
    return G;
  }
  const walk = k => k === FLOOR || k === PATH;
  // flood fill over walkable cells from (sx,sy); returns {seen:Uint8Array, n, dist:Int16Array}
  function flood(G, sx, sy) {
    const N = G.N, K = G.K, seen = new Uint8Array(N * N), dist = new Int16Array(N * N).fill(-1), q = new Int32Array(N * N); let h = 0, t = 0, n = 0;
    sx = Math.floor(sx); sy = Math.floor(sy); if (!walk(G.get(sx, sy))) return { seen, n: 0, dist };
    q[t++] = sy * N + sx; seen[sy * N + sx] = 1; dist[sy * N + sx] = 0;
    while (h < t) { const i = q[h++], x = i % N, y = (i / N) | 0; n++; for (let d = 0; d < 4; d++) { const nx = x + (d === 0 ? 1 : d === 1 ? -1 : 0), ny = y + (d === 2 ? 1 : d === 3 ? -1 : 0); if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue; const j = ny * N + nx; if (seen[j] || !walk(K[j])) continue; seen[j] = 1; dist[j] = dist[i] + 1; q[t++] = j; } }
    return { seen, n, dist };
  }
  // chebyshev distance (8-neighbour BFS) from every cell to the nearest cell where pred(kind) is true
  function distMap(G, pred) {
    const N = G.N, K = G.K, D = new Int16Array(N * N).fill(999), q = new Int32Array(N * N); let h = 0, t = 0;
    for (let i = 0; i < N * N; i++) if (pred(K[i])) { D[i] = 0; q[t++] = i; }
    while (h < t) { const i = q[h++], x = i % N, y = (i / N) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue; const j = ny * N + nx; if (D[j] > D[i] + 1) { D[j] = D[i] + 1; q[t++] = j; } } }
    return D;
  }
  const nearProt = (G, x, y, r) => { for (const p of G.prot) if (Math.hypot(x + .5 - p.x, y + .5 - p.y) < (p.r || r)) return true; return false; };
  // place obstacle cells only if every walkable tile stays connected to the entry
  function tryPlace(G, cells, kind) {
    const K = G.K, N = G.N; if (!cells.length) return false;
    for (const i of cells) if (K[i] !== FLOOR || nearProt(G, i % N, (i / N) | 0, 3.2)) return false;
    let total = 0; for (let i = 0; i < N * N; i++) if (walk(K[i])) total++;
    for (const i of cells) K[i] = kind;
    if (flood(G, G.entry.x, G.entry.y).n === total - cells.length) return true;
    for (const i of cells) K[i] = FLOOR; return false;
  }
  function scatter(G, L, d) {
    const N = G.N, K = G.K, rng = G.rng, pv = (k, def) => L[k] !== undefined ? L[k] : def;
    const blob = (cx, cy, r) => { const out = []; for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) if (G.inb(x, y) && Math.hypot(x + .5 - cx, y + .5 - cy) < r + (vn(x * .7 + cx, y * .7 + cy) - .5) * 1.2) out.push(y * N + x); return out; };
    const rc = () => [3 + rng() * (N - 6), 3 + rng() * (N - 6)];
    let n = pv('clumps', d.clumps || 0); for (let t = 0; t < n * 12 && n > 0; t++) { const [x, y] = rc(); if (tryPlace(G, blob(x, y, 1 + rng() * 1.3), WALL)) n--; }
    n = pv('pits', d.pits || 0); for (let t = 0; t < n * 14 && n > 0; t++) { const [x, y] = rc(); if (tryPlace(G, blob(x, y, 1.2 + rng() * 1.5), PIT)) n--; }
    n = pv('lows', d.lows || 0); for (let t = 0; t < n * 14 && n > 0; t++) { let [x, y] = rc(); x |= 0; y |= 0; const len = 2 + ((rng() * 4) | 0), hz = rng() < .5, cells = []; for (let i = 0; i < len; i++) cells.push((y + (hz ? 0 : i)) * N + x + (hz ? i : 0)); if (cells.every(i => i >= 0 && i < N * N) && tryPlace(G, cells, LOW)) n--; }
    const dens = pv('rocks', d.rocks || 0);
    if (dens > 0) for (let y = 4; y < N - 4; y++) for (let x = 4; x < N - 4; x++) { if (rng() > dens || K[y * N + x] !== FLOOR) continue; let ok = true; for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 1; dx++) if (!walk(K[(y + dy) * N + x + dx])) { ok = false; break; } if (ok && !nearProt(G, x, y, 3.2)) K[y * N + x] = ROCK; }
  }
  const P = (x, y, r) => ({ x, y, r });

  const GEN = {
    // winding chain of clearings joined by corridors, a road down the middle, dead-end spurs
    path(G, L) {
      const N = G.N, rng = G.rng, n = clamp(L.rooms || 7, 3, 14), w = Math.max(3, L.width || 4), m = 7; let best = [];
      for (let att = 0; att < 40 && best.length < n; att++) {
        const pts = []; const c = (att + ((rng() * 4) | 0)) & 3; let x = c & 1 ? N - m - rng() * 4 : m + rng() * 4, y = c & 2 ? N - m - rng() * 4 : m + rng() * 4, hd = Math.atan2(N / 2 - y, N / 2 - x) + (rng() - .5);
        pts.push([x, y]);
        while (pts.length < n) { let ok = false; for (let t = 0; t < 30 && !ok; t++) { const a = hd + (rng() - .5) * (1.2 + t * .15), d = 8 + rng() * 3.5, nx = x + Math.cos(a) * d, ny = y + Math.sin(a) * d; if (nx < m || ny < m || nx > N - m || ny > N - m) continue; if (pts.some((p, i) => i < pts.length - 1 && Math.hypot(p[0] - nx, p[1] - ny) < 8.5)) continue; x = nx; y = ny; hd = a; pts.push([x, y]); ok = true; } if (!ok) break; }
        if (pts.length > best.length) best = pts;
      }
      const pts = best, k = pts.length, rad = pts.map((p, i) => i === 0 ? 3 : i === k - 1 ? 4.4 : 2.7 + rng() * 1.7), bends = [];
      pts.forEach((p, i) => G.disc(p[0], p[1], rad[i], FLOOR, 1.1));
      for (let i = 0; i < k - 1; i++) { const b = (rng() - .5) * .3; bends.push(b); G.curve(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], b, w, FLOOR); }
      for (let i = 0; i < k - 1; i++) G.curve(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], bends[i], 1.7, PATH, FLOOR);
      let spurs = L.spurs !== undefined ? L.spurs : 2;
      for (let t = 0; t < 40 && spurs > 0; t++) {
        const i = 1 + ((rng() * (k - 2)) | 0), a = rng() * 6.283, d = 6.5 + rng() * 2, sx = pts[i][0] + Math.cos(a) * d, sy = pts[i][1] + Math.sin(a) * d; if (sx < m - 1 || sy < m - 1 || sx > N - m + 1 || sy > N - m + 1) continue;
        let free = true; for (let y = Math.floor(sy - 3.5); y <= sy + 3.5 && free; y++) for (let x = Math.floor(sx - 3.5); x <= sx + 3.5; x++) if (G.get(x, y) !== WALL) { free = false; break; }
        if (!free) continue; G.line(pts[i][0], pts[i][1], sx, sy, 3, FLOOR, WALL); G.disc(sx, sy, 2.2, FLOOR, .5); G.chest.push({ x: sx, y: sy }); spurs--;
      }
      const l = pts[k - 1], p = pts[k - 2], dl = Math.hypot(l[0] - p[0], l[1] - p[1]) || 1;
      G.entry = { x: pts[0][0], y: pts[0][1] }; G.boss = { x: l[0], y: l[1] }; G.exit = { x: l[0] + (l[0] - p[0]) / dl * 2.6, y: l[1] + (l[1] - p[1]) / dl * 2.6 };
      G.prot.push(P(G.entry.x, G.entry.y, 3), P(G.exit.x, G.exit.y, 3), P(G.boss.x, G.boss.y, 2.5)); G.chest.forEach(c => G.prot.push(P(c.x, c.y, 2)));
      scatter(G, L, { rocks: .035, pits: 2, lows: 2 });
    },
    // cellular-automata cave, floor dilated by one tile so passages are >= 3 wide, largest region kept
    cave(G, L) {
      const N = G.N, rng = G.rng, H = N, fill = clamp(L.fill || .45, .38, .52); let A = new Uint8Array(H * H), bestN = 0, bestA = null;
      for (let att = 0; att < 6; att++) {
        for (let i = 0; i < H * H; i++) { const x = i % H, y = (i / H) | 0; A[i] = (x < 5 || y < 5 || x >= H - 5 || y >= H - 5 || rng() < fill) ? 1 : 0; }
        for (let it = 0; it < 5; it++) { const B = new Uint8Array(H * H); for (let y = 0; y < H; y++) for (let x = 0; x < H; x++) { let c = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; c += (nx < 0 || ny < 0 || nx >= H || ny >= H) ? 1 : A[ny * H + nx]; } B[y * H + x] = (x < 5 || y < 5 || x >= H - 5 || y >= H - 5) ? 1 : c >= 5 ? 1 : 0; } A = B; }
        let open = 0; for (let i = 0; i < H * H; i++) open += 1 - A[i];
        if (open > bestN) { bestN = open; bestA = A.slice(); } if (open > H * H * .28) break;
      }
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!bestA[y * H + x]) G.set(x, y, FLOOR);
      const K = G.K, src = K.slice();
      for (let y = 4; y < N - 4; y++) for (let x = 4; x < N - 4; x++) if (src[y * N + x] === WALL && (src[y * N + x - 1] === FLOOR || src[y * N + x + 1] === FLOOR || src[(y - 1) * N + x] === FLOOR || src[(y + 1) * N + x] === FLOOR)) K[y * N + x] = FLOOR;
      // wall specks of 1-2 tiles left by the dilation become floor
      for (let y = 4; y < N - 4; y++) for (let x = 4; x < N - 4; x++) if (K[y * N + x] === WALL) { let c = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (K[(y + dy) * N + x + dx] === WALL) c++; if (c <= 2) K[y * N + x] = FLOOR; }
      // keep the largest connected region
      let seenAll = new Uint8Array(N * N), big = null;
      for (let i = 0; i < N * N; i++) if (walk(K[i]) && !seenAll[i]) { const f = flood(G, i % N, (i / N) | 0); for (let j = 0; j < N * N; j++) if (f.seen[j]) seenAll[j] = 1; if (!big || f.n > big.n) big = f; }
      if (!big || big.n < 60) { G.disc(N / 2, N / 2, N / 2 - 6, FLOOR, 2); big = flood(G, N / 2, N / 2); }
      for (let i = 0; i < N * N; i++) if (walk(K[i]) && !big.seen[i]) K[i] = WALL;
      // entry / exit = the two tiles farthest apart (double BFS), restricted to roomy tiles
      const D = distMap(G, k => !walk(k)), far = f => { let b = -1, bd = -1; for (let i = 0; i < N * N; i++) if (f.dist[i] > bd && D[i] >= 2) { bd = f.dist[i]; b = i; } return b; };
      let a = far(big); if (a < 0) a = big.seen.indexOf(1); const fa = flood(G, a % N, (a / N) | 0); a = far(fa); const fb = flood(G, a % N, (a / N) | 0); let b = far(fb); if (b < 0) b = a;
      G.entry = { x: (a % N) + .5, y: ((a / N) | 0) + .5 }; G.exit = { x: (b % N) + .5, y: ((b / N) | 0) + .5 }; G.boss = null;
      G.prot.push(P(G.entry.x, G.entry.y, 3), P(G.exit.x, G.exit.y, 3));
      scatter(G, L, { rocks: .03, pits: 3, lows: 0 });
    },
    // rectangular rooms + L corridors; a main chain plus dead-end side rooms; carpet path down the middle
    rooms(G, L) {
      const N = G.N, rng = G.rng, want = clamp(L.rooms || 7, 3, 14), cw = Math.max(3, L.width || 3), R = [];
      for (let t = 0; t < 500 && R.length < want; t++) { const w = 6 + ((rng() * 5) | 0), h = 6 + ((rng() * 5) | 0), x = 4 + ((rng() * (N - 8 - w)) | 0), y = 4 + ((rng() * (N - 8 - h)) | 0); if (R.some(r => x < r.x + r.w + 3 && x + w + 3 > r.x && y < r.y + r.h + 3 && y + h + 3 > r.y)) continue; R.push({ x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1) }); }
      // chain: start at the room nearest a corner, then nearest unvisited
      R.sort((a, b) => (a.cx + a.cy) - (b.cx + b.cy)); if (rng() < .5) R.reverse();
      const chain = [R.shift()]; const nMain = Math.max(2, Math.ceil((R.length + 1) * .72));
      while (R.length && chain.length < nMain) { const l = chain[chain.length - 1]; let bi = 0, bd = 1e9; R.forEach((r, i) => { const d = Math.abs(r.cx - l.cx) + Math.abs(r.cy - l.cy); if (d < bd) { bd = d; bi = i; } }); chain.push(R.splice(bi, 1)[0]); }
      const all = chain.concat(R); all.forEach(r => G.rect(r.x, r.y, r.x + r.w - 1, r.y + r.h - 1, FLOOR));
      const h0 = cw >> 1, h1 = cw - h0 - 1;
      const corr = (a, b) => { const hz = rng() < .5, mx = hz ? b.cx : a.cx, my = hz ? a.cy : b.cy;
        const seg = (x0, y0, x1, y1) => { const xa = Math.min(x0, x1), xb = Math.max(x0, x1), ya = Math.min(y0, y1), yb = Math.max(y0, y1); G.rect(xa - h0, ya - h0, xb + h1, yb + h1, FLOOR, WALL); G.rect(xa - h0, ya - h0, xb + h1, yb + h1, FLOOR, LOW); G.rect(xa - h0, ya - h0, xb + h1, yb + h1, FLOOR, ROCK); G.rect(xa, ya, xb, yb, PATH); };
        seg(a.cx, a.cy, mx, my); seg(mx, my, b.cx, b.cy); };
      for (let i = 0; i < chain.length - 1; i++) corr(chain[i], chain[i + 1]);
      R.forEach(r => { let bi = 0, bd = 1e9; chain.forEach((c, i) => { if (i === chain.length - 1 && chain.length > 2) return; const d = Math.abs(r.cx - c.cx) + Math.abs(r.cy - c.cy); if (d < bd) { bd = d; bi = i; } }); corr(r, chain[bi]); G.chest.push({ x: r.cx + .5, y: r.cy + .5 }); });
      const a = chain[0], z = chain[chain.length - 1], p = chain[chain.length - 2];
      G.entry = { x: a.cx + .5, y: a.cy + .5 }; G.boss = { x: z.cx + .5, y: z.cy + .5 };
      const dx = Math.sign(z.cx - p.cx), dy = Math.sign(z.cy - p.cy), ex = Math.abs(z.cx - p.cx) >= Math.abs(z.cy - p.cy);
      G.exit = { x: z.cx + .5 + (ex ? (dx || 1) * ((z.w >> 1) - 1.5) : 0), y: z.cy + .5 + (ex ? 0 : (dy || 1) * ((z.h >> 1) - 1.5)) };
      G.prot.push(P(G.entry.x, G.entry.y, 2.5), P(G.exit.x, G.exit.y, 2.5), P(G.boss.x, G.boss.y, 2)); G.chest.forEach(c => G.prot.push(P(c.x, c.y, 1.6)));
      // decor: pillars in the corners of big rooms, pools / broken masonry in others
      const K = G.K;
      all.forEach((r, ri) => { if (L.pillars !== false && r.w >= 8 && r.h >= 8) { for (const [px, py] of [[r.x + 2, r.y + 2], [r.x + r.w - 3, r.y + 2], [r.x + 2, r.y + r.h - 3], [r.x + r.w - 3, r.y + r.h - 3]]) if (K[py * N + px] === FLOOR) K[py * N + px] = ROCK; }
        else if (ri > 0 && rng() < .45) { const qx = r.x + 1 + ((rng() * 2) | 0) * (r.w - 4), qy = r.y + 1 + ((rng() * 2) | 0) * (r.h - 4); tryPlace(G, [qy * N + qx, qy * N + qx + 1, (qy + 1) * N + qx, (qy + 1) * N + qx + 1], rng() < .5 ? PIT : LOW); } });
      scatter(G, L, { rocks: 0, pits: 0, lows: 3 });
    },
    // one big ragged field with scattered clumps / pits / low walls and a road from entry to exit
    open(G, L) {
      const N = G.N, rng = G.rng, c = N / 2, R = N / 2 - 5.5, a = rng() * 6.283;
      G.disc(c, c, R, FLOOR, 2.5);
      G.entry = { x: c + Math.cos(a) * (R - 3.5), y: c + Math.sin(a) * (R - 3.5) }; G.exit = { x: c - Math.cos(a) * (R - 3.5), y: c - Math.sin(a) * (R - 3.5) }; G.boss = { x: c - Math.cos(a) * (R - 7), y: c - Math.sin(a) * (R - 7) };
      G.disc(G.entry.x, G.entry.y, 2.5, FLOOR); G.disc(G.exit.x, G.exit.y, 2.5, FLOOR);
      G.curve(G.entry.x, G.entry.y, G.exit.x, G.exit.y, (rng() - .5) * .5, 1.7, PATH, FLOOR);
      G.prot.push(P(G.entry.x, G.entry.y, 3.5), P(G.exit.x, G.exit.y, 3.5), P(G.boss.x, G.boss.y, 2.5));
      const s = N / 40; scatter(G, L, { clumps: Math.round(7 * s * s), pits: Math.round(4 * s * s), lows: Math.round(6 * s * s), rocks: .03 });
    },
    // round boss arena, ring of pillars, a short approach corridor along +x (screen lower-right)
    arena(G, L) {
      const N = G.N, len = clamp(L.approach || 7, 4, 12), R = Math.min(L.radius || 10, (N - len - 9) / 2), cw = Math.max(3, L.width || 4), cy = N / 2, cx = (N - len) / 2 - .5;
      G.disc(cx, cy, R, FLOOR, .6); G.line(cx + R - 2, cy, cx + R + len, cy, cw, FLOOR); G.disc(cx + R + len, cy, 2.4, FLOOR);
      G.line(cx + 2, cy, cx + R + len, cy, 1.7, PATH, FLOOR); G.disc(cx, cy, 2.6, PATH, 0, FLOOR);
      G.entry = { x: cx + R + len, y: cy }; G.boss = { x: cx, y: cy }; G.exit = { x: cx - R + 2.5, y: cy }; G.fire = null;
      G.prot.push(P(G.entry.x, G.entry.y, 3), P(G.exit.x, G.exit.y, 2.5), P(cx, cy, 4));
      const np = L.pillars !== undefined ? L.pillars : 6; for (let i = 0; i < np; i++) { const a = (i + .5) / np * 6.283, px = Math.floor(cx + Math.cos(a) * R * .62), py = Math.floor(cy + Math.sin(a) * R * .62); if (G.get(px, py) === FLOOR) G.set(px, py, ROCK); }
      scatter(G, L, { rocks: 0, pits: 0, lows: 0 });
    },
    // small safe clearing: fire in the middle, NPC spots around it, gates at the back
    camp(G, L) {
      const N = G.N, c = N / 2, R = Math.min(L.radius || 6.5, N / 2 - 6);
      G.disc(c, c, R, FLOOR, .9);
      G.entry = { x: c - R + 1.6, y: c + 1.5 }; G.exit = { x: c + 1.5, y: c - R + 1.6 }; G.fire = { x: c + .5, y: c + .5 }; G.boss = null;
      G.disc(G.entry.x, G.entry.y, 2, FLOOR); G.disc(G.exit.x, G.exit.y, 2, FLOOR);
      G.curve(G.entry.x, G.entry.y, G.fire.x + 1.6, G.fire.y + 1.6, .25, 1.6, PATH, FLOOR); G.curve(G.fire.x + 1.6, G.fire.y + 1.6, G.exit.x, G.exit.y, .25, 1.6, PATH, FLOOR);
      for (const a of [3.5, 4.5, 5.6, 1.2]) G.npc.push({ x: G.fire.x + Math.cos(a) * 3.1, y: G.fire.y + Math.sin(a) * 3.1 });
      for (const a of [3.55, 4.3]) G.tents.push({ x: c + Math.cos(a) * (R - 1.7), y: c + Math.sin(a) * (R - 1.7) });
      G.chest.push({ x: c + R - 2.2, y: c + 1.5 });
      G.prot.push(P(G.entry.x, G.entry.y, 2.5), P(G.exit.x, G.exit.y, 2.5), P(G.fire.x, G.fire.y, 4.5)); G.tents.forEach(t => G.prot.push(P(t.x, t.y, 2))); G.chest.forEach(t => G.prot.push(P(t.x, t.y, 2)));
      scatter(G, L, { rocks: .02, pits: 0, lows: 0 });
    },
  };

  // ------------------------------------------------------------------------------------------------ composite layouts
  // The default generator for path / cave / rooms / open zones (zone.layout.type picks the STYLE; `classic:true` keeps the old one).
  // The map is a coarse grid of S x S tile cells. A long self-avoiding snake runs through it (a randomised Warnsdorff walk: it
  // prefers the cells with the fewest free neighbours, so the route winds through the whole map instead of cutting across).
  // Every route cell gets one PIECE from the style's library, consecutive pieces are joined by the style's CONNECTOR, a few
  // leftover cells become dead-end side rooms with chests, then piece obstacles (pillars, pools, cores) are placed only where the
  // map stays connected, and the usual scatter runs scaled to the map area. LW.Game rolls a new seed (and size) on every visit,
  // so a zone is the same parts in a new arrangement each time.
  const STYLE = {
    path: { pieces: [['clearing', 4], ['blobs', 3], ['ring', 2], ['grove', 2], ['pond', 2], ['crescent', 1]], conn: 'curve', cw: [3.4, 5], road: 1, S: [10.5, 12.5], R: [3.4, 5.4], fill: .76, first: 'clearing', last: 'clearing', sc: { rocks: .03, pits: 2, lows: 2 } },
    cave: { pieces: [['blobs', 5], ['clearing', 2], ['ring', 2], ['pond', 2], ['crescent', 2], ['grove', 1]], conn: 'tunnel', cw: [3, 4.4], road: 0, S: [10.5, 12.5], R: [3.6, 5.8], fill: .84, first: 'blobs', last: 'clearing', sc: { rocks: .03, pits: 2, lows: 0 } },
    rooms: { pieces: [['hall', 4], ['cross', 2], ['twin', 2], ['court', 2], ['octo', 2], ['cover', 2]], conn: 'corr', cw: [3, 3], road: 2, S: [11, 13], R: [3.8, 5.4], fill: .72, first: 'hall', last: 'hall', sc: { rocks: 0, pits: 0, lows: 2 } },
    open: { pieces: [['clearing', 4], ['blobs', 3], ['grove', 2], ['pond', 2], ['ring', 1]], conn: 'curve', cw: [6, 9], road: 1, S: [12, 14], R: [5.2, 7], fill: .9, first: 'clearing', last: 'clearing', sc: { clumps: 4, rocks: .035, pits: 2, lows: 4 } },
  };
  const cellsDisc = (G, cx, cy, r, noise = 0) => { const out = [], N = G.N, R = Math.ceil(r + noise + 1); for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) { if (!G.inb(x, y)) continue; const rr = r + (noise ? (vn(x * .6 + cx * 2.3, y * .6 + cy * 1.9) - .5) * 2 * noise : 0); if (Math.hypot(x + .5 - cx, y + .5 - cy) < rr) out.push(y * N + x); } return out; };
  const cellsRect = (G, x0, y0, x1, y1) => { const out = []; for (let y = Math.floor(y0); y <= Math.floor(y1); y++) for (let x = Math.floor(x0); x <= Math.floor(x1); x++) if (G.inb(x, y)) out.push(y * G.N + x); return out; };
  const rectC = (G, cx, cy, hw, hh, k = FLOOR) => G.rect(Math.floor(cx - hw), Math.floor(cy - hh), Math.floor(cx + hw), Math.floor(cy + hh), k);
  const cellAt = (G, x, y) => Math.floor(y) * G.N + Math.floor(x);
  // pieces carve floor now and push obstacles {cells, kind} to `ob` (placed later, only if the map stays connected)
  const PIECE = {
    clearing(G, x, y, R) { G.disc(x, y, R, FLOOR, 1.1); },
    blobs(G, x, y, R, rng) { G.disc(x, y, R * .6, FLOOR, .8); const n = 2 + ((rng() * 3) | 0); for (let i = 0; i < n; i++) { const a = rng() * 6.283, d = R * (.35 + .3 * rng()); G.disc(x + Math.cos(a) * d, y + Math.sin(a) * d, R * (.42 + .25 * rng()), FLOOR, 1.2); } },
    ring(G, x, y, R, rng, ob) { R = Math.max(R, 5); G.disc(x, y, R, FLOOR, .7); ob.push({ cells: cellsDisc(G, x, y, R * .34, .3), kind: rng() < .5 ? WALL : PIT }); },
    grove(G, x, y, R, rng, ob) { G.disc(x, y, R, FLOOR, 1); const n = 3 + ((rng() * 4) | 0); for (let i = 0; i < n; i++) { const a = rng() * 6.283, d = R * .6 * Math.sqrt(rng()); ob.push({ cells: [cellAt(G, x + Math.cos(a) * d, y + Math.sin(a) * d)], kind: ROCK }); } },
    pond(G, x, y, R, rng, ob) { G.disc(x, y, R, FLOOR, 1); const a = rng() * 6.283; ob.push({ cells: cellsDisc(G, x + Math.cos(a) * R * .3, y + Math.sin(a) * R * .3, R * .36, .5), kind: PIT }); },
    crescent(G, x, y, R, rng, ob) { G.disc(x, y, R, FLOOR, 1); const a = rng() * 6.283; ob.push({ cells: cellsDisc(G, x + Math.cos(a) * R * .55, y + Math.sin(a) * R * .55, R * .42, .4), kind: WALL }); },
    hall(G, x, y, R, rng, ob) { const hw = Math.round(R * (.9 + .4 * rng())), hh = Math.round(R * (.9 + .4 * rng())); rectC(G, x, y, hw, hh);
      if (hw >= 4 && hh >= 4) for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ob.push({ cells: [cellAt(G, x + dx * (hw - 1.5), y + dy * (hh - 1.5))], kind: ROCK }); },
    cross(G, x, y, R) { const a = Math.round(R * 1.3), b = Math.max(2, Math.round(R * .5)); rectC(G, x, y, a, b); rectC(G, x, y, b, a); },
    twin(G, x, y, R, rng) { const o = R * .45, s = rng() < .5 ? 1 : -1; rectC(G, x - o, y - o * s, R * .8, R * .8); rectC(G, x + o, y + o * s, R * .8, R * .8); },
    court(G, x, y, R, rng, ob) { const r = Math.round(R * 1.15); rectC(G, x, y, r, r); const c = Math.max(1, Math.round(R * .28)); ob.push({ cells: cellsRect(G, x - c, y - c, x + c - 1, y + c - 1), kind: rng() < .5 ? PIT : LOW }); },
    octo(G, x, y, R) { for (let yy = Math.floor(y - R - 1); yy <= y + R + 1; yy++) for (let xx = Math.floor(x - R - 1); xx <= x + R + 1; xx++) { const dx = Math.abs(xx + .5 - x), dy = Math.abs(yy + .5 - y); if (dx + dy <= R * 1.35 && Math.max(dx, dy) <= R) G.set(xx, yy, FLOOR); } },
    cover(G, x, y, R, rng, ob) { const hw = R * 1.2, hh = R * 1.05; rectC(G, x, y, hw, hh); const n = 2 + ((rng() * 3) | 0);
      for (let i = 0; i < n; i++) { const hz = rng() < .5, len = 2 + ((rng() * 2) | 0), sx = x + (rng() - .5) * hw * 1.2, sy = y + (rng() - .5) * hh * 1.2, cells = []; for (let k = 0; k < len; k++) cells.push(cellAt(G, sx + (hz ? k : 0), sy + (hz ? 0 : k))); ob.push({ cells, kind: LOW }); } },
  };
  // connectors carve floor between two piece centres; road segments go to `rd` (drawn last, on floor only)
  const CONN = {
    curve(G, a, b, w, rng, rd) { const bend = (rng() - .5) * .45; G.curve(a.x, a.y, b.x, b.y, bend, w, FLOOR); rd.push(() => G.curve(a.x, a.y, b.x, b.y, bend, 1.7, PATH, FLOOR)); },
    tunnel(G, a, b, w, rng) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, n = Math.ceil(d / 1.1), px = -dy / d, py = dx / d, amp = (rng() - .5) * d * .35, ph = rng() * 6.283;
      for (let i = 0; i <= n; i++) { const t = i / n, off = Math.sin(t * Math.PI) * (amp + Math.sin(t * 9 + ph) * .9); G.disc(a.x + dx * t + px * off, a.y + dy * t + py * off, w / 2 + (rng() - .5) * .7, FLOOR, .5); } },
    corr(G, a, b, w, rng, rd) { const h0 = w >> 1, h1 = w - h0 - 1, hz = rng() < .5, ax = Math.floor(a.x), ay = Math.floor(a.y), bx = Math.floor(b.x), by = Math.floor(b.y), mx = hz ? bx : ax, my = hz ? ay : by;
      const seg = (x0, y0, x1, y1) => { const xa = Math.min(x0, x1), xb = Math.max(x0, x1), ya = Math.min(y0, y1), yb = Math.max(y0, y1); G.rect(xa - h0, ya - h0, xb + h1, yb + h1, FLOOR); rd.push(() => G.rect(xa, ya, xb, yb, PATH, FLOOR)); };
      seg(ax, ay, mx, my); seg(mx, my, bx, by); },
  };
  // randomised Warnsdorff snake over an M x M cell grid -> [[cx,cy], ...]
  function snake(M, rng, want) { let best = [], bestSc = -1; const minGap = Math.max(2, Math.round(M * 1.1));
    for (let att = 0; att < 60; att++) {
      const used = new Uint8Array(M * M), free = (x, y) => x >= 0 && y >= 0 && x < M && y < M && !used[y * M + x], D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      const c = (att + ((rng() * 4) | 0)) & 3; let x = c & 1 ? M - 1 : 0, y = c & 2 ? M - 1 : 0; if (rng() < .4) { if (rng() < .5) x = (rng() * M) | 0; else y = (rng() * M) | 0; }
      const path = [[x, y]]; used[y * M + x] = 1;
      while (path.length < want) { let bn = null, bs = 1e9; for (const [dx, dy] of D4) { const nx = x + dx, ny = y + dy; if (!free(nx, ny)) continue; let deg = 0; for (const [ex, ey] of D4) if (free(nx + ex, ny + ey)) deg++; const sc = deg + rng() * 1.6; if (sc < bs) { bs = sc; bn = [nx, ny]; } }
        if (!bn) break; [x, y] = bn; used[y * M + x] = 1; path.push(bn); }
      // pieces in neighbouring cells merge, so a route whose end cell sits next to an earlier stretch near the start is a
      // shortcut (exit right beside the entry). Score by the worst-case walk: BFS over route cells with 4-adjacency.
      const sc = path.length + 3 * Math.min(routeGap(path, M), minGap);
      if (sc > bestSc) { bestSc = sc; best = path; }
      if (path.length >= want && routeGap(path, M) >= minGap) break;
    }
    return best; }
  // shortest 4-adjacent walk from the first to the last route cell, using route cells only
  function routeGap(path, M) { const idx = new Int16Array(M * M).fill(-1); path.forEach(([x, y], i) => { idx[y * M + x] = i; });
    const dist = new Int16Array(M * M).fill(-1), q = [path[0][1] * M + path[0][0]], end = path[path.length - 1][1] * M + path[path.length - 1][0]; dist[q[0]] = 0;
    for (let h = 0; h < q.length; h++) { const c = q[h], x = c % M, y = (c / M) | 0; if (c === end) return dist[c];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, n = ny * M + nx; if (nx < 0 || ny < 0 || nx >= M || ny >= M || idx[n] < 0 || dist[n] >= 0) continue; dist[n] = dist[c] + 1; q.push(n); } }
    return 0; }
  function composite(G, L, style) {
    const N = G.N, rng = G.rng, ST = STYLE[style] || STYLE.path, lerp = (r, t) => r[0] + (r[1] - r[0]) * t;
    const S = lerp(ST.S, rng()), M = Math.max(3, Math.floor((N - 7) / S)), off = (N - M * S) / 2, want = Math.max(5, Math.round(M * M * ST.fill));
    const route = snake(M, rng, want), pickPiece = () => LW.wpick(ST.pieces, rng), ob = [], rd = [];
    const ctr = ([cx, cy], j = .35) => ({ x: off + (cx + .5) * S + (rng() - .5) * S * j, y: off + (cy + .5) * S + (rng() - .5) * S * j });
    const nodes = route.map((c, i) => Object.assign(ctr(c, i === 0 || i === route.length - 1 ? .15 : .35), { piece: i === 0 ? ST.first : i === route.length - 1 ? ST.last : pickPiece(), R: i === route.length - 1 ? ST.R[1] : lerp(ST.R, rng()) }));
    // connectors first, pieces on top (pieces own their obstacles, which are placed last)
    for (let i = 0; i < nodes.length - 1; i++) CONN[ST.conn](G, nodes[i], nodes[i + 1], lerp(ST.cw, rng()), rng, rd);
    nodes.forEach(n => PIECE[n.piece](G, n.x, n.y, n.R, rng, ob));
    // side rooms on leftover cells next to the route (not off the last two rooms), each with a chest
    const onRoute = new Set(route.map(([x, y]) => y * M + x)); let side = 0; const maxSide = Math.max(2, M - 1);
    for (let i = 1; i < route.length - 2 && side < maxSide; i++) { const [cx, cy] = route[i]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= M || ny >= M || onRoute.has(ny * M + nx) || rng() < .45) continue;
        onRoute.add(ny * M + nx); const s = Object.assign(ctr([nx, ny], .3), { R: ST.R[0] * (.8 + .3 * rng()) }); CONN[ST.conn](G, nodes[i], s, ST.cw[0], rng, []); PIECE[rng() < .6 ? ST.first : pickPiece()](G, s.x, s.y, s.R, rng, ob); G.chest.push({ x: s.x, y: s.y }); side++; break; } }
    const a = nodes[0], z = nodes[nodes.length - 1], p = nodes[nodes.length - 2], dl = Math.hypot(z.x - p.x, z.y - p.y) || 1;
    G.entry = { x: a.x, y: a.y }; G.boss = { x: z.x, y: z.y }; G.exit = { x: z.x + (z.x - p.x) / dl * Math.min(3, z.R * .6), y: z.y + (z.y - p.y) / dl * Math.min(3, z.R * .6) };
    G.disc(G.exit.x, G.exit.y, 2, FLOOR);
    G.prot.push(P(G.entry.x, G.entry.y, 3), P(G.exit.x, G.exit.y, 3), P(G.boss.x, G.boss.y, 2.5)); G.chest.forEach(c => G.prot.push(P(c.x, c.y, 2)));
    for (const o of ob) if (o.cells.length) tryPlace(G, o.cells, o.kind);
    for (const f of rd) f();   // roads after the obstacles: a road may run up to a pond and around a pillar
    // scatter counts in the zone data were tuned for ~48-tile maps: scale them with the area
    const k = (N / 48) * (N / 48), sc = {}, Ls = Object.assign({}, L);
    for (const key of ['clumps', 'pits', 'lows']) { sc[key] = Math.round((ST.sc[key] || 0) * k); if (L[key] !== undefined) Ls[key] = Math.round(L[key] * k); }
    sc.rocks = ST.sc.rocks || 0; scatter(G, Ls, sc);
    G.nodes = nodes;
  }
  GEN.composite = composite;

  // ------------------------------------------------------------------------------------------------ plan layouts
  // A zone is a SPINE (a free-form, self-avoiding curve, or a closed loop) with SEGMENTS laid along it in order:
  //   corridors  { k:'path'|'hall'|'tunnel'|'field', len (tiles), w (width), n (parallel copies, halls: 2 = twin hallways), sep (wall between them) }
  //   rooms      { k:'room', shape:<ROOM id>, r (size), water (lake: open water in the middle instead of walkable ice) }
  // e.g. "2 parallel narrow hallways, then a stage room, then narrow hallways, then a casino":
  //   layout:{ type:'rooms', plan:[ {k:'hall',n:2,w:3,len:16}, {k:'room',shape:'stage',r:7}, {k:'hall',w:3,len:12}, {k:'room',shape:'casino',r:9} ] }
  // Without a `plan`, a SHAPE is rolled per visit from layout.shapes (or the defaults for the zone type) and builds one:
  //   winding (one long meandering trail with clearings)   loop (an O: two ways round a lake / chasm / block, boss opposite the entry)
  //   lakeside (path -> lake -> path)   open (one wide open expanse)   halls (rooms strung on straight halls, some twin)
  //   cave (tunnels + caverns)   grid (the old grid-of-rooms dungeon)
  // Extra keys: route:'wind'|'loop' (explicit plans), spurs (dead-end side paths with a chest), core:'pit'|'wall' (loop centre).
  const pk = (a, rng) => a[(rng() * a.length) | 0], P_ = (x, y, r) => ({ x, y, r });
  const ROOM = {
    clearing: { ext: r => r + 1.3, f: (G, x, y, r) => G.disc(x, y, r, FLOOR, 1.1) },
    blobs: { ext: r => r * 1.3, f: (G, x, y, r, rng) => PIECE.blobs(G, x, y, r, rng) },
    ring: { ext: r => Math.max(r, 5) + 1, f: (G, x, y, r, rng, ob) => PIECE.ring(G, x, y, r, rng, ob) },
    grove: { ext: r => r + 1.2, f: (G, x, y, r, rng, ob) => PIECE.grove(G, x, y, r, rng, ob) },
    pond: { ext: r => r + 1.2, f: (G, x, y, r, rng, ob) => PIECE.pond(G, x, y, r, rng, ob) },
    crescent: { ext: r => r + 1.2, f: (G, x, y, r, rng, ob) => PIECE.crescent(G, x, y, r, rng, ob) },
    hall: { ext: r => r * 1.5, f: (G, x, y, r, rng, ob) => PIECE.hall(G, x, y, r, rng, ob) },
    cross: { ext: r => r * 1.35, f: (G, x, y, r) => PIECE.cross(G, x, y, r) },
    court: { ext: r => r * 1.45, f: (G, x, y, r, rng, ob) => PIECE.court(G, x, y, r, rng, ob) },
    octo: { ext: r => r * 1.1, f: (G, x, y, r) => PIECE.octo(G, x, y, r) },
    cover: { ext: r => r * 1.45, f: (G, x, y, r, rng, ob) => PIECE.cover(G, x, y, r, rng, ob) },
    cavern: { ext: r => r * 1.35, f: (G, x, y, r, rng, ob) => { G.disc(x, y, r * .75, FLOOR, 1.4); const n = 3 + ((rng() * 3) | 0); for (let i = 0; i < n; i++) { const a = rng() * 6.283, d = r * (.3 + .35 * rng()); G.disc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.38 + .25 * rng()), FLOOR, 1.5); }
      if (rng() < .6) ob.push({ cells: cellsDisc(G, x + (rng() - .5) * r * .6, y + (rng() - .5) * r * .6, 1 + rng() * 1.2, .4), kind: rng() < .5 ? WALL : PIT }); } },
    arena: { ext: r => r + 1, f: (G, x, y, r, rng, ob) => { G.disc(x, y, r, FLOOR, .6); for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * 6.283; ob.push({ cells: [cellAt(G, x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62)], kind: ROCK }); } } },
    // a wide frozen lake / meadow: ragged lobes, a few ice holes and boulders. water:true = open water in the middle, walk the shore.
    lake: { ext: r => r + 2.6, f: (G, x, y, r, rng, ob, dir, s) => { G.disc(x, y, r * .85, FLOOR, 2.2); const n = 4 + ((rng() * 3) | 0);
      for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rng() * .8, d = r * (.4 + .2 * rng()); G.disc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.45 + .15 * rng()), FLOOR, 1.6); }
      if (s.water) ob.push({ cells: cellsDisc(G, x + (rng() - .5) * r * .3, y + (rng() - .5) * r * .3, r * .48, 1.2), kind: PIT });
      const holes = s.water ? 1 : 2 + ((rng() * 3) | 0); for (let i = 0; i < holes; i++) { const a = rng() * 6.283, d = r * (.35 + .4 * rng()); ob.push({ cells: cellsDisc(G, x + Math.cos(a) * d, y + Math.sin(a) * d, .9 + rng() * .9, .4), kind: PIT }); }
      for (let i = 0; i < 3; i++) { const a = rng() * 6.283, d = r * (.75 + .2 * rng()); ob.push({ cells: [cellAt(G, x + Math.cos(a) * d, y + Math.sin(a) * d)], kind: ROCK }); } } },
    // a theatre: carpeted stage along one long wall behind a waist-high front with steps, pillars at its corners, rows of benches
    stage: { ext: r => r * 1.35, f: (G, x, y, r, rng, ob, dir, s, rd) => { const along = Math.abs(dir.x) >= Math.abs(dir.y), hw = Math.round(r * (along ? 1.15 : .85)), hh = Math.round(r * (along ? .85 : 1.15));
      rectC(G, x, y, hw, hh); const sg = rng() < .5 ? 1 : -1, D = 3, X = Math.floor(x), Y = Math.floor(y);
      // u = coordinate along the stage front, v = depth toward the back wall
      const at = (u, v) => along ? (Y + sg * v) * G.N + X + u : (Y + u) * G.N + X + sg * v, H = along ? hw : hh, V = along ? hh : hw;
      const front = []; for (let u = -H + 1; u <= H - 1; u++) if (Math.abs(u) > 1) front.push(at(u, V - D)); ob.push({ cells: front, kind: LOW });
      ob.push({ cells: [at(-H + 1, V - D - 1)], kind: ROCK }, { cells: [at(H - 1, V - D - 1)], kind: ROCK });
      for (let row = 0; row < 2; row++) { const v = V - D - 3 - row * 2; if (v < -V + 3) break; for (const side of [-1, 1]) { const cells = []; for (let u = 2; u <= H - 3; u++) cells.push(at(side * u, v)); ob.push({ cells, kind: LOW }); } }
      rd.push(() => { for (let u = -H + 1; u <= H - 1; u++) for (let v = V - D + 1; v <= V; v++) { const i = at(u, v); if (G.K[i] === FLOOR) G.K[i] = PATH; } for (const u of [-1, 0, 1]) { const i = at(u, V - D); if (G.K[i] === FLOOR) G.K[i] = PATH; } }); } },
    // a gambling hall: carpet wall to wall, staggered card tables, machines lining the long walls
    casino: { ext: r => r * 1.4, f: (G, x, y, r, rng, ob, dir, s, rd) => { const hw = Math.round(r * 1.15), hh = Math.round(r * .95), X = Math.floor(x), Y = Math.floor(y), N = G.N, along = Math.abs(dir.x) >= Math.abs(dir.y);
      rectC(G, x, y, hw, hh);
      for (let gy = -hh + 3, row = 0; gy <= hh - 3; gy += 4, row++) for (let gx = -hw + 3 + (row & 1) * 2; gx <= hw - 4; gx += 5) {
        if (along ? Math.abs(gy) < 2 : Math.abs(gx) < 2) continue;   // keep an aisle where the spine runs through
        ob.push({ cells: [(Y + gy) * N + X + gx, (Y + gy) * N + X + gx + 1], kind: LOW }); }
      for (let k = -(along ? hw : hh) + 2; k <= (along ? hw : hh) - 2; k += 3) for (const sd of [-1, 1]) { if (Math.abs(k) < 2) continue; ob.push({ cells: [along ? (Y + sd * hh) * N + X + k : (Y + k) * N + X + sd * hw], kind: ROCK }); }
      rd.push(() => G.rect(X - hw + 1, Y - hh + 1, X + hw - 1, Y + hh - 1, PATH, FLOOR)); } },
    // a long nave: two rows of pillars down its length
    vault: { ext: r => r * 1.4, f: (G, x, y, r, rng, ob, dir, s, rd) => { const along = Math.abs(dir.x) >= Math.abs(dir.y), hw = Math.round(r * (along ? 1.25 : .7)), hh = Math.round(r * (along ? .7 : 1.25)), X = Math.floor(x), Y = Math.floor(y), N = G.N;
      rectC(G, x, y, hw, hh); const L2 = along ? hw : hh, o = Math.max(2, (along ? hh : hw) - 2);
      for (let k = -L2 + 2; k <= L2 - 2; k += 3) for (const sd of [-1, 1]) ob.push({ cells: [along ? (Y + sd * o) * N + X + k : (Y + k) * N + X + sd * o], kind: ROCK });
      rd.push(() => along ? G.rect(X - hw + 1, Y - 1, X + hw - 1, Y, PATH, FLOOR) : G.rect(X - 1, Y - hh + 1, X, Y + hh - 1, PATH, FLOOR)); } },
  };
  // corridor kinds: wig = how much the heading wanders per tile, noise = edge wobble, road = draw a road / carpet down the middle
  const CORR = { path: { w: 4, wig: .09, noise: 1, road: 1 }, tunnel: { w: 3.6, wig: .16, noise: .8, road: 0 }, field: { w: 14, wig: .04, noise: 2.6, road: 1 }, hall: { w: 3, wig: 0, noise: 0, road: 1 } };
  const ROOMSETS = { path: ['clearing', 'clearing', 'grove', 'pond', 'blobs', 'crescent', 'ring'], cave: ['cavern', 'cavern', 'blobs', 'pond', 'ring', 'crescent'], rooms: ['hall', 'court', 'cross', 'octo', 'cover', 'vault'], open: ['clearing', 'grove', 'pond', 'blobs'] };
  const SHAPE_POOL = { path: ['winding', 'winding', 'loop', 'lakeside'], open: ['open', 'open', 'lakeside', 'loop'], rooms: ['halls', 'halls', 'grid', 'loop'], cave: ['cave', 'cave', 'loop'] };
  // shape -> { route, plan, spurs, corr }. Shapes fill an AREA BUDGET (~ the walkable area the old generator gave a map of this size,
  // which the xp / density curves were tuned on), so a zone is as long as before whatever its shape.
  const segArea = s => s.k === 'room' ? Math.PI * Math.pow((ROOM[s.shape] || ROOM.clearing).ext(s.r || 4) * .8, 2) : (s.len || 10) * (s.w || (CORR[s.k] || CORR.path).w) * (s.n || 1);
  const planArea = plan => plan.reduce((t, s) => t + segArea(s), 0);
  const budget = N => .37 * N * N;
  const fillPlan = (plan, target, pair, last, max = 14) => { for (let i = 0; i < max && planArea(plan) + segArea(last) < target; i++) plan.push(...pair(i)); plan.push(...[].concat(last)); return plan; };
  const SHAPES = {
    winding(L, N, rng) { const set = ROOMSETS[L.type] || ROOMSETS.path, last = [{ k: 'path', len: 8, w: 4 }, { k: 'room', shape: 'clearing', r: 5.4 }];
      const plan = fillPlan([{ k: 'room', shape: 'clearing', r: 3 }], budget(N), () => [{ k: 'path', len: 9 + rng() * 9, w: 3.6 + rng() * 1.8 }, { k: 'room', shape: pk(set, rng), r: 3.6 + rng() * 2.2 }], last[1]);
      plan.splice(plan.length - 1, 0, last[0]); return { route: 'wind', plan, spurs: L.spurs !== undefined ? L.spurs : 2 }; },
    lakeside(L, N, rng) { const water = L.water !== undefined ? L.water : false, lr = clamp(N * .17, 8, 13), set = ROOMSETS[L.type] || ROOMSETS.path, T = budget(N), lake = { k: 'room', shape: 'lake', r: lr, water };
      const pair = () => [{ k: 'path', len: 8 + rng() * 8, w: 4 + rng() * 1.4 }, { k: 'room', shape: pk(set, rng), r: 3.6 + rng() * 2 }];
      const plan = fillPlan([{ k: 'room', shape: 'clearing', r: 3 }], (T - segArea(lake)) / 2, pair, [{ k: 'path', len: 9, w: 4.5 }, lake], 6);
      fillPlan(plan, T, pair, [{ k: 'path', len: 8, w: 4 }, { k: 'room', shape: 'clearing', r: 5.4 }], 6); return { route: 'wind', spurs: 2, plan }; },
    open(L, N, rng) { const w = clamp(N * .24, 12, 19), T = budget(N);
      return { route: 'wind', spurs: 1, scale: 1.6, plan: [{ k: 'room', shape: 'clearing', r: 3.5 }, { k: 'field', len: clamp((T - 150) / (w * .9), 20, N * 2.2), w }, { k: 'room', shape: 'clearing', r: 6 }] }; },
    halls(L, N, rng) { return { route: 'wind', spurs: L.spurs !== undefined ? L.spurs : 3,
      plan: fillPlan([{ k: 'room', shape: 'hall', r: 3.6 }], budget(N), () => [{ k: 'hall', len: 6 + rng() * 9, w: 3, n: rng() < .3 ? 2 : 1 }, { k: 'room', shape: pk(ROOMSETS.rooms, rng), r: 4 + rng() * 1.8 }], [{ k: 'hall', len: 7, w: 3 }, { k: 'room', shape: 'hall', r: 5.2 }]) }; },
    cave(L, N, rng) { return { route: 'wind', spurs: 3,
      plan: fillPlan([{ k: 'room', shape: 'cavern', r: 3.5 }], budget(N), () => [{ k: 'tunnel', len: 6 + rng() * 9, w: 3.2 + rng() * 1.6 }, { k: 'room', shape: pk(ROOMSETS.cave, rng), r: 4.4 + rng() * 2.6 }], [{ k: 'tunnel', len: 7, w: 4 }, { k: 'room', shape: 'cavern', r: 6.2 }]) }; },
    loop(L, N, rng) { const corr = { rooms: 'hall', cave: 'tunnel', open: 'path' }[L.type] || 'path', set = ROOMSETS[L.type] || ROOMSETS.path, n = clamp(Math.round(N / 14), 3, 6), plan = [];
      for (let i = 0; i < n * 2; i++) plan.push({ k: 'room', shape: i === 0 || i === n ? set[0] : pk(set, rng), r: i === n ? 5.4 : 3.8 + rng() * 2 });
      const per = 2 * Math.PI * (N * 1.3 / 2 - 10), w = clamp((budget(N) - planArea(plan)) / per, corr === 'hall' ? 3 : 3.6, corr === 'hall' ? 4 : 7);
      return { route: 'loop', grow: 1.3, plan, corr, w, core: L.core || (corr === 'hall' ? 'wall' : 'pit'), spurs: 2 }; },
  };
  const segExt = s => s.k === 'room' ? (ROOM[s.shape] || ROOM.clearing).ext(s.r || 4) : 0;
  const segHW = s => { if (s.k === 'room') return 0; const c = CORR[s.k] || CORR.path, w = s.w || c.w; return (s.n || 1) > 1 ? w + (s.sep || 2.5) / 2 : w / 2 + c.noise * .5; };
  // tiles the plan needs (with breathing room) -> minimum map size
  const planNeed = P => { let a = 0; for (const s of P.plan) a += s.k === 'room' ? Math.PI * Math.pow(segExt(s) + 2, 2) : (s.len || 10) * (segHW(s) * 2 + 3.2); return Math.ceil(Math.sqrt(a * (+((typeof process !== 'undefined' && process.env && process.env.PN) || 2)))) + 8; };

  // grow a self-avoiding spine through the map, segment by segment. -> {pts, rooms} or {fail, done}
  function windSpine(N, plan, rng, GAP) {
    const pts = [], rooms = [], links = []; let x, y, a; { const c = (rng() * 4) | 0, m = 6 + rng() * 3; x = c & 1 ? N - m : m; y = c & 2 ? N - m : m; if (rng() < .5) { if (rng() < .5) x = N / 2 + (rng() - .5) * N * .5; else y = N / 2 + (rng() - .5) * N * .5; } a = Math.atan2(N / 2 - y, N / 2 - x) + (rng() - .5) * 1.2; }
    const inB = (px, py, m) => px >= m && py >= m && px <= N - m && py <= N - m;
    const clear = (px, py, hw, skipFrom, skipRoom) => { for (let i = 0; i < skipFrom; i++) { const q = pts[i]; if (Math.hypot(px - q.x, py - q.y) < hw + q.hw + GAP) return false; }
      for (let i = 0; i < rooms.length; i++) { if (i === skipRoom) continue; const q = rooms[i]; if (Math.hypot(px - q.x, py - q.y) < hw + q.ext + GAP) return false; } return true; };
    let lastRoom = -1;
    for (let si = 0; si < plan.length; si++) { const s = plan[si];
      if (s.k === 'room') { const ext = segExt(s), first = si === 0;
        // try the straight-ahead spot, then bend a little
        let ok = false; for (const d of [0, .35, -.35, .7, -.7, 1.05, -1.05]) { const aa = a + d, cx = first ? x : x + Math.cos(aa) * ext, cy = first ? y : y + Math.sin(aa) * ext, skip = Math.max(0, pts.length - Math.ceil(ext + 4));
          if (!inB(cx, cy, ext + 3.5) || !clear(cx, cy, ext, skip, lastRoom)) continue; ok = true; if (!first) links.push([x, y, cx, cy]); a = aa; x = cx; y = cy; break; }
        if (!ok && si === 0) { x = clamp(x, ext + 4, N - ext - 4); y = clamp(y, ext + 4, N - ext - 4); ok = true; }
        if (!ok) return { fail: true, done: si, pts, rooms, links };
        rooms.push({ x, y, ext, s, si, dir: { x: Math.cos(a), y: Math.sin(a) } }); lastRoom = rooms.length - 1;
        // leave the room in a fresh direction (any side), toward open space
        if (si < plan.length - 1) { let best = null, bs = -1; for (let t = 0; t < 10; t++) { const aa = a + (rng() - .5) * 2.4, ex = x + Math.cos(aa) * ext, ey = y + Math.sin(aa) * ext; if (!inB(ex, ey, 5)) continue;
            let room = 0; for (let k = 2; k <= 14; k += 2) { const px = x + Math.cos(aa) * (ext + k), py = y + Math.sin(aa) * (ext + k); if (inB(px, py, 5) && clear(px, py, 2, Math.max(0, pts.length - 4), lastRoom)) room++; else break; }
            if (room > bs) { bs = room; best = aa; } }
          if (best === null) return { fail: true, done: si, pts, rooms, links }; a = best; links.push([x, y, x + Math.cos(a) * ext, y + Math.sin(a) * ext]); x += Math.cos(a) * ext; y += Math.sin(a) * ext; }
        continue; }
      const c = CORR[s.k] || CORR.path, hw = segHW(s), len = Math.max(3, Math.round(s.len || 10)), win = Math.ceil(hw * 2 + GAP + 3), snap = s.k === 'hall';
      let curv = 0, tgt = 0, nextTurn = 4 + ((rng() * 8) | 0), bendT = 0; const start = pts.length;
      if (snap) a = Math.round(a / (Math.PI / 2)) * (Math.PI / 2);   // halls run along the grid axes: clean straight walls on screen
      for (let st = 0; st < len; st++) {
        let want = a; if (snap) { if (--nextTurn <= 0) { want = a + (rng() < .5 ? 1 : -1) * (Math.PI / 2); nextTurn = 5 + ((rng() * 9) | 0); } }
        else { if (--bendT <= 0) { tgt = (rng() < .5 ? -1 : 1) * c.wig * (.5 + rng()); bendT = 5 + ((rng() * 9) | 0); } curv += (tgt - curv) * .3; want = a + curv; }   // S-bends: hold a curvature for a while, then swing
        const cands = snap ? [want, a, a + Math.PI / 2, a - Math.PI / 2] : [0, .15, -.15, .3, -.3, .5, -.5, .8, -.8, 1.1, -1.1].map(d => want + d);
        let moved = false;
        for (const aa of cands) { const nx = x + Math.cos(aa), ny = y + Math.sin(aa), skip = Math.max(0, pts.length - win), look = hw * 2 + 3, lx = x + Math.cos(aa) * look, ly = y + Math.sin(aa) * look;
          if (!inB(nx, ny, hw + 4) || !clear(nx, ny, hw, skip, st < hw + 4 + (lastRoom >= 0 ? rooms[lastRoom].ext : 0) ? lastRoom : -1)) continue;
          if (st < len - 2 && (!inB(lx, ly, hw + 3) || !clear(lx, ly, hw, skip, -1))) continue;
          if (snap && Math.abs(aa - a) > .01) curv = 0; a = aa; x = nx; y = ny; moved = true; break; }
        if (!moved) return { fail: true, done: si + st / len, pts, rooms, links };
        pts.push({ x, y, hw, si, f: (st + 1) / len, s, a });
      }
      lastRoom = -1; if (pts.length === start) return { fail: true, done: si, pts, rooms, links };
    }
    return { pts, rooms, links };
  }
  // closed loop around the map centre: the plan's rooms are spread along it, the first is the entry, the middle one the boss
  function loopSpine(N, P, rng) { const c = N / 2, hw = (P.w || 4) / 2 + .5, R = N / 2 - hw - 6 - 3, ph = rng() * 6.283, ph2 = rng() * 6.283, a0 = rng() * 6.283, ecc = .1 + rng() * .12;
    const rad = t => R * (1 - ecc + ecc * Math.cos(2 * t + ph) + .07 * Math.sin(3 * t + ph2)), pts = [], rooms = [], n = Math.ceil(2 * Math.PI * R);
    const kind = P.corr || 'path', s = { k: kind, w: P.w };
    for (let i = 0; i < n; i++) { const t = a0 + i / n * 6.283, r = rad(t); pts.push({ x: c + Math.cos(t) * r, y: c + Math.sin(t) * r, hw, si: 0, f: i / n, s, a: t + Math.PI / 2 }); }
    const k = P.plan.length; P.plan.forEach((sg, i) => { const t = a0 + i / k * 6.283 + (i && i !== k / 2 ? (rng() - .5) * .5 / k * 6.283 : 0), r = rad(t), ext = Math.min(segExt(sg), R * .5);
      rooms.push({ x: c + Math.cos(t) * r, y: c + Math.sin(t) * r, ext, s: Object.assign({}, sg, { r: Math.min(sg.r, R * .38) }), si: i, dir: { x: -Math.sin(t), y: Math.cos(t) }, out: { x: Math.cos(t), y: Math.sin(t) } }); });
    return { pts, rooms, loop: { c, R: rad, inner: R * (1 - 2 * ecc) - .07 * R } }; }

  function planLayout(G, L, P) {
    const N = G.N, rng = G.rng, ob = [], rd = [], GAP = 2.6;
    let sp = null;
    if (P.route === 'loop') sp = loopSpine(N, P, rng);
    else { let plan = P.plan.map(s => Object.assign({}, s)), best = null;
      for (let shrink = 0; shrink < 6 && !sp; shrink++) { for (let att = 0; att < 50; att++) { const r = windSpine(N, plan, rng, GAP); if (!r.fail) { sp = r; break; } if (!best || r.done > best.done) best = r; }
        if (!sp) plan = plan.map(s => s.k === 'room' ? Object.assign({}, s, { r: Math.max(3, s.r * .93) }) : Object.assign({}, s, { len: (s.len || 10) * .82 })); }
      if (!sp) { sp = best; G.planFail = best.done; } }   // last resort: whatever got furthest (the remaining segments are dropped)
    const { pts, rooms } = sp;
    // corridors: each spine point carves a disc; parallel halls carve two offset copies that merge at both ends
    for (let i = 0; i < pts.length; i++) { const q = pts[i], s = q.s, c = CORR[s.k] || CORR.path, w = s.w || c.w, n = s.n || 1;
      if (n > 1) { const env = Math.min(1, q.f * (s.len || 10) / 3, (1 - q.f) * (s.len || 10) / 3 + .001), off = (w / 2 + (s.sep || 2.5) / 2) * Math.max(0, env), nx = -Math.sin(q.a), ny = Math.cos(q.a);
        for (const sg of [-1, 1]) { const px = q.x + nx * off * sg, py = q.y + ny * off * sg; G.disc(px, py, w / 2, FLOOR, 0); if (c.road) rd.push(() => G.disc(px, py, .5, PATH, 0, FLOOR)); } }
      else { G.disc(q.x, q.y, w / 2, FLOOR, c.noise); G.disc(q.x, q.y, Math.max(1.3, w / 2 - c.noise), FLOOR, 0);   // noise never pinches a corridor shut
        if (c.road && s.k !== 'field') rd.push(() => G.disc(q.x, q.y, s.k === 'hall' ? .5 : .85, PATH, 0, FLOOR)); }
    }
    for (const [x0, y0, x1, y1] of sp.links || []) G.line(x0, y0, x1, y1, 3, FLOOR);   // room centre <-> corridor mouth
    if (sp.loop && P.core !== 'wall') { const L0 = sp.loop, rr = L0.inner - (P.w || 4) / 2 - 3.2; if (rr > 3) ob.push({ cells: cellsDisc(G, L0.c, L0.c, rr, 1.4), kind: PIT }); }
    const field = pts.filter(q => q.s.k === 'field'); if (field.length) { const s = field[0].s; for (let i = 0; i < field.length; i += 3) { const q = field[i]; rd.push(() => G.disc(q.x, q.y, .85, PATH, 0, FLOOR)); } }
    // rooms on top
    for (const r of rooms) { const R0 = ROOM[r.s.shape] || ROOM.clearing; R0.f(G, r.x, r.y, r.s.r || 4, rng, ob, r.dir, r.s, rd); }
    // entry / boss / exit
    const first = rooms.find(r => r.si === 0), last = P.route === 'loop' ? rooms[Math.floor(rooms.length / 2)] : rooms.length && rooms[rooms.length - 1].si === Math.max(...rooms.map(q => q.si)) && (!pts.length || rooms[rooms.length - 1].si > pts[pts.length - 1].si) ? rooms[rooms.length - 1] : null;
    G.entry = first ? { x: first.x, y: first.y } : { x: pts[0].x, y: pts[0].y };
    if (last) { const dir = last.out || last.dir, d = Math.min(3.2, last.ext * .55); G.boss = { x: last.x, y: last.y }; G.exit = { x: last.x + dir.x * d, y: last.y + dir.y * d }; }
    else { const q = pts[pts.length - 1], b = pts[Math.max(0, pts.length - 6)]; G.exit = { x: q.x, y: q.y }; G.boss = { x: b.x, y: b.y }; }
    G.disc(G.entry.x, G.entry.y, 2.4, FLOOR); G.disc(G.exit.x, G.exit.y, 2, FLOOR);
    G.prot.push(P_(G.entry.x, G.entry.y, 3), P_(G.exit.x, G.exit.y, 3), P_(G.boss.x, G.boss.y, 2.5));
    // dead-end spurs with a chest, branching off the spine into empty space
    let spurs = P.spurs || 0; const all = pts.concat(rooms.map(r => ({ x: r.x, y: r.y, hw: r.ext })));
    for (let t = 0; t < 60 && spurs > 0 && pts.length; t++) { const q = pts[(rng() * pts.length) | 0], side = rng() < .5 ? 1 : -1, aa = q.a + side * (Math.PI / 2 + (rng() - .5) * .8), d = q.hw + 5 + rng() * 3, ex = q.x + Math.cos(aa) * d, ey = q.y + Math.sin(aa) * d;
      if (ex < 7 || ey < 7 || ex > N - 7 || ey > N - 7) continue; let free = true;
      for (const o of all) { if (o === q) continue; const dd = Math.hypot(ex - o.x, ey - o.y); if (dd < (o.hw || 2) + 2.4 + GAP) { free = false; break; } }
      if (!free) continue; G.line(q.x, q.y, ex, ey, 3, FLOOR, WALL); G.disc(ex, ey, 2.2, FLOOR, .5); G.chest.push({ x: ex, y: ey }); all.push({ x: ex, y: ey, hw: 3 }); spurs--; }
    G.chest.forEach(c => G.prot.push(P_(c.x, c.y, 2)));
    for (const o of ob) if (o.cells.length) tryPlace(G, o.cells, o.kind);
    for (const f of rd) f();
    const sc = P.scatter || ({ path: { rocks: .03, pits: 1, lows: 2 }, cave: { rocks: .03, pits: 2, lows: 0 }, rooms: { rocks: 0, pits: 0, lows: 1 }, open: { clumps: 3, rocks: .03, pits: 2, lows: 3 } }[L.type] || { rocks: .02 });
    const k = (N / 48) * (N / 48) * (P.scale || 1), Ls = Object.assign({}, L), s2 = {}; for (const key of ['clumps', 'pits', 'lows']) { s2[key] = Math.round((sc[key] || 0) * k); if (L[key] !== undefined) Ls[key] = Math.round(L[key] * k * .5); }
    s2.rocks = sc.rocks || 0; scatter(G, Ls, s2);
    G.nodes = rooms.map(r => ({ x: r.x, y: r.y, piece: r.s.shape, R: r.s.r }));
    G.shape = P.name || 'plan';
  }
  // which plan (if any) a layout uses: an explicit plan, a forced shape, or one rolled from the pool for the zone type
  function planFor(L, rng, N) {
    if (L.classic || L.type === 'camp' || L.type === 'arena') return null;
    if (L.plan) return { route: L.route || 'wind', plan: L.plan, spurs: L.spurs || 0, core: L.core, corr: L.corr, w: L.w, name: 'plan' };
    const pool = L.shapes || SHAPE_POOL[L.type]; if (!pool) return null;
    const name = L.shape || pk(pool, rng); if (name === 'grid' || !SHAPES[name]) return { grid: true, name };
    return Object.assign(SHAPES[name](L, N, rng), { name });
  }
  LW.Layouts_extra = { ROOM, CORR, SHAPES, SHAPE_POOL };

  // run a generator, verify connectivity, derive key points
  function buildLayout(def) {
    const L = Object.assign({ type: 'path', size: 44, seed: 1 }, def.layout || {}), rng = LW.RNG((L.seed | 0) * 7919 + 13);
    let N = clamp(L.size | 0, 24, 96); const PL = planFor(L, rng, N); if (PL && PL.plan) N = clamp(PL.grow ? Math.round(N * PL.grow) : Math.max(N, planNeed(PL)), 24, 96);
    const G = mkGrid(N, rng);
    if (PL && PL.plan) planLayout(G, L, PL); else if (!L.classic && STYLE[L.type]) composite(G, L, L.type); else (GEN[L.type] || GEN.path)(G, L);
    if (PL) G.shape = PL.name;
    const K = G.K, cellOf = p => ({ x: Math.floor(p.x), y: Math.floor(p.y) });
    for (const p of [G.entry, G.exit]) { const c = cellOf(p); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (G.inb(c.x + dx, c.y + dy) && !walk(G.get(c.x + dx, c.y + dy))) G.set(c.x + dx, c.y + dy, FLOOR); }
    for (let i = 0; i < N * N; i++) { const x = i % N, y = (i / N) | 0; if (!G.inb(x, y) && K[i] !== WALL) K[i] = WALL; }
    let f = flood(G, G.entry.x, G.entry.y);
    if (!f.seen[Math.floor(G.exit.y) * N + Math.floor(G.exit.x)]) { G.line(G.entry.x, G.entry.y, G.exit.x, G.exit.y, 3, FLOOR); f = flood(G, G.entry.x, G.entry.y); }   // never happens; belt and braces
    for (let i = 0; i < N * N; i++) if (walk(K[i]) && !f.seen[i]) K[i] = WALL;
    // isolated obstacles that ended up unreachable-adjacent are fine. Walls far from the playfield become void.
    const rim = L.rim || 3, DW = distMap(G, walk), DB = distMap(G, k => !walk(k));
    for (let i = 0; i < N * N; i++) if (K[i] !== VOID && K[i] !== PIT && !walk(K[i]) && DW[i] > rim) K[i] = VOID;   // big lakes / chasms stay
    G.DW = DW; G.DB = DB; G.L = L; G.fE = f;
    const ok = (p, cl = 1) => { const x = Math.floor(p.x), y = Math.floor(p.y); return x >= 0 && y >= 0 && x < N && y < N && walk(K[y * N + x]) && DB[y * N + x] >= cl; };
    const snap = p => { if (!p) return null; if (ok(p)) return p; let b = null, bd = 1e9; for (let i = 0; i < N * N; i++) if (walk(K[i]) && f.seen[i]) { const d = Math.hypot((i % N) + .5 - p.x, ((i / N) | 0) + .5 - p.y); if (d < bd) { bd = d; b = i; } } return b === null ? p : { x: (b % N) + .5, y: ((b / N) | 0) + .5 }; };
    G.entry = snap(G.entry); G.exit = snap(G.exit); G.boss = snap(G.boss) || { x: (G.exit.x * 3 + G.entry.x) / 4, y: (G.exit.y * 3 + G.entry.y) / 4 }; G.boss = snap(G.boss);
    G.npc = G.npc.map(snap); G.chest = G.chest.map(snap); G.tents = G.tents.filter(t => ok(t));
    // extra chest spots: roomy tiles with the biggest detour from the entry->exit route
    const fX = flood(G, G.exit.x, G.exit.y), short = f.dist[Math.floor(G.exit.y) * N + Math.floor(G.exit.x)], wantC = L.chests !== undefined ? L.chests : (L.type === 'camp' ? 1 : L.type === 'arena' ? 0 : 3);
    if (G.chest.length > wantC) G.chest.length = wantC;
    for (let guard = 0; G.chest.length < wantC && guard < 8; guard++) { let b = -1, bs = 6; for (let i = 0; i < N * N; i++) { if (!f.seen[i] || DB[i] < 2) continue; const x = (i % N) + .5, y = ((i / N) | 0) + .5, det = f.dist[i] + fX.dist[i] - short; if (det <= bs) continue; if (G.chest.some(c => Math.hypot(c.x - x, c.y - y) < 9) || Math.hypot(G.entry.x - x, G.entry.y - y) < 6 || Math.hypot(G.exit.x - x, G.exit.y - y) < 5) continue; bs = det; b = i; } if (b < 0) break; G.chest.push({ x: (b % N) + .5, y: ((b / N) | 0) + .5 }); }
    // pack spots: best-candidate sampling over roomy tiles, >= 7 tiles from the entry
    let walkN = 0; for (let i = 0; i < N * N; i++) if (f.seen[i]) walkN++; G.walkN = walkN;
    const nP = L.type === 'camp' ? 0 : L.packDensity ? Math.max(3, Math.round(walkN * L.packDensity / 100)) : (L.packs !== undefined ? L.packs : (def.packs && def.packs.n) || 12), cand = [];
    for (let cl = 2; cl >= 1 && cand.length < nP * 3; cl--) { cand.length = 0; for (let i = 0; i < N * N; i++) { if (!f.seen[i] || DB[i] < cl) continue; const x = (i % N) + .5, y = ((i / N) | 0) + .5; if (Math.hypot(x - G.entry.x, y - G.entry.y) < 7 || Math.hypot(x - G.exit.x, y - G.exit.y) < 3 || Math.hypot(x - G.boss.x, y - G.boss.y) < 4) continue; cand.push({ x, y }); } }
    G.packs = [];
    for (let n = 0; n < nP && cand.length; n++) { let b = null, bd = -1; for (let t = 0; t < 40; t++) { const c = cand[(rng() * cand.length) | 0]; let d = 1e9; for (const p of G.packs) d = Math.min(d, Math.hypot(p.x - c.x, p.y - c.y)); if (d > bd) { bd = d; b = c; } } G.packs.push({ x: b.x, y: b.y }); }
    return G;
  }
  LW.Layouts = { GEN, build: buildLayout, KN };

  // ------------------------------------------------------------------------------------------------ renderer
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  const World = LW.World = { cur: null, t: 0 };
  LW.cam = { x: 0, y: 0 };
  const cache = []; let job = null;

  World.beginLoad = function (def, id) {
    def = def || {}; const L = def.layout || {};
    id = id || def.id || [def.theme, L.type, L.size, L.seed].join('_');
    const hit = cache.findIndex(z => z.id === id);
    if (hit >= 0) { const z = cache.splice(hit, 1)[0]; cache.push(z); job = { stage: 9, Z: z }; return; }
    job = { stage: 0, def, id, row: 0, t0: now() };
  };
  World.stepLoad = function (budget = 12) {
    if (!job) return World.cur ? 1 : 0;
    const t0 = now(); let p = 0;
    do {
      const j = job;
      if (j.stage === 0) { prep(j); j.stage = 1; p = .04; }
      else if (j.stage === 1) { const y1 = Math.min(j.WH, j.row + 4); renderRows(j, j.row, y1); j.row = y1; p = .04 + .82 * j.row / j.WH; if (j.row >= j.WH) j.stage = 2; }
      else if (j.stage === 2) { finalize(j); j.stage = 3; p = .93; }
      else if (j.stage === 3) { finish(j); j.stage = 9; p = .99; }
      else { const Z = j.Z; if (!cache.includes(Z)) { cache.push(Z); while (cache.length > 3) cache.shift(); } Z.loadMs = Z.loadMs || Math.round(now() - j.t0); activate(Z); job = null; return 1; }
    } while (now() - t0 < budget);
    return p;
  };
  // synchronous convenience (tools): LW.World.load(def) -> cur
  World.load = function (def, id) { World.beginLoad(def, id); while (World.stepLoad(1000) < 1); return World.cur; };

  function prep(j) {
    const def = j.def, th = j.th = LW.Themes.get(def.theme), G = j.G = buildLayout(def), N = j.N = G.N, K = j.K = G.K;
    const fs = th.frontScale !== undefined ? th.frontScale : .3;
    const cells = j.cells = new Array(N * N), SC = j.SC = new Float32Array(N * N), FADE = j.FADE = new Float32Array(N * N), MAXH = j.MAXH = new Float32Array(N * N), OCC = j.OCC = new Uint8Array(N * N);
    const wk = (x, y) => x >= 0 && y >= 0 && x < N && y < N && walk(K[y * N + x]);
    for (let i = 0; i < N * N; i++) {
      const ix = i % N, iy = (i / N) | 0, k = K[i], w = walk(k); let front = 0, sc = 1;
      if (k === WALL) { let d = 9; for (let a = 0; a <= 3; a++) for (let b = 0; b <= 3; b++) { if (!a && !b || Math.abs(a - b) > 1) continue; if (wk(ix - a, iy - b)) d = Math.min(d, Math.max(a, b)); } if (d <= 2) { front = 1; sc = fs; } else if (d === 3) { front = 1; sc = (fs + 1) / 2; } }
      const dist = w ? G.DB[i] : G.DW[i];
      const sm = (x, y) => x >= 0 && y >= 0 && x < N && y < N && K[y * N + x] === k;
      cells[i] = { ix, iy, kind: KN[k], k, h: hash(ix * 3 + 1, iy * 5 + 2), h2: hash(ix + 50, iy + 9), h3: hash(ix + 9, iy + 50), dist, front, same: (sm(ix - 1, iy) ? 1 : 0) | (sm(ix, iy - 1) ? 2 : 0) | (sm(ix + 1, iy) ? 4 : 0) | (sm(ix, iy + 1) ? 8 : 0), nb: (wk(ix - 1, iy) ? 1 : 0) | (wk(ix, iy - 1) ? 2 : 0) | (wk(ix + 1, iy) ? 4 : 0) | (wk(ix, iy + 1) ? 8 : 0) };
      SC[i] = sc; FADE[i] = w ? 1 : (dist <= 2 ? 1 : clamp(1 - (dist - 2) * .2, 0, 1)) * clamp(Math.min(ix, iy, N - 1 - ix, N - 1 - iy) / 3, 0, 1);
      OCC[i] = !w && k !== VOID && k !== PIT && dist <= 3 ? 1 : 0;
    }
    const HF = j.HF = KN.map((n, k) => th.hgt[n] || (k === WALL ? () => 2 : k === LOW ? () => .4 : k === PIT ? () => -.5 : k === ROCK ? (x, y, c) => Pat.dome(x, y, c) : null));
    const hgt = j.hgt = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y); if (ix < 0 || iy < 0 || ix >= N || iy >= N) return 0; const i = iy * N + ix, f = HF[K[i]]; if (!f) return 0; const h = f(x, y, cells[i]) * SC[i]; return h < -1 ? -1 : h; };
    HGT = hgt; let top = 0;
    for (let i = 0; i < N * N; i++) { if (!HF[K[i]]) { MAXH[i] = 0; continue; } const ix = i % N, iy = (i / N) | 0; let m = -9; for (let a = 0; a < 7; a++) for (let b = 0; b < 7; b++) { const h = hgt(ix + .001 + a * .1663, iy + .001 + b * .1663); if (h > m) m = h; } MAXH[i] = m > 0 ? m + .12 : m; if (MAXH[i] > top) top = MAXH[i]; }
    j.top = top; j.KTOP = Math.ceil(top * 16) + 1;
    const PT = j.KTOP + 56; j.OX = N * 16 + 24; j.OY = PT; j.WW = N * 32 + 48; j.WH = N * 16 + PT + 24;
    const n = j.WW * j.WH; j.SH = new Float32Array(n); j.ZF = new Float32Array(n); j.DEP = new Float32Array(n); j.MT = new Uint8Array(n); j.FC = new Uint8Array(n); j.CI = new Int16Array(n).fill(-1);
    j.spark = []; j.sparkIdx = th.sparkle ? th._ri[th.sparkle.ramp] : -1;
    j.smooth = KN.map(nm => { const s = th.smooth || { rock: true }; return !!s[nm]; });
  }

  const O = { m: null, s: 0, raw: 0, x: 0, y: 0, z: 0, hh: 0, f: 0, hp: 0, px: 0, py: 0 };
  function renderRows(j, y0, y1) {
    const { N, K, cells, MAXH, hgt, th, WW, OX, OY, KTOP, SH, ZF, DEP, MT, FC, CI, FADE, OCC, smooth } = j, ri = th._ri, em = th._em, ZT = KTOP / 16, blend = th.blend !== undefined ? th.blend : .8, topH = j.top, o = O, spI = j.sparkIdx, spD = th.sparkle ? th.sparkle.density || .012 : 0;
    for (let py = y0; py < y1; py++) {
      const s = (py - OY + .5) / 8;
      for (let px = 0; px < WW; px++) {
        const a = (px - OX + .5) / 16, bx = (s + a) / 2, by = (s - a) / 2, i = py * WW + px;
        if (bx + ZT < 0 || by + ZT < 0 || bx - 1 >= N || by - 1 >= N) { MT[i] = 255; continue; }
        let k = KTOP, x = 0, y = 0, z = 0, hh = 0, ix = 0, iy = 0, inG = false, hit = false;
        for (; k >= -16; k--) {
          z = k / 16; x = bx + z; y = by + z; ix = Math.floor(x); iy = Math.floor(y); inG = ix >= 0 && iy >= 0 && ix < N && iy < N;
          if (inG) { if (MAXH[iy * N + ix] < z) continue; hh = hgt(x, y); if (hh >= z) { hit = true; break; } }
          else if (k <= 0) break;
        }
        if (!inG || !hit) { MT[i] = 255; continue; }
        const ci = iy * N + ix, c = cells[ci]; let kk = K[ci], f = 0;
        if (FADE[ci] <= 0) { MT[i] = 255; DEP[i] = x + y; continue; }
        if (hh >= z + .0625 && !smooth[kk] && hh - hgt(x + .0625, y + .0625) > .2) {
          const A = hgt(x + .0625, y) >= z + .0625, B = hgt(x, y + .0625) >= z + .0625;
          f = A && !B ? 1 : B && !A ? 2 : (y - iy > x - ix ? 1 : 2);
        }
        const zs = f ? z : hh;
        o.m = null; o.s = .5; o.raw = 0; o.x = x; o.y = y; o.z = zs; o.hh = hh; o.f = f; o.hp = hash(px, py); o.px = px; o.py = py;
        if (f === 0) {
          if (kk !== PIT && kk !== VOID && hh < .02 && hh > -.02) { if (kk !== PATH) kk = FLOOR; }
          if ((kk === FLOOR || kk === PATH) && blend > 0) {
            const jx = Math.floor(x + (vn(x * 2.3, y * 2.3) - .5) * blend), jy = Math.floor(y + (vn(x * 2.3 + 9.1, y * 2.3 + 4.7) - .5) * blend);
            if (jx >= 0 && jy >= 0 && jx < N && jy < N) { const tj = K[jy * N + jx]; if (tj === FLOOR || tj === PATH) kk = tj; }
          }
          th.top(KN[kk], x, y, c, o);
        } else {
          th.side(z < 0 ? 'pit' : KN[kk], f === 1 ? x : y, z, c, o);
          if (!o.raw) o.s *= f === 1 ? .8 : .52;
        }
        const M = o.m === null ? 255 : (ri[o.m] | 0); let S = o.s;
        if (M !== 255) {
          if (f === 0 && !em[M]) { let qx = x, qy = y, qz = zs + .06; for (let q = 0; q < 30; q++) { qx -= .12; qy += .1; qz += .124; if (qz > topH) break; const cx = Math.floor(qx), cy = Math.floor(qy); if (cx < 0 || cy < 0 || cx >= N || cy >= N) break; if (MAXH[cy * N + cx] > qz && hgt(qx, qy) > qz) { S *= .6; break; } } }
          const fd = FADE[ci]; if (fd < 1) S *= fd;
          if (M === spI && hash(px * 3 + 1, py * 7 + 2) < spD) j.spark.push(px, py);
        }
        SH[i] = S; MT[i] = M; ZF[i] = zs; DEP[i] = x + y; CI[i] = ci;
        FC[i] = f | (OCC[ci] && ((f > 0 && z >= 0) || hh > .15) ? 4 : 0) | (M !== 255 && em[M] ? 8 : 0);
      }
    }
  }

  function finalize(j) {
    const { WW, WH, SH, ZF, MT, FC, CI, th } = j, n = WW * WH, rgb = th._rgb, bg = LW.hex(th.bg || '#000000');
    const img = j.img = LW.mk(WW, WH), g = j.g = img.getContext('2d'), id = j.idata = g.createImageData(WW, WH), IMG = id.data;
    for (let i = 0; i < n; i++) {
      const M = MT[i], p = i * 4; IMG[p + 3] = 255;
      if (M === 255) { IMG[p] = bg[0]; IMG[p + 1] = bg[1]; IMG[p + 2] = bg[2]; continue; }
      let s = SH[i]; const fc = FC[i], f = fc & 3;
      if (f === 0 && !(fc & 8)) {
        if (ZF[i] > .15) { const b = i + WW; if (b < n && (FC[b] & 3) !== 0 && CI[b] === CI[i]) s *= 1.18; }
        else if (ZF[i] > -.1) { const a = i - WW, a2 = a - WW; if (a >= 0 && (FC[a] & 3) !== 0 && ZF[a] >= 0) s *= .7; else if (a2 >= 0 && (FC[a2] & 3) !== 0 && ZF[a2] >= 0) s *= .85; }
      }
      const rp = rgb[M], m = rp.length - 1;
      let q = Math.floor(clamp(s, 0, 1) * m + .5 + (BAYER[((i % WW) & 3) + (((i / WW) | 0) & 3) * 4] - .5) * .75); q = q < 0 ? 0 : q > m ? m : q;
      const c = rp[q]; IMG[p] = c[0]; IMG[p + 1] = c[1]; IMG[p + 2] = c[2];
    }
  }

  const sprOf = id => LW.SPR[id] || null;
  function finish(j) {
    const { N, K, cells, hgt, th, WW, WH, OX, OY, DEP, FC, CI, FADE, OCC, G } = j, n = WW * WH, IMG = j.idata.data, bg = LW.hex(th.bg || '#000000');
    const Z = j.Z = { id: j.id, def: j.def, theme: th, N, W: WW, H: WH, OX, OY, img: j.img, entry: G.entry, exit: G.exit, bossSpot: G.boss, fire: G.fire || null, packSpots: G.packs, npcSpots: G.npc, chestSpots: G.chest, tentSpots: G.tents, props: [], lights: [], occ: [], spark: j.spark, K, cells, layout: G.L };
    const kOn = p => (Array.isArray(p.on) ? p.on : [p.on || 'floor']).map(s => KI[s]);
    const keyPts = [G.entry, G.exit, G.boss, G.fire].concat(G.npc, G.chest, G.tents).filter(Boolean);
    // --- collision grid (4 per tile): 0 free, 1 blocks walking (pit / low), 2 solid (wall / rock / void)
    const CG = N * 4, COL = Z.COL = new Uint8Array(CG * CG);
    for (let gy = 0; gy < CG; gy++) for (let gx = 0; gx < CG; gx++) { const x = (gx + .5) / 4, y = (gy + .5) / 4, k = K[(gy >> 2) * N + (gx >> 2)]; COL[gy * CG + gx] = k === VOID || k === WALL ? 2 : k === LOW ? 1 : k === PIT ? (hgt(x, y) < -.1 ? 1 : 0) : k === ROCK ? (hgt(x, y) > .15 ? 2 : 0) : 0; }
    const stamp = (x, y, r, v) => { for (let gy = Math.floor((y - r) * 4); gy <= (y + r) * 4; gy++) for (let gx = Math.floor((x - r) * 4); gx <= (x + r) * 4; gx++) if (gx >= 0 && gy >= 0 && gx < CG && gy < CG && Math.hypot((gx + .5) / 4 - x, (gy + .5) / 4 - y) < r && COL[gy * CG + gx] < v) COL[gy * CG + gx] = v; };
    Z._stamp = stamp;
    // --- props: baked ones are drawn into the image with a depth test, dynamic ones are kept as objects
    th.props.forEach((p, pi) => {
      const ids = Array.isArray(p.spr) ? p.spr : [p.spr], kinds = kOn(p), dens = p.density === undefined ? .05 : p.density;
      for (let ci = 0; ci < N * N; ci++) {
        if (!kinds.includes(K[ci])) continue; const c = cells[ci], ix = c.ix, iy = c.iy;
        if (hash(ix * 7 + pi * 131 + 3, iy * 13 + pi * 17 + 5) >= dens) continue;
        if (p.front !== undefined && !!p.front !== !!c.front) continue;
        const S = sprOf(ids[(hash(ix + pi * 7, iy + 77) * ids.length) | 0]); if (!S) continue;
        if (p.bake) {
          if (FADE[ci] < .25) continue; if (p.maxDist && c.dist > p.maxDist) continue; if (p.minDist && c.dist < p.minDist) continue;
          const tx = ix + .2 + hash(ix + 99, iy + pi) * .6, ty = iy + .2 + hash(ix + pi, iy + 99) * .6, d = tx + ty + .01, fd = FADE[ci];
          const data = S._id || (S._id = S.f[0].getContext('2d').getImageData(0, 0, S.w, S.h)), X = Math.round((tx - ty) * 16 + OX) - (S.w >> 1), Y = Math.round((tx + ty) * 8 + OY - (hgt(tx, ty) + (p.z || 0)) * 16) - S.h + 1 + (S.oy || 0), own = OCC[ci];
          for (let sy = 0; sy < S.h; sy++) { const wy = Y + sy; if (wy < 0 || wy >= WH) continue; for (let sx = 0; sx < S.w; sx++) { const wx = X + sx; if (wx < 0 || wx >= WW) continue; const q = (sy * S.w + sx) * 4; if (!data.data[q + 3]) continue; const i = wy * WW + wx; if (d < DEP[i]) continue; DEP[i] = d; CI[i] = ci; FC[i] = own ? 4 : 0; const o4 = i * 4; IMG[o4] = bg[0] + (data.data[q] - bg[0]) * fd; IMG[o4 + 1] = bg[1] + (data.data[q + 1] - bg[1]) * fd; IMG[o4 + 2] = bg[2] + (data.data[q + 2] - bg[2]) * fd; } }
        } else {
          const w = walk(K[ci]); if (w && (p.near === 'wall' ? c.dist !== 1 : c.dist < 2)) continue;
          let x = ix + .5 + (c.h2 - .5) * .4, y = iy + .5 + (c.h3 - .5) * .4;
          if (w && p.near === 'wall') { x = ix + .5 + ((c.nb & 1 ? 0 : -.22) + (c.nb & 4 ? 0 : .22)); y = iy + .5 + ((c.nb & 2 ? 0 : -.22) + (c.nb & 8 ? 0 : .22)); }
          if (keyPts.some(k => Math.hypot(k.x - x, k.y - y) < 2.2)) continue;
          addProp(Z, Object.assign({}, p, { spr: S.id, x, y, z: (p.z || 0) + (w ? 0 : Math.max(0, hgt(x, y))) }));
        }
      }
    });
    j.g.putImageData(j.idata, 0, 0);
    // --- per-cell occluder sprites (cut out of the finished image)
    const bb = new Map();
    for (let i = 0; i < n; i++) { if (!(FC[i] & 4)) continue; const o = CI[i], x = i % WW, y = (i / WW) | 0; let b = bb.get(o); if (!b) bb.set(o, b = [x, y, x, y]); else { if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; } }
    bb.forEach((b, o) => {
      const w = b[2] - b[0] + 1, h = b[3] - b[1] + 1, c = LW.mk(w, h), g = c.getContext('2d'), id = g.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (b[1] + y) * WW + b[0] + x; if (!(FC[i] & 4) || CI[i] !== o) continue; const q = (y * w + x) * 4, p = i * 4; id.data[q] = IMG[p]; id.data[q + 1] = IMG[p + 1]; id.data[q + 2] = IMG[p + 2]; id.data[q + 3] = 255; }
      g.putImageData(id, 0, 0);
      const ix = o % N, iy = (o / N) | 0; let sum = 0, cnt = 0;
      for (let q = 0; q < 4; q++) for (let p = 0; p < 4; p++) { const x = ix + (p + .5) / 4, y = iy + (q + .5) / 4; if (hgt(x, y) > .15) { sum += x + y; cnt++; } }
      Z.occ.push({ k: cnt ? sum / cnt : ix + iy + 1, img: c, x: b[0], y: b[1], w, h });
    });
    // --- static ambient glows per kind (theme.lights)
    if (th.lights) for (const kn in th.lights) { const l = th.lights[kn], kk = KI[kn]; for (let ci = 0; ci < N * N; ci++) if (K[ci] === kk && FADE[ci] > .5 && hash((ci % N) * 5 + 11, ((ci / N) | 0) * 3 + 7) < (l[3] === undefined ? .1 : l[3])) Z.lights.push({ x: (ci % N) + .5, y: ((ci / N) | 0) + .5, z: Math.max(0, hgt((ci % N) + .5, ((ci / N) | 0) + .5)), col: l[0], r: l[1], a: l[2], flick: 0 }); }
    // --- gates, camp furniture
    const gd = Math.hypot(G.entry.x - G.exit.x, G.entry.y - G.exit.y) || 1; let eg = { x: G.entry.x + (G.entry.x - G.exit.x) / gd * 1.2, y: G.entry.y + (G.entry.y - G.exit.y) / gd * 1.2 };
    if (!walk(K[Math.floor(eg.y) * N + Math.floor(eg.x)])) eg = { x: G.entry.x, y: G.entry.y }; Z.entryGate = eg;
    if (sprOf('prop_portal')) {
      Z.exitProp = addProp(Z, { spr: 'prop_portal', x: G.exit.x, y: G.exit.y, r: 0, light: ['#ffb060', 56, .7], glow: true, fps: 3, gate: 'exit' });
      Z.entryProp = addProp(Z, { spr: 'prop_portal', x: eg.x, y: eg.y, r: 0, light: ['#7088c8', 30, .3], fps: 0, gate: 'entry' });
    }
    if (G.fire && sprOf('prop_campfire')) addProp(Z, { spr: 'prop_campfire', x: G.fire.x, y: G.fire.y, r: .4 });
    if (sprOf('prop_tent')) G.tents.forEach(t => addProp(Z, { spr: 'prop_tent', x: t.x, y: t.y, r: .8 }));
    // --- minimap (iso, 2px per tile)
    const mmc = Z.minimap = LW.mk(N * 4 + 4, N * 2 + 4), mg = mmc.getContext('2d'), mini = th.mini || {};
    Z.mm = (x, y) => [(x - y) * 2 + N * 2 + 2, x + y + 1];
    const samp = (ix, iy, mul, add) => { const X = Math.round((ix - iy) * 16 + OX), Y = Math.round((ix + iy + 1) * 8 + OY), p = (clamp(Y, 0, WH - 1) * WW + clamp(X, 0, WW - 1)) * 4; return 'rgb(' + Math.min(255, IMG[p] * mul + add | 0) + ',' + Math.min(255, IMG[p + 1] * mul + add | 0) + ',' + Math.min(255, IMG[p + 2] * mul + add | 0) + ')'; };
    for (let s = 0; s < 2 * N; s++) for (let ix = Math.max(0, s - N + 1); ix <= Math.min(N - 1, s); ix++) {
      const iy = s - ix, k = K[iy * N + ix], c = cells[iy * N + ix]; let col = null;
      if (walk(k)) col = mini[KN[k]] || samp(ix, iy, 1.5, 34); else if (k === PIT) col = mini.pit || samp(ix, iy, 1.1, 8); else if (k !== VOID && c.dist <= 1) col = mini.wall || mini[KN[k]] || '#1a1622';
      if (col) { const [mx, my] = Z.mm(ix + .5, iy + .5); mg.fillStyle = col; mg.fillRect(Math.round(mx) - 2, Math.round(my) - 1, 4, 2); }
    }
    // --- free cells list for randomFloor
    const free = []; for (let i = 0; i < N * N; i++) if (walk(K[i]) && cells[i].dist >= 1) free.push(i);
    const hgtZ = hgt, CGs = CG;
    Z.hgt = hgtZ;
    Z.kindAt = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y); return ix < 0 || iy < 0 || ix >= N || iy >= N ? 'void' : KN[K[iy * N + ix]]; };
    Z.col = (x, y) => { const gx = Math.floor(x * 4), gy = Math.floor(y * 4); return gx < 0 || gy < 0 || gx >= CGs || gy >= CGs ? 2 : COL[gy * CGs + gx]; };
    Z.solid = (x, y) => Z.col(x, y) === 2;
    Z.blocked = (x, y, r = 0) => { if (Z.col(x, y)) return true; if (r <= 0) return false; const d = r * .7071; return !!(Z.col(x - r, y) || Z.col(x + r, y) || Z.col(x, y - r) || Z.col(x, y + r) || Z.col(x - d, y - d) || Z.col(x + d, y - d) || Z.col(x - d, y + d) || Z.col(x + d, y + d)); };
    Z.randomFloor = (rng = Math.random) => { for (let t = 0; t < 60; t++) { const i = free[(rng() * free.length) | 0], x = (i % N) + .5, y = ((i / N) | 0) + .5; if (!Z.blocked(x, y, .3)) return { x, y }; } return { x: Z.entry.x, y: Z.entry.y }; };
    // free the big intermediates
    j.SH = j.ZF = j.DEP = j.MT = j.FC = j.CI = j.idata = j.g = null;
  }

  // dynamic props ---------------------------------------------------------------------------------------
  function addProp(Z, p) {
    const S = sprOf(p.spr); if (!S) { console.warn('LW.World: missing prop sprite ' + p.spr); return null; }
    const q = Object.assign({ z: 0 }, p); q.S = S; q.r = p.r !== undefined ? p.r : (S.r || 0); q.light = p.light || S.light || null; q.flame = p.flame || S.flame || null; q.glow = p.glow !== undefined ? p.glow : !!S.glow; q.fps = p.fps !== undefined ? p.fps : (S.fps || 4);
    q.px = Math.round((q.x - q.y) * 16 + Z.OX); q.py = Math.round((q.x + q.y) * 8 + Z.OY - q.z * 16) + (S.oy || 0) - (S.fly || 0); q.k = q.x + q.y; q.ph = hash(q.px, q.py) * 9;
    if (q.r > 0) Z._stamp(q.x, q.y, q.r, p.walkOnly ? 1 : 2);
    Z.props.push(q); return q;
  }
  World.addProp = p => World.cur ? addProp(World.cur, p) : null;
  // note: removing a prop does not clear its collision stamp unless it was r = 0 (chests / urns: re-stamp free)
  World.removeProp = p => { const Z = World.cur; if (!Z) return; const i = Z.props.indexOf(p); if (i >= 0) Z.props.splice(i, 1); if (p && p.r > 0) { const CG = Z.N * 4; for (let gy = Math.floor((p.y - p.r) * 4); gy <= (p.y + p.r) * 4; gy++) for (let gx = Math.floor((p.x - p.r) * 4); gx <= (p.x + p.r) * 4; gx++) if (gx >= 0 && gy >= 0 && gx < CG && gy < CG && walk(Z.K[(gy >> 2) * Z.N + (gx >> 2)])) Z.COL[gy * CG + gx] = 0; for (const o of Z.props) if (o.r > 0) Z._stamp(o.x, o.y, o.r, o.walkOnly ? 1 : 2); } };

  function activate(Z) { World.cur = Z; HGT = Z.hgt; parts.length = 0; wAcc = 0; lastCam = null; const wz = Z.theme.weather; if (wz) for (let i = 0; i < 40; i++) World.updateWeather(.25); }

  // ------------------------------------------------------------------------------------------------ camera
  World.w2s = (x, y, z = 0) => { const Z = World.cur; return [(x - y) * 16 + Z.OX - LW.cam.x, (x + y) * 8 + Z.OY - LW.cam.y - z * 16]; };
  World.s2w = (sx, sy) => { const Z = World.cur, X = sx + LW.cam.x - Z.OX, Y = sy + LW.cam.y - Z.OY; return [X / 32 + Y / 16, Y / 16 - X / 32]; };
  World.focus = (x, y, shakeX = 0, shakeY = 0) => { const Z = World.cur, cx = Math.round((x - y) * 16 + Z.OX - W / 2), cy = Math.round((x + y) * 8 + Z.OY - VH / 2 - 10); LW.cam.x = (Z.W > W ? clamp(cx, 0, Z.W - W) : (Z.W - W) >> 1) + shakeX; LW.cam.y = (Z.H > VH ? clamp(cy, 0, Z.H - VH) : (Z.H - VH) >> 1) + shakeY; };

  // ------------------------------------------------------------------------------------------------ drawing
  World.draw = ctx => { const Z = World.cur; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = Z.theme.bg || '#000'; ctx.fillRect(0, 0, W, VH); ctx.drawImage(Z.img, -LW.cam.x, -LW.cam.y);
    const sp = Z.spark, th = Z.theme; if (sp.length) { ctx.fillStyle = th.sparkle.col || '#8ab8d8'; const t = World.t; for (let i = 0; i < sp.length; i += 2) { const x = sp[i] - LW.cam.x, y = sp[i + 1] - LW.cam.y; if (x < 0 || y < 0 || x >= W || y >= VH) continue; if (Math.sin(t * 2 + i * 1.7) > .75) ctx.fillRect(x, y, 2, 1); } } };
  const frameOf = p => { const n = p.S.f.length; return n > 1 && p.fps > 0 ? p.S.f[Math.floor(World.t * p.fps + p.ph) % n] : p.S.f[p.frame | 0] || p.S.f[0]; };
  World.depth = dl => { const Z = World.cur, cx = LW.cam.x, cy = LW.cam.y;
    for (const c of Z.occ) { const x = c.x - cx, y = c.y - cy; if (x < W && y < VH && x + c.w > 0 && y + c.h > 0) dl.push({ k: c.k, img: c.img, x, y }); }
    for (const p of Z.props) { if (p.hidden) continue; const x = p.px - (p.S.w >> 1) - cx, y = p.py - p.S.h + 1 - cy; if (x < W && y < VH && x + p.S.w > 0 && y + p.S.h > 0) dl.push({ k: p.k, img: frameOf(p), x, y, prop: p }); } };
  World.lights = () => { const Z = World.cur, t = World.t;
    for (const l of Z.lights) LW.Light.add(l.x, l.y, l.z, l.r, l.col, l.a + (l.flick ? Math.sin(t * 7 + l.x * 3) * .04 : Math.sin(t * 1.3 + l.x) * .03));
    for (const p of Z.props) if (p.light && !p.hidden) LW.Light.add(p.x, p.y, p.z + (p.light[3] !== undefined ? p.light[3] : Math.min(1.2, p.S.h / 24)), p.light[1], p.light[0], p.light[2] + Math.sin(t * 7 + p.ph * 5) * .04); };
  World.drawEmissive = ctx => { const Z = World.cur, t = World.t, cx = LW.cam.x, cy = LW.cam.y;
    for (const p of Z.props) { if (p.hidden) continue; const X = p.px - cx, Y = p.py - cy; if (X < -40 || Y < -10 || X > W + 40 || Y > VH + 80) continue;
      if (p.glow) { ctx.globalAlpha = .75; ctx.drawImage(frameOf(p), X - (p.S.w >> 1), Y - p.S.h + 1); ctx.globalAlpha = 1; }
      if (p.flame) { const fl = Array.isArray(p.flame) ? p.flame : [p.flame]; for (const f of fl) { const fx = X + (f.x || 0), fy = Y + (f.y || 0), fk = Math.floor(t * 10 + p.ph * 7 + (f.x || 0)) % 3, s = f.size || 1, c = f.cols || ['#ff9a30', '#ffe890', '#ffb040'];
        ctx.fillStyle = c[0]; ctx.fillRect(fx - s, fy - 2 * s, s * 2 + 1, s * 3); ctx.fillStyle = c[1]; ctx.fillRect(fx - (s >> 1), fy - 3 * s - (fk === 0 ? 1 : 0), s, s * 3); ctx.fillStyle = c[2]; ctx.fillRect(fx + (fk === 1 ? s : fk === 2 ? -s : 0), fy - 4 * s, 1, s); if (s > 1) { ctx.fillStyle = c[0]; ctx.fillRect(fx - s + (fk === 2 ? 1 : 0), fy - 3 * s, 1, s); ctx.fillRect(fx + s - (fk === 1 ? 1 : 0), fy - 3 * s - 1, 1, s + 1); } } } } };

  // ------------------------------------------------------------------------------------------------ weather
  const parts = []; let wAcc = 0, lastCam = null, fogCv = null, fogCol = null;
  const WK = { leaf: { life: 7, vx: [-18, -6], vy: [8, 16], top: 1 }, snow: { life: 11, vx: [-6, 4], vy: [12, 24], top: 1 }, ash: { life: 12, vx: [-8, 2], vy: [5, 12], top: 1 }, rain: { life: 1.3, vx: [-46, -40], vy: [210, 240], top: 1 }, ember: { life: 3.5, vx: [-6, 6], vy: [-26, -10] }, spore: { life: 6, vx: [-3, 3], vy: [-7, -2] }, mote: { life: 5, vx: [-5, 5], vy: [-4, 4] }, glitch: { life: .09, vx: [0, 0], vy: [0, 0] } };
  World.updateWeather = dt => { World.t += dt; const Z = World.cur; if (!Z) return; const wz = Z.theme.weather; if (!wz || !WK[wz.kind]) { parts.length = 0; return; }
    const d = WK[wz.kind], cols = wz.cols || ['#ffffff'], cam = LW.cam; let dx = 0, dy = 0; if (lastCam) { dx = cam.x - lastCam.x; dy = cam.y - lastCam.y; if (Math.abs(dx) > 60 || Math.abs(dy) > 60) dx = dy = 0; } lastCam = { x: cam.x, y: cam.y };
    wAcc += (wz.rate === undefined ? 6 : wz.rate) * dt;
    while (wAcc >= 1) { wAcc--; if (parts.length > 400) break; const top = d.top && Math.random() < .7; parts.push({ x: Math.random() * (W + 80) - 20, y: top ? -4 : Math.random() * VH, vx: LW.rnd(d.vx[1], d.vx[0]), vy: LW.rnd(d.vy[1], d.vy[0]), l: d.life * (.6 + Math.random() * .6), t: 0, c: cols[(Math.random() * cols.length) | 0], ph: Math.random() * 6.28, w: wz.kind === 'glitch' ? 4 + ((Math.random() * 28) | 0) : 1 }); }
    const sway = wz.kind === 'rain' || wz.kind === 'glitch' ? 0 : wz.kind === 'mote' ? 14 : 7;
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; p.x += (p.vx + Math.sin(p.t * 1.7 + p.ph) * sway) * dt - dx; p.y += (p.vy + Math.cos(p.t * 1.3 + p.ph) * sway * .5) * dt - dy; if (p.t > p.l || p.y > VH + 6 || p.x < -30 || p.x > W + 70 || p.y < -30) { parts[i] = parts[parts.length - 1]; parts.pop(); } } };
  World.drawWeather = ctx => { const Z = World.cur; if (!Z) return; const th = Z.theme, wz = th.weather;
    if (th.fogCol) { if (fogCol !== th.fogCol) { fogCol = th.fogCol; fogCv = LW.mk(W, VH); const g = fogCv.getContext('2d'), c = LW.hex(fogCol), gr = g.createRadialGradient(W / 2, VH / 2, 100, W / 2, VH / 2, 300); gr.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},0)`); gr.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},.55)`); g.fillStyle = gr; g.fillRect(0, 0, W, VH); } ctx.drawImage(fogCv, 0, 0); }
    if (!wz) return; const k = wz.kind;
    for (const p of parts) { const e = Math.min(1, p.t * 3, (p.l - p.t) * 2); let a = e; if (k === 'mote') a = e * (.35 + .65 * Math.max(0, Math.sin(p.t * 3 + p.ph))); else if (k === 'ember') a = e * (.6 + .4 * Math.sin(p.t * 14 + p.ph)); else if (k === 'spore') a = e * .7; else if (k === 'rain') a = .45; else if (k === 'glitch') a = .5;
      ctx.globalAlpha = clamp(a, 0, 1); ctx.fillStyle = p.c; const x = Math.round(p.x), y = Math.round(p.y);
      if (k === 'rain') { ctx.fillRect(x, y, 1, 3); ctx.fillRect(x - 1, y + 3, 1, 2); } else if (k === 'glitch') ctx.fillRect(x, y, p.w, 1); else if (k === 'leaf') ctx.fillRect(x, y, Math.sin(p.t * 5 + p.ph) > 0 ? 2 : 1, 1); else if (k === 'snow') ctx.fillRect(x, y, p.ph > 4.5 ? 2 : 1, p.ph > 4.5 ? 2 : 1); else ctx.fillRect(x, y, 1, 1); }
    ctx.globalAlpha = 1; };

  // ------------------------------------------------------------------------------------------------ lighting
  const lc = LW.mk(W, VH), lg = lc.getContext('2d'), GLOW = {};
  const glow = col => { let c = GLOW[col]; if (c) return c; const [r, g, b] = LW.hex(col); c = GLOW[col] = LW.mk(64, 64); const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${r},${g},${b},1)`); gr.addColorStop(.35, `rgba(${r},${g},${b},.55)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c; };
  LW.Light = {
    canvas: lc,
    begin(amb) { lg.globalCompositeOperation = 'source-over'; lg.globalAlpha = 1; lg.fillStyle = amb || (World.cur && World.cur.theme.ambient) || '#687a92'; lg.fillRect(0, 0, W, VH); lg.globalCompositeOperation = 'lighter'; },
    add(x, y, z, r, col, a) { const s = World.w2s(x, y, z); LW.Light.addS(s[0], s[1], r, col, a); },
    addS(sx, sy, r, col, a) { if (sx + r < 0 || sy + r < 0 || sx - r > W || sy - r > VH || a <= 0) return; lg.globalAlpha = a > 1 ? 1 : a; lg.drawImage(glow(col || '#ffbe6e'), sx - r, sy - r, r * 2, r * 2); },
    apply(ctx) { ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(lc, 0, 0); ctx.globalCompositeOperation = 'source-over'; },
  };
})();
