// ACT 7 — THE UNDERDEEP: enemy / miniboss / boss / prop sprites.
// Master palette: warm umber rock, teal/violet fungus glow, magenta/cyan crystal, lava orange.
// All sprites face LEFT, light from the upper-left, anchor bottom-centre.
(function () {
  const LW = window.LW, reg = (id, d) => LW.Sprites.reg(id, d);
  // ---- tiny authoring helpers (pure string ops; output is plain row strings) ----
  const N = rows => { const w = Math.max(...rows.map(r => r.length)); return rows.map(r => r + '.'.repeat(w - r.length)); };
  // mirror a left half into a full symmetric sprite; `map` re-shades the right half one step darker (light from the left)
  const M = (half, map) => { const m = {}; (map || '').split(' ').forEach(p => { if (p) m[p[0]] = p[1]; }); return N(half).map(r => r + r.split('').reverse().map(c => m[c] || c).join('')); };
  // walk frame B: body above row `cut` drops 1px (row `cut` removed, blank row on top); `rep` = {rowIndex: replacementRow}
  const B = (rows, cut, rep) => { rows = N(rows); const o = ['.'.repeat(rows[0].length)].concat(rows.slice(0, cut), rows.slice(cut + 1)); for (const i in rep || {}) o[i] = rep[i]; return N(o); };
  const R = (rows, rep) => { const o = rows.slice(); for (const i in rep) o[i] = rep[i]; return N(o); };          // replace rows
  const SW = (rows, a, b) => rows.map(r => r.split('').map(c => c === a ? b : c === b ? a : c).join(''));          // swap two palette chars (glow flicker)
  const OV = (rows, x, y, patch) => { const o = rows.map(r => r.split('')); patch.forEach((p, j) => { for (let i = 0; i < p.length; i++) if (p[i] !== '.' && o[y + j] && x + i < o[y + j].length && x + i >= 0) o[y + j][x + i] = p[i] === '_' ? '.' : p[i]; }); return o.map(r => r.join('')); };
  const PADX = (rows, l, r) => rows.map(s => '.'.repeat(l) + s + '.'.repeat(r));
  const PADY = (rows, t) => Array(t).fill('.'.repeat(rows[0].length)).concat(rows);
  LW.A3ART = { N, M, B, R, SW, OV };

  // =================================================================== MINE
  // Kobold miner: candle-helmet, pickaxe (melee, physical: steel accent)
  const kobold = N([
    "..........kfk.....",
    ".........kkwkk....",
    "..kk....kMMmmmk...",
    ".kWWk..kMmmmmmdk..",
    "kWkhWkkkkkkkkkkkk.",
    "kk.khkSSssssssdk..",
    "...khkSykssssdkkk.",
    "..kSSSSsssssddkdk.",
    "..kkSsskksssdkkk..",
    "...khkkksSsssdk...",
    "...khksSSsssddk...",
    "....kkbbbbbbbbk...",
    "....kbBbbbbbbdk.k.",
    "....kbbbbbbbddkkdk",
    "....ksskkksskddkk.",
    "...kSsk..ksskkk...",
    "...kssk..kssk.....",
    "...kkkk..kkkk....."]);
  reg('kobold', { frames: [kobold, B(kobold, 10, { 15: "....kssk.kSsk.....", 16: "....kkkk.kssk.....", 17: ".........kkkk....." })],
    pal: { k: '#22120e', f: '#ffd860', w: '#f0e0c0', M: '#c8c8d0', m: '#8c8c98', d: '#5e2c22', S: '#e09058', s: '#b4623a', y: '#fff0a0', W: '#d8d8e0', h: '#8a5a30', b: '#4e6a5a', B: '#7a9a80' } });

  // Kobold bomber: red hood, lit powder-bomb held high (lobber, fire)
  const kbomber = N([
    "...o............",
    "..kOk...........",
    "..kkkk..........",
    ".kgGggk..kkkk...",
    "kgGggggkkrRrrk..",
    "kggggggkrRrrrrk.",
    "kgggggdkrrrrrrdk",
    ".kgdddkSykssrrdk",
    "..kkkkSSSssskrdk",
    "...kskksssskrrdk",
    "...kkkrrrrrrrdk.",
    "....krRrrrrrdk..",
    "....krrrrrrrddkk",
    "....krrrrdrrdkdk",
    "....ksskkksskk..",
    "...kSsk..kssk...",
    "...kkkk..kkkk..."]);
  reg('kbomber', { frames: [kbomber, R(kbomber, { 0: "..O.............", 1: "..koO...........", 15: "....kssk.kSsk...", 16: "....kkkk.kkkk..." })],
    pal: { k: '#22120e', g: '#4a4a5a', G: '#8a8aa0', d: '#3a2228', r: '#a03c30', R: '#d8644a', o: '#ff8a40', O: '#ffe890', S: '#e09058', s: '#b4623a', y: '#fff0a0' } });

  // Cave bat (swarm flyer)
  const batMap = 'Pp pq';
  reg('cavebat', { fly: 9, frames: [M([
    ".k........",
    "kPk.....k.",
    "kPpk...kpk",
    "kpPpkk.kpp",
    "kpppPpkkpp",
    ".kpppppkyp",
    ".kpkpppppp",
    "..k.kppkpp",
    ".....kk.kp",
    ".........k"], batMap), M([
    "..........",
    "........k.",
    ".......kpk",
    "..kkkk.kpp",
    ".kPPppkkpp",
    "kPpppppkyp",
    "kpkppppppp",
    "kk.kpkpkpp",
    "....k.k.kp",
    ".........k"], batMap)],
    pal: { k: '#1a0e20', p: '#6e4c7e', P: '#a07cae', q: '#40284e', y: '#ff5a40' } });

  // =================================================================== FUNGAL
  // Giant cave spider (leaper, venom = shadow/violet)
  const spiderH = [
    "..........kk",
    "........kkBB",
    "..k....kBBbb",
    ".kbk...kBbbb",
    ".kbbk.kBbbvb",
    "kb.kbkkbbvvb",
    "kb..kbkbbbvb",
    "kb.k.kbkbbbb",
    "kbkbk.kbkkkk",
    "kkkbbkkbkbbb",
    ".k.kkbbkbybb",
    ".kk..kkbbbyb",
    "..kkkkbkbbbb",
    ".kbbbbkkkbwb",
    ".kb..kb..kkk",
    ".kk..kk....."];
  reg('cavespider', { frames: [M(spiderH, 'Bb bq'), M(B(spiderH, 8, { 14: "kb..kb...kkk", 15: "kk..kk......" }), 'Bb bq')],
    pal: { k: '#1c1016', b: '#6a4a40', B: '#9a7458', q: '#3a262c', v: '#b88ae8', y: '#e8c0ff', w: '#f0e8d8' } });

  reg('spiderling', { frames: [[
    "............",
    ".k..kkkk..k.",
    "k.kkbBbbkk.k",
    "k.kbBbbbqk.k",
    ".kkbybbybkk.",
    "k.kbbbbbqk.k",
    "k..kkkkkk..k",
    "k..........k"], [
    "............",
    "k...kkkk...k",
    ".kkkbBbbkkk.",
    "..kbBbbbqk..",
    "kkkbybbybkkk",
    "..kbbbbbqk..",
    ".k.kkkkkk.k.",
    "k..........k"]],
    pal: { k: '#1c1016', b: '#6a4a40', B: '#9a7458', q: '#3a262c', y: '#e8c0ff' } });

  // Myconid spore-mother (summoner): violet cap with glowing teal spots
  const mycoH = [
    "......kkkk",
    "....kkCCcc",
    "..kkCCcccc",
    ".kCCccgccc",
    ".kCcccgGcc",
    "kCccccccgc",
    "kCcgccccgG",
    "kccgGccccc",
    "kcccccccdc",
    ".kddddddkk",
    "..kkkkkkww",
    "....kwWwww",
    "....kWwkkw",
    "...kkwwkyw",
    "..kwkwwwww",
    "..kwkwwwkk",
    "..kk.kwwww",
    ".....kwwww",
    ".....kwwsw",
    "....kwwksw",
    "....kwwsk.",
    "....kkkkk."];
  const mycoMap = 'Cc cd Ww ws Gg';
  reg('myconid', { frames: [M(mycoH, mycoMap), M(B(mycoH, 16, { 20: "...kwwsk..", 21: "...kkkkk.." }), mycoMap)],
    pal: { k: '#1e1230', c: '#7a4aa8', C: '#aa7cd8', d: '#482a72', g: '#5ad8c0', G: '#c8fff0', w: '#c8c0a8', W: '#f0ead0', s: '#8a8478', y: '#7fffd4' }, light: ['#7fe0d0', 24, .4] });

  const sporeling = N([
    "...kkkkkk...",
    "..kCCcccck..",
    ".kCcgccccdk.",
    "kCccccgcccdk",
    "kccccccccddk",
    ".kkkkkkkkkk.",
    "...kWwwsk...",
    "...kywywk...",
    "...kWwwsk...",
    "..kwwkkwsk..",
    "..kwk..ksk..",
    "..kk....kk.."]);
  reg('sporeling', { frames: [sporeling, B(sporeling, 8, { 10: "...kwkksk...", 11: "...kk..kk..." })],
    pal: { k: '#1e1230', c: '#7a4aa8', C: '#aa7cd8', d: '#482a72', g: '#7fffd4', w: '#c8c0a8', W: '#f0ead0', s: '#8a8478', y: '#7fffd4' } });

  // Glow-worm: pale grub with a crackling lure (ranged, lightning)
  const glowworm = N([
    "..............kk....",
    ".....kkk....kkYYk...",
    "...kkSSskkkkyYYyk...",
    "..kSSssssSSskyyk....",
    ".kSssskssssskkksk...",
    "kksyssksssksssssdk..",
    "kwkssssksssksssddk..",
    ".kkssdskssdkssdddk..",
    "kwkddkkddkkdddkkk...",
    ".k.kk.kk.kk.kk......"]);
  reg('glowworm', { frames: [glowworm, SW(R(glowworm, { 9: ".kk.kk.kk.kk.k......" }), 'y', 'Y')],
    pal: { k: '#2a1810', S: '#e8d0a8', s: '#b89474', d: '#70503e', y: '#f8ec70', Y: '#ffffd8', w: '#f0e8d8' }, light: ['#f8ec70', 20, .4] });

  // =================================================================== CRYSTAL
  // Shardling: hovering crystal cluster with a lightning core (turret)
  const shardH = [
    "......kk",
    ".....kCc",
    ".....kCc",
    "..k.kCcc",
    ".kCkkCcc",
    ".kCckCcy",
    "kCcckcyY",
    "kCcckcyY",
    "kCccckcy",
    ".kcccckc",
    ".kccckmm",
    "..kcckMm",
    "..kckMmm",
    "...kkMmm",
    "....kmmm",
    "....kmmm",
    ".....kmm",
    ".....kmm",
    "......km",
    "......kk"];
  const shardMap = 'Cc cq Mm mn';
  reg('shardling', { fly: 5, frames: [M(shardH, shardMap), SW(M(shardH, shardMap), 'y', 'Y')],
    pal: { k: '#18203a', c: '#48c8e0', C: '#c8faff', q: '#2878a0', m: '#d048c0', M: '#ff9af0', n: '#8a2a8a', y: '#f8ec70', Y: '#fffff0' }, light: ['#f8ec70', 22, .45] });

  // Rock golem (brute): mossy boulders
  const golemH = [
    "........kkkkk",
    "......kkRRrrr",
    "..kkkkRRrrrrr",
    ".kRRRkRrrkkkk",
    "kRRrrrkrkrrrr",
    "kRrrrrkkkryyr",
    "kRrrgrrkkrrrr",
    "kRrggrrrkkrkr",
    "kRrrrrrrrkkkk",
    "kRrrrrrkrrrrr",
    "krrrrrkkRrrrr",
    "krrrdrk.kRrrg",
    ".krrdk..kRrgg",
    ".krrdk..kRrrr",
    "kRrrrk..krrrr",
    "kRrrrdk.krrrr",
    "kRrrrdk.kkrrd",
    "krrrddk..kkkk",
    "kkrdddk.kRrrk",
    ".kkkkk..kRrrk",
    "........kRrdk",
    ".......kRrrdk",
    ".......kRrddk",
    ".......kkkkkk"];
  reg('rockgolem', { frames: [M(golemH, 'Rr rd'), M(B(golemH, 20), 'Rr rd')],
    pal: { k: '#22161a', r: '#8a6a58', R: '#bc9c7a', d: '#54383a', g: '#4aa890', y: '#ffe8b0' } });

  // =================================================================== DROWNED
  // Drowned dwarf revenant (heavy melee, cold): verdigris plate, kelp beard, great axe
  const revenant = N([
    "........k.......k.....",
    ".......kwk.....kwk....",
    ".......kwwkkkkkwwk....",
    "..kk....kwAAaaawk.....",
    ".kXXk..kAAaaaaaak.....",
    "kXXxxk.kAaaaaaaaek....",
    "kXxxxkkkkkkkkaaaek....",
    "kXxxkhkckkckkaaeek....",
    ".kxkkhkggggggkeek.....",
    "..kkhhkgGgggggkkkk....",
    "...khkAkgGggggkaaak...",
    "...khkakgggggkkaaaek..",
    "..kkhkakkgGggkaaaaek..",
    "..kssskakgggkaaaeeek..",
    "..kkhkkakkgkkaaaekk...",
    "...khkaaakkkaaaaek....",
    "...khkAaaaaaaaaeek....",
    "...kkkkbbbbbbbbbk.....",
    ".....kaaaekkaaaek.....",
    ".....kAaaek.kAaaek....",
    ".....kaaaek.kaaaek....",
    "....kaaaaek.kaaaeek...",
    "....kkkkkkk.kkkkkkk..."]);
  reg('revenant', { frames: [revenant, B(revenant, 19, { 21: ".....kaaaek.kaaaaek...", 22: ".....kkkkkk.kkkkkkk..." })],
    pal: { k: '#141c24', a: '#4a7a78', A: '#80bcaa', e: '#2a4450', X: '#c8d8e0', x: '#8090a0', h: '#6a4a38', w: '#d8d0b8', c: '#8fd8f8', g: '#5a7a5a', G: '#8aa878', s: '#9ab0a8', b: '#8a6a30' } });

  // Deep lurker: eyeless angler-thing that bursts out of the black water (charger)
  const lurker = N([
    "..kk....................",
    ".kLLk..kkkk.....k.......",
    ".kLLkkk....kkkkkfk..k...",
    "..kk.....kkBBBBkffkkfk..",
    "......kkkBBBbbbbkfkffk..",
    "....kkBBBbbbbbbbbbkfk...",
    "..kkBBbbbbbbbbbbbbbbk...",
    ".kBbbbbbbbbbbbbbbbbbdk..",
    "kwkwkwkbbbbbbbbbbbbddk..",
    "kkmmmmmkkbbbbbbbbbdddkk.",
    "kwkwkwkmkbbbdbbbbdddkddk",
    ".kbbbbbkkbbdkbbbdddkkdk.",
    "..kkdddddddkkbdddkk.kk..",
    "....kkkkkkkskkkkksk.....",
    "...........kssk.kssk....",
    "...........kkkk.kkkk...."]);
  reg('lurker', { frames: [lurker, R(lurker, { 13: "....kkkkkkkkskkkskk.....", 14: "..........kssk.kssk.....", 15: "..........kkkk.kkkk....." })],
    pal: { k: '#141a2a', b: '#6a8a9a', B: '#aacad2', d: '#3a5068', f: '#4a6a88', L: '#8fd8f8', w: '#f0f0e0', m: '#7a2a3a', s: '#506a78' }, light: ['#8fd8f8', 16, .35] });

  // Ooze (splits on death) and its halves
  const ooze = N([
    "......kkkkkk......",
    "....kkGGGgggkk....",
    "...kGGWggggggdk...",
    "..kGWWgggggggggk..",
    ".kGGggggggggggddk.",
    ".kGgkkggkkgggggdk.",
    "kGggkkggkkggwgggdk",
    "kGgggggggggwwwggdk",
    "kggggggggggggwgddk",
    "kgggdgggggggggdddk",
    "kgddkgggddkgggddkk",
    ".kkk.kkkkk.kkkkk.."]);
  const oozePal = { k: '#0c2a30', g: '#3aa890', G: '#7ae0c0', W: '#e0fff0', d: '#1e6468', w: '#d8d0b8' };
  reg('ooze', { frames: [ooze, B(ooze, 3)], pal: oozePal });
  const oozeling = N([
    "...kkkk...",
    "..kGGggk..",
    ".kGWggggk.",
    "kGgkgkggdk",
    "kggggggddk",
    "kgdkggdkdk",
    ".kk.kkk.k."]);
  reg('oozeling', { frames: [oozeling, B(oozeling, 1)], pal: oozePal });

  // =================================================================== CINDER MAW
  // Cinderling: coal imp with a flame tuft (swarm, fire)
  const cinderling = N([
    "......o.......",
    ".....oOo..k...",
    "..k..oOYo.kk..",
    ".kk.kkYOkkck..",
    ".kckcccccccck.",
    "..kcCcccccdk..",
    "..kyYccyYcdk..",
    "..kccccccddk..",
    "...kcoYocdk...",
    "..kkkccdkkk...",
    ".kckcCocdkck..",
    ".kk.kcocdk.kk.",
    "....kccdk.....",
    "...kckkcdk....",
    "..kck..kck....",
    "..kkk..kkk...."]);
  reg('cinderling', { frames: [cinderling, R(cinderling, { 0: ".......o......", 1: "......oOo.k...", 14: "...kck.kck....", 15: "...kkk.kkk...." })],
    pal: { k: '#1a0e12', c: '#4e363a', C: '#80605c', d: '#2a1c24', o: '#ff8a40', O: '#ffc050', Y: '#fff0a0', y: '#ffb040' }, light: ['#ff8a40', 20, .45] });

  // Magma slug (lobber, fire): cooling basalt plates over a molten belly
  const magmaslug = N([
    "..k...k...............",
    ".kyk.kyk....kkkkk.....",
    "..kk..kk..kkBBbbbkk...",
    "..kbk.kbkkBBbobbbbbk..",
    "..kbkkkbkBbooBbbobbbk.",
    ".kBBbbbbobbbbbobbbbddk",
    "kBbbkbbboObbbboObbbddk",
    "kbbbbbbbbobbbbbobbdddk",
    "kooOoooOooooOooooOoodk",
    ".kkoOoookkkoooOookkkk.",
    "...kkkkk...kkkkkk....."]);
  reg('magmaslug', { frames: [magmaslug, SW(R(magmaslug, { 9: ".kkkoOookkkkoooOookkk.", 10: "....kkkk....kkkkk....." }), 'o', 'O')],
    pal: { k: '#1a1016', b: '#4e3c42', B: '#806a66', d: '#2a2030', o: '#ff8a40', O: '#ffe080', y: '#ffd860' }, light: ['#ff8a40', 26, .5] });

  // =================================================================== MINIBOSSES
  // The Geode Colossus: rock golem overgrown with crystal, storm-core in the chest (lightning)
  const colH = [
    "...........k......",
    "..........kCk.....",
    "....k.....kCck....",
    "...kCk...kCcck....",
    "...kCck..kCcck..kk",
    "..kCcck.kCccck.kMm",
    "..kCccckkCcccckkMm",
    "..kCcccckCccckkMmm",
    ".kkCccckkkCcckRkMm",
    "kRRkCckRRkkckRRkkk",
    "kRRRkkRRRRrkkRrrrr",
    "kRRrrRRrrrrrkrkkkk",
    "kRrrrrrrrrrrkkryyr",
    "kRrrrrrrrrrrrkrrrr",
    "kRrrrrrrrrrrrkkrkr",
    "kRrrrrrrrdkrrrkkkk",
    "kRrrrrrrdkkkrrrrrr",
    "kRrrrrrdk.kRrrrrmm",
    "kRrrrrdk..kRrrrmMY",
    "kRrrrrdk..kRrrrmYY",
    "krrrrrdk..kRrrrrmm",
    "kRrrrrdk..krrrrrrr",
    "kRRrrrdk..krrrrrrr",
    "kRrrrrrdk.kkrrrrrr",
    "kRrCrrrdk..krrrrdd",
    "kRCcrrrdk..kkkkkkk",
    "kRrcrrddk..kRRrrrk",
    "kRrrrrddk..kRrrrrk",
    "kRrrrdddk..kRrrrdk",
    "krrrdddk...kRrrrdk",
    ".kkkkkk....kRrrrdk",
    "...........kRrrrdk",
    "..........kRRrrrdk",
    "..........kRrrrrdk",
    "..........kRrrrddk",
    "..........kkkkkkkk"];
  const colMap = 'Cc cq Rr rd Mm mn';
  reg('colossus', { frames: [M(colH, colMap), SW(M(B(colH, 30), colMap), 'y', 'Y')],
    pal: { k: '#1c1420', r: '#7a6064', R: '#b09488', d: '#463440', c: '#48c8e0', C: '#c8faff', q: '#2878a0', m: '#d048c0', M: '#ff9af0', n: '#8a2a8a', y: '#f8ec70', Y: '#fffff0' }, light: ['#c070f0', 40, .45] });

  // Magma brute "Slagmaw": knuckle-walking basalt ape with a furnace mouth (fire)
  const bruteH = [
    "..............k...",
    ".............kbk..",
    "......kkkkk..kBbk.",
    "....kkBBBbbkk.kBbk",
    "..kkBBBbbbbbbkkkBb",
    ".kBBBbbobbbbbbkkkk",
    ".kBBbbboObbbbkBBbb",
    "kBBbbbbbobbbkBbbbb",
    "kBbbbobbbbbbkbyYbb",
    "kBbboObbbbbbkbbbbb",
    "kBbbbobbbbdkkkbooo",
    "kBbbbbbbbdk.kboOYO",
    "kBbbbbbbdk..kkbooo",
    "kBbbbbbbdk.kbbkkkk",
    "kBBbbbbbdk.kbbbbob",
    "kBbbbbbbdk.kbbboOb",
    "kBbobbbddk.kbbbbob",
    "kBboObbddk.kbbbobb",
    "kbbbobbddk.kbbbbbd",
    "kBbbbbdddk..kbbbdd",
    "kBBbbbbddk..kkkkkk",
    "kBbbbbbddk.kBBbbbk",
    "kbbbbbdddk.kBbobbk",
    "kbkbbkbkdk.kBboObk",
    ".kkkkkkkk..kBbbbdk",
    "...........kBbbddk",
    "..........kBBbbddk",
    "..........kkkkkkkk"];
  reg('magmabrute', { frames: [M(bruteH, 'Bb bd'), SW(M(B(bruteH, 24), 'Bb bd'), 'o', 'O')],
    pal: { k: '#160e14', b: '#4a3840', B: '#7c6664', d: '#281c28', o: '#ff7a30', O: '#ffc050', Y: '#fff0a0', y: '#ffd860' }, light: ['#ff7a30', 44, .5] });

  // =================================================================== IGNAROK, THE MOLTEN WARDEN
  const ignH = [
    "..k.....................",
    ".kbk....................",
    ".kBbk...................",
    ".kBbbk..................",
    "..kBbbk.................",
    "..kBbbbk.........kkkkkkk",
    "...kBbbbkk.....kkBBBBbbb",
    "...kBBbbbbkkkkkBBbbbbbbb",
    "....kBBbbbbbbkBBbbbbobbb",
    ".....kkBBbbbbkBbbbbboObb",
    ".......kkkkkkkBbbbkkkkbb",
    "............kBbbbkYYOkkb",
    "............kBbbbbkkkkbb",
    "....kk......kbbbbbbbbbdb",
    "...kBBk..kkkkkbbbdkkkkkk",
    "..kBBbbkkBBBBkkbbkoOkoOk",
    "..kBbbbkBBbbbbbkkdkkkkkk",
    ".kBBbbkBBbbbbbbbbkkddddd",
    ".kBbbbkBbbbobbbbbbbkkkkk",
    "kBBbbkBBbbboObbbbbbbbkBB",
    "kBbbbkBbbbbbobbbbbbbdkBb",
    "kBbbbkBbbbbbbobbbbbddkBb",
    "kbbbdkBbbbbbbbbbbbdddkbb",
    "kkkkkkBbbbbbbbbbddddkBbb",
    "..kBBkkbbbbbbddddkkkBbbo",
    ".kBBbbbkkkkkkkkkkBBbbboO",
    ".kBbbbbbdk.....kBbbbooOY",
    "kBBbbbbbdk.....kBbbboOYY",
    "kBbbobbbdk.....kBbbboOYY",
    "kBbboObbdk.....kbbbbooOY",
    "kBbbbobbdk......kbbbbboO",
    "kBbbbbbddk......kbbbbbbo",
    "kBbbbbbddk.......kkbbbbb",
    "kbbbbbbddk.....kkgggkkkk",
    "kkBbbbbdkk.....kgGggggGg",
    ".kBBbbbdk......kkkkkkkkk",
    ".kBbbbbdk......kBBbbbkBb",
    "kBBbobbbdk.....kBbbbbkBb",
    "kBbboObbdk.....kBbobbkbb",
    "kBbbbobbdk.....kBboObkbb",
    "kBbbbbbbdk.....kbbbobkkk",
    "kBbbbbbddk.....kkbbbdk..",
    "kbbbbbdddk......kkkkk...",
    "kbkbkbkddk.....kBBbbbk..",
    ".kkkkkkkk......kBbbbbdk.",
    "...............kBbobbdk.",
    "...............kBboObdk.",
    "...............kBbbobdk.",
    "..............kBBbbbbdk.",
    "..............kBbbbbddk.",
    "..............kBbbbbddk.",
    ".............kBBbbbbddk.",
    ".............kBbbbbdddk.",
    ".............kkkkkkkkkk."];
  const ignMap = 'Bb bd Gg';
  const ignBody = h => PADY(PADX(M(h, ignMap), 14, 2), 6);         // 64 x 60 canvas, body at x14..61
  const maulUp = [
    "..kkkkkkkkk..",
    ".kMMMMMmmmmk.",
    "kMMmmmmmmmmnk",
    "kMmmoOommmnnk",
    "kMmoOYOommnnk",
    "kMmmoOommmnnk",
    "kmmmmmmmmnnnk",
    ".knnnnnnnnnk.",
    "..kkkHhkkkk.."].concat(Array(36).fill("....kHhk....."), ["....kkkk....."]);
  const fist = ["kkkkkkk", "kBBbbbk", "kBbbbdk", "kbbbddk", "kkkkkkk"];
  const flameA = ["...o....", "..oO.o..", "..oOooO.", ".oOYOoOo", ".oYYOOYo", "oOYYYYOo"];
  const flameB = ["....o...", ".o..Oo..", ".oOoOo..", "oOoOYOo.", "oOYYOYo.", "oOYYYYOo"];
  const maulDown = [
    "..................kkk.",
    "................kkHhk.",
    "..............kkHhkk..",
    "............kkHhkk....",
    "..........kkHhkk......",
    "....o...kkHhkk........",
    ".o...kkkkhkk.....o....",
    "...kkMMMMkmkk.........",
    "o.kMMMmmmmmmnk..o.....",
    "..kMmmoOommmnk........",
    ".kMmmoOYOommnnk...o...",
    ".kMmmmoOommmnnk.......",
    ".kmmmmmmmmmnnnk.o.....",
    "oOkknnnnnnnnkkOo......",
    "YOoOkkkkkkkkoOYOo....."];
  const ignA = OV(OV(OV(ignBody(ignH), 3, 13, maulUp), 9, 46, fist), 34, 5, flameA);
  const ignB = OV(OV(OV(ignBody(B(ignH, 32)), 3, 14, maulUp.slice(0, 45).concat(["....kkkk....."])), 9, 47, fist), 34, 6, flameB);
  const ignS = OV(OV(ignBody(B(B(ignH, 46), 44)), 0, 45, maulDown), 34, 7, flameA);
  reg('boss_ignarok', { frames: [ignA, SW(ignB, 'o', 'O'), ignS],
    pal: { k: '#120c12', b: '#40303a', B: '#74605e', d: '#201822', o: '#ff7a30', O: '#ffb848', Y: '#fff0a0', g: '#8a6230', G: '#d8a850', M: '#9a8c90', m: '#5e505c', n: '#342838', H: '#a87c4c', h: '#6a4830' }, light: ['#ff7a30', 70, .55] });

  // =================================================================== PROPS
  const WOOD = { k: '#1c1210', p: '#7a5234', P: '#a87848', d: '#4a2e28' };
  reg('prop_minecart', { rows: N([
    "......kkk....kk.......",
    "....kkoOokkkkoOkk.....",
    "..kkoOoookoOooooOkk...",
    ".kWWWWWWWWWWWwwwwwwk..",
    ".kkkkkkkkkkkkkkkkkkk..",
    "..kPPpppppkpppppppdk..",
    "..kPpppppkpppppppddk..",
    "..kMmmmmmmmmmmmmmmmk..",
    "..kPpppppkppppppdddk..",
    "...kpppppkpppppdddk...",
    "...kkkkkkkkkkkkkkkk...",
    "..kmMmk......kmMmk....",
    "..kmmmk......kmmmk....",
    "...kkk........kkk....."]),
    pal: Object.assign({ W: '#b0b0b8', w: '#70707c', M: '#9a9aa4', m: '#5a5a66', o: '#c88a30', O: '#ffe080' }, WOOD) });
  reg('prop_timber', { rows: N([
    "kkkkkkkkkkkkkkkkkk",
    "kPPPPPPPPPPpppppdk",
    "kPppppppppppppdddk",
    "kpppdppppppdppdddk",
    "kkkkkkkkkkkkkkkkkk",
    ".kPpdkkk..kkkPpdk.",
    ".kPpdkpkk.kpkPpdk.",
    ".kPpdkkpkkkpkPpdk."].concat(Array(5).fill(".kPpdk......kPpdk."), [".kPddk......kPddk."], Array(6).fill(".kPpdk......kPpdk."), [".kpddk......kpddk.", ".kPpdk......kPpdk.", ".kPpdk......kPpdk.", ".kkkkk......kkkkk."])), pal: WOOD });
  reg('prop_lamp', { rows: N([
    ".kkkkkkk.",
    "kmkkkkkmk",
    "km....kk.",
    "km...kMmk",
    "km..kYYOk",
    "km..kYOok",
    "km..kOook",
    "km...kkk."].concat(Array(11).fill("km......."), ["kmk......", "kkk......"])),
    pal: { k: '#1c1210', m: '#6a6a78', M: '#a0a0ac', Y: '#fff0a0', O: '#ffc050', o: '#ff8a40' }, light: ['#ffbe6e', 44, .6] });

  const stemMap = 'Cc cd Ww ws';
  reg('prop_shroom1', { rows: M([
    "....kkk",
    "..kkCCc",
    ".kCCccg",
    "kCcgccc",
    "kCccccc",
    "kccccgc",
    "kdddddd",
    ".kkkkkk",
    "....kkw",
    ".....kW",
    ".....kW",
    ".....kW",
    "....kWw",
    ".....kW",
    ".....kW",
    ".....kW",
    ".....kW",
    "....kWw",
    "...kWww",
    "...kkkk"], stemMap),
    pal: { k: '#0e2430', c: '#2a9a90', C: '#6ae0d0', d: '#16586a', g: '#d8fff4', W: '#d8d0c0', w: '#a09888', s: '#6a6660' }, light: ['#5ad8c0', 40, .5] });
  reg('prop_shroom2', { rows: N([
    "......kkkk........",
    "....kkCCcckk......",
    "...kCCcgccdk..kkk.",
    "..kCccccgcddkkCcdk",
    "..kcgccccdddkCgcdk",
    "...kkkkkkkkkkcccdk",
    ".kkk..kWwk..kkkkk.",
    "kCcdk.kWwk...kwk..",
    "kcgcdkkWwk...kwk..",
    ".kkkk.kWwk...kwk..",
    "..kwk.kWwk..kkwk..",
    "..kwkkkWwkkkwwwk..",
    ".kwwwwWWwwwwwwk...",
    "..kkkkkkkkkkkk...."]),
    pal: { k: '#1e1230', c: '#7a4aa8', C: '#b080e0', d: '#40286a', g: '#7fffd4', W: '#d8d0c0', w: '#a09888' }, light: ['#b080e0', 34, .45] });
  reg('prop_shroom3', { rows: N([
    "..kkk.....",
    ".kCcck.kk.",
    "kCcgcdkCck",
    "kkkkkkkcdk",
    "..kwk.kkk.",
    "..kwk..kwk",
    "..kwk..kwk",
    ".kkkkkkkkk"]),
    pal: { k: '#0e2430', c: '#2a9a90', C: '#6ae0d0', d: '#16586a', g: '#d8fff4', w: '#c0b8a8' }, light: ['#5ad8c0', 22, .4] });

  const MAG = { k: '#2a1040', M: '#ff9af0', m: '#d048c0', n: '#7a2a8a' }, CYA = { K: '#10283e', C: '#c8faff', c: '#48c8e0', q: '#2070a0' };
  reg('prop_crystal1', { rows: N([
    "....kk........",
    "...kMmk.......",
    "...kMmnk......",
    "..kMMmnk......",
    "..kMmmnk..k...",
    "..kMmmnk.kMk..",
    "..kMmmnnkkMnk.",
    ".kMMmmnnkMmnk.",
    ".kMmmmnnkMmnk.",
    ".kMmmmnnkMmnnk",
    ".kMmmmnnkMmnnk",
    "kkMmmmnnkMmnnk",
    "kMkMmmnnkMmnnk",
    "kMnkmmnnkmmnnk",
    "kMmnkmnnkmmnnk",
    "kMmnkmnnkkmnnk",
    "kmmnnkkkknkkkk",
    ".kkkkk..kkk..."]), pal: MAG, light: ['#e060d8', 40, .5] });
  reg('prop_crystal2', { rows: N([
    "......KK........",
    ".....KCcK...K...",
    "..K..KCcqK.KCK..",
    ".KCK.KCcqKKCcqK.",
    ".KCqKKCcqKCccqK.",
    "KCcqKCccqKCcqqK.",
    "KCcqKCccqKccqqKK",
    "KCccqKccqqKcqqqK",
    "KcccqqKcqqKqqqK.",
    ".KKKKKKKKKKKKK.."]), pal: CYA, light: ['#48c8e0', 36, .5] });
  reg('prop_crystal3', { rows: N([
    "...kk.....",
    "..kMmk.K..",
    "..kMmnKCK.",
    ".kMmnnKCqK",
    "kkMmnKCcqK",
    "kMkmnKCcqK",
    "kmnkkKKqqK",
    ".kkk..KKK."]), pal: Object.assign({}, MAG, CYA), light: ['#a080f0', 24, .4] });

  reg('prop_stalagmite', { rows: M([
    "....k",
    "...kR",
    "...kR",
    "...kr",
    "..kRr",
    "..kRr",
    "..kRr",
    ".kRrr",
    ".kRrr",
    ".kRrr",
    "kRrrr",
    "kRrrr",
    "kRrrr",
    "krrrd",
    ".kkkk"], 'Rr rd'), pal: { k: '#22161a', r: '#8a6a58', R: '#bc9c7a', d: '#54383a' } });

  const STONE = { k: '#141c24', S: '#a8b4aa', s: '#74847e', d: '#44525a', P: '#8a9a94', p: '#5e6e6e', H: '#c0c8c0', c: '#8fd8f8' };
  reg('prop_dwarfstatue', { rows: M([
    "....kkkk",
    "...kSSss",
    "..kSSsss",
    "..kSskks",
    "..kskcks",
    "..kSssss",
    ".kkkssss",
    "kSSkksss",
    "kSsskkss",
    "kSssskss",
    "kSsskkkk",
    "kSskkSss",
    "ksskkkkk",
    "kkkSsskH",
    ".kSSsskH",
    ".kSssskH",
    ".kSssskH",
    ".kSsskHH",
    ".kSsskHH",
    ".kkkkkkk",
    "kPPPPPPP",
    "kPpppppp",
    "kppppppp",
    "kkkkkkkk"], 'Ss sd Pp pd'), pal: STONE });
  reg('prop_brokenpillar', { rows: M([
    ".....k",
    "..k.kS",
    ".kSkSs",
    ".kSsss"].concat(Array(10).fill(".kSsks"), ["kkkkkk", "kSSSss", "kSssss", "kkkkkk"]), 'Ss sd'), pal: STONE });
  reg('prop_lavarock', { rows: N([
    "....kkkkkk......",
    "..kkBBbbbbkk....",
    ".kBBbbobbbbbkk..",
    "kBBbbboObbbbbbk.",
    "kBbbbbbobbbobbdk",
    "kBbobbbbbboObddk",
    "kbboObbbbbbobddk",
    "kbbbobbbdbbbdddk",
    ".kkkkkkkkkkkkkk."]),
    pal: { k: '#160e14', b: '#4a3840', B: '#7c6664', d: '#281c28', o: '#ff7a30', O: '#ffc050' }, light: ['#ff7a30', 26, .4] });
  reg('prop_bones', { rows: N([
    "...kkk......",
    "..kwwwk..kk.",
    ".kwkwkwkkwwk",
    ".kwwwwwkwkk.",
    "..kwkwkwwk..",
    ".kkkkkwwkkk.",
    "kwwwwwwkwwwk",
    ".kkkkkkkkkk."]), pal: { k: '#2a2018', w: '#d8ccb0' } });

  // The Hellgate: colossal horned arch, built procedurally (64 x 72), portal burning inside
  (function () {
    const W = 64, H = 72, cx = 31.5, cy = 34, g = [];
    for (let y = 0; y < H; y++) { let r = '';
      for (let x = 0; x < W; x++) {
        const dx = x - cx, ax = Math.abs(dx), dy = y - cy, rr = y < cy ? Math.hypot(dx, dy) : ax, RO = 29, RI = 19;
        let ch = '.';
        if (y >= H - 5) { ch = ax <= 31 ? (y === H - 5 || y === H - 1 || ax > 30 ? 'k' : dx < -12 ? 'B' : dx < 14 ? 'b' : 'd') : '.'; if (ax < RI - 1 && y < H - 3 && y > H - 5) ch = 'o'; }
        else if (rr <= RO && rr >= RI) {                       // stone ring + pillars
          const edge = rr > RO - 1 || rr < RI + 1, a = y < cy ? Math.atan2(dy, dx) : 0;
          const seam = y < cy ? (Math.floor((a + 3.1416) * 4.4 + .5) !== Math.floor((a + 3.1416) * 4.4 + .5 - .22)) : (y - cy) % 9 === 8;
          const lit = (y < cy ? (-dx - dy * .8) / RO : -dx / RO) + (rr - 24) * .03 * (dx < 0 ? -1 : 1) * -1;
          ch = edge ? 'k' : seam ? 'd' : lit > .45 ? 'B' : lit > -.35 ? 'b' : 'd';
          if (!edge && !seam && rr < RI + 3) ch = 'o';        // portal glow licking the inner rim
          if (!edge && rr > RI + 4 && rr < RI + 6 && ((y < cy ? Math.floor((a + 3.1416) * 4.4 + .5) : Math.floor(y / 9)) % 2 === 0) && !seam) ch = 'r'; // carved rune channel
        } else if (rr < RI) {                                  // the portal
          const sw = Math.sin(y * .55 + dx * .3) * 1.6 + Math.sin(dx * .9 - y * .2) * 1.1, q = rr + sw + Math.max(0, dy) * .12;
          ch = q < 5 ? 'Y' : q < 9 ? 'O' : q < 13.5 ? 'o' : q < 17 ? 'r' : 'v';
        }
        r += ch; }
      g.push(r); }
    const horn = ["......kk", ".....kBk", "....kBbk", "...kBbbk", "..kBbbk.", ".kBbbdk.", ".kBbbdk.", "kBbbddk.", "kBbbddk.", "kbbbddk.", "kbbdddk."];
    let rows = OV(g, 6, 0, horn); rows = OV(rows, 50, 0, horn.map(s => s.split('').reverse().join('')));
    rows = OV(rows, 25, 0, [                                  // horned skull keystone
      "..k.........k.", ".kBk.kkkk.kbk.", ".kBbkBBbbkbdk.", "..kBBbbbbbdk..", "..kBkkbbkkdk..", "..kBoObOodk...".padEnd(14, '.'), "..kBkkbbkkdk..", "...kbbkkbdk...", "...kbkbkbdk...", "....kkkkkk...."]);
    reg('prop_gate', { rows, pal: { k: '#120c12', b: '#40303a', B: '#74605e', d: '#201822', o: '#ff7a30', O: '#ffb848', Y: '#fff0a0', r: '#c03018', v: '#5a1420' }, light: ['#ff6a28', 120, .7] });
  })();
})();
