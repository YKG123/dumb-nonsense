// ACT 6 "Frostfang" sprites: enemies, minibosses, boss Yselde, props.
// Sprites are authored WITHOUT their outline; ol() adds the 1px 'k' outline and pads rows, so every frame is rectangular.
(function () {
  const LW = window.LW;
  // Act 6 master palette (slate blue, bone white, pale cyan ice, cult crimson, tarnished gold)
  const P = {
    k: '#161a30', x: '#1c1226',
    r: '#b02a3c', R: '#741a34', o: '#e2584e', h: '#ff4838',
    g: '#d0a856', G: '#8c6a3c', y: '#ffd87a', e: '#ff8a40',
    w: '#eee9dc', W: '#b4b8cc', V: '#7c86a8',
    s: '#62749a', S: '#3c4868', T: '#8c9cc0',
    c: '#8fd8f8', C: '#e6faff', d: '#4c94c8', D: '#2c5c94',
    f: '#e4bca4', F: '#b08474',
    v: '#b88ae8', u: '#6c4aa8',
    b: '#7a5440', B: '#42303a',
    m: '#a4aec0', M: '#5c6680',
    n: '#2e6460', N: '#1c3c48'
  };
  const SH = { o: 'r', r: 'R', w: 'W', W: 'V', g: 'G', y: 'g', c: 'd', C: 'c', d: 'D', s: 'S', T: 's', m: 'M', f: 'F', b: 'B', n: 'N', h: 'r', e: 'r' };
  const pad = rows => { const w = Math.max(...rows.map(r => r.length)); return rows.map(r => r + '.'.repeat(w - r.length)); };
  // add outline: transparent pixels touching an opaque pixel become 'k'
  const ol = rows0 => {
    const r = pad(rows0), w = r[0].length + 2, e = '.'.repeat(w), src = [e].concat(r.map(s => '.' + s + '.'), [e]);
    return src.map((row, y) => row.split('').map((ch, x) => {
      if (ch !== '.') return ch;
      const n = (yy, xx) => src[yy] && src[yy][xx] && src[yy][xx] !== '.';
      return (n(y - 1, x) || n(y + 1, x) || n(y, x - 1) || n(y, x + 1)) ? 'k' : '.';
    }).join(''));
  };
  // replace rows by index: rep(rows,{3:'....'})  /  replace the last n rows: tail(rows,[...])
  const rep = (rows, m) => rows.map((r, i) => m[i] != null ? m[i] : r);
  const tail = (rows, t) => rows.slice(0, rows.length - t.length).concat(t);
  // mirror a left half (right edge = centre line); mirrored pixels further than `keep` from the centre get shadow colours
  const mir = (half, keep) => pad(half).map(r => r + r.split('').reverse().map((ch, i) => (i >= (keep == null ? 2 : keep) && SH[ch]) || ch).join(''));
  const reg = (id, frames, extra) => LW.Sprites.reg(id, Object.assign({ frames: frames.map(ol), pal: P }, extra || {}));

  // ---------------------------------------------------------------- ENEMIES
  // Cult acolyte: hooded crimson robe, sacrificial knife. melee / phys
  const acolyte = [
    ".....rrrr.....",
    "....roorrR....",
    "...roorrrRR...",
    "...rorrrrRR...",
    "..rrxxxxrRR...",
    "..rxwxxwxRR...",
    "C.rxxxxxxRR...",
    "mC.rxxxxrRR...",
    "mC.rrggrrRR...",
    ".mmorrrrrrRR..",
    "..fforrrrrRR..",
    "...orrrgrrRRR.",
    "...orrrgrrRRR.",
    "...orrrgrrrRR.",
    "..orrrrgrrrRR.",
    "..orrrrrrrrRR.",
    "..orrrrrrrrRRR",
    ".orrrrrrrrrRRR",
    ".orrRrrrRrrRRR",
    ".rrRRrrRRrrRR.",
    "..BB....BB...."];
  reg('acolyte', [acolyte, tail(acolyte, [".orrrRrrrRrRRR", "..rRRrrRRrrRR.", "...BB....BB..."])]);

  // Frost-chanter: tall pointed hood, white vestment, ice orb in hand. caster / cold
  const chanter = [
    "......rr......",
    ".....rorR.....",
    ".....rorR.....",
    "....roorRR....",
    "....rorrRR....",
    "...rrxxxrRR...",
    "...rxcxcxRR...",
    "...rxxxxxRR...",
    ".C..rxxxrRR...",
    "CcC.wwggwWR...",
    "cCc.wwwwwWWR..",
    ".c.fwwwwwWWR..",
    "..rrwwgwwWWR..",
    "...rwwgwwWWRR.",
    "...owwgwwWWRR.",
    "...owwgwwWWRR.",
    "..orwwgwwWrRR.",
    "..orrwwwWrrRR.",
    "..orrrrrrrrRRR",
    ".orrrrrrrrrRRR",
    ".orrRrrrRrrRRR",
    ".rrRRrrRRrrRR."];
  reg('chanter', [chanter, rep(chanter, { 7: ".C.rxxxxxRR...", 8: "CCC.rxxxrRR...", 9: "CCCcwwggwWR...", 10: "cCc.wwwwwWWR.." })], { light: ['#8fd8f8', 18, .4] });

  // Pyre-caller: gold-masked cultist bearing a burning bowl. lobber / fire
  const pyre = [
    "...y............",
    "..yey...........",
    "..eyee..rrrr....",
    ".GeyeeGroorrR...",
    ".GGGGGGrorrrRR..",
    "..GGGG.rggggRR..",
    "...ff..rgxgxRR..",
    "...ff..rggggRR..",
    "...frr.rrggrRR..",
    "...orrrrrrrrRRR.",
    "....orrrrrrrrRR.",
    ".....rrrgrrrRRR.",
    ".....orrgrrrRRR.",
    ".....orrgrrrrRR.",
    "....orrrgrrrrRR.",
    "....orrryrrrrRR.",
    "....orrrrrrrrRRR",
    "...orrrrrrrrrRRR",
    "...orrRrrrRrrRRR",
    "...rrRRrrRRrrRR.",
    "....BB....BB...."];
  reg('pyrecaller', [pyre, tail(rep(pyre, { 0: "....y...........", 1: "..eyy...........", 2: ".eyyee..rrrr...." }), ["...orrrRrrrRrRRR", "....rRRrrRRrrRR.", ".....BB....BB..."])], { light: ['#ff8a40', 22, .5] });

  // Cult crossbowman: slate cloak, crimson tabard. ranged / phys
  const xbow = [
    "......ssss......",
    ".....sTTssS.....",
    "....sTssssSS....",
    "....ssxxxsSS....",
    "....sxwxwxSS....",
    "..m.sxxxxsSS....",
    ".m...rrrrsSS....",
    "mbbbbbbffrsSS...",
    ".m.G.rrrrssSS...",
    "..m..orrrssSS...",
    ".....orgrsssSS..",
    ".....orgrsssSS..",
    ".....orrrsssSS..",
    "....sorrrssSSS..",
    "....ssrrssSSS...",
    "....sss.sSSS....",
    ".....SS..SS.....",
    ".....BB..BB....."];
  reg('crossbowman', [xbow, tail(xbow, ["....ssrrsssSS...", "...sss...sSSS...", "...SS.....SS....", "...BB.....BB...."])]);

  // Flagellant zealot: bare, masked, a burning sigil carved in the chest, torches aloft. exploder / fire
  const zealot = [
    "y...........y.",
    "ey..rrrr...ye.",
    "e..roorrR...e.",
    "b..rxrxrR...b.",
    "b..rrrrrR...b.",
    "ff..rrrR...FF.",
    ".ff.ffFF..FF..",
    "..fffffFFFF...",
    "...ffeyeFF....",
    "...ffyeyFF....",
    "...fFeyeFF....",
    "...wwwwWWW....",
    "...rrrrrRR....",
    "...orrrrRR....",
    "..orrrrrRRR...",
    "..orr..rRRR...",
    "..ff....FF....",
    "..ff....FF...."];
  reg('zealot', [zealot, tail(rep(zealot, { 0: ".y.........y..", 1: "eyy.rrrr...ey." }), ["..orrr.rRR....", "...ff...FF....", "...ff....FF..."])], { light: ['#ff8a40', 16, .4] });

  // Frost hound: white wolf with ice spines. charger / cold
  const hound = [
    "...........c..c..c....",
    "..S.S.....cCc.Cc.Cc...",
    ".wWwW...wwwCwwCwwCww..",
    ".wwwwwwwwwwwwwwwwwwWW.",
    "wwcxwwwwwwwwwwwwwwWWWw",
    "wwwwwwwwwwwWwwwwwWWW.w",
    "xwwwwwWwwwWWwwwwWWWV.W",
    ".wxwxWWwwWWWWWWWWWVV..",
    "..WWW.WwwWWWVVWWWVV...",
    "......WwW....VVWWV....",
    "......ww.......WWV....",
    "......ww.......WV.....",
    ".....ww........WV.....",
    ".....w........WV......"];
  reg('frosthound', [hound, tail(hound, ["..ww..WwWW...VVWWV....", ".......ww.....WWV.....", "........ww....WV......", "........ww.....WV.....", ".........w......WV...."])]);

  // Yeti: hunched white brute, slate face and fists. brute / phys (cold eyes)
  const yeti = [
    "........wwwwww..........",
    "......wwwwwwwwww........",
    ".....wwwwwwwwwwwWW......",
    "....GwwwwwwwwwwwwWWG....",
    "...gGwssssswwwwwwWWGg...",
    "...g.sssssSSwwwwwWW.g...",
    "....scsscsSSwwwwwWWW....",
    "....sssssssSwwwwwWWWW...",
    "..wwsswwwwsSwwwwwwWWWW..",
    ".wwwwsxwxwsSwwwwwwwWWWW.",
    ".wwwwwsssSSwwwwwwwwWWWWV",
    "wwwwwwwwwwwwwwwwwwwWWWVV",
    "wwwwwwwwwwwwWwwwwwWWWWVV",
    "wwwwWwwwwwwwWWwwwwWWWVVV",
    "wwwwWWwwwwwwwWWwwWWWWVVV",
    ".wwwwWwwwwwwwwWWWWWWWVVV",
    ".wwwwWwwwwwwwWWWWWWWVVV.",
    ".wwwwW.wwwwwWWWWWWW.VVV.",
    ".wwwwW.wwwwwwWWWWWW.VVV.",
    ".swwsW.wwwwwwWWWWWV.SVV.",
    ".ssss..wwwwW.WWWWVV.SSS.",
    ".scsc..wwwwW..WWWVV.....",
    ".......wwwwW..WWWVV.....",
    "......wwwwwW..WWWVVV....",
    ".....ssssss...SSSSSS...."];
  reg('yeti', [yeti, tail(yeti, [".swwsW.wwwwwwWWWWWV.VVV.", ".ssss..wwwwW..WWWVV.SVV.", ".scsc...wwwwW.WWWVV.SSS.", "........wwwwW..WWVV.....", ".......wwwwwW.WWWVVV....", "......ssssss..SSSSSS...."])], { heavy: true });

  // Ice wraith: hooded spectre of blue ice. phaser / cold
  const wraith = [
    ".....dddd.......",
    "....dccccd......",
    "...dcCCcccd.....",
    "...dcccccdd.....",
    "..dcxxcxxcdD....",
    "..dcxCcxCcdD....",
    "..dccxxxccdD....",
    "...dcxcxcddD....",
    "..ddccccdddDD...",
    ".dccdcccddddDD..",
    "dcc.dccccdddDDD.",
    "cc..dcccddddDDD.",
    "c.c.ddccdddDDD..",
    "....dcccdddDD...",
    "....ddccddDDD...",
    ".....dccddDD....",
    ".....ddcdDD.....",
    "......dcdD......",
    "......ddD.......",
    ".......dD......."];
  reg('icewraith', [wraith, tail(rep(wraith, { 10: ".dc.dccccdddDDD.", 11: "dcc.dcccddddDDD.", 12: "cc.cddccdddDDD.." }), [".....ddcdDD.....", ".......dcdD.....", ".......ddD......", "........dD......"])], { fly: 6, light: ['#8fd8f8', 20, .4] });

  // Frost sprite: tiny winged ice mote. swarm / cold
  const sprite = [
    "....C.....",
    "c..CcC..c.",
    "cc.cCc.cc.",
    "CccdxdccC.",
    ".ccxCxcc..",
    "..cdxdc...",
    "...cCc....",
    "...dcd....",
    "....d....."];
  reg('frostsprite', [sprite, rep(sprite, { 1: "cc.CcC.cc.", 2: "Cc.cCc.cC.", 3: ".ccdxdcc..", 4: "..cxCxc..." })], { fly: 5, light: ['#8fd8f8', 10, .35] });

  // Snow owl: broad barred wings, cold stare. flyer ranged / cold
  const owl = [
    "..ww............ww..",
    ".wwww..wwwwww..wwwW.",
    "wwwsww.wwwwwwW.wwswW",
    "wswwwwwwcxwcxwWwwwsW",
    ".wwswwwwwwggwwWwwsW.",
    "..wwwswwwwgwwwWswW..",
    "...wwwwwswwswWWWW...",
    "....sW.wwswwwW.sW...",
    ".......wswwswW......",
    "........wwwwW.......",
    "........gW.gW......."];
  reg('snowowl', [owl, rep(owl, { 0: "....................", 1: ".......wwwwww.......", 2: "..www..wwwwwwW.www..", 3: ".wwswwwwcxwcxwWwswW.", 4: "wswwswwwwwggwwWwwswW", 5: "ww.wwswwwwgwwwWswWwW", 6: "w..swwwwswwswWWWW..W" })], { fly: 9 });

  // Frozen dead: a corpse walking inside its own ice. slow melee / cold, shatters
  const dead = [
    ".....VVVV.....",
    "....VTTTVS....",
    "....TcTcVS....",
    "....TTTTVS....",
    "..C..TxTS..c..",
    ".CcC.sSS..cCd.",
    ".ccdsssssScdd.",
    "..dTTsssssSd..",
    "TTTTTsbbsSSS..",
    "T....sbbsSS...",
    ".TTTTsbbsSS...",
    ".T...sssSSS...",
    ".....sssSS....",
    ".....bbbBB....",
    ".....sssSS....",
    ".....ss.SS....",
    ".....ss.SS....",
    "....Tss.SS....",
    "....TT..SSS..."];
  reg('frozendead', [dead, tail(dead, [".....sssSS....", "....ss..SS....", "....ss...SS...", "...Tss...SS...", "...TT....SSS.."])]);

  // Rime core: living crystal that spits shards. turret / cold
  const core = [
    ".......CC.......",
    "......CccD......",
    "......CcdD......",
    ".....CccddD.....",
    ".C...CccddD...d.",
    ".cC.CccCdddD.dD.",
    ".cd.CcCxxdDD.dD.",
    ".cd.CcxCCxdD.dD.",
    "..d.CcCxxdDD.D..",
    "....CccCdddD....",
    ".....CccddD.....",
    ".....CccddD.....",
    "......CcdD......",
    "......CcdD......",
    ".......cD.......",
    "................",
    "...c..VVVV..d...",
    "..cCdwwwwWVdDD..",
    ".cCcwwwwwWWVdDD."];
  reg('rimecore', [core, rep(core, { 3: ".C...CccddD...d.", 4: ".cC..CccddD..dD.", 5: ".cd.CccCdddD.dD.", 6: ".cd.CcCxxdDD.dD.", 7: "..d.CcxccxdD.D..", 8: "....CcCxxdDD...." })], { light: ['#8fd8f8', 24, .5] });

  // Cult bannerman: carries the Red Dawn standard, mends the faithful. healer
  const banner = [
    "..g.............",
    ".gyg............",
    "..b.............",
    "rrbrrrr.........",
    "rrrrrrR.........",
    "rogorrR..rrrr...",
    "rgygrrR.roorrR..",
    "rogorrR.rorrrRR.",
    "rrrrrrR.rxxxxRR.",
    "rrrrrRR.rxgxgRR.",
    "rr.rrR..rxxxxRR.",
    "r...r....rrrrRR.",
    "..b.....rggggRR.",
    "..bf...orrrrrRRR",
    "..bfrrrrrrrrrRRR",
    "..b...orrgrrrRRR",
    "..b...orrgrrrRR.",
    "..b...orrgrrrRR.",
    "..b..orrrgrrrRR.",
    "..b..orrrrrrrRRR",
    "..b..orrrrrrrRRR",
    "..b.orrrrrrrrRRR",
    "..b.orrRrrrRrRRR",
    "..b.rrRRrrRRrRR.",
    "..b..BB...BB...."];
  reg('bannerman', [banner, tail(rep(banner, { 9: "rrrrrrR.rxgxgRR.", 10: "rrrrrR..rxxxxRR.", 11: "rr.rr....rrrrRR." }), ["..b.orrrRrrRrRRR", "..b..rRRrrRRrRR.", "..b...BB...BB..."])], { light: ['#ffd87a', 16, .3] });

  // ---------------------------------------------------------------- MINIBOSSES
  // Inquisitor Varn: capirote, steel pauldrons, a red-hot branding standard. fire
  const inq = [
    "..y.............rr..........",
    ".yey............rr..........",
    "yeCey..........roRR.........",
    ".yey...........rorR.........",
    "..M...........roorRR........",
    "..m...........rorrRR........",
    "..m..........roorrrRR.......",
    "..m..........rorrrrRR.......",
    "..M.........roorrrrrRR......",
    "..m.........rxxxrxxxRR......",
    "..m.........rxyerxyeRR......",
    "..m.........rrrrgrrrRR......",
    "..M........rrrrrgrrrrRR.....",
    "..m....mmmmgrrrrgrrrrgMMMM..",
    "..m...mmTmmmgrrggrrrgMMMMMM.",
    "..m...mTmmmMMggyyggMMmMMMMM.",
    "..M...mmMMMM.rrggrrR.MMMMMM.",
    "..m...rrrrR..rrrgrRR..RRRRR.",
    "..m..orrrrR.xxxxxxxxx.rRRRR.",
    "..m..orrrR..rrrgyrRRR.rRRRR.",
    "..mfforrR...rrrrgrrRR..RRRR.",
    "..mff.......orrrgrrRR..FF...",
    "..M.........orrrgrrRRR.FF...",
    "..m.........orrrgrrRRR......",
    "..m........orrrrgrrrRR......",
    "..m........orrrrgrrrRRR.....",
    "..m........orrrrgrrrRRR.....",
    "..M.......orrrrrgrrrrRR.....",
    "..m.......orrrrrgrrrrRRR....",
    "..m.......orrrrrrrrrrRRR....",
    "..m......orrrrrrrrrrrRRR....",
    "..M......orrrrrrrrrrrrRRR...",
    "..m......ggggggggggggGGGG...",
    "..m......orrRrrrRrrrRrRRR...",
    "..m......rrRRrrRRrrRRrRR....",
    "..m.......MMM......MMM......"];
  reg('inquisitor', [inq, tail(rep(inq, { 0: ".yey............rr..........", 1: "yeCey...........rr..........", 2: "eCCCe..........roRR.........", 3: "yeCey..........rorR.........", 4: ".yMy..........roorRR........" }), ["..m......orrrRrrrRrrRrRRR...", "..m.......rRRrrRRrrRRrRR....", "..m........MMM......MMM....."])], { light: ['#ff8a40', 30, .5] });

  // Ice wyrm: rearing serpent of glacier ice. cold
  const wyrm = [
    "........w....w....................",
    ".......ww...ww....................",
    "......wWdddwWd....................",
    ".....ddccccdddd...................",
    "...ddccccccccddD..................",
    "..dccCxcccccdddD.C................",
    ".dccccccccccdddDCc................",
    "dcccccccccdddddDc.................",
    "dwcwcwcdddddddDD..................",
    ".xxxxxxxddddddDD.C................",
    ".wdwdwddd.cdddDDCc................",
    ".ddddddd..ccddDDc.................",
    "..........ccdddDD.................",
    ".........cccdddDD.C...............",
    ".........ccddddDDCc.........C.....",
    "........cccdddDDDc.........CcC....",
    "........ccddddDD............dd....",
    ".......cccdddDDD....C..C...dddD...",
    ".......ccdddddDD...CcCCcC..cddD...",
    "......cccddddddDDddddddddd.cddD...",
    "......ccddddddddddddddddddddcdDD..",
    ".....cccdddddddddddddddddddDcddD..",
    "....ccccddddDDDDDDDDdddddddDDddD..",
    "...cccdddddDD......DDDddddddDdDD..",
    "..cccddddDD..........DDdddddDDD...",
    "..ccdddddDcccccccc....DDddddDD....",
    "..ccddddddddddddddccc.DDdddDDD....",
    "..cdddddddddddddddddddddddDDD.....",
    "...ddddddddddddddddddddDDDDD......",
    "....DDDDDDDDDDDDDDDDDDDDD........."];
  reg('icewyrm', [wyrm, rep(wyrm, { 8: "dwcwcwcwddddddDD..................", 9: ".xxxxxxxxdddddDD.C................", 10: "..xxxxxxd.cdddDDCc................", 11: ".wdwdwddd.ccddDDc.................", 12: ".ddddddd..ccdddDD.................", 14: ".........ccddddDDCc..........C....", 15: "........cccdddDDDc..........CcC...", 16: "........ccddddDD............ddd..." })], { heavy: true, light: ['#8fd8f8', 30, .4] });

  // ---------------------------------------------------------------- BOSS: Hierophant Yselde
  // symmetric body (left half, mirrored with shadow) + a staff column block on the left carrying the red sun disc.
  const yH = [
    "...g....g........",
    "...g...gg........",
    ".g.gg..g.........",
    ".gg.gg.g........w",
    "..gg.ggg.......ww",
    "...ggggg......wwr",
    ".....ggg.....wwwr",
    "......ggg....wwrr",
    ".......gg...wwwrg",
    ".......ggg..wwwrg",
    "........gg.wwwrrg",
    "........gggwwwrgy",
    ".........ggwwwrrg",
    ".........gggggggg",
    ".........gyggyggh",
    ".........gggggggg",
    ".........wFfffffff",
    "........wwFffffff",
    "........wwfxxffff",
    "........wwfffffff",
    "........wwwffffff",
    ".........wwwfffrr",
    ".........wwwwFfff",
    "......gggwwwwwwFF",
    "....ggorrggwwwwgg",
    "...gorrrrrrggggyh",
    "..gorrrrrrrrrgwhh",
    ".gorrrrrrrrrrgwwh",
    ".gorrrrrrrrrrgwww",
    "gorrrrrrrrrrrgwww",
    "gorrrrrRrrrrrgwww",
    "gorrrgggRrrrrgwwg",
    "gorrg.wwgRrrrgwgy",
    "gorrg.wwwgRrrgwgh",
    "gorg..wwWwgRrgwgy",
    "gorg..wwWwwgRgwwg",
    "gggg..wwWwwwggwww",
    "......wwWwwwwgwww",
    "......wwWwwwwgwww",
    "......wwWwwwwgwww",
    "......wwWwwwwgwww",
    ".....wwwWwwwwgwwg",
    ".....wwwWwwwwgwgy",
    ".....wwWwwwwwgwwg",
    ".....wwWwwwwwgwww",
    "....wwwWwwwWwgwww",
    "....wwwWwwwWwgwww",
    "....wwWwwwwWwgggg",
    "...wwwWwwwwWwwgrr",
    "...wwwWwwwWwwwwgr",
    "...wwWwwwwWwwwwwg",
    "..wwwWwwwwWwwwwww",
    "..wwwwwwwwwwwwwww",
    "..rrrrrrrrrrrrrrr",
    "..ggggggggggggggg",
    ".rrrrrrrrrrrrrrrr"].map(r => r.slice(0, 17));
  const yS = [
    "..........", ".....g....", ".g...g...g", "..g.ggg.g.", "...grrrg..", "..grhhhrg.", ".ggrhohrgg", "..grhhhrg.", "...grrrg..", "..g.ggg.g.", ".g...g...g", ".....g....",
    ".....G....", ".....g....", ".....g....", ".....g....", ".....g....", ".....G....", ".....g....", ".....g....", ".....g....", ".....g....", ".....G....", ".....g....", ".....g....", ".....g....", ".....g....", ".....G....", ".....g....", ".....g....", ".....g....",
    ".....g.ggg", ".....Ggorr", "....fgforr", "....fgfggg", ".....g....",
    ".....G....", ".....g....", ".....g....", ".....g....", ".....g....", ".....G....", ".....g....", ".....g....", ".....g....", ".....g....", ".....G....", ".....g....", ".....g....", ".....g....", ".....g....", ".....G....", ".....g....", ".....g....", ".....g....", ".....G...."];
  const ysel = (sOver, hOver) => { const b = mir(rep(yH, hOver || {}), 8), s = rep(yS, sOver || {}); return b.map((r, i) => s[i] + r); };
  const ysA = ysel();
  const ysB = ysel({ 5: "..grhohrg.", 6: ".ggrooorgg", 7: "..grhohrg." }, { 53: "...rrrrrrrrrrrrrr", 54: "..ggggggggggggggg", 55: "..rrrrrrrrrrrrrrr", 14: ".........gyggyggo" });
  const ysC = ysel({ 0: ".....y....", 1: ".y...y...y", 2: "..y..e..y.", 3: "...eeeee..", 4: "..eehhhee.", 5: ".eehoyohee", 6: "yeehyCyhee", 7: ".eehoyohee", 8: "..eehhhee.", 9: "...eeeee..", 10: "..y..e..y.", 11: ".y...y...y" },
    { 18: "........wwfhhffff", 14: ".........gyggyggy", 25: "...gorrrrrrggggyy", 26: "..gorrrrrrrrrgwyh", 21: ".........wwwfffxx" });
  reg('boss_yselde', [ysA, ysB, ysC], { light: ['#ff4838', 44, .5] });

  // ---------------------------------------------------------------- PROPS
  reg('prop_snowpine1', [mir([
    ".........w", "........ww", "........wn", ".......wwn", ".......wnn", "......wwnn", ".....wwnnN", "....wwnnnN", "......nnNN",
    "......wwwn", ".....wwwnn", "....wwwnnn", "...wwwnnnN", "..wwwnnnNN", ".wwnnnnNNN", "....nnNNNN",
    "....wwwwnn", "...wwwwnnn", "..wwwwnnnn", ".wwwwnnnnN", "wwwnnnnnNN", "wnnnnnNNNN", "...nnNNNNN", ".........b", ".........b", ".........b"], 2)]);
  reg('prop_snowpine2', [mir([
    "......w", ".....ww", ".....wn", "....wwn", "...wwnn", "..wwnnN", "....nNN", "...wwwn", "..wwwnn", ".wwwnnN", "wwnnnNN", "...nNNN",
    "..wwwwn", ".wwwnnn", "wwnnnnN", "wnnnNNN", "......b", "......b"], 2)]);
  reg('prop_icespike', [[
    ".....C........", ".....Cc.......", "....Ccd.......", "....Ccd.......", "....CcdD...C..", "...CccdD...cd.", "...CccdD..Ccd.", ".C.CccdD..CcdD",
    ".Cd.CcddD.CcdD", "CcdCccddDCccdD", "CcdCccddDCcddD", "CcdDccddDCcddD", "CcdDcccdDDcddD", "CccdDccddDcdDD", ".wwwwwwwwWWWV."]], { light: ['#8fd8f8', 16, .3] });
  reg('prop_cultbanner', [[
    ".....g......", "....gyg.....", ".....b......", "bbbbbbbbbbb.", ".rrrrrrrrR..", ".orrrrrrrR..", ".orrrgrrrR..", ".orgrgrgrR..", ".orrgygrrR..",
    ".orggyggrR..", ".orrgygrrR..", ".orgrgrgrR..", ".orrrgrrrR..", ".orrrrrrrR..", ".ggggggggG..", ".orrrrrrrR..", ".orr.rrrrR..", ".or..rr.rR..",
    ".r...b...R..", ".....b......", ".....b......", ".....B......", ".....b......", ".....b......", "....VwW.....", "...wwwwWV..."]]);
  const braz = ["....c.....", "...cC..c..", "...cCc.c..", "..cCCcc...", "..cCCCcd..", ".dcCCCcd..", "MmmmmmmmMM", ".MmmmmmMM.", "..MmmMM...", "...mM.....", "..mmMM....", ".m.mM.M...", "m..mM..M..", "m..mM..M.."];
  reg('prop_brazier_cold', [braz, rep(braz, { 0: ".....c....", 1: "..c.cC....", 2: "..c.cCc...", 3: "...cCCc...", 4: "..dcCCCc..", 5: ".dcCCCcd.." })], { light: ['#8fd8f8', 34, .55] });
  reg('prop_frozen_corpse', [[
    "...CCCCCCCC.....", "..CccccccccdD...", ".CcccSSccccddD..", ".CccSTTSccccdD..", ".CccSTTScccddD..", ".CcccSScccccdD..", ".CccSSSSSccddD..", ".CcSSSSSSSccdD..",
    ".CcScSSScScddD..", ".CcScSSScScddD..", ".CcccSSSccccdD..", ".CcccScSccdddD..", ".CcccScSccdddD..", ".CccSScSScddDD..", ".cddddddddddDD..", "wwwwwwwwwwwWWWV."]]);
  reg('prop_altar', [mir([
    "..y...........", "..e...........", "..w.......y...", "..w.......e...", ".TwTTTTTTTwTTT", "TTTTTTTTTTTrrr", "TTTTTTTTTrrhhh", "sTTTTTTTTTrrrr",
    "ssssssssssrsss", ".sssssssssrsgg", ".ssSsssssssgyy", ".sssssssSssgyy", ".sssssssssssgg", ".ssssSssssssss", "ssssssssssssss", "SSSSSSSSSSSSSS"], 5)], { light: ['#ff4838', 30, .4] });
  reg('prop_prayerflags', [mir([
    "b..............", "bBB............", "brrBB..........", "brr.ggBBB......", "br..gg.wwBBBB..", "b...g..ww.rrBBB", "b......w..rr.gg", "b.........r..gg",
    "b............g.", "b..............", "b..............", "B..............", "b..............", "wW............."], 99)]);
  reg('prop_hut', [mir([
    ".........wwww", ".......wwwwww", ".....wwwwwwww", "...wwwwwwwwww", ".wwwwwwwwwwww", "wwwwwwwwwwwwW", "wWWWWWWWWWWWW", ".bbBbbbBbbbBb", ".bbBbbbBbbbBb",
    ".bbByyeBbxxxx", ".bbByyeBbxxxx", ".bbBbbbBbxxxx", ".bbBbbbBbxxxx", ".bbBbbbBbxxxx", "wwwwWbbBbxxxx", ".wwwwwwwwWWWW"], 4)], { light: ['#ffd87a', 22, .4] });
  reg('prop_idol', [mir([
    ".g....g.", ".gg..gg.", "..gg.g..", "...ggTTT", "....TTTT", "....TxTT", "....TTTT", ".....sTT", "..TTTTTT", ".TTssssg", ".Tsssgyh", ".Tsssgyh", ".TsSsssg",
    ".TsSssss", "..sSssss", "..sSsSss", "..ssssss", "..ssssSs", ".sssssss", ".TTTTTTT", "TTTTTTTT", "ssssssss", "wwwwsSSS"], 3)], { light: ['#ff4838', 18, .35] });
  reg('prop_snowrock', [[
    "....wwwwww......", "..wwwwwwwwwW....", ".wwwwwwwWWWWs...", ".wTTwwWWTssssS..", "TTTTTTsssssssSS.", "TTTsTTssssSsSSS.", "TsTTssssSSssSSS.", ".ssssSsSSSSSSS.."]]);
  const cand = ["..y.......", "..e..y....", "..w..e.y..", "..w..w.e..", ".ww..w.w..", ".wwW.wWw..", "wwwWwwWwW."];
  reg('prop_candles', [cand, rep(cand, { 0: "...y......", 1: "..e...y...", 2: "..w..e..y." })], { light: ['#ffbe6e', 26, .5] });
})();
