// Lanternwitch — MAP-ONLY signature LANDMARKS, batch 4 (engine: js/setpiece.js; templates js/data/mapdefs_signature4.js).
//   rgb_keyboard   (rgb_lattice / node 'kb')   a GIANT mechanical keyboard lying in the void: a flat walkable plate (this shader: brushed
//                                              black case, a bevelled aluminium rim with an RGB strip); the keycaps themselves are live
//                                              (js/zonefx2.js kind 'keyboard'): they go down under your feet, clack, light up in waves.
(function () {
  const LW = window.LW, SP = LW.SP, hash = LW.hash, fr = SP.fr, reg = LW.Setpiece.reg;
  const set = (o, m, s) => { o.m = m; o.s = s; };
  const TH = id => LW.Themes.get(id) || {};
  const W = 17, D = 7;
  reg('rgb_keyboard', { landmark: true, mapdef: 'rgb_lattice', node: 'kb', w: W, d: D, ku: 1, kv: 1,
    get ramps() { return Object.assign({}, TH('rgb').ramps, { case: ['#06060a', '#0c0c12', '#14141c', '#1e1e28', '#2c2c3a', '#4a4a5c', '#8a8aa0', '#c8c8dc'] }); },
    emissive: ['wire'],
    h: () => 0,
    kind: () => 'floor',
    shade(o, u, v, z, face) {
      const e = Math.min(u, v, W - u, D - v);
      if (e < .12) { set(o, 'case', .85 - (u < .12 || v < .12 ? 0 : .3)); return; }   // the aluminium rim
      if (e < .28) { set(o, 'wire', .4 + .3 * (fr((u + v) * .5) < .5 ? 1 : 0)); return; }   // the RGB strip (the fx paints the light on it)
      set(o, 'case', .18 + .05 * (fr(u * 9) < .5 ? 1 : 0) + .03 * hash(Math.floor(u * 3), Math.floor(v * 3)));   // brushed black plate
    } });
})();
