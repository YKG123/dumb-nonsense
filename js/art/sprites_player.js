'use strict';
// ============================================================ player sprite: Wren the lanternwitch (ported from the legacy game)
// LW.SPR.witch_front / witch_back : 4 walk frames each (f = facing screen-left, ff = mirrored). 24x31, feet on the last rows.
// LW.SPR.witch_staff : her staff (7x22), drawn beside her (see drawP in legacy/lanternwitch_v1.html for offsets).
// LW.SPR.witch_portrait : 28x28 round HUD portrait.
(function(){
const {spr,mk,flip}=LW;
const WP={k:'#1a1020',h:'#2b2233',H:'#4a3d58',r:'#c8283a',R:'#8a1a2c',o:'#f0604a',g:'#d9742b',G:'#9c4a1c',y:'#f5a04a',s:'#f6d2b0',S:'#d59f84',w:'#f2ead8',W:'#c9bca8',e:'#3a2030',b:'#e0b040'};
const WF=[
"........................",
".........rr....rr.......",
"........rorr..rror......",
"........rRorkkroRr......",
".........rRkrrkRr.......",
".........kkhrrhkk.......",
"........khhhkkhhhk......",
".......khHhhhhhhhhk.....",
".....kkhHhhhhhhhhhhkk...",
"...kkhhHhhhhhhhhhhhhhkk.",
"..khhhhhhhhhhhhhhhhhhhhk",
"..kkhhhhhhhhhhhhhhhhhkk.",
"....kkkgyggsssgggykkk...",
".....kgygssssssgygk.....",
".....kggseSsseSggGk.....",
".....kGgssssssssgGk.....",
"....kGgkwSssssSwkgGk....",
"....kGkwwrrrrrrwwkGk....",
"....kkwwWwrbbrwWwwkk....",
"...kwwwWkrrrrrrkWwwwk...",
"...kwwWkkwrRRrwkkWwwk...",
"...kkWkkwwwrrwwwkkWkk...",
".....kkwwwwwwwwwwkk.....",
".....kwwwWwwwwWwwwk.....",
"....kwwwWwwwwwwWwwwk....",
"....krrrrrrrrrrrrrrk....",
"....kRrRrrRrrRrrRrRk....",
".....kkkkkkkkkkkkkk....."];
const WB=WF.slice();
["....kkkgygggggggyGkkk...",
".....kgyggggggggyGk.....",
".....kggyggggggggGk.....",
".....kGggygggggggGk.....",
"....kGggggyggggggGGk....",
"....kGkwgggGgggGwkGk....",
"....kkwwWgGggGgWwwkk....",
"...kwwwWkwrrrrwkWwwwk...",
"...kwwWkkrRrrRrkkWwwk...",
"...kkWkkwwrRRrwwkkWkk..."].forEach((r,i)=>WB[12+i]=r);
const bodyF=spr(WF,WP),bodyB=spr(WB,WP);
function witchFrame(body,f){const c=mk(24,31),g=c.getContext('2d');g.fillStyle='#2a1420';
 g.fillRect(7,f===1?29:f===3?27:28,4,2);g.fillRect(13,f===3?29:f===1?27:28,4,2);g.drawImage(body,0,f&1?0:1);return c}
const STAFF=spr(["..bbb..",".b...b.","b..o..b","b.oro.b","b..o.b.",".b.....","..bb...","...b...","...B...","...b...","...b...","...B...","...b...","...b...","...B...","...b...","...b...","...B...","...b...","...b...","...B...","...b..."],{b:'#d8c090',B:'#8a7450',o:'#ff5a4a',r:'#ffe0d0'});
LW.Sprites.regCanvas('witch_front',[0,1,2,3].map(f=>witchFrame(bodyF,f)));
LW.Sprites.regCanvas('witch_back',[0,1,2,3].map(f=>witchFrame(bodyB,f)));
LW.Sprites.regCanvas('witch_staff',STAFF);
{const P=mk(28,28),g=P.getContext('2d');g.fillStyle='#3a3050';g.fillRect(0,0,28,28);g.fillStyle='#4a4068';g.fillRect(0,14,28,14);g.drawImage(bodyF,2,1);
 const d=g.getImageData(0,0,28,28);for(let y=0;y<28;y++)for(let x=0;x<28;x++)if((x-13.5)**2+(y-13.5)**2>13.6*13.6)d.data[(y*28+x)*4+3]=0;g.putImageData(d,0,0);LW.Sprites.regCanvas('witch_portrait',P);}
// ============================================================ LW.Doll — equipped gear drawn on Wren
// LW.Doll.get(p) -> baked look for the current equipment (cached by item ids; rebuilt only when gear changes):
//   { front:{f,ff}, back:{f,ff}  4 walk frames each, 32x31, body at x+4 (draw at screen X-4 where X = feet x - 12),
//     held:{f,ff,x,y,w,tx,ty,glow} the weapon with Wren's hand on its grip (x,y = offset from the body's top-left, unflipped),
//     glow: lantern light colour or null }
// Every piece takes its colours from the equipped item's own icon palette (so uniques look like their icons):
//   hat     replaces the red-bow bonnet; shape by family (a iron-trimmed cap, w tall silk witch hat, h floppy brim hat)
//   robe    recolours the dress / sash / hem by family (a: metal sash + hem, w: accent sash, h: dark dress, metal trim)
//   gloves  both hands (bare skin without), cuff in trim/accent;  boots  the feet;  amulet  the brooch;  ring  a glint on the lantern hand
//   weapon  staff (3 tops by tier), wand, athame in hand;  lantern  hangs from the off hand and tints a small light
const pad=(rows,w)=>rows.map(r=>r.padEnd(w,'.'));
const HATS={
 w:["....kkk.................","...kcbbkk...............","....kkcbbk..............","......kkcbk.............","........kcbk............","........kccbak..........",
    ".......kccbbbak.........",".......kccbbbbak........","......kgggggggggk.......","..kkkkccbbbbbbbbaakkkk..",".kcccccbbbbbbbbbbbaaaaak","..kkaaaaaaaaaaaaaaaakkk."],
 a:["........................","...........kk...........","..........kmnk..........","..........kcbk..........",".........kccbak.........","........kccbbbak........",
    ".......kccbbbbbak.......","......kccbbbbbbbak......",".....kmmmmwmmnnnnnk.....","...kkmmmmmmmnnnnnnnkk...","..kcccccbbbbbbbbbbaaaak.","..kkkaaaaaaaaaaaaaaakkk."],
 h:["........................","........................","..........kkk...........",".........kccbkk.........","........kccbbbak.....k..",".......kccbbbbbak...kck.",
    ".......kcbbbbbbak..kcbk.","......kccbbbbbbbakkcbk..","......kaaaamgmaaaakbk...","..kkkkcbbbbbbbbbbbakkk..",".kcccccbbbbbbbbbbbaaaak.","kkkbbbbaaaaaaaaaaaakkkk."]};
const ROBE_MAP={a:{w:'c',W:'b',r:'m',R:'n'},w:{w:'c',W:'b',r:'g',R:'a'},h:{w:'b',W:'a',r:'m',R:'n'}};
const BOOTS={'':['eeee','kkkk'],a:['mbbb','naaa'],w:['cbbg','aaaa'],h:['cbbm','aaaa']};
const HAND=['.kk.','kxyk','kyzk','.kk.'];
const LAMPS={f:['..k..','.kmk.','kmmnk','kghgk','kgwgk','kfgfk','kmnnk','.kkk.'],m:['..k..','.kmk.','.kgk.','kghgk','khwhk','kghgk','.kfk.','..k..'],w:['..k..','.kmk.','kmmnk','kdhdk','kgwgk','kdgdk','kmmnk','.kkk.']};
const shaft=(top,n,w)=>{const o=top.slice(),c=(w>>1);for(let i=top.length;i<n;i++){const r='.'.repeat(w).split('');r[c]=i%4===3?'b':'c';o.push(r.join(''))}return o};
const WEAP={
 staff:[shaft(["..ccc..",".c...b.","c..g..b","c.ghg.b","b..g.b.",".b.....","..cb...","...c..."],22,7),
        shaft(["..kkk..",".kwhgk.","khhggfk","khggffk",".kgffk.","..kmk..","...m...","...n..."],22,7),
        shaft(["m.....n","m..g..n","mm.h.nn",".mmgnn.","..mmn..","...m...","...n..."],22,7)],
 wand:[["..g..",".gwg.","..g..","..c..","..c..","..b..","..c..","..b..","..m..","..a..","..b..","..a..","..a.."],
       [".kkk.","kwhgk","khgfk",".kmk.","..c..","..c..","..b..","..c..","..m..","..a..","..b..","..a..","..a.."],
       ["..w..",".whg.",".hgf.",".hgf.","..f..","..m..","..c..","..b..","..c..","..a..","..b..","..a..","..a.."]],
 athame:[["..w..","..wc.",".wcb.",".wcb.",".wcb.",".cb..","mmmnn","..y..","..x..","..y..","..g.."]]};
const GRIP={staff:[3,13,3,2],wand:[2,9,2,1],athame:[2,8,2,1]};   // grip x,y + spell tip x,y
const fb=(q,keys,d)=>{for(const k of keys)if(q[k])return q[k];return d};
const nPal=q=>({k:q.k||'#1a1020',a:fb(q,'ab','#4a3c38'),b:fb(q,'bac','#6e5a50'),c:fb(q,'cbw','#94806c'),m:fb(q,'mcb','#b8c0c0'),n:fb(q,'nab','#6a7880'),
 f:fb(q,'fgb','#b23a1e'),g:fb(q,'gwhc','#ff8a40'),h:fb(q,'hwgc','#ffd27a'),w:fb(q,'whc','#fff6d8'),d:fb(q,'dak','#241c34'),x:fb(q,'xa','#3a2a20'),y:fb(q,'yb','#6e4a2c'),e:'#2a1420'});
function itemLook(it){const D=LW.ITEMDATA,b=D&&D.bases[it.base];if(!b)return null;const u=it.uq&&D.uniques[it.uq],S=(u&&LW.SPR[u.icon])||LW.SPR[b.icon];
 return {pal:nPal((S&&S.pal)||{}),sub:(b.fam.split('_')[1]||''),type:b.type,tier:b.tier||1}}
function handImg(q,cuff,side,ring){const r=HAND.map(s=>s.split(''));if(cuff){r[1][side]='u';r[2][side]='u'}if(ring)r[2][side?1:2]='r';
 return spr(r.map(x=>x.join('')),Object.assign({k:'#1a1020',u:cuff,r:ring},q))}
const SKIN={x:WP.s,y:WP.s,z:WP.S};
function bake(e,other){   // other: another player's witch (online co-op): no HUD portrait
 const L={};for(const s of ['weapon','lantern','hat','robe','gloves','boots','amulet','ring'])L[s]=e[s]?itemLook(e[s]):null;
 const bp=Object.assign({},WP);
 if(L.robe){const m=ROBE_MAP[L.robe.sub]||ROBE_MAP.w;for(const ch in m)bp[ch]=L.robe.pal[m[ch]]}
 if(L.amulet)bp.b=L.amulet.pal.g;
 const hat=L.hat?spr(pad(HATS[L.hat.sub]||HATS.w,24),L.hat.pal):null;
 const strip=rows=>hat?rows.map((r,i)=>i<12?'.'.repeat(24):r):rows;
 const gl=L.gloves,hq=gl?{x:gl.pal.c,y:gl.pal.b,z:gl.pal.a}:SKIN,cuff=gl?(gl.sub==='w'?gl.pal.g:gl.pal.m):null,ring=L.ring?L.ring.pal.g:null;
 const offHand=handImg(hq,cuff,0,ring),wHand=handImg(hq,cuff,3,null);
 const bo=L.boots,boot=spr(BOOTS[bo?bo.sub:'']||BOOTS.w,bo?bo.pal:{e:'#2a1420',k:'#2a1420'});
 const la=L.lantern,lamp=la?spr(LAMPS[la.sub]||LAMPS.f,la.pal):null;
 const frames=rows=>{const body=spr(strip(rows),bp);return [0,1,2,3].map(f=>{const c=mk(32,31),g=c.getContext('2d'),by=f&1?0:1;
  g.drawImage(boot,11,f===1?29:f===3?27:28);g.drawImage(boot,17,f===3?29:f===1?27:28);g.drawImage(body,4,by);if(hat)g.drawImage(hat,4,by);
  if(lamp)g.drawImage(lamp,25+[0,1,0,-1][f],by+21);g.drawImage(offHand,25,by+18);return c})};
 const fr=frames(WF),bk=frames(WB);
 // weapon in hand
 let held=null;const wp=L.weapon;
 if(wp&&WEAP[wp.type]){const set=WEAP[wp.type],rows=set[Math.min(set.length-1,Math.floor((wp.tier-1)/2))],[gx,gy,tx,ty]=GRIP[wp.type],w=rows[0].length+4,c=mk(w,rows.length+2),g=c.getContext('2d');
  g.drawImage(spr(rows,wp.pal),2,0);g.drawImage(wHand,gx+1,gy-1);held={f:c,ff:flip(c),x:-gx-2,y:19-gy,w,tx:tx+2,ty,glow:wp.pal.h}}
 else{const c=mk(4,4);c.getContext('2d').drawImage(wHand,0,0);held={f:c,ff:flip(c),x:-1,y:18,w:4,tx:1,ty:1,glow:'#ffd080'}}
 // HUD / dialogue portrait follows the look
 if(!other){const P=mk(28,28),g=P.getContext('2d');g.fillStyle='#3a3050';g.fillRect(0,0,28,28);g.fillStyle='#4a4068';g.fillRect(0,14,28,14);g.drawImage(fr[0],-2,1);
  const d=g.getImageData(0,0,28,28);for(let y=0;y<28;y++)for(let x=0;x<28;x++)if((x-13.5)**2+(y-13.5)**2>13.6*13.6)d.data[(y*28+x)*4+3]=0;g.putImageData(d,0,0);LW.Sprites.regCanvas('witch_portrait',P);}
 return {front:{f:fr,ff:fr.map(flip)},back:{f:bk,ff:bk.map(flip)},held,glow:la?la.pal.g:null};
}
let dKey=null,dLook=null;const others=new Map();   // others: looks of the other players online (p.remote), a few cached by gear key
LW.Doll={get(p){const e=(p&&p.equip)||{},key=['weapon','lantern','hat','robe','gloves','boots','amulet','ring'].map(s=>e[s]?(e[s].uq||e[s].base):'').join('|');
 if(p&&p.remote){let L=others.get(key);if(!L){L=bake(e,true);others.set(key,L);if(others.size>12)others.delete(others.keys().next().value)}return L}
 if(key!==dKey||!dLook){dKey=key;dLook=bake(e)}return dLook},bake};
})();
