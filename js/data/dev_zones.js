'use strict';
// Lanternwitch — DEV SHOWCASE zones: one per new engine feature, listed on the waypoint map's Endgame tab (shown even before the
// campaign is done while LW.DEV_ZONES is on). Monsters match the witch's level (Gm.zoneLvl), the exit portal opens the waypoint
// map, and the game never saves you "inside" one. To remove: delete this file, its script tag and js/text/en_dev.js.
(function () {
  const Z = LW.ZONES = LW.ZONES || {}; LW.DEV_ZONES = false;   // true = list + unlock these on the waypoint map (off for players)
  const P = (n, table) => ({ n, size: [3, 5], table, magic: .2, rare: .08 });
  const dz = (id, theme, type, mapdef, packs, extra) => { Z[id] = Object.assign({ act: 9, lvl: 82, dev: true, theme, next: null, prev: null, hub: true,
    layout: { type, mapdef, size: 66, chests: 2 }, packs, mini: null, boss: null, music: 'hearth' }, extra || {}); };
  // ELEVATION (js/elev.js)
  dz('dev_terraces', 'basin', 'open', 'terrace_test', P(14, [['husk', 5], ['bat', 3], ['wolf', 2]]));          // terraces, stairs, a ramp, a river falling over two cliffs
  dz('dev_cascade', 'gloamwood', 'open', 'dev_cascade', P(14, [['husk', 5], ['bat', 3], ['wolf', 2]]));        // four waterfalls down a gorge
  dz('dev_stairwell', 'crypt', 'rooms', 'dev_stairwell', P(12, [['feral', 4], ['cryptcat', 3], ['catmummy', 2], ['sphinxguard', 1]]));   // stone flights between rooms on 4 levels
  dz('dev_ledges', 'graveyard', 'path', 'dev_ledges', P(14, [['husk', 4], ['bat', 4], ['wolf', 2]]));          // ledges rising toward the camera: hidden-behind-ledge masks
  dz('dev_peak', 'frostpine', 'path', 'dev_peak', P(14, [['icewraith', 4], ['yeti', 2], ['frozendead', 3], ['frostsprite', 3]]));   // a 5-level mountain spiral
})();
