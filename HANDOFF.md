# HANDOFF — what is left to hook up

Read `ARCHITECTURE.md` first (contracts, schemas, art direction, ergonomics, story). This file is the to-do list for the
engineer (Opus) who wires the finished assets + design data into a playable game. Design decisions below are final unless they
turn out to be impossible; numbers come from `js/data/balance.js` — do not invent new curves.

## What already exists
| Piece | File(s) | State |
|---|---|---|
| Core utils, font, sprite registry, input, audio, storage, options | `js/core.js` | done |
| All balance curves + stat aggregation + damage/mitigation formulas | `js/data/balance.js` | done (tune via `tools/` sims) |
| Combat kernel: enemies, projectiles, AoE, telegraphs, zones, ailments, loot drops, their drawing | `js/combat.js` | written, **never run** — expect small bugs |
| Stat display strings / core messages | `js/text/en.js` | done |
| World engine (layouts, heightfield renderer, lighting, minimap), reference themes, theme preview | `js/world.js`, `js/art/themes_core.js`, `js/art/sprites_world.js`, `tools/theme_preview.html` | produced by an art agent — check its header doc |
| Per-act sprites, enemy/boss/zone data, themes, dialogue | `js/art/sprites_act{1-4}.js`, `js/data/act{1-4}.js`, `js/art/themes_act{1-4}.js`, `js/text/en_act{1-4}.js` | produced by art agents |
| Items: bases, affixes, uniques, currency, icons, names (+ generation rules in header comment) | `js/data/items.js`, `js/art/sprites_items.js`, `js/text/en_items.js`, `tools/check_items.js` | data only |
| Skills + passive tree: data, icons, names (+ per-kind behaviour spec in header comment) | `js/data/skills.js`, `js/data/tree.js`, `js/art/sprites_skills.js`, `js/text/en_skills.js`, `js/text/en_tree.js`, `tools/check_build.js`, `tools/tree_preview.html` | data only |
| Player sprite (the witch, 4 walk frames x front/back x flip, staff) | `js/art/sprites_player.js` | done |
| UI strings, monster affixes, rare-monster name parts | `js/text/en_ui.js`, `js/data/mods.js` | done |
| Test tools | `tools/shot.js` (headless driver), `tools/gallery.html` (sprite sheets) | done |
| Original game | `legacy/lanternwitch_v1.html` | reference; `index.html` is still the old game until you replace it |

