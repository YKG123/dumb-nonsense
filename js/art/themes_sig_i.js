// Lanternwitch — MAP-ONLY signature themes, batch 5 (templates js/data/mapdefs_signature5.js, props js/art/sprites_signature5.js,
// live fx js/zonefx3.js):
//   feral       THE FERAL TOWER   a sand-swept tower of dark purple brick under a red sky. The walls are crowded with GROTESQUE
//                                 FACES: bloated, bear-like heads carved in rust-brown stone (heavy brows over deep sockets with
//                                 bulging ringed eyes, a broad snout with flared nostrils, swollen cheeks and jowls, mouths open in a
//                                 roar / a grin of teeth / a lolling tongue). They are a sculpted RELIEF: a heightfield of the face's
//                                 forms (faceH), lit from the upper left per pixel, so the light falls the way it would on stone.
//                                 Towers of window holes (the sky through them), sand pouring down the bricks, sand heaped in drifts
//                                 at the foot of every wall, quicksand where the water would be (and it spills off the terraces in
//                                 sandfalls).
//   geosphere   THE GEOSPHERE     an underground bunker: pale green panelled walls with a coloured stripe (pink, orange or dark
//                                 green by wing), fluorescent tubes, polished floors that mirror the lights, a scribble of hallways
//                                 crossing each other, bright orange pools; huge alarm screens on the walls (fx screens)
//   infestation THE SWARMSPIRE    a nasty spire of bugs: an olive, crawling stalk (the walkways are its branches) curling into
//                                 tendrils in the murky air, olive brick ruins slick with black oil (rainbow sheen, drips), and a
//                                 LIVE swarm: locust clouds, things crawling on the stalk, beetles scattering from your feet (fx swarm)
//   quarantine  QUARANTINE        a big house eaten by white mould: dark brick under lace-like mould, rot holes through the walls that
//                                 show the beams, arched windows lit dusty amber, floors eaten through to the joists, spores
//   cascades    THE CASCADES      a steep gorge of pale stone terraces: tall waterfalls on every ledge, dark boulders, bright moss,
//                                 steep stairs, birds (fx birds)
(function () {
  const LW = window.LW, Pat = LW.Pat, hash = LW.hash, vn = LW.vn, clamp = LW.clamp, fr = v => v - Math.floor(v);
  const set = (o, m, s) => { o.m = m; o.s = s; };
  const KV = 0, KF = 1, KP = 2, KW = 3, KL = 4, KPIT = 5, KR = 6;
  const wk = k => k === KF || k === KP;
  const V = { e: 0, id: 0, dx: 0, dy: 0, d: 0 };
  const vor = (x, y, jit = .8) => { const ix = Math.floor(x), iy = Math.floor(y), ox = x - ix < .5 ? -1 : 0, oy = y - iy < .5 ? -1 : 0; let d1 = 9, d2 = 9;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const X = ix + ox + i, Y = iy + oy + j, cx = X + .5 + (hash(X, Y) - .5) * jit, cy = Y + .5 + (hash(X + 17, Y + 31) - .5) * jit, d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      if (d < d1) { d2 = d1; d1 = d; V.id = hash(X + 5, Y + 3); V.dx = x - cx; V.dy = y - cy; } else if (d < d2) d2 = d; }
    V.d = Math.sqrt(d1); V.e = Math.sqrt(d2) - V.d; return V; };
  const edgeD = (x, y, c, ok) => { const K = Pat.kind, fx = x - c.ix, fy = y - c.iy, X = c.ix + .5, Y = c.iy + .5; let d = 9;
    const l = !ok(K(X - 1, Y)), r = !ok(K(X + 1, Y)), u = !ok(K(X, Y - 1)), b = !ok(K(X, Y + 1));
    if (l) d = Math.min(d, fx); if (r) d = Math.min(d, 1 - fx); if (u) d = Math.min(d, fy); if (b) d = Math.min(d, 1 - fy); return d; };
  // distance (tiles, up to R) from this point to the nearest cell of a kind for which `is` holds, sampled on the 4 axes + diagonals
  const nearD = (x, y, is, R = 3) => { const K = Pat.kind; for (let d = .5; d <= R; d += .5) { if (is(K(x - d, y)) || is(K(x + d, y)) || is(K(x, y - d)) || is(K(x, y + d)) || is(K(x - d * .7, y - d * .7)) || is(K(x + d * .7, y + d * .7)) || is(K(x - d * .7, y + d * .7)) || is(K(x + d * .7, y - d * .7))) return d; } return R + 1; };
  const B = { d: 0, f: 1, u: 0, k: 0 };
  const below = (x, y, ok, D = 8, step = .5) => { const K = Pat.kind; let d = step; for (; d <= D; d += step) if (ok(K(x - d, y - d))) break; if (d > D) return null;
    let lo = d - step, hi = d; for (let i = 0; i < 4; i++) { const m = (lo + hi) / 2; if (ok(K(x - m, y - m))) hi = m; else lo = m; }
    const qx = x - hi, qy = y - hi, fx = qx - Math.floor(qx), fy = qy - Math.floor(qy); B.d = hi; B.f = (1 - fx) < (1 - fy) ? 2 : 1; B.u = B.f === 1 ? qx : qy; B.k = K(qx, qy); return B; };
  const gs = (x, y, cx, cy, rx, ry) => { const a = (x - cx) / rx, b = (y - cy) / ry; return Math.exp(-a * a - b * b); };

  // ================================================================================================ THE FERAL TOWER
  // ---- the FACE. faceH(px, py, v) -> height of the relief at (px, py) (face space: -1..1 across, -1 top .. +1 chin) or -9 outside
  // the head, and FM = what the surface is there (0 skin, 1 socket, 2 eyeball, 3 pupil, 4 mouth cavity, 5 tongue, 6 teeth, 7 nostril).
  // What makes these faces read (from the reference): the EYES sit deep under one heavy brow ridge, so the sockets fall into shadow
  // and only the bulging eyeball catches light (a pale ring round a dark pupil = the mad stare); the SNOUT is broad and pushed
  // forward, the nostrils are dark flared holes; the CHEEKS are swollen balls pushing the eyes up into slits from below; the mouth
  // is a hole under a thick upper lip with the jowls sagging round it, and the whole head widens toward the jaw (bloated, pear
  // shaped); small round ears on top make it a bear. Light comes from the upper left, so every bulge has a lit top-left and a dark
  // underside: the forms do the work, not outlines.
  let FM = 0;
  const faceH = (x, y, v) => {
    const hw = v.w * (.74 + .2 * (y + 1) * .5 + .06 * Math.max(0, y)), ax = Math.abs(x);   // wider toward the jowls
    let q = Math.abs(x / hw) ** 2.6 + Math.abs((y + .02) / .98) ** (y < 0 ? 2.2 : 3), ear = 0;   // squarish skull, a heavy square jaw
    if (v.ears) { const ex = ax - .62 * v.w, ey = y + .74; ear = ex * ex / .045 + ey * ey / .04; }
    if (q > 1 && !(v.ears && ear < 1)) return -9;
    FM = 0; const lx = v.look;
    let h = q < 1 ? .34 * Math.sqrt(1 - q) : 0;
    if (v.ears && ear < 1) { h = Math.max(h, .26 * Math.sqrt(1 - ear)); if (ear < .3) h -= .1 * (1 - ear / .3); }   // ear, hollow inside
    h += .035 * vn(x * 7 + v.seed, y * 7) + .02 * vn(x * 16, y * 16 + v.seed);   // lumpy, pitted stone
    h += .1 * gs(x, y, 0, -.72, .55, .22);   // forehead
    h -= .025 * gs(x, y, 0, -.62 + .04 * Math.sin(x * 5 + v.seed), .5, .03);   // a forehead crease
    h += .24 * gs(ax, y, .3, -.4, .32, .1) + .12 * gs(x, y, 0, -.42, .2, .1);   // the brow ridge (one bar, knotted over each eye)
    h -= .05 * gs(ax, y, .06, -.36, .03, .12);   // frown furrows
    // eye sockets: deep, under the brow; the eyeball bulges in them
    const sx = .31 * v.w, sy = -.2;
    h -= .45 * gs(ax, y, sx, sy, .17 * v.eye, .115 * v.eye);
    h += .12 * gs(ax, y, sx, -.02, .2, .06);   // swollen bags under the eyes
    h += .3 * gs(ax, y, .5 * v.w, .14, .27, .25);   // cheeks
    h += .34 * gs(x, y, 0, .2 * v.snout, .3, .22) + .12 * gs(x, y, 0, -.1, .13, .16);   // muzzle + a short bridge
    h += .16 * gs(x, y, 0, .08, .25, .09);   // a broad flat nose pad
    const nos = gs(ax, y, .12, .12, .055, .038); h -= .3 * nos;   // flared nostrils
    // the folds from the nose wings round the muzzle
    if (y > -.02 && y < .6) { const gx = .22 + .32 * (y + .02), dd = (ax - gx) / .035; h -= .09 * Math.exp(-dd * dd) * Math.sin((y + .02) / .62 * Math.PI); }
    h += .2 * gs(ax, y, .44 * v.w, .62, .24, .22) + .14 * gs(x, y, 0, .86, .26, .12);   // jowls, chin
    h -= .05 * gs(x, y, 0, .74, .3, .025);   // chin crease
    // the mouth
    const my = v.my; let mo = 0, lipU = 0, lipL = 0;
    if (v.mouth === 0) { const a = x / .3, b = (y - my) / .15; mo = a * a + b * b; }          // roar
    else if (v.mouth === 1) { const a = x / .24, b = (y - my) / .09; mo = a * a + b * b; }    // tongue out (small opening)
    else if (v.mouth === 2) { const a = x / .4, b = (y - my - .1 * (x * x)) / .07; mo = a * a + b * b; }   // a wide grin of teeth
    else { const a = x / .15, b = (y - my) / .2; mo = a * a + b * b; }                       // a howling O
    lipU = gs(x, y, 0, my - (v.mouth === 3 ? .22 : v.mouth === 2 ? .09 : .14), v.mouth === 2 ? .42 : .3, .06); lipL = gs(x, y, 0, my + (v.mouth === 3 ? .22 : v.mouth === 2 ? .1 : .16), v.mouth === 2 ? .38 : .26, .06);
    h += .1 * lipU + .1 * lipL;
    if (mo < 1) { h -= .4 * (1 - mo); FM = 4;
      if (v.mouth === 0 && y < my - .06 && ax > .05) { const tx = fr((x + .3) / .12); if (tx > .2 && tx < .8 && y < my - .08 + (ax > .17 && ax < .23 ? .07 : 0)) { FM = 6; h += .25; } }   // teeth + two fangs
      if (v.mouth === 2 && Math.abs(y - my - .1 * x * x) < .055) { FM = fr((x + .4) / .1) < .78 ? 6 : 4; if (FM === 6) h += .3; } }
    if (v.mouth === 1) { const ty = (y - my) / .42, tw = .14 * (1 - .25 * ty); if (ty > -.1 && ty < 1.15 && ax < tw * 1.3) { const r = (ax / (tw * 1.3)) ** 2 + Math.max(0, ty - .8) ** 2 * 14; if (r < 1) { h = Math.max(h, .12 + .24 * Math.sqrt(1 - r) - .12 * ty * ty); FM = 5; if (ax < .015 && ty < .7) h -= .02; } } }   // the tongue lolls over the chin
    // the eyeballs (after everything: they sit in the sockets)
    const er = .085 * v.eye * v.ball, ex = ax - sx - (x < 0 ? -lx : lx), ey = y - sy - .015, e2 = ex * ex + ey * ey;
    if (e2 < er * er) { h = Math.max(h, -.08 + .16 * Math.sqrt(1 - e2 / (er * er))); FM = e2 < (er * .42) ** 2 ? 3 : 2; }
    else if (gs(ax, y, sx, sy, .17 * v.eye, .115 * v.eye) > .55) FM = 1;
    if (nos > .55 && FM === 0) FM = 7;
    return h; };
  const faceVar = k => ({ w: .9 + .16 * hash(k, 3), eye: .9 + .25 * hash(k, 4), ball: .85 + .35 * hash(k, 9), snout: .85 + .35 * hash(k, 5), mouth: (hash(k, 6) * 4) | 0,
    my: .46 + .06 * hash(k, 7), ears: hash(k, 8) < .55, look: (hash(k, 10) - .5) * .05, seed: hash(k, 11) * 50 });
  LW.FeralFace = { faceH: (x, y, v) => faceH(x, y, v), fm: () => FM, faceVar: k => faceVar(k) };   // (for the face contact sheet)
  const FV = new Map(); const fv = k => FV.get(k) || (FV.set(k, faceVar(k)), FV.get(k));
  // shade one face pixel: lit from the upper left (px -, py -) and from the viewer; deep = dark (occlusion); materials pick ramps
  const faceShade = (x, y, v, o, side) => { const h = faceH(x, y, v); if (h < -5) return false; const m = FM, e = .02;
    const hx = (faceH(x + e, y, v) - faceH(x - e, y, v)) / (2 * e), hy = (faceH(x, y + e, v) - faceH(x, y - e, v)) / (2 * e);
    const nx = -hx * .9, ny = -hy * .9, nz = 1, nl = Math.hypot(nx, ny, nz), d = (nx * -.55 + ny * -.62 + nz * .56) / nl;
    let s = .06 + .72 * Math.max(0, d) ** 1.2 + .3 * h + (o.hp - .5) * .05; s *= side === 2 ? .78 : 1;
    if (m === 1) s *= .55; else if (m === 4) s = .02 + .25 * Math.max(0, h + .35); else if (m === 7) s *= .4;
    if (m === 2) set(o, 'bone', .2 + .7 * s); else if (m === 3) set(o, 'brick', .05); else if (m === 5) set(o, 'tongue', .15 + .85 * s); else if (m === 6) set(o, 'bone', .15 + .75 * s); else set(o, 'flesh', s);
    o.raw = 1; return true; };
  // bulbous carved stone round the faces (the reference's clusters): lumps lit the same way
  const lumps = (u, z, o, side) => { vor(u * 1.7, z * 1.9, .9); const r = clamp(1 - V.d * 1.6, 0, 1), d = (-V.dx * .55 - V.dy * -.62) * 1.4;
    set(o, 'flesh', (.08 + .32 * r + .28 * d * r + (o.hp - .5) * .05) * (side === 2 ? .75 : 1)); if (V.e < .06) set(o, 'brick', .05); o.raw = 1; };
  const brickF = (u, z, o, base) => { const row = Math.floor(z * 4.2), bu = u * 2.1 + (row & 1) * .5, a = fr(z * 4.2), b = fr(bu);
    set(o, 'brick', base + .12 * hash(Math.floor(bu), row) + (o.hp - .5) * .06); if (a < .14 || b < .07) o.s -= .2; else if (a > .86) o.s += .05; };
  const sandRip = (x, y, o, base) => { const r = fr(x * 1.1 + y * .55 + 1.4 * vn(x * .3, y * .3)); set(o, 'sand', base + .12 * Math.sin(r * 6.283) + .06 * vn(x * 3, y * 3) + (o.hp - .5) * .05); };
  const redSky = (x, y, o) => { const n = vn(x * .07 + 3, y * .07) * .6 + vn(x * .22, y * .22) * .3 + vn(x * .8, y * .8) * .1; set(o, 'sky', .2 + .7 * n); };
  // the wall faces: either a FACE (a full slot of straight wall, enough height), lumps round it, a tower of window holes, or plain
  // brick with sand pouring down it
  const FW = 2.2;   // face width in tiles
  const feralSide = (kind, u, z, c, o) => { const hh = o.hh, f = o.f, K = Pat.kind;
    // sand heaped against the foot, and pouring from the top in streams
    const st = vn(u * 1.4 + 9, f * 7 + c.ix * .1) > .66 && vn(u * 6, 3) > .3, foot = .14 + .26 * vn(u * .9, c.iy + c.ix + f * 3);
    if (z < foot) { sandRip(u, z * 3, o, .3 + .3 * (1 - z / foot)); return; }
    if (hh >= 1.55) {
      const k = Math.floor(u / FW), uc = (k + .5) * FW, row = f === 1 ? c.iy + .5 : c.ix + .5, frontRow = row + 1;
      const at = (a, r) => f === 1 ? K(a, r) : K(r, a);
      const slot = hash(k * 7 + 3, Math.floor(row) * 13 + f * 5);
      const clean = at(uc - .8, row) === KW && at(uc + .8, row) === KW && wk(at(uc - .7, frontRow)) && wk(at(uc + .7, frontRow));
      const FHt = Math.min(1.7, hh * .76), zc = hh * .5 + .02;
      // face space is SCREEN space: a wall face slopes 8 px down per tile along it, so take that out and the face stands upright
      if (clean && slot < .62) { const du = u - uc, px = (f === 1 ? du : -du) / (FW * .5), py = (du * .5 - (z - zc)) / (FHt * .5);
        if (faceShade(px * 1.02, py, fv(k * 31 + Math.floor(row) * 7 + f), o, f)) return;
        if (Math.abs(py) < 1.15 && Math.abs(px) < 1.08) { lumps(u, z, o, f); return; } }
      else if (slot > .8) { const wu = fr(u / FW), q = fr((z - .3) / .42); if (Math.abs(wu - .5) < .1 && q > .25 && q < .75 && z > .35 && z < hh - .3) { const n = vn(o.x * .3, o.y * .3); set(o, 'sky', .55 + .3 * n); o.raw = 1; return; } }
      else if (slot > .72 && slot <= .8) { lumps(u, z, o, f); return; } }
    brickF(u, z, o, (f === 1 ? .34 : .24));
    if (st) { const w = .06 + .12 * (1 - z / hh); if (Math.abs(fr(u * 1.4 + .3) - .5) < w) sandRip(u * .3, z * 5 + u, o, .35 + .25 * (z / hh)); }
    if (z > hh - .07) set(o, 'sand', .55); };   // sand along the top edge
  LW.Themes.reg('feral', { portal: '#ff6040',
    ramps: {
      brick: ['#08040c', '#120a16', '#1a0f20', '#23152a', '#2d1b34', '#382240', '#452a4c'],
      flesh: ['#0e0405', '#1c0807', '#2e0f0a', '#43190d', '#5a2612', '#6e3819', '#7c4e22', '#86642e', '#8e7a3e', '#9e9050'],
      tongue: ['#2a0a0a', '#4a1210', '#6a2018', '#8a3426', '#a44c38'],
      bone: ['#3a2e1a', '#5e4e2e', '#857244', '#a89660', '#c6b884', '#e0d6aa'],
      sand: ['#2e1f10', '#46301a', '#5e4424', '#765a30', '#8e703e', '#a4874c', '#b89c5c', '#ccb070'],
      sky: ['#3a0404', '#5a0806', '#7a0e0a', '#9a160e', '#b82012', '#d42e18', '#ec4422'],
      dark: ['#040206', '#08040a', '#0c0610'] },
    emissive: ['sky'],
    ambient: '#d8b8c0', bg: '#4a0604', fogCol: '#6a0c08', blend: .5, frontScale: .4, smooth: {}, cutStub: .3, elevTint: .04, fallWhite: .25,
    hgt: { wall: (x, y, c) => 2.15 + .25 * c.h, void: (x, y, c) => c.dist > 4 ? -1.2 : -1.2, low: (x, y, c) => .45 * Pat.edge(x, y, c, .3) + .08 * vn(x * 3, y * 3), pit: () => -.25,
      rock: (x, y, c) => { const d = Math.hypot(x - c.ix - .5 + (c.h - .5) * .2, y - c.iy - .5); return d < .5 ? (1 - d / .5) ** 1.3 * (.8 + .5 * c.h2) : 0; } },   // a heap of sand
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': case 'path': { // brick floor drowned in sand: drifts deepest against the walls, ripples, the bricks showing through where it thins
          const nd = nearD(x, y, k => k === KW || k === KR || k === KL, 3), drift = clamp(1 - nd / 2.6, 0, 1) * .85 + (vn(x * .3 + 2, y * .3 + 5) - .5) * .5 + vn(x * 1.4, y * 1.4) * .12 + (kind === 'path' ? .15 : 0);
          if (drift > .5) { sandRip(x, y, o, .26 + .3 * clamp((drift - .5) * 2.5, 0, 1)); break; }
          const a = fr(y * 2), row = Math.floor(y * 2), b = fr(x + (row & 1) * .5); set(o, 'brick', .36 + .14 * hash(Math.floor(x + (row & 1) * .5), row) + .05 * vn(x * 3, y * 3) + (o.hp - .5) * .06); if (a < .1 || b < .06) set(o, 'brick', .1);
          else if (a > .85) o.s += .06;
          if (drift > .32 && hash(Math.floor(x * 16), Math.floor(y * 16)) < (drift - .32) * 5.5) sandRip(x, y, o, .18 + (drift - .32) * 1.4); else if (drift > .32 && (a < .1 || b < .06)) set(o, 'sand', .2); break; }   // sand dusting into the joints
        case 'wall': { const a = fr(y * 2.1), b = fr(x * 2.1 + (Math.floor(y * 2.1) & 1) * .5); set(o, 'brick', .38 + .1 * hash(Math.floor(x * 2.1), Math.floor(y * 2.1)));   // tower top: brick, sand blown over it
          if (a < .12 || b < .08) o.s -= .18; if (vn(x * .6 + 4, y * .6) > .58) sandRip(x, y, o, .45); if (edgeD(x, y, c, k => k === KW) < .05) set(o, 'sand', .7); break; }
        case 'low': sandRip(x, y, o, .3 + .35 * Pat.slope(x, y) * .6); break;   // a sand bank
        case 'rock': sandRip(x, y, o, .2 + .45 * Pat.slope(x, y) * .7); break;   // a sand pile
        case 'pit': { // QUICKSAND: slow concentric swirl round the middle of the pool, darker where it sucks down
          const n = vn(x * .5, y * .5), sw = Math.sin((Math.hypot(x - c.ix - .5, y - c.iy - .5) * 2.5 + n * 5 + Math.atan2(y - c.iy - .5, x - c.ix - .5) * .5) * 3);
          set(o, 'sand', .32 + .12 * sw + .12 * vn(x * 2, y * 2) - .15 * (c.dist > 1 ? 1 : 0) * .5); if (o.hp > .992) set(o, 'sand', .8); break; }
        case 'void': redSky(x, y, o); break;
        default: set(o, 'dark', .3);
      }
    },
    side(kind, u, z, c, o) { const hh = o.hh;
      if (kind === 'pit') { if (z > -.05) { sandRip(u, z, o, .55); return; } brickF(u, z + 2, o, .2); return; }
      if (kind === 'rock' || kind === 'low') { sandRip(u * 2, z * 4, o, .3 + .2 * (.5 - Pat.lat(c, o))); return; }
      feralSide(kind, u, z, c, o); },
    cliff: (u, z, c, o, stair) => { if (stair) { const f = fr(z * 6); set(o, 'brick', .45 - f * .3); if (f > .8) set(o, 'sand', .55); return; }
      if (z > o.hh - .08) { set(o, 'sand', .6); return; } feralSide('wall', u, z, c, o); },
    props: [
      { spr: 'prop_ft_urn', on: 'floor', near: 'wall', density: .012, r: .3 },
      { spr: 'prop_ft_head', on: 'floor', near: 'wall', density: .006, r: .4 },
      { spr: 'prop_ft_bones', on: 'floor', density: .008, r: 0 },
      { spr: 'prop_ft_brazier', on: 'floor', near: 'wall', density: .008, r: .25, light: ['#ff8040', 44, .45], flame: { x: 0, y: -14, size: 1 } },
    ],
    fx: [{ kind: 'liquid', max: 90, emit: [{ p: 'bubble', rate: 1.2, cols: ['#8e703e', '#a4874c', '#5e4424'], r: [1, 2], life: 1.6 }] },
      { kind: 'sandfall', cols: ['#ccb070', '#a4874c', '#8e703e'], rate: 30 }],
    sparkle: { ramp: 'sand', col: '#f0d898', density: .002 },
    weather: { kind: 'ash', cols: ['#b89c5c', '#8e703e', '#ccb070'], rate: 5 },
    mini: { floor: '#5e4424', path: '#8e703e', wall: '#2d1b34', pit: '#a4874c' },
  });

  // ================================================================================================ THE GEOSPHERE
  // Wings: the stripe colour (pink / orange / dark green) follows big regions of the map, like colour-coded departments.
  const wing = (x, y) => { const n = vn(x * .045 + 7, y * .045 + 2); return n < .42 ? 0 : n < .6 ? 1 : 2; };
  const STRIPE = ['pink', 'orange', 'green'];
  const panelSide = (u, z, c, o, hh, base) => { set(o, 'panel', base + .05 * vn(u * .5, z * .5) + (o.hp - .5) * .03);
    const pu = fr(u * .5), pz = z / Math.max(.5, hh);
    if (pu < .02) o.s -= .25; else if (pu < .035) o.s += .08;   // panel seams
    if (Math.abs(pz - .5) < .008) o.s -= .2;
    const rv = (a, b) => (pu - a) ** 2 * 4 + (pz - b) ** 2 < .0007; if (rv(.06, .88) || rv(.06, .12) || rv(.94, .88) || rv(.94, .12)) set(o, 'dark', .4); };   // rivets
  LW.Themes.reg('geosphere', { portal: '#ff9020',
    ramps: {
      panel: ['#1a342e', '#284c42', '#386458', '#4c7e6e', '#649884', '#80b29c', '#9ecab4', '#bce0cc', '#d8f2e2'],
      floor: ['#1c3a34', '#2a5046', '#3a685a', '#4e8070', '#669888', '#82b0a0', '#a2c8b8', '#c4e0d2', '#e6f6ee'],
      pink: ['#5a2232', '#8a3a50', '#b85670', '#d8788e', '#ec9aac'],
      orange: ['#6a3008', '#a04e12', '#d06e22', '#ec8c3a', '#f8aa5c'],
      green: ['#08200e', '#0e3218', '#164624', '#205a30'],
      tube: ['#c8f8e8', '#e8fff6', '#ffffff'],
      lcl: ['#5a1a00', '#8a2e00', '#b84800', '#e06400', '#ff8410', '#ffa438', '#ffc66c', '#ffe6b0'],
      ceil: ['#0c1614', '#121e1c', '#192826', '#213230', '#2a3e3c'],
      sign: ['#3a0408', '#7a0a12', '#c0141e', '#f02a30'],
      dark: ['#050a09', '#0a1412', '#101c1a', '#16262a'] },
    emissive: ['tube', 'lcl'],
    ambient: '#e4fff4', bg: '#050a09', fogCol: '#0e2a22', blend: 0, frontScale: .45, smooth: {}, cutStub: .3, readable: false,
    hgt: { wall: () => 2.1, void: () => 2.15, low: () => .5, pit: () => -.4, rock: (x, y, c) => Pat.pillar(x, y, c, .3, 2.05, .15) },
    lights: { floor: ['#e8fff4', 54, .2, .02] },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { // polished panels: big square tiles, seams, the tube lights mirrored as soft streaks where the hall is clear
          const a = fr(x * .5), b = fr(y * .5); set(o, 'floor', .48 + .06 * hash(Math.floor(x * .5), Math.floor(y * .5)) + .04 * vn(x * .7, y * .7) + (o.hp - .5) * .03);
          if (a < .025 || b < .025) o.s -= .16; const cd = c.dist || 1; o.s += Math.min(.12, (cd - 1) * .05);
          const g = vn(x * .25 + 3, y * .25 + 7); if (g > .62) o.s += (g - .62) * .5; break; }   // pools of reflected light
        case 'path': { const t = Pat.track(x, y, c), a = fr(t.ac + .5) - .5; set(o, 'floor', .56 + .03 * vn(x, y)); const s1 = fr(x * .5), s2 = fr(y * .5); if (s1 < .025 || s2 < .025) o.s -= .14;
          if (Math.abs(a) < .14 && fr(t.al * .42) < .62) { const k = 1 - Math.abs(a) / .14; set(o, 'floor', .72 + .26 * k); if (k > .6 && o.hp > .3) set(o, 'tube', .2 * k); } break; }   // the tubes overhead, mirrored down the middle
        case 'wall': case 'void': { // the ceiling mass seen from above: dark, vents and a light panel now and then
          set(o, 'ceil', .3 + .1 * hash(Math.floor(x * .5), Math.floor(y * .5))); const a = fr(x * .5), b = fr(y * .5); if (a < .04 || b < .04) o.s -= .2;
          if (kind === 'wall' && c.dist <= 1 && edgeD(x, y, c, k => k === KW) < .06) set(o, 'panel', .55);
          else if (hash(Math.floor(x * .5) + 9, Math.floor(y * .5) + 4) > .9 && Math.abs(a - .5) < .3 && Math.abs(b - .5) < .12) set(o, fr(a * 10) < .5 ? 'ceil' : 'dark', .5); break; }
        case 'low': set(o, 'panel', .6); if (edgeD(x, y, c, k => k === KL) < .08) set(o, STRIPE[wing(x, y)], .6); break;   // a barrier, stripe-trimmed
        case 'rock': set(o, 'panel', .7 - .6 * Math.hypot(x - c.ix - .5, y - c.iy - .5)); break;
        case 'pit': Pat.water(x, y, o, 'lcl'); o.s = .35 + o.s * .5; if (o.hp > .985) set(o, 'lcl', 1); break;   // bright orange pools
        default: set(o, 'dark', .3);
      }
    },
    side(kind, u, z, c, o) { const hh = o.hh;
      if (kind === 'pit') { panelSide(u, z + 3, c, o, 3, .3); if (z > -.07) set(o, STRIPE[wing(o.x, o.y)], .5); else if (z > -.14) set(o, 'lcl', .6); return; }
      if (kind === 'rock') { Pat.column(u, z, c, o, 'panel', .3, { base: .25, baseM: 'dark', cap: .1, capM: 'tube' }); const w = wing(o.x, o.y); if (Math.abs(z - .95) < .1) set(o, STRIPE[w], .55 + .2 * (.5 - Pat.lat(c, o))); return; }
      if (kind === 'low') { set(o, 'panel', .45); if (z > hh - .1) set(o, STRIPE[wing(o.x, o.y)], .55); return; }
      // panelled wall: base skirting, the stripe at hip height, a tube along the top, signs on the stripe
      panelSide(u, z, c, o, hh, o.f === 1 ? .8 : .74); o.raw = 1; if (o.f === 2) o.s *= .86;
      if (z < .08) { set(o, 'dark', .55); return; }
      const w = wing(o.x, o.y), sz0 = .55, sz1 = .95;
      if (z > sz0 && z < sz1) { set(o, STRIPE[w], (w === 2 ? .75 : .6) - .1 * (o.f === 2 ? 1 : 0)); if (z < sz0 + .025 || z > sz1 - .025) o.s -= .25;
        const sg = hash(Math.floor(u * .33), c.iy * 3 + c.ix + o.f), su = fr(u * .33);   // little signs on the stripe: an arrow plate / white lettering
        if (sg > .82 && su > .15 && su < .55) { set(o, 'tube', .1); if (Math.abs(z - (sz0 + sz1) / 2) < .04 && fr(u * 4) < .7) set(o, 'dark', .5); } }
      if (z > hh - .1 && z < hh - .04 && hash(Math.floor(u * .25), c.iy + c.ix * 3) > .35) { set(o, 'tube', .6 + .4 * (o.f === 1 ? 1 : 0)); o.raw = 1; }   // fluorescent tube
      if (z > hh * .9 && z < hh - .1) o.s += .1; },   // the tube's light on the wall below it
    props: [
      { spr: 'prop_gs_extinguisher', on: 'floor', near: 'wall', density: .012, r: .2 },
      { spr: 'prop_gs_door', on: 'floor', near: 'wall', density: .01, r: .3 },
      { spr: 'prop_gs_bench', on: 'floor', near: 'wall', density: .008, r: .35 },
      { spr: 'prop_gs_console', on: 'floor', near: 'wall', density: .006, r: .35, glow: true, light: ['#ff6020', 34, .35] },
    ],
    fx: [{ kind: 'liquid', max: 140, emit: [{ p: 'bubble', rate: 2, cols: ['#ffc66c', '#ffe6b0', '#ff8410'], r: [1, 2], life: 1.1 }, { p: 'glint', rate: 3, cols: ['#ffffff', '#ffe6b0'], r: [1, 2], life: .5 }] },
      { kind: 'screens', density: .5, minLen: 4 }],
    sparkle: { ramp: 'floor', col: '#ffffff', density: .002 },
    weather: { kind: 'mote', cols: ['#e8fff4', '#ffffff'], rate: 1.5 },
    mini: { floor: '#669888', path: '#a2c8b8', wall: '#192826', pit: '#ff8410' },
  });

  // ================================================================================================ THE SWARMSPIRE
  // the background STALK: winding tendrils (iso-lines of a slow noise) that curl into spirals at their tips
  const tendril = (x, y) => { const n = vn(x * .11 + 3, y * .11 + 8) * .75 + vn(x * .33, y * .33) * .25; let d = Math.abs(n - .5) / .025;   // 0 on the tendril
    // curls: in cells of 6 tiles, a 2-turn spiral round a jittered centre
    const cx = Math.floor(x / 6), cy = Math.floor(y / 6); if (hash(cx * 3 + 1, cy * 7 + 2) < .5) { const ox = cx * 6 + 1.5 + hash(cx, cy) * 3, oy = cy * 6 + 1.5 + hash(cy, cx + 9) * 3, dx = x - ox, dy = y - oy, r = Math.hypot(dx, dy);
      if (r < 2.6) { const th = Math.atan2(dy, dx) * (hash(cx + 4, cy) < .5 ? 1 : -1), b = .36, k = (r / b - th) / 6.283, dd = Math.abs(fr(k + .5) - .5) * 6.283 * b; if (r / b > .6 && (r / b - th) < 6.283 * 2.4) d = Math.min(d, dd / .09); } }
    return d; };
  const bugs = (x, y, o, m, base) => { const s = hash(Math.floor(x * 9), Math.floor(y * 9)), s2 = hash(Math.floor(x * 9) + 5, Math.floor(y * 9) + 3);   // a speckle of bodies
    set(o, m, base + (s - .5) * .32 + .08 * vn(x * 2, y * 2)); if (s2 > .86) o.s -= .25; else if (s2 < .06) o.s += .22; };
  const oilAt = (x, y) => vn(x * .45 + 11, y * .45 + 2) * .7 + vn(x * 1.6, y * 1.6) * .3;
  const oil = (x, y, o, n) => { const sh = n - .6; if (sh < 0) return; if (sh < .03) { set(o, 'sheen', fr(x * .21 + y * .13 + vn(x * .6, y * .6) * .8)); return; }   // the rainbow film at the slick's edge
    set(o, 'oil', .35 + .4 * vn(x * 1.2, y * 1.2)); const hl = vn(x * .9 + 3, y * 2.4); if (hl > .66) set(o, 'oil', 1); if (hl > .74 && sh > .05) set(o, 'sheen', fr(x * .17 + y * .3)); };   // glossy black, a smeared highlight
  const swarmBrick = (u, v, o, base) => { const row = Math.floor(v * 3), bu = u * 1.6 + (row & 1) * .5, a = fr(v * 3), b = fr(bu); set(o, 'brick', base + .14 * hash(Math.floor(bu), row) + .05 * vn(u * 4, v * 4) + (o.hp - .5) * .06);
    if (a < .1 || b < .06) set(o, 'oil', .3); else if (hash(Math.floor(u * 8), Math.floor(v * 8)) > .88) o.s -= .15; };
  const murk = (x, y, o) => { set(o, 'sky', .3 + .35 * vn(x * .06, y * .06) + .1 * vn(x * .3, y * .3)); };
  LW.Themes.reg('infestation', { portal: '#c8c060',
    ramps: {
      sky: ['#141c1a', '#1a2422', '#202c2a', '#273432', '#2e3c39', '#364541', '#3f4f49'],
      stalk: ['#0e0e06', '#1c1a0a', '#2c2810', '#3e3816', '#524a1e', '#665c28', '#7a6e34', '#908242'],
      brick: ['#0e0c06', '#1a170c', '#282212', '#382f18', '#4a3e20', '#5c4e2a', '#6e5e34'],
      oil: ['#010102', '#040407', '#08080e', '#101018'],
      sheen: ['#1e1028', '#10243a', '#103630', '#243c14', '#3e3a14', '#3e1e16', '#2c1030'],
      lip: ['#a8a890', '#d8d8c4', '#f8f8ec'],
      dark: ['#030403', '#060806', '#0a0c0a'] },
    ambient: '#d8e0c8', bg: '#202c2a', fogCol: '#1a2422', blend: .3, frontScale: .55, smooth: {}, chasm: true, readable: false, falls: false, cutStub: .3,
    fog: { col: '#33403c', alpha: .28, base: .05, scale: 1.4, drift: [3, 1] },
    hgt: { wall: (x, y, c) => 1.5 + .6 * c.h, void: () => -1, low: () => .45, pit: () => -1,
      rock: (x, y, c) => { const d = Math.hypot(x - c.ix - .5, y - c.iy - .5); return d < .42 ? (1 - d / .42) * (1.6 + .8 * c.h) : 0; } },   // a spike of crawling bodies
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { // brick slab tops, black oil pooled on them, a white lip at the edge (the reference's platforms)
          const a = fr(y * 1.5), b = fr(x * 1.2 + (Math.floor(y * 1.5) & 1) * .5); set(o, 'brick', .38 + .12 * hash(Math.floor(x * 1.2 + (Math.floor(y * 1.5) & 1) * .5), Math.floor(y * 1.5)) + (o.hp - .5) * .06);
          if (a < .08 || b < .05) o.s -= .2; const n = oilAt(x, y); if (n > .6) oil(x, y, o, n); if (edgeD(x, y, c, wk) < .045) set(o, 'lip', .5 + .4 * (o.hp > .5 ? 1 : 0)); break; }
        case 'path': { // a branch of the stalk: a writhing mass of bodies, fibrous grooves running along it
          const t = Pat.track(x, y, c), a = fr(t.ac + .5) - .5; bugs(x, y, o, 'stalk', .48 - Math.abs(a) * .45);
          if (Math.abs(fr(t.ac * 2.5 + vn(t.al * .5, 3) * .6) - .5) < .06) o.s -= .2; if (Math.abs(a) > .44) set(o, 'stalk', .1); break; }
        case 'wall': swarmBrick(x, y, o, .42); if (oilAt(x, y) > .62) oil(x, y, o, oilAt(x, y)); if (edgeD(x, y, c, k => k === KW) < .05) set(o, 'lip', .6); break;
        case 'low': swarmBrick(x, y, o, .35); break;
        case 'rock': bugs(x, y, o, 'stalk', .25 + .35 * Pat.slope(x, y) * .6); break;
        case 'pit': case 'void': { murk(x, y, o); const d = tendril(x, y); if (d < 1) bugs(x * .7, y * .7, o, 'stalk', .14 + .16 * (1 - d)); else if (d < 1.6) o.s -= .08;   // the stalk far below, in the murk
          const b = below(x, y, k => k === KP, 7); if (b && b.d < 6.5) { const f = b.d / 6.5; bugs(x, y, o, 'stalk', (b.f === 1 ? .3 : .2) - f * .2); if (f > .7) murk(x, y, o); }   // the branches hang down into it
          else { const b2 = below(x, y, k => k === KF || k === KW, 3); if (b2 && b2.d < 1.6) { swarmBrick(b2.u, b2.d, o, b2.f === 1 ? .28 : .18); if (fr(b2.u * 2.3) < .25 && b2.d < .4 + 1.2 * hash(Math.floor(b2.u * 2.3), 5)) set(o, 'oil', .2); } } break; }   // oil dripping off the slabs
        default: set(o, 'dark', .3);
      }
    },
    side(kind, u, z, c, o) { const hh = o.hh;
      if (kind === 'pit') { if (Pat.kind(o.x - .08, o.y - .08) === KP || Pat.kind(o.x - .08, o.y) === KP && o.f === 2 || Pat.kind(o.x, o.y - .08) === KP && o.f === 1) { bugs(u * 1.5, z * 2, o, 'stalk', (o.f === 1 ? .36 : .24) + .12 * z); if (z > -.04) set(o, 'stalk', .55); return; }   // under a branch: the stalk's flank
        // a slab's edge: brick, oil running off it in drips
        swarmBrick(u, z, o, o.f === 1 ? .35 : .24); const dl = .1 + .45 * hash(Math.floor(u * 2.6), c.ix + c.iy); if (fr(u * 2.6) < .32 && -z < dl) { set(o, 'oil', .25); if (-z > dl - .05 && fr(u * 2.6) > .08 && fr(u * 2.6) < .24) set(o, 'oil', .5); }
        if (z > -.04) set(o, 'lip', .6); return; }
      if (kind === 'rock') { bugs(u * 2, z * 2, o, 'stalk', .35 + .25 * (.5 - Pat.lat(c, o))); return; }
      if (kind === 'low') { swarmBrick(u, z, o, .3); return; }
      swarmBrick(u, z, o, o.f === 1 ? .4 : .3); const dl = .15 + .6 * hash(Math.floor(u * 1.8), c.iy * 3 + c.ix);   // oil down from the top
      if (fr(u * 1.8) < .35 && z > hh - dl) { set(o, 'oil', .2); if (z < hh - dl + .06) set(o, 'oil', .45); }
      if (z > hh - .04) set(o, 'lip', .55); },
    props: [
      { spr: 'prop_sw_pod', on: 'floor', near: 'wall', density: .012, r: .3 },
      { spr: 'prop_sw_husk', on: 'floor', density: .01, r: 0 },
      { spr: 'prop_sw_shell', on: 'floor', density: .005, r: .4 },
      { spr: 'prop_sw_tendril', on: 'path', density: .01, r: 0 },
    ],
    fx: [{ kind: 'swarm', clouds: 9, flies: 110, strays: 30, crawl: 300, beetles: 14, cols: ['#0a0a06', '#1c1a0a', '#2c2810'], body: ['#100e06', '#241f0c', '#3a3414'], wing: '#e0dcb8' }],
    weather: { kind: 'spore', cols: ['#4a4628', '#2c2810', '#665c28'], rate: 3 },
    mini: { floor: '#4a3e20', path: '#665c28', wall: '#382f18', pit: '#273432' },
  });

  // ================================================================================================ QUARANTINE
  // MOULD: pale lace. Coverage from a slow noise (heavier low on walls, round corners); inside it a crackle of filaments (voronoi
  // edges) with the dark showing through the holes, bright blooms where it is thickest
  const mould = (x, y, o, cov) => { if (cov < .08) return false; vor(x * 2.6, y * 2.6, .9);
    if (cov > .42) { set(o, 'mould', .5 + .3 * clamp((cov - .42) * 2, 0, 1) + .12 * vn(x * 5, y * 5) - (V.e < .05 ? .25 : 0) + (o.hp - .5) * .08); return true; }   // thick pale bloom, darker veins
    const fil = V.e < .03 + .16 * cov, spot = V.d < .3 * (cov - .2); if (!fil && !spot) return false;   // the lace round it: filaments, spots
    set(o, 'mould', .28 + .5 * cov + (o.hp - .5) * .1); return true; };
  const mCov = (x, y, k = 0) => (vn(x * .22 + 4 + k, y * .22 + 1) * .7 + vn(x * .8, y * .8) * .3 - .45) * 1.6;
  const qBrick = (u, z, o, base) => { const row = Math.floor(z * 4), bu = u * 2 + (row & 1) * .5, a = fr(z * 4), b = fr(bu); set(o, 'stone', base + .1 * hash(Math.floor(bu), row) + (o.hp - .5) * .05); if (a < .14 || b < .07) o.s -= .2; };
  const beige = (x, y, o) => { set(o, 'sky', .35 + .3 * vn(x * .05, y * .05) + .15 * vn(x * .4, y * .1)); };
  LW.Themes.reg('quarantine', { portal: '#d8e8d0',
    ramps: {
      sky: ['#5a5040', '#6e6450', '#857a62', '#9a8e74', '#ac9f84', '#bcae92', '#cabfa2'],
      stone: ['#121414', '#1a1e1e', '#232828', '#2c3232', '#363d3c', '#414947', '#4d5652'],
      mould: ['#36443c', '#4e5e54', '#6a7c70', '#8a9c90', '#a8b8ac', '#c2d0c4', '#dae6da', '#eef8ee'],
      beam: ['#0c0907', '#16100b', '#221910', '#2e2216', '#3a2c1d'],
      boards: ['#1e1812', '#2a2219', '#382e22', '#463a2c', '#544636'],
      glass: ['#5a4a2c', '#7e6a40', '#a28a56', '#c0a66c', '#d8c084', '#ecd8a0'],
      roof: ['#2a140e', '#421e14', '#5c2a1c', '#743824'],
      dark: ['#060707', '#0a0c0c', '#101212'] },
    ambient: '#f0ece0', bg: '#9a8e74', fogCol: '#857a62', blend: .5, frontScale: .45, smooth: {}, cutStub: .3, chasm: true, falls: false,
    hgt: { wall: (x, y, c) => 2.1 + .15 * c.h, void: () => -1.4, low: (x, y, c) => .4 * Pat.edge(x, y, c, .25) + .1 * vn(x * 3, y * 3), pit: () => -1.2,
      rock: (x, y, c) => Pat.pillar(x, y, c, .24, 2.1, .1) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': { // rotten boards, mould spreading over them, heaviest along the walls
          const pl = Math.floor(x * 2.6), a = fr(x * 2.6); set(o, 'boards', .4 + .16 * hash(pl, Math.floor(y * .5 + hash(pl, 2))) + .05 * vn(x * 4, y * .5) - (a < .1 ? .25 : 0));
          const nd = nearD(x, y, k => k === KW || k === KPIT, 2.5); mould(x, y, o, mCov(x, y) + (2.5 - nd) * .18); break; }
        case 'path': { const t = Pat.track(x, y, c); set(o, 'stone', .42 + .08 * hash(Math.floor(t.al * 1.2), Math.floor(t.ac * 2 + 5))); if (fr(t.al * 1.2) < .08) o.s -= .15; mould(x, y, o, mCov(x, y, 9) - .15); break; }   // a stone corridor floor
        case 'wall': case 'low': { qBrick(x, y * 1.3, o, kind === 'low' ? .35 : .3); mould(x, y, o, mCov(x, y, 3) + .3); if (kind === 'wall' && edgeD(x, y, c, k => k === KW) < .05) set(o, 'mould', .75); break; }
        case 'rock': set(o, 'beam', .3 + .2 * Pat.slope(x, y) * .6); mould(x, y, o, .4); break;
        case 'pit': { // eaten through: the joists and the daylight under them
          beige(x, y, o); const jx = fr(x * .55), jy = fr(y * .55); if (jx < .16 || (jy < .1 && hash(Math.floor(x * .55), Math.floor(y * .55)) > .4)) { set(o, 'beam', .25 + .15 * (jx < .05 ? 1 : 0)); mould(x, y, o, mCov(x, y, 5) - .05); }
          else { const b = below(x, y, k => k === KF || k === KP || k === KW, 2.5); if (b && b.d < 1.4) { set(o, 'beam', .15 + .1 * (b.f === 1 ? 1 : 0)); if (fr(b.u * 1.6) < .5 && b.d < .5 + hash(Math.floor(b.u * 1.6), 2)) mould(b.u, b.d, o, .5); } } break; }   // ragged floor edges hang over it
        case 'void': beige(x, y, o); break;
        default: set(o, 'dark', .3);
      }
    },
    side(kind, u, z, c, o) { const hh = o.hh;
      if (kind === 'pit') { set(o, 'beam', o.f === 1 ? .35 : .22); if (fr(u * 1.8) < .3) set(o, 'beam', .1); if (z > -.06) set(o, 'boards', .5); mould(u, z * 2, o, .3 + z * .3); return; }   // joist ends in the torn edge
      if (kind === 'rock') { set(o, 'beam', .3 + .3 * (.5 - Pat.lat(c, o))); if (fr(z * 1.5) < .06) set(o, 'dark', .4); mould(u * 2, z, o, mCov(u, z, 7) + .1); return; }
      if (kind === 'low') { qBrick(u, z, o, .3); mould(u, z, o, .45); return; }
      // the house wall: dark brick, a WINDOW, a ROT HOLE showing the frame, or bare; mould climbing from the foot and dripping from the top
      const base = o.f === 1 ? .36 : .26, sl = Math.floor(u / 1.6), su = fr(u / 1.6), kind2 = hash(sl * 7 + 1, c.iy * 3 + c.ix * 5 + o.f);
      qBrick(u, z, o, base);
      if (hh > 1.5 && kind2 < .3) {   // an arched window, amber with dust, mullions, cracks
        const wz0 = .55, wz1 = Math.min(hh - .3, 1.75), cx = su - .5, ar = (z - (wz1 - .3)) / .3;
        const inA = Math.abs(cx) < .27 && z > wz0 && (z < wz1 - .3 || cx * cx / (.27 * .27) + ar * ar < 1);
        if (inA) { set(o, 'glass', .45 + .3 * (z - wz0) / (wz1 - wz0) + .08 * vn(u * 6, z * 6)); if (Math.abs(cx) < .02 || Math.abs(fr((z - wz0) * 3.3) - .5) > .46) set(o, 'beam', .25); o.raw = 1;
          if (Math.abs(fr(u * 7 + z * 3 + vn(u * 3, z * 3)) - .5) < .03) set(o, 'glass', .95); mould(u, z, o, mCov(u, z, 4) - .25); return; }
        if (Math.abs(cx) < .33 && z > wz0 - .08 && (z < wz1 - .3 || cx * cx / (.33 * .33) + ar * ar < 1.4)) { set(o, 'stone', .6); mould(u, z, o, .5); return; } }   // the stone surround
      else if (hh > 1.5 && kind2 > .76) {   // ROT HOLE: the bricks are gone in a ragged patch; inside, the frame (posts, a brace) against the daylight
        const hc = .45 + .4 * hash(sl, 3), hz = hh * (.4 + .2 * hash(sl, 4)), r = Math.hypot((su - hc) * 1.6, (z - hz) / (hh * .9)) + .12 * vn(u * 5, z * 5);
        if (r < .42) { beige(o.x, o.y, o); o.s += .1; const pu = fr(u * 1.6 + .2); if (pu < .12 || Math.abs(fr(z * 1.1) - .5) < .05 || Math.abs(fr(u * 1.6 + z * .9) - .5) < .04) set(o, 'beam', .25 + .1 * (pu < .04 ? 1 : 0)); o.raw = 1; return; }
        if (r < .5) { mould(u, z, o, .9); return; } }   // thick mould round the rot
      mould(u, z, o, mCov(u, z, 2) + .45 * (1 - z / hh) - .1);
      const dr = hash(Math.floor(u * 4), c.ix + c.iy * 3); if (z > hh - (.08 + .5 * dr * dr) && fr(u * 4) > .2 && fr(u * 4) < .8 - (hh - z) * .6) set(o, 'mould', .55 + .25 * (z - hh + .5));   // drips hanging from the top
      if (z > hh - .05) set(o, 'mould', .7); },
    props: [
      { spr: 'prop_qr_tree', on: 'floor', near: 'pit', density: .006, r: .3 },
      { spr: 'prop_qr_chair', on: 'floor', near: 'wall', density: .012, r: .3 },
      { spr: 'prop_qr_bed', on: 'floor', near: 'wall', density: .005, r: .45 },
      { spr: 'prop_qr_bloom', on: 'floor', density: .014, r: 0 },
      { spr: 'prop_qr_barrel', on: 'floor', near: 'wall', density: .008, r: .3 },
    ],
    weather: { kind: 'spore', cols: ['#eef8ee', '#c2d0c4', '#dae6da'], rate: 7 },
    fog: { col: '#cabfa2', alpha: .18, base: .04, scale: 1.2, drift: [2, 1] },
    mini: { floor: '#463a2c', path: '#363d3c', wall: '#8a9c90', pit: '#bcae92' },
  });

  // ================================================================================================ THE CASCADES
  // pale limestone with taupe pebble blotches (the reference), dark charcoal boulders with moss on their tops, lavender-blue water
  const lime = (x, y, o, base) => { set(o, 'lime', base + .1 * vn(x * .4, y * .4) + .05 * vn(x * 2, y * 2) + (o.hp - .5) * .04);
    vor(x * 1.3, y * 1.3, .9); const p = hash(Math.floor(x * 1.3) * 3 + 1, Math.floor(y * 1.3)); if (V.d < .16 + .18 * V.id && p > .45) set(o, 'pebble', .3 + .3 * V.id - V.dx * .5 - V.dy * .4); };
  const boulder = (x, y, o, s) => { vor(x * .9, y * .9, .85); set(o, 'char', s + .25 * V.id - V.dx * .5 - V.dy * .4); if (V.e < .05) o.s -= .15; };
  LW.Themes.reg('cascades', { portal: '#a8c0ff',
    ramps: {
      lime: ['#4a443a', '#625a4c', '#7a7262', '#928a78', '#a8a08c', '#bab29e', '#c8c2ae', '#d6d0be'],
      pebble: ['#3a3028', '#4e4036', '#625046', '#766256'],
      char: ['#0e0f0c', '#161814', '#1e211c', '#272b24', '#31362e', '#3c4238'],
      moss: ['#1a3a10', '#2e5a14', '#4a8018', '#6aa820', '#94d038', '#c0ec64'],
      water: ['#3a3e8a', '#4a52a8', '#5c68c4', '#7484dc', '#90a2ee', '#b0c2f8', '#d4e0ff', '#f4f8ff'],
      edge: ['#8ab8e8', '#b8dcff'],
      dark: ['#0a0a08', '#121210', '#1a1a16'] },
    ambient: '#fffaf0', bg: '#2a2c24', fogCol: '#c8c8b8', blend: .6, frontScale: .5, smooth: {}, elevTint: .05, cutStub: .3,
    fog: { col: '#e8eef0', alpha: .16, base: .04, scale: 1.3, drift: [2, 4] },
    hgt: { wall: (x, y, c) => (1.8 + .5 * vn(x * .5, y * .5)) * (.55 + .45 * Pat.edge(x, y, c, .7)), void: (x, y, c) => c.dist > 5 ? 2 : 1.9 + .4 * vn(x * .5, y * .5), low: (x, y, c) => .4 * Pat.edge(x, y, c, .35), pit: () => -.3,
      rock: (x, y, c) => Pat.dome(x, y, c, .42, 1.2) },
    top(kind, x, y, c, o) {
      switch (kind) {
        case 'floor': lime(x, y, o, .5); if (edgeD(x, y, c, wk) < .1 && vn(x * 3, y * 3) > .45) set(o, 'moss', .5 + .3 * vn(x * 6, y * 6)); break;
        case 'path': { const t = Pat.track(x, y, c), a = Math.abs(fr(t.ac + .5) - .5); lime(x, y, o, .62); if (a > .4) set(o, 'pebble', .35); break; }   // a worn way
        case 'wall': case 'void': { boulder(x, y, o, .2 + .25 * Pat.slope(x, y) * .6); if (Pat.slope(x, y) < .55 && vn(x * 1.5, y * 1.5) > .5) set(o, 'moss', .3 + .4 * vn(x * 5, y * 5)); if (kind === 'void') o.s *= .8; break; }
        case 'low': boulder(x * 2, y * 2, o, .35); if (vn(x * 4, y * 4) > .5) set(o, 'moss', .55); break;
        case 'rock': boulder(x * 1.5, y * 1.5, o, .15 + .4 * Pat.slope(x, y) * .6); if (Pat.slope(x, y) > 1 && vn(x * 4, y * 4) > .4) set(o, 'moss', .6); break;
        case 'pit': { Pat.water(x, y, o, 'water'); o.s = .3 + o.s * .5; const t = x + y; if (Math.abs(fr(x * 3 + vn(x, y * 4) * 2) - .5) < .06) o.s += .25; if (edgeD(x, y, c, k => k === KPIT) < .07) set(o, 'edge', .6); if (o.hp > .98) set(o, 'water', 1); break; }   // streaming water, a pale rim
        default: set(o, 'dark', .3);
      }
    },
    side(kind, u, z, c, o) { const hh = o.hh;
      if (kind === 'pit') { set(o, 'water', .45 + .2 * (1 + z)); if (z > -.05) set(o, 'edge', .7); return; }
      if (kind === 'rock' || kind === 'low') { boulder(u * 1.4, z * 1.6, o, .25 + .2 * (.5 - Pat.lat(c, o))); if (z > hh - .1) set(o, 'moss', .6); return; }
      boulder(u, z * 1.2 + c.iy * .2, o, .22 + .08 * (o.f === 1 ? 1 : 0)); if (z > hh - .08 && vn(u * 3, c.ix) > .4) set(o, 'moss', .55); },
    cliff: (u, z, c, o, stair) => { if (stair) { const f = fr(z * 6); set(o, 'lime', .62 - f * .35); if (f > .82) set(o, 'lime', .75); return; }   // steep cut steps
      if (z > o.hh - .07) { set(o, 'moss', .55 + .25 * (z > o.hh - .03 ? 1 : 0)); return; }
      vor(u * 1.2, z * 1.6, .85); set(o, 'lime', .3 + .25 * V.id - V.dx * .3 + (V.dy < 0 ? .1 : -.05) - .15 * (1 - z / o.hh)); if (V.e < .05) set(o, 'char', .3); },   // stacked pale ledges
    props: [
      { spr: 'prop_cs_reeds', on: 'floor', near: 'pit', density: .03, r: 0 },
      { spr: 'prop_cs_branch', on: 'floor', near: 'wall', density: .008, r: .2 },
      { spr: 'prop_cs_cairn', on: 'floor', density: .006, r: .25 },
      { spr: 'prop_cs_fern', on: 'floor', near: 'wall', density: .03, r: 0 },
    ],
    fx: [{ kind: 'liquid', max: 160, dir: 'flow', emit: [{ p: 'streak', rate: 6, cols: ['#ffffff', '#d4e0ff'], r: [1, 2], life: .7, speed: 1.4 }, { p: 'glint', rate: 3, cols: ['#ffffff'], r: [1, 2], life: .5 }] },
      { kind: 'birds', flocks: 3, perched: .02, cols: ['#121418', '#262a32', '#5a6a8a'] }],
    sparkle: { ramp: 'water', col: '#ffffff', density: .01 },
    weather: { kind: 'mote', cols: ['#ffffff', '#e8f0ff'], rate: 4 },
    mini: { floor: '#a8a08c', path: '#bab29e', wall: '#272b24', pit: '#7484dc' },
  });
})();
