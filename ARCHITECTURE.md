# Lanternwitch ARPG — architecture & asset contract

Isometric pixel-art ARPG, 480x270 canvas, runs from `file://` (classic `<script>` tags, **no ES modules, no build step, no dependencies**).
Everything hangs off the global `LW`. Every file is an IIFE: `(function(){ ... })();`.

## Status
The game is playable end to end: 8-act campaign (route a) plus the B-side (acts 3b-8b), endgame maps, online co-op.
This file is the reference. (The old engine-wiring to-do list, HANDOFF.md, was finished and removed; it is in git history.)

## Files
Load order = the `<script>` order in `index.html` (core, text, data, art, world/terrain, combat, items, skills, AI/bosses, UI, maps,
render, game, run, net). New files need a script tag there.
```
index.html                 loads everything in order
legacy/lanternwitch_v1.html the original one-file arena game (reference for look, feel and the heightfield renderer)

-- engine
js/core.js                 LW.* utils, LW.spr/LW.Sprites, LW.tx font, LW.panel, input, LW.sfx/LW.snd, LW.Store, LW.opts, LW.REC (draw recorder for co-op)
js/cast.js                 LW.cast: character-name tokens ({vamplord}, {Bram}, {HERO}, {hero}) expanded in all text; names in js/text/en_cast.js
js/game.js                 LW.Game / LW.G: state machine (title|loading|play|dead|ending), main loop, zone travel, player, saving, debug (?zone= ...)
js/render.js               LW.Render: one frame (world, ground fx, depth-sorted sprites, lighting, overlays, HUD, UI)
js/world.js                LW.World + LW.Themes + LW.Pat: zone layout generation + heightfield renderer (theme contract in its header)
js/terrain.js              LW.Terrain: MAPDEF interpreter (hand-drawn templates -> layouts; format + legend in its header)
js/elev.js                 LW.Elev: terrain ELEVATION (terraces, ramps / stairs, cliffs, waterfalls, ledge occlusion). Layout side: Elev.solve(G)
                           (called by LW.Layouts.build when a generator painted G.EL / G.RAMP); runtime: masks / falls used by world.js + render.js.
                           Mapdefs opt in with {t:'height'} terraces, node.level, edge.ramp, {t:'ramp'} (terrain editor: H / U tools, room
                           level, corridor "level change"). Demo: MAPDEF=terrace_test. ELEV=1 tools/layout_lab.js prints levels.
js/setpiece.js             LW.Setpiece: campaign-only SET PIECES at zone exits (the next area's facade/gate/stairs), heightfield sculptures with
                           their own shader, placed around each instance's exit (door = exit). Art: js/art/setpieces_*.js. Not on maps.
js/zonefx.js               LW.ZoneFx: LIVE theme effects a baked zone image can't do, declared by a theme's `fx: [...]` (kinds: liquid = animated
                           pools/rivers (bubbles, fizz, sloshing crests, flow streaks, glints, bog gas, embers), bell = a great bell any spell rings
                           (scales with the hit), doors = auto doors on mapdef 'D' cells, eyes = eyeballs in wall faces that follow you, chains =
                           swaying chains with hooks, refract = crystals that bend the scene behind them). Baked from the render buffers in world.js
                           (ZF.bake), drawn from render.js (ground / depth / lights / over), hits arrive through LW.Game.hitProp. Add a kind: ZF.reg.
js/combat.js               LW.Combat kernel: enemies, projectiles, AoE, telegraphs, ailments, loot drops, their drawing. A shot that would stop asks
                           C.projGoOn (chain > pierce > bounce): NEW projectile tricks (fork, split ...) go there, so q.onStop (its real end) stays last
js/items.js                LW.Items: item generation, naming, tooltips, crafting, vendor stock (rules in the header of js/data/items.js)
js/lootfilter.js           LW.Loot: the "advanced" loot filter (potential / strict upgrades judged through LW.DpsLab)
js/skills.js               LW.Skills: every skill `kind` from the header of js/data/skills.js, bar + binds (K.DEFBINDS), auto-cast
js/skills_more.js          newer skill kinds (boomerang, channel, clone, curse, rift, plague) + kunai / spear projectile art; plugs into
                           js/skills.js via K.KIND / K.hooks {update, reset, cast, draw} / K.auto (auto-cast rules)
js/skills_fire.js          fire ordnance: Explosive Shot (proj + params.fuse: sticks where the shot REALLY stops via the kernel's onStop, blows
                           after fuse.t x duration) and Cluster Bomb (kind 'grenade': lob, roll, contact blast, bomblets that bounce off walls)
js/minions.js              LW.Minions: minions with bodies (kind 'minion': seals, brutes, skulls, rimecaps). Wraps LW.AI.update so enemies can target
                           them (G().p proxy + C.hitPlayer swap); C.allyShot / C.allyAoe let enemy shots and blasts hit them. Art: js/art/sprites_minions.js
js/treefx.js               LW.TreeFx: behaviours of the passive-tree mechanic nodes (ks_wildfire, ks_phoenix, ks_mothSwarm ...), via hooks in combat/skills/game
js/ai.js                   LW.AI: enemy brains for the archetype table below, monster affixes (LW.MODS), onDeath effects
js/bosses.js               LW.Boss: phase machine + the generic move library (table below)
js/boss_moves.js           LW.Boss extras: idle/pose body animation, hidden/airborne states, signature moves (Bo.MOVES); taunts in js/text/en_bosses.js
js/bside.js                LW.BSide: B-side runtime (boss move 'party' = linked allies, the bat familiar)
js/maps.js                 LW.Runes + LW.Maps: the endgame (rune-inscribed map items, remixed areas, the Rune Gate UI)
js/net.js                  LW.Net: online co-op (P2P, up to 4). Host runs the world; guests mirror its monsters and report hits; local loot,
                           shared XP / boss credit, party travel, ghost + revive, party scaling (Bal.PARTY). Hooks: Combat (withTarget, mirrors,
                           enemyAoe/shots on avatars), Game.travel (seeded instances), AI/Boss.update (nearest player). Screens: js/ui/online.js.
                           Transport: js/lib/trystero_nostr.js (vendored Trystero, rebuilt by tools/net/build_trystero.sh). Test with ?net=local
                           (two tabs over http, BroadcastChannel). Player spells travel as cast events re-run as PHANTOMS (Combat.asPhantom: looks
                           only) + lasting-spell state; only the host's monster effects are sent as recorded draw commands (LW.REC).
js/dpslab.js               LW.DpsLab: simulated cast loop -> max / sustained dps, burst from a full pool, pools, net mana|life per s, effective hp; replay(run)
js/run.js                  LW.Run: run recorder (areas, builds, items, tree order, bosses, damage samples) per slot in localStorage; Pause -> Run log -> Dump

-- UI (LW.UI screens)
js/ui/ui.js                screen registry, shared widgets, HUD, dialog (+ choices), title / pause / options / death / ending
js/ui/inv.js               Satchel (inventory, paper doll, character sheet, reagent belt) + vendor
js/ui/screens.js           Grimoire (skill bar, binds, auto-cast), Constellations (passive tree), waypoint map / travel
js/ui/camp.js              camp services: LW.Stash (shared stash, Maps tab) + the Grafting Loom (LW.Items.graft, late-game item breeding)
js/ui/online.js            Play Online / connecting screens; pause-menu room controls (LW.UI.netPause)
js/ui/lab.js               screens 'dpslab' (Inventory -> DPS lab, or from the Run log) and 'runlog'

-- data (ids + numbers only)
js/data/balance.js         LW.Bal: curves + stat aggregation + damage formulas (pure, node-loadable)
js/data/skills.js          LW.SKILLS            js/text/en_skills.js
js/data/tree.js            LW.TREE              js/text/en_tree.js
js/data/items.js           LW.ITEMDATA          js/text/en_items.js
js/data/mods.js            LW.MODS: monster affixes for magic / rare enemies
js/data/act_<name>.js      LW.ENEMIES / LW.BOSSES / LW.ZONES entries for that act     js/text/en_<name>.js
                           route a: act_basin (1), act_kingdom (2), act_ship (3), act_suburbs (4), act_sky (5), act_frostfang (6),
                           act_underdeep (7), act_pandemonium (8); route b: act_bloodrun (3b), act_timeoff (4b), act_beastking (5b),
                           act_pantheon (6b), act_prison (7b), act_wedding (8b).
                           Zone ids are a<act>camp / a<act>z<n> / a<act>boss (route b: b<act>...). Endgame town = act 9 (Dawnmere, themes_dawn.js).
js/data/mapdefs.js         LW.MAPDEFS / LW.STRUCTS / LW.TILESETS (export from tools/terrain_editor.html)
js/data/mapdefs_campaign.js  one template per campaign zone        js/data/mapdefs_bside.js  the B-side templates
js/data/mapdefs_signature.js  map-only signature templates, batch 2 (sig: true = kept out of the remix pool)
js/data/mapdefs_signature3.js map-only signature templates, batch 3 (15 more; jade_cliffs has terraces + shrine landmarks)
js/data/maps.js            LW.MAPDATA (tiers, map mods bound to runes, remix pools, SIGNATURES)     js/text/en_maps.js
js/data/runes_glyphs.js    GENERATED by tools/runes_trace.py from the player's hand-drawn runes in "ancient runes/"
js/data/dev_zones.js       DEV showcase zones (LW.DEV_ZONES, off for players)             js/text/en_dev.js

-- text (ALL writing: LW.addText({...}); no player-visible string literal anywhere else)
js/text/en.js              stat strings + core messages        js/text/en_ui.js  UI strings        js/text/en_cast.js  every character name
js/text/en_bosses.js       boss signature-move taunts / hints   js/text/en_<act>.js, en_items/skills/tree/maps/dev.js as above

-- art
js/art/paint.js            LW.Paint {S, F, bob}: the shared char-grid sprite painter used by the act sprite files
js/art/sprites_<act>.js    enemy/boss/prop/NPC sprites for that act (LW.Sprites.reg)
js/art/themes_<act>.js     zone themes for that act (LW.Themes.reg); themes_core.js = reference themes 'gloamwood' + 'halls' (copy one)
js/art/sprites_player.js   the witch          js/art/sprites_items.js  item / currency icons, gold, flask
js/art/sprites_skills.js   skill icons + spell art           js/art/sprites_minions.js  minion bodies
js/art/sprites_world.js    shared world props (portals, gates ...)
js/art/setpieces_{basin,kingdom,late,more,bside}.js   set-piece sculptures (+ B-side LANDMARKS)
js/art/setpieces_signature{,2}.js   landmarks of the map-only signature areas (stage, grand table, loom; belfry, altar, crane, pod, crystals, skull wall)
js/art/themes_sig_{a,b,c}.js / sprites_signature2.js   the second batch of signature areas (15): belltower brickworks bubbles burialbog sunquarry
                           downpour greenhouse icecream lockcity (+ lc_<colour> house skins) pier (+ pier_ship) seedbed shadowvillage shardfield
                           torment (+ torment_steel) fortress
js/art/themes_sig_{d,e,f}.js / sprites_signature3.js / setpieces_signature3.js   batch 3 (15): amberfall brassworks confectionery celestial circuit
                               freezer undergrowth grotto hoard jade bloomvine mosaic palace scrapheap bamboo (bamboo = flat, walled by dense stalks)
js/art/sfx_data.js         GENERATED by tools/pack_sfx.py (base64 OGG sounds + picks). Do not edit by hand.
js/lib/trystero_nostr.js   vendored Trystero (Nostr transport) for js/net.js

-- tools
tools/shot.js              headless chromium driver (screenshots, eval, input)
tools/gallery.html         sprite/icon gallery for eyeballing art (?f=js/art/sprites_kingdom.js&scale=3)
tools/theme_preview.html   render a theme + layout (?theme=gloamwood&layout=path&size=40&seed=3)
tools/terrain_editor.html  draw map templates (mapdefs) and preview them with js/terrain.js; Export -> js/data/mapdefs*.js
tools/layout_lab.js        ASCII layouts in node; SHAPE=loop / PLAN='[...]' force a layout shape or an explicit segment plan; --fun prints sizes
tools/tree_preview.html    throwaway LW.TREE preview          tools/item_lab.html  every affix / base / unique / currency with odds + ranges
tools/check_content.js     cross-checks act content (enemies / bosses / zones / dialogue / sprites / themes)
tools/check_build.js       validates skills / tree / text / icons, sample-build numbers (+ the no-life-on-the-tree rule)
tools/check_items.js       validates items + gear balance table
tools/check_maps.js        validates runes / map mods / remix pools
tools/balance_sim.js       campaign balance walk basin -> a8boss2
tools/run_report.html      open a dumped run: charts + tables, replay it under a JS patch          tools/run_replay.js  same replay in node (--patch --layouts --strict)
tools/runes_trace.py       rune PNGs -> js/data/runes_glyphs.js
tools/chip_sfx.py          sound-chip (NES 2A03-style) sound effects -> tools/chip/<name>.wav; pick "chip" in tools/sfx_picks.json, then tools/pack_sfx.py
tools/pack_sfx.py          packs sounds into js/art/sfx_data.js (locked sounds in tools/sfx_locked.json copied byte for byte)
tools/sfx_level.py / check_sfx.py   loudness levelling + the loudness gate     tools/sfx_audition.html  listen to the synth sounds
tools/net/                 build_trystero.sh + entry for the vendored Trystero bundle
```