## To build (suggested order)
1. **`index.html`** — replace with a loader: canvas `#c`, then scripts in this order: core, text/*, data/balance, data/*, art/sprites_*, world, art/themes_*, combat, items, skills, ai, bosses, ui/*, render, game.
2. **`js/game.js` → `LW.Game`, `LW.G`** — state machine (`title | loading | play | dead | ending`), main loop, zone travel, saving.
   - `LW.G = { t, mode, ui:null|screenName, p, en, pr, pt, fx, drops, txt, boss, shake, flash, hurt, msg, msgT, prog:{zone, unlocked:{zoneId:true}, flags:{}, cycle:0} }`
   - Player `p = { x,y, dx(±1 screen facing), back, walk, cast, inv, mvx,mvy, lvl, xp, hp, mp, ward, wardT, equip:{weapon,lantern,hat,robe,gloves,boots,amulet,ring1,ring2}, bag:Array(40), gold, cur:{id:n}, tree:{nodeId:true}, treePts, bar:[6 skill ids], cd:{skillId:s}, buffs:[{id,t,stats}], flask:{n,acc}, st }`
   - `recalc()`: `p.st = Bal.derive(p.lvl, Bal.aggregate([...item stat sources, ...tree node stats, ...buff stats]))`, then clamp hp/mp/ward.
   - Hooks the kernel calls: `Game.gainXp(n)` (level up: +1 tree point, refill, unlock skills by `SKILLS[id].unlock`, auto-slot into an empty bar slot, toast), `Game.onKill(e)` (flask charge progress `Bal.BASE.flaskKills`; boss death → outro dialogue, +1 tree point for act bosses, open the exit, unlock next zone, save), `Game.onDeath()` (mode dead → respawn at zone entry with full life, zone repopulated, no other penalty; hardcore characters (`prog.hc`) instead get `prog.dead` saved at once and go back to the title, and that slot can only be deleted), `Game.pickup(drop, manual)` → bool (gold/cur/orb always; items go to the bag if space and rarity ≥ `LW.opts.lootMin` or manual), `Game.hitProp(x,y,r)` → bool (breakable urns/crates: small gold/orb drops).
   - Zone flow: `World.beginLoad(def)` + loading bar → `Combat.reset()` → spawn packs at `World.cur.packSpots` (`packs.n` packs of `size` from `table`; per monster roll magic/rare from `packs.magic/rare`; a rare leads a pack) → enemies sleep until near (kernel handles) → miniboss at `bossSpot` or near exit; boss zones: boss asleep at `bossSpot`, intro dialogue on wake, exit locked until dead. Entry/exit portals: stand on them + `F` (prompt via HUD). Camps are safe (no packs), have NPCs at `npcSpots`. `M` opens the map: travel to any unlocked zone/camp (single click). Death or travel repopulates zones.
   - Flask: 3 charges (`Bal.BASE`), heals 40% of max life over 1.5 s, key `V`, **auto-used below 35% life by default** (`opts.autoFlask`), +1 charge per 14 kills, refilled in camps and on zone entry.
   - Campaign end (after `morcant_ascendant`): ending text (`ending.lines`), then offer "Deeper Night": `prog.cycle++`, all zones re-locked except a2camp, zone levels +20 per cycle capped at 60 (kernel already scales life/damage by cycle).
   - Save to `LW.Store` slot `Game.slot` (4 character slots, `Store.last()` = slot Continue opens; the old single save migrates into a free slot) on zone change, level up, menu close. Debug: `?zone=a7z2&lvl=25&gear=1&god=1` and `LW.dbg = {goto(id), level(n), give(...), god}` — needed for testing with `tools/shot.js`.
3. **`js/render.js`** — frame: `World.focus(p)` → `World.draw` → `Combat.drawGround` → shadows → depth list (`World.depth(dl)`, `Combat.depth(dl)`, player, NPCs; sort by `k`; entries are `{k,img,x,y}` or `{k,fn}`) → `Light.begin(theme.ambient)`; `World.lights()`; `Combat.lights()`; player light; `Light.apply(ctx)` → `World.drawEmissive` → `Combat.drawOver` → `World.drawWeather` → vignette / hurt flash → HUD → open UI screen. Port the witch drawing (`drawP`) from legacy using `LW.SPR.witch_*`.
4. **`js/items.js` → `LW.Items`** — implement the generation/crafting rules written in the header of `js/data/items.js`:
   `gen({ilvl, mf, minRar, slot?, rar?})`, `stats(item)`, `name(item)`, `tooltip(item)` → `[{t,c}]` lines, `icon(item)` (canvas), `curIcon(id)`, `rollCurrency(lvl)`, `craft(item, curId)` → `{ok,msg}`, `vendorStock(lvl)`, `value(item)` (`Bal.itemValue`). Item = `{uid, base, slot, rar, ilvl, name?, imp:{stat:v}, aff:[{id,kind,tier,stat,v}], uq?}`.
5. **`js/skills.js` → `LW.Skills`** — implement each `kind` exactly as specified in the header of `js/data/skills.js` with kernel primitives. `cast(slot)`, `update(dt)` (cooldowns `p.cd`, auto-fire, held-key recast, per-slot auto-cast `LW.opts.autoCast[skillId]`, buffs, minions, orbits), `reset()` on zone load, `desc(id)` tooltip lines with live numbers (`Bal.skillHit`, `Bal.skillCost`). Stats to honour: `projCount, pierce, chain, projSpeed, area (st.areaMult), duration (st.durMult), cdr (st.cdrMult), castSpeed (st.castMult), minionCount`, keystones `ks_bloodMagic` (cost life), `ks_echo` (cooldown skills repeat after 0.35 s, cd x1.5).
6. **`js/ai.js` → `LW.AI`** — `init(e)`, `update(e,dt,dist)`, `onDeath(e)`, `applyMods(e)` for the archetype table in ARCHITECTURE.md (basic brains are fine). Multiply movement and attack timers by `e.slow`; set `e.moving`, `e.face` (±1, toward player on screen), `e.atkAnim`. Separation between enemies; simple wall-slide avoidance like legacy (`e.av`). Monster affixes: `js/data/mods.js` (`LW.MODS`), rare names from `mobName` text.
7. **`js/bosses.js` → `LW.Boss.update(e,dt,dist)`** — phase machine + the move library table in ARCHITECTURE.md. Boss bar in HUD (`G.boss`), phase barks (`boss.<id>.p2` text) as toasts.
8. **`js/ui/*.js` → `LW.UI`** — screen registry (`register(name,{open,update,draw})`, `open`, `close`); game is paused while `G.ui` is set. Screens: HUD (life/mana/ward, xp, 6 skill slots with cooldown + auto-cast pip, flask, buffs, boss bar, minimap from `World.cur.minimap`, toasts, interact prompt, ground-item labels), `inv` (bag 8x5, paper-doll, character sheet, currency belt with armed crafting, compare tooltips), `skills` (assign bar slots, toggle auto-cast), `tree` (pan with mouse-drag *or* WASD, click to allocate, refund last / full respec for gold), `vendor` (buy/sell/sell-all-by-rarity, buy currency), `map` (act tabs, zone nodes), `dialog` (portrait + typewriter, any key/click advances, Esc skips all), `pause/options` (auto-fire, auto-loot + filter, auto-flask, shake, sound). Strings in `js/text/en_ui.js`. Follow the **Ergonomics** section literally.
9. **Balance pass** — `node tools/check_items.js`, `node tools/check_build.js`, then write `tools/balance_sim.js`: per zone, expected player level on entry (xp from `packs` × `Bal.mXp` × rarity mults vs `Bal.xpToNext`), TTK of normal/rare/boss for an average build, hits-to-die. Targets: enter each zone within ±1 level of `zone.lvl`; normal TTK 0.5–1.2 s; boss 60–90 s; ≥8 hits to die from same-level normals. Tune `packs.n`, `Bal.xpToNext`, `Bal.bossLife` only.

## Controls (final)
WASD/arrows move · mouse aims · LMB hold = primary at cursor (auto-fire handles it otherwise) · Space/Shift/E/R/Q = slots 1–5 (hold to repeat) ·
V flask · F interact / pick up · I inventory · Tab map overlay · K skills · P passive tree · M map · Esc close / pause. Touch: virtual stick bottom-left (`LW.touchJoy` hook in core), tap HUD skill icons.

## Testing recipe
`node tools/shot.js "index.html?zone=a2z1&lvl=3&god=1" "until:LW.G&&LW.G.mode==='play',60000" wait:2000 shot:out.png eval:"LW.G.en.length"` then look at the PNG.
`tools/shot.js` prints `[exception]` lines and exits 1 on any uncaught error; steps: `wait: eval: shot: key: down: up: click: move: until:`.

## Status addendum (asset pass)
Art is being finished by Fable (themes for acts 1, 3, 4). Everything non-visual from here on is Opus work. The user will rewrite all
names/dialogue later, so text only needs to be serviceable placeholder in the right files/keys.

**Content gaps to fill before/while hooking up**
- `js/data/act_pandemonium.js` does not exist: write ENEMIES / BOSSES / ZONES for act 4 from the brief in ARCHITECTURE.md (story bible + schemas),
  the sprites in `js/art/sprites_pandemonium.js` (hound, brute, maw, pustule, impdrone, trooper, turretnode, servitor, gazer, gazer2, sporefairy,
  snapflower, mantis, dreamshade, mirrorwitch; minis amalgam, overseer, bloom; bosses boss_azgoroth, boss_morcant2) and the zone list:
  a8camp(31, shattered, camp) a8z1(31, flesh, cave, mini amalgam) a8z2(33, ironchoir, rooms, mini overseer) a8z3(36, garden, open, mini bloom)
  a8z4(38, shattered, path) a8boss1(40, dreamthrone, arena, boss azgoroth) a8boss2(42, eclipse, arena, boss morcant_ascendant: 4 phases, one per act, hp 1.3, next:null).
  Use `js/data/act_frostfang.js` as the model.
- `js/text/en_underdeep.js`, `js/text/en_pandemonium.js` do not exist: placeholder names + dialogue for every id the data references (model: `js/text/en_frostfang.js`).
- Cross-check all acts: every `spr`, theme id, zone `next/prev`, `dlg` id, summon id resolves. Act 2 notes: Yselde's enrage move has `w:0, once:true`
  (fire once on phase entry); projectile gfx kinds `bolt`/`shard` exist in the kernel; cultist barks under `bark.cult`.

**World engine as implemented** (see the doc comment at the top of `js/world.js` — it is authoritative)
- `World.beginLoad(zoneDef, id)` / `stepLoad(ms)` / `World.load(def)` sync. `cur` also has `entryGate`, `tentSpots`, `col(x,y)` (0 free, 1 blocks walking only, 2 solid),
  `solid()` = projectile test, `blocked(x,y,r)` = walking test. `World.addProp({spr,x,y,r,light,...})` / `removeProp(p)` for chests/urns.
- `depth(dl)` pushes `{k,img,x,y}` in screen coords. `LW.Light.add(x,y,z,r,col,a)` world-space, `Light.addS` screen-space.
- `path` layouts are compact: use `rooms: 9-12` for size ≥ 48. `sprites_world.js` must load before any zone renders. Zones render in 0.5–1.6 s.
- Theme preview: `tools/theme_preview.html?theme=&layout=&seed=&f=js/art/sprites_actN.js` (`&zone=<id>&data=js/data/act_kingdom.js`, `&overview=1`, `&at=exit|boss`).
- Item icons live in `js/art/sprites_items.js`, skill icons in `js/art/sprites_skills.js` (not sprites_common.js). `js/data/items.js` must load after balance.js.
- Skills: cooldown damage was set ~25% under the original formula on purpose; see header of `js/data/skills.js` for kinds/params and the agent notes
  (wisps dps = n × hit / rate; hexfire dmg is per second; buff skills use `params.stats`).
