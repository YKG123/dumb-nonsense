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
})();