## Core helpers (read js/core.js; the important ones)
`LW.mk(w,h)` canvas · `LW.hash(x,y)` `LW.vn(x,y)` noise · `LW.clamp lerp rnd irnd pick wpick RNG(seed)` ·
`LW.spr(rows,pal)` · `LW.Sprites.reg(id,{frames:[rows,...]|rows, pal, fly, ...})` → `LW.SPR[id]={f,ff,wh,whf,w,h,...}` ·
`LW.tx(g,str,x,y,col,scale,align)` 3x5 font (4px advance, upper-case only, glyphs: A-Z 0-9 `.!:-+/%',()?<>=*"[]_#;&`) · `LW.wrap(str,maxChars)` ·
`LW.panel(g,x,y,w,h,title)` `LW.button(...)` `LW.UIC` (UI colours, rarity colours `LW.UIC.rar`, element colours `LW.UIC.elem`) ·
`LW.t('a.b.c',{vars})` text lookup · `LW.statLine(key,value)`.

## Text / i18n rule
Data files hold ids and numbers only. Names, descriptions, dialogue go in `js/text/en_*.js` as
`LW.addText({ enemy:{ghoul:{name:'Grave Ghoul'}}, ... })`. Key conventions:
`enemy.<id>.name` · `boss.<id>.name|title` · `zone.<id>.name|sub` · `skill.<id>.name|desc` · `tree.<id>.name|desc` ·
`base.<id>` (item base name) · `affix.<id>` (prefix/suffix word) · `unique.<id>.name|flavor` · `cur.<id>.name|desc` · `npc.<id>.name` ·
`dlg.<id>` = array of `{who:'<npc id>'|'wren'|'cinder'|'<boss id>', text:'...'}` · `mod.<id>` monster affix name · `lore.<id>`.
Text is drawn upper-case in a 3x5 font, ~56 characters per dialogue line, so keep sentences short and punchy.

## Sprite contract
```js
LW.Sprites.reg('ghoul', {
  frames: [ [ "....kkkk....", ... ], [ ...walk frame 2... ], [ ...optional attack frame... ] ],  // row strings, '.' = transparent
  pal: { k:'#0e0a18', p:'#4a3a6a', ... },   // one char -> colour
  fly: 0,          // px the sprite hovers above the ground (flyers 6-12)
  oy: 0,           // px to shift down (sprites whose feet are not on the last row)
});
```
- `glow:'xX'` on a sprite: those palette chars are redrawn after lighting (eyes that shine at zero light, embers). Props use `glow:true`.
- Sprites **face LEFT** (screen-left); the engine mirrors them. Anchor = bottom-centre (feet on the last row).
- Sizes: fodder 12–16 px, normal 16–22, heavy 22–30, miniboss 32–44, act boss 44–64 (bosses may be up to 72 tall).
  The witch is 24x30. All frames of one sprite must be the same size.
- 2 frames (idle/walk A + walk B) for normal enemies; bosses get 2 idle frames + 1 attack/cast frame (index 2).
- Props: `prop_<name>` single frame. NPCs: `npc_<id>` 1–2 frames (face left).
- Every sprite id used by data must exist. Register a tiny placeholder rather than leaving one out.

### Art direction (important — this is the point of the game)
- Chunky, readable silhouettes first. 1px dark outline (`k`, never pure black: use a dark hue of the sprite's main colour).
- Light from the **upper-left**: highlights on top/left edges, shadow on bottom/right. 3–5 shades per material, hue-shifted
  (shadows drift toward blue/purple, highlights toward yellow/warm). No pillow shading, no noise-fill, no single stray pixels.
- One strong accent per creature (glowing eyes, ember core, a red sash) — the accent colour tells the player the damage type:
  fire `#ff8a40`, cold `#8fd8f8`, lightning `#f8ec70`, shadow `#b88ae8`, physical bone/steel.
- Palettes: 6–10 colours per sprite. Reuse a per-act master palette so an act reads as one world.
  - Dark Kingdom (act 2): plum/indigo night, moss green, candle amber, blood red accents.
  - Frostfang (act 6): slate blue, bone white, pale cyan ice, cult crimson + tarnished gold.
  - Underdeep (act 7): warm umber rock, teal/violet fungus glow, magenta/cyan crystal, lava orange.
  - Pandemonium (act 8): raw-meat pinks & bruise purples (flesh) · gunmetal + toxic green/cyan LEDs (cyber) · acid rainbow petals (garden) · void black + eclipse red (finale).
- Look at your own art. Render it (`tools/gallery.html` via `tools/shot.js`), open the PNG, and fix what looks like a blob.

## Enemy data (`LW.ENEMIES[id]`)
```js
LW.ENEMIES.ghoul = { act:1, spr:'ghoul', ai:'melee',
  hp:1, dmg:1, sp:1.7, r:.32,        // hp/dmg = MULTIPLIERS on LW.Bal.mLife / mDmg at the zone level. sp tiles/s (witch walks 4.3)
  elem:'phys',                       // damage type dealt: phys|fire|cold|light|shadow
  res:{shadow:30, fire:-20},         // optional % resist (negative = weakness)
  atk:{ ... },                       // archetype params, below
  xp:1, loot:1, heavy:false, aggro:8.5, light:['#7fe0d0',26,.5], blood:['#b89ae0','#6a4aa0','#3a2a5a'] };
```
Budget: keep `hp*dmg` between 0.5 and 1.6 for normal enemies; swarmers hp .35–.5; brutes hp 1.8–2.5 with sp ≤1.3.
AI archetypes (basic brains in `js/ai.js`) and their `atk` params:
| ai | behaviour | atk |
|---|---|---|
| `melee` | walk at player, hit in range | `{range:.65, cd:.9, windup:.25}` |
| `swarm` | fast weaving chaser, weak | `{range:.6, cd:.7}` |
| `ranged` | keep distance, shoot aimed projectiles | `{range:7, keep:4, cd:2.2, speed:5.5, count:1, spread:0, mult:1, gfx:{c:[..3 cols],size:3,kind:'orb'}}` |
| `charger` | telegraph line, dash through | `{range:6, cd:3.5, windup:.6, speed:11, mult:1.6}` |
| `caster` | drops telegraphed circles on the player | `{range:8, cd:3, delay:.9, r:1.4, mult:1.5, count:1}` |
| `exploder` | runs in, fuse, explodes (dies) | `{fuse:.6, r:1.8, mult:2}` |
| `summoner` | flees, summons minions | `{cd:5, summon:'<enemyId>', n:2, max:6}` |
| `turret` | stationary, shoots bursts/rings | `{cd:2.5, pattern:'ring'|'burst'|'aim', count:8, speed:4.5, mult:.8}` |
| `leaper` | jumps onto player position (small AoE) | `{range:5, cd:3, r:1.1, mult:1.3, air:.6}` |
| `lobber` | arcing bombs leaving a burning/poison pool | `{range:7, cd:3, r:1.2, mult:.8, pool:3 (s), poolMult:.5}` |
| `healer` | stays back, heals/shields allies | `{cd:4, heal:.15, r:4}` |
| `phaser` | drifts through walls, fades in/out, melee | `{range:.7, cd:1.2, fade:2}` |
Optional: `onDeath:{explode:{r:1.5,mult:1}} | {spawn:{id:'x',n:2}} | {pool:{r:1.2,dur:3,mult:.4}}`.

## Boss data (`LW.BOSSES[id]`)
```js
LW.BOSSES.morcant_shade = { act:1, boss:true, mini:false, spr:'boss_morcant', hp:1, dmg:1, sp:2.2, r:.6, elem:'shadow', res:{},
  intro:'a2_boss_intro', outro:'a2_boss_outro',          // dlg ids
  phases:[ { at:1.0, sp:2.2, moves:[ {use:'volley', w:3, cd:2.2, n:5, spread:.5, speed:6, mult:.7, elem:'shadow'}, ... ] },
           { at:.5, say:'boss.morcant_shade.p2', moves:[...] } ] };   // phase starts when hp fraction <= at
```
`hp` multiplies `Bal.bossLife(L)` (act boss 1.0, miniboss 0.25–0.4). Move `mult` multiplies the boss standard hit
(`mDmg(L)*dmg`): chip .5–.8, normal 1–1.5, big telegraphed 2–3 (never above 3.5). `w` = pick weight, `cd` = seconds until the boss acts again.
Move library (`js/bosses.js`; signature moves per boss live in `js/boss_moves.js` `Bo.MOVES`, B-side `party` in `js/bside.js`):
| use | effect | params |
|---|---|---|
| `volley` | aimed fan of projectiles | `n, spread (rad), speed, mult, elem, bursts=1, gap=.25` |
| `ring` | radial ring | `n, speed, mult, elem, rings=1, gap=.5, twist=0` |
| `spiral` | rotating stream for `dur` s | `arms, rate (shots/s), speed, dur, mult, elem` |
| `charge` | telegraphed dash at player | `windup, speed, mult, trail:{elem,dur,mult}?` |
| `slam` | telegraphed circle at boss or player | `at:'self'|'player', r, delay, mult, elem, shock:n?` (n extra expanding rings, with openings like `nova`) |
| `rain` | many telegraphed circles | `n, r, delay, spreadR, dur, mult, elem, track:bool` |
| `beam` | rotating / sweeping line | `beams, len, dur, rotSpeed, windup, mult, elem` — a sweep over you is a hit for 0.6 x mult (i-frames apply), again every .45 s per beam |
| `summon` | spawn adds | `id, n, max, rar=0` |
| `teleport` | blink, optional follow-up | `to:'far'|'near'|'center', then:{...another move...}` |
| `pools` | lingering ground hazards | `n, r, dur, mult (per sec), elem, at:'player'|'random'` |
| `orbs` | slow homing orbs | `n, speed, life, mult, elem` |
| `wall` | line of telegraphed blasts sweeping across the arena | `gapW (tiles of safe gap), speed, mult, elem, dir:'x'|'y'|'aim'` |
| `nova` | expanding shockwave ring with openings (stand in one; blink also works); each ring's openings turn .45 rad | `speed, width, mult, elem, n=1, gap=.6, gaps=3, gapA=.8` |
| `shield` | invulnerable until adds die / for `dur` | `dur, summon?:{id,n}` |
| `enrage` | permanent buff | `sp (mult), cdMult, dmgMult` |
A good boss: 3 phases, each adds 1–2 moves and speeds up; every big hit is telegraphed ≥0.7 s; safe spots always exist.

## Zone data (`LW.ZONES[id]`)
```js
LW.ZONES.a2z1 = { act:2, lvl:11, theme:'gloamwood', next:'a2z2', prev:'a2camp',
  layout:{ type:'path', size:48, seed:11, width:4, rooms:7 },      // types: path | cave | rooms | open | arena | camp (see js/world.js)
  packs:{ n:14, size:[3,6], table:[['ghoul',5],['bat',3],['wolf',2]], magic:.14, rare:.04 },
  mini:'gravewarden', boss:null,            // miniboss guards the exit / boss arena
  story:{ enter:'a2z1_enter', clear:null }, music:'dusk',
  npcs:[ {id:'bram', role:'vendor', dlg:'bram_a2'}, {id:'odile', role:'talk', dlg:'odile_a2'} ] };   // camps only
```

### Campaign layouts = drawn templates (2026-11-19)
Every campaign combat zone sets `layout.mapdef` (one template per zone, `js/data/mapdefs_campaign.js`; the format + legend is the
header of `js/terrain.js`). Exceptions: subdivision (`suburb`), assembly (`lanes`), netsu (`tower`). The old `shapes`/`plan` keys
on those zones are ignored while a mapdef is set. Rules the templates follow: one clear way to the boss, short chest detours,
local side loops (no map-wide O / ring — the `loop` shape is endgame-map only, `layout.endgame`), braided module mazes.
- Engine extras: `base:'pit'` (floating islands: everything is sky/water, rooms + corridors are carved in), edge kind `plank`
  (wooden bridges, laid after water/chasm features), furnished rooms (racks pews cells pool crater tombs garden machines stalls
  ruin spires island shrine pens), auto tile styles (racks bunks pool machine cave cells rubble), structures `on:'solid'`,
  fixed-facing structures follow the drawing's mirror/rotation, template `beads` default, `sizeScale` / `thick` size tuning.
- Sizes: `Bal.ZONE_GROW` 1.3 (side) on campaign zones AND endgame maps, templates tuned to ~1.6x the old walkable area.
- Endgame maps: `MAPDEF_SHARE` (65%) of maps take a random campaign template (`LW.Maps.mapdefFor`, own rng; big open ones shrunk by
  `MAPDEF_SIZE`), the rest keep `LAYOUTS` plans (cap 168 tiles for maps, fillPlan up to 28 segment pairs). Maps average ~1.6x the old area.
  `node tools/layout_lab.js --fun [zones]` prints walkable area, route length and the longest dead end per zone.

## Theme contract (`LW.Themes.reg(id, theme)`) — implemented by js/world.js
The world is a tile grid rendered once per zone by a per-pixel heightfield raymarch into an isometric image
(1 tile = 32x16 px diamond, 1 height unit = 16 px), shaded through palette ramps with Bayer dithering, exactly like the legacy game.
Layouts emit generic tile kinds; the theme decides how each looks:
`floor` (walkable) · `path` (walkable, alt surface: road/carpet/rail) · `wall` (tall, blocks) · `low` (waist-high ledge/rubble, blocks) ·
`pit` (liquid/chasm, blocks walking not projectiles) · `rock` (free-standing obstacle: boulder/pillar/stump/stalagmite, one per cell) · `void` (outside).
```js
LW.Themes.reg('gloamwood', {
  ramps: { earth:['#141c26',...6-8 hex dark→light], grass:[...], bark:[...], water:[...] },   // named palette ramps
  ambient:'#687a92',            // multiply-light colour of unlit areas (darker = moodier); lights punch through it
  bg:'#05070c',                 // colour beyond the map
  // heights in world units for kinds that are not flat. c = {ix,iy,h:hash 0..1,h2,kind}
  hgt:{ wall:(x,y,c)=>2+c.h*.6, low:(x,y,c)=>.4, pit:(x,y,c)=>-.5, rock:(x,y,c)=>{/* dome etc */} },
  // surface shading. Write o.m = ramp name, o.s = brightness 0..1 (quantised to the ramp with dithering).
  top(kind,x,y,c,o){ ... },              // top faces; x,y continuous world coords (use LW.vn/LW.hash/LW.Pat.*)
  side(kind,u,z,c,o){ ... },             // vertical faces; u = along the wall, z = height
  props:[ {spr:'prop_pine1', on:'wall', density:.5, bake:true}, {spr:'prop_lantern', on:'floor', density:.004, r:.2, light:['#ffbe6e',38,.6]} ],
  lights:{ pit:['#ff7030',40,.35,.1] },   // optional: kind -> [colour, radius px, alpha, density] ambient glows (lava, crystals)
  weather:{ kind:'leaf'|'snow'|'ember'|'spore'|'ash'|'mote'|'rain'|'glitch', cols:['#..'], rate:6 },
  fogCol:'#..' });
```
`LW.Pat` pattern helpers (in world.js): `flag(x,y,o)` flagstones, `cobble`, `brick(u,v,o)`, `planks`, `dirt`, `cracks`, `tiles`, `noise`, plus whatever you add.

## Player stats (keys usable in items / tree / buffs)
A stat source is `{key:number}`. Additive unless prefixed: `more*` = multiplicative % ; `ks_*` = keystone flag.
Full list with display strings: `js/text/en.js → stat`. Formulas: `LW.Bal.derive`, `LW.Bal.skillHit`. **Use only existing keys**
(new keys need a line in en.js `stat` and support in balance.js/skills).
Elements: fire (burn DoT) · cold (chill/freeze control) · light (shock: +20% damage taken) · shadow (leech). Enemies also deal `phys` (armour).

## Balance guard-rails (see js/data/balance.js for the curves)
Campaign levels: Act 1 = 1–9, Act 2 = 11–20, Act 3 = 21–30, Act 4 = 31–40, Act 5 = 41–49, Act 6 = 51–60, Act 7 = 61–70, Act 8 = 71–82.
Maps 83–100 (T1–T10). Max level 100. `xpToNext` x `Bal.XP_GROW` (1.65) at every level for the bigger areas and maps. Item affix tiers run to ilvl 92 (Bal.TIERS). `tools/balance_sim.js` walks basin -> a8boss2.
- Normal monster dies in ~1 s of primary fire from an average build; magic x2.4 life, rare x6; act boss 60–90 s.
- Player survives ~10 standard hits raw; armour / resists (cap 75%) / ward roughly double that.
- Passive tree (v2, LW.TREE.ver 2): 445 nodes, ~112 points at level 100 buy about a quarter of it. Each wing has its inner skeleton + outer
  ring, plus an outer domain past its grand notable: three 6-node wheels (W stat notable, E defensive/mechanic notable, S mechanic
  notable) and an apex keystone; a hybrid wheel sits between each pair of neighbouring wings. 20 mechanic nodes (ks_* flags such as
  Wildfire Spread, Arc Lash, Phoenix Ember, Soul Harvest, Moth Swarm, Candlemass) are implemented in js/treefx.js (LW.TreeFx, kernel
  hooks listed in its header); LW.DpsLab does not model them. Old saves (no p.treeVer / older ver) get every point refunded on load.
  The tree screen pans to LW.TREE.bounds and zooms out to 0.35.
- Node budget (v2): small "travel" node ≈ 4–5% increased damage of one kind, ~3% utility (half the v1 values); notables
  and keystones keep the v1 values (notable ≈ 2.5 v1 smalls + a twist; keystones: big `more` (≤35%) with a real drawback), so the power
  sits in the notables. At 45 points a focused build gets roughly +190–240% increased damage.
- **No life on the tree** (tree ver 3, 2026-11-19): % life nodes made the Hearth wing a tax every build paid (the PoE1 problem). Life
  now comes from level (`Bal.pLife` = 70 + 10/lvl, unchanged from before the rework) and gear (flat life everywhere, % life on robe/amulet).
  The tree offers defence *styles* instead: Hearth = armour + regen + resists + flask, Long Winter = ward, Dusk = leech, mana shield.
  Only two keystones grant life (`moreLife`, both with costs): Iron Hearth (he_SE, -15% damage) and Blood-Brain Barrier (sh_K1, blood
  magic — life is the mana pool). tools/check_build.js errors on any other life on the tree.
- Gear: affix values come from `Bal.AFFIX` curves x a slot multiplier; never hand-type numbers that scale with level.

## Ergonomics (hard requirement: no RSI)
No click-spamming, no key-mashing, no drag-and-drop, no double-clicks, no held modifier chords.
Hold-to-fire and **auto-fire** (default on: primary skill fires itself at the nearest enemy; holding LMB aims at the cursor).
Holding a skill key re-casts when ready; any skill slot can be toggled to **auto-cast**. Auto-pickup of gold/currency/items (loot filter),
auto-flask at low life, game pauses while any menu is open, single click = select, right click = quick action,
armed crafting currency stays armed, bulk "sell all" buttons, big hit targets (≥14 px).
**Inputs:** every spell slot is rebindable to any key or mouse button (Grimoire, click the key under a slot; `LW.opts.binds`,
`LW.Skills.bind/held/keyName`). Defaults are mouse-first (LMB RMB Space MMB E Q) to keep the WASD hand off letter keys.
A spell bound to a mouse button aims at the cursor. Satchel items move by click-to-pick-up, click-to-place (drag also works, never
required). Shift held over an item shows the +/- comparison (requested by the player; the plain tooltip never needs it).
**Spells are gated by mana and cast time, not cooldowns** (see header of `js/data/skills.js`). Only utility (blink, heal,
defensive/self buffs) keeps a short cooldown. A spell's cast time locks everything (p.lockT); the primary's shot recovery (p.castT) only delays the primary. A press during a lock is buffered .6 s; any other failed press shows why.
Auto-cast keeps 30% of the mana pool in reserve. The legacy `cdr` stat now reduces mana cost.

## Controls
WASD/arrows move · mouse aims · spell slots default to LMB (primary; auto-fire handles it otherwise) · RMB · Space · MMB · E · Q
(`K.DEFBINDS`, rebindable, hold to repeat) · V flask · F interact / pick up · I satchel · K grimoire · P passive tree · M waypoint map ·
Tab map overlay · Esc close / pause. Touch: virtual stick bottom-left (`LW.touchJoy` in game.js), tap HUD skill icons.

## Testing recipe
`node tools/shot.js "index.html?zone=a2z1&lvl=3&god=1" "until:LW.G&&LW.G.mode==='play',60000" wait:2000 shot:out.png eval:"LW.G.en.length"` then look at the PNG.
`tools/shot.js` prints `[exception]` lines and exits 1 on any uncaught error; steps: `wait: eval: shot: key: down: up: click: move: until:`.
Checks to run after content / balance changes: `node tools/check_content.js`, `check_build.js`, `check_items.js`, `check_maps.js`, `balance_sim.js`.

### World engine notes (the doc comment at the top of `js/world.js` is authoritative)
- `World.beginLoad(def, id)` / `stepLoad(ms)` -> 0..1, or `World.load(def)` sync. `cur` has `entry exit entryGate bossSpot fire packSpots npcSpots
  chestSpots tentSpots`, `solid(x,y)` = projectile test, `blocked(x,y,r)` = walking test. `World.addProp({spr,x,y,r,light,...})` / `removeProp(p)`.
- `depth(dl)` pushes `{k,img,x,y}` in screen coords. `LW.Light.add(x,y,z,r,col,a)` world-space, `Light.addS` screen-space.
- `sprites_world.js` must load before any zone renders. `js/data/items.js` must load after balance.js.

## Endgame: maps
- The finale's ending screen sends the player to **Dawnmere** (`endcamp`, the Endgame tab on the waypoints). Old saves with `prog.cycle` are cleaned on load.
- **Rune Gates** wake in every camp once the campaign is done (`prog.flags.campaignDone`, set by the final boss).
  The gate is a fused sprite (ruin arch + altar + a carved rune) with the nine runes orbiting it. First wake hands over 3 T1 maps.
- **Map items** are bag items `{map:true, slot:'map', tier 1-10, rar 0-2, seed, sigil, aff:[{id, rune, v, el?}]}`; `LW.Items.*` hands
  them to `LW.Maps`. Every mod is bound to one of the nine **runes** (the player's own glyphs, drawn as strokes by `LW.Runes.draw`).
  Normal reagents craft them (the Kindling Shard was removed 2026-11-19, so no +1 tier reagent). Area level = 81 + 2 x tier (cap 100). Alt shows mod ranges + the remix recipe.
- **Remix**: each map's seed picks terrain theme A (void/floor/wall/low) x dressing theme B (path/pit/rock + props + weather + lights),
  a layout, both themes' enemy tables, a ruler drafted from all bosses, 3 **fused props** (a base prop with small props growing from its silhouette) and 2 rune shrines.
  The theme is registered at runtime as `map_<uid>`; never saved (saving inside a map stores the hub camp).
- In a map: rune shrines (touch: 30 s boon), a rune seal under the ruler, optional erupting ground. Killing the ruler completes the map:
  atlas progress (`prog.atlas`), +1 attunement for each rune on it (+1% quantity per level on maps bearing it, cap 10), map + loot drops.
- **Signature maps** (`D.SIGNATURES`, 26% of maps): map-only places with their own theme + template, no remix. Parking Garage, Gallery,
  Esports Arena, Mahjong Parlour, Carpet Emporium (themes `js/art/themes_signature.js`, templates at the end of `mapdefs_bside.js`), and
  batch 2 (2026-11-30): Belltower, Brickworks, Bubble Basin, Burial Bog, Sun Quarry, Downpour Temple, Permafrost Plantation, Palace Dulait,
  City of Locks, Pier, Seedbed, Shadow Village, Shardworks, Torment Pits, Wooden Fortress (themes `themes_sig_{a,b,c}.js`, templates
  `mapdefs_signature.js`, live fx `js/zonefx.js`). A signature map uses its theme WHOLE (fog, fx, mirrors, beams, weather masks; no fused
  props): js/maps.js buildTheme. Mechanics: the Belltower's great bell rings when hit (any spell / shot; louder + deeper + bigger swing
  with harder hits), the City of Locks' doors unlock as you walk up (a padlock floats over each), the Shardworks' crystals refract, the
  Seedbed's eyes follow you, the greenhouse's glass is see-through and its snow only falls outside.
  Each entry needs `layout.size` (the instance roll; without it the side came out NaN -> 24 tiles), `like` (campaign themes that lend
  enemy tables), optional `extra` (own monsters) and `bosses` (own rulers: the Mahjong Parlour's yakuman, `js/data/bosses_signature.js`).
  Dev: `index.html?zone=a8camp&mapsig=mahjong&boss=yk_suushii&god=1&nodlg=1` opens one straight away (`LW.Maps.devSig`).
- **Landmarks follow the template**, not the zone (js/setpiece.js): any map drawn from a campaign template gets that template's landmarks
  (planets, the vampire statue...); map-only landmarks name `mapdef:` instead of `zone:`. `offR`/`off` anchor one against a room wall.
- Furnished room shapes for bespoke interiors (js/terrain.js): `tables` (grid of 1-cell tables, `gap`), `booths` (private rooms along
  both walls, `bw`/`bd`), `bleachers` (seating banks, `rows`, `ends`, `runway`), `aisles` (weaving display walls, `gap`); `node.axis`
  ('x'|'y', drawing coords) fixes which way any furnished room runs.
- New runes: drop more PNGs into `ancient runes/`, add ids to `RUNE_IDS` in tools/runes_trace.py, rerun it, then give them text, a colour,
  a shrine boon and mods in js/data/maps.js. `node tools/check_maps.js` validates all of this.

## Story bible (8 acts — order: Basin, Dark Kingdom, Tranquility, Suburbs, Sky Realm, Frostfang, Underdeep, Pandemonium)
- **Act 1 – The Basin** (new start; levels 1-9). Wren washes up on a great lake under a starry eternal night. Basin (slow drowned; boss Old Burnwater,
  a fire-hearted brute that only walks and swings) -> Cinder bursts out of its lantern and lore-dumps -> Twilight Encampment (town; Bram, Marlo)
  -> Jong Ai Campgrounds (spiders, converging trails) -> Head Lodge (boss: the Lodgemother) -> Fields of Regret (irradiated, mutants)
  -> Mau Sung Reactor (miniboss: the Liquidator) -> Outer Darkness (glowing eyes; act boss: The Grasp, all hands) -> up into the Dark Kingdom.
- **Act 2 – The Dark Kingdom** (the old act 1, levels 11-20; Odile is NOT in Lantern Camp). Morcant's shade -> "ask Odile, she was taken onto a cruise ship".
- **Act 3 – The Tranquility** (21-30). Parking Lot Camp -> Whyi Shopping Center (mini: Mannequeen) -> Whyi Highway (overpasses) -> Amber Reef (docks)
  -> the Tranquility decks -> Boiler Rooms (mini: Chief Engineer Haddox) -> 1F cabins -> 2F casino/banquets -> the Sun Deck: enthralled **Odile**
  (boss with `spare`: she kneels where she falls and joins the camps from then on, npc `need:'boss_sundeck'`).
- **Act 4 – The Darkened Suburbs** (31-40). The Boarded House (town) -> Lost Subdivision (`suburb` street-grid layout) -> Sascha Manor
  (zombie cat maids, mini Head Maid Pellucia) -> Kitty Crypt (boss Lady Sascha) -> the Letter Factory -> Assembly Line (`lanes` layout:
  two lanes, X crossovers, debris) -> Netsu Networks (`tower` layout: disjoint floors linked by stairs; fire elementals; boss Netsu on top).
- **Act 5 – The Sky Realm** (41-49). The Alphabet Ruins (floating-island town of stone letters) -> Sky Realm (isles + `skybridge`s) -> Weeping Forest
  -> Ghast Hive (boss: the Ghast Mother) -> Great Dungeon in the Sky (mini: the Windwarden) -> Castle Flutia (boss **Baron Flutia**, spared:
  he gives up the lord's hiding place: north, Frostfang).
- **Acts 6-8** – Frostfang, the Underdeep, Pandemonium (levels 51-82; the final boss is `morcant_ascendant`): see js/data/act_<name>.js + js/text/en_<name>.js.
### B-side (route b: the witch sides with the vampire lord) — acts 3b-8b, all in DAYLIGHT (the curse is lifted)
- The act 2 boss outro ends in a dialogue CHOICE (js/ui/ui.js dialog `choice:[{text,set,then}]` -> LW.Game.choose): vow to destroy him
  (route a, acts 3-8), side with him (route b), side with him ironically (route b + `prog.flags.ironic`: dialogue lines may carry
  `ironic:'...'` or `only:'ironic'|'sincere'`). `Gm.route()/nextOf(def)/onRoute(z)`; a2boss has `nextB:'b3camp', branch:true`; B zones carry
  `side:'b'` and ids b<act>camp / b<act>z1-6 / b<act>boss (8 areas per act, act numbers 3-8 so balance/res penalty work unchanged).
  The waypoint tabs read "Act 3B".. on route b and hide the other route's zones. `{herolvl}` cast token = the witch's level.
- 3b Blood Run (bloodrun): fetch blood for him; Neve (blue-haired maid thrall) + Gil (shop thrall) in the camps. Boss: the Chief of Surgery.
- 4b Time Off (timeoff): a week's vacation with Neve; Grandma's house (tower, 2 floors): THE INTERVENTION (Cinder + linked Bram/Odile,
  js/bside.js 'party'); Cinder dies, Bram/Odile surrender (def.surrender) and are enthralled. A bat familiar ({bat}, npc_bat) follows her after.
- 5b The Beast King (beastking): rival #1, Brock the juiced werewolf (son of the storm god), with his hockey team. 6b The Pantheon (pantheon):
  rival #2, the gods (Somna, Vintus, Mareth, Amarelle) and Vorrun the Storm Father; then "you're like what, level {herolvl} now?" and the
  prison. 7b The Prison Break (prison): rune prison -> ... -> Microsoft Word -> the Shadow Realm (the Jailer). 8b The Wedding (wedding):
  crash his wedding to Amarelle; FINAL: the groom + the bride (duo, 'party'), `final:true` -> Dawnmere like route a; ending text `endingB`.
- Files per act: js/{data/act_,text/en_,art/sprites_,art/themes_}<name>.js; templates js/data/mapdefs_bside.js; set pieces + LANDMARKS
  (free-standing set pieces on named template nodes: Christmas tree, clock tower, Eldest Tree, planets, his statue) js/art/setpieces_bside.js;
  runtime js/bside.js. Engine adds: node.paint:'path', node.skin + node.post (golf greens), theme.fog (drifting fog banks).
- Map-only signature areas (js/data/maps.js SIGNATURES): the Parking Garage (tower layout) and the Gallery; B themes + bosses joined the remix pools.

## Run recording + the DPS lab (automated balance checks)
- **LW.DpsLab** (js/dpslab.js, pure) simulates the real cast loop against immortal dummies instead of a formula: cast locks / cast speed, mana
  regen or **life with ks_bloodMagic** (leech per hit, each source capped at 5% max life per hit, so it scales with pools x targets; heals; regen),
  **stacking ground zones** (hexfire: one pool per cast AND per echo, for dur x durMult), vortex / turret caps, single orbit / storm / beam, wisps,
  **ks_echo per source** (tree + Echo Bell = 3 casts), live ks_lastLight / ks_stillness, burn / shock, buffs and Mend on cooldown.
  `analyze(build)` tries each damage skill on the bar as the spammed one (lasting skills kept up, primary in the gaps) -> max (infinite resource),
  sustained (resource-limited), sustainable, seconds + damage from a full pool until resource-limited, max/avg pools, net resource/s.
  If you change how a skill kind works in js/skills.js, mirror it in `fire()` in js/dpslab.js.
- **LW.Run** (js/run.js) wraps Combat.hitEnemy / hitPlayer and Game.onKill / onDeath / gainXp / save / newGame / continueGame. New characters
  record automatically (option in Run log). `?rec=1` records a debug `?zone=` session in memory only.
- **Replay**: `LW.DpsLab.replay(run)` recomputes every recorded build under the current data (+ patch) and scales recorded boss / area times by the
  dps and monster-life ratios; survival by effective hp vs the element mix you were hit by. Recorded layouts (seed, size, shape, walkable tiles)
  can be rebuilt with `node tools/run_replay.js run.json --layouts` to catch generator changes.
