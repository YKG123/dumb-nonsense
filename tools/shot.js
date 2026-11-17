#!/usr/bin/env node
// Headless-Chromium driver for testing. No dependencies (node >= 22).
// usage: node tools/shot.js <page.html[?query]> [steps...]
// steps (run in order):
//   wait:MS            sleep
//   eval:JS            evaluate JS in page, prints result (JSON)
//   shot:FILE.png      screenshot (960x540 viewport = 2x game pixels)
//   key:CODE           press+release a key (e.g. key:KeyI, key:Space, key:Enter)
//   down:CODE / up:CODE  hold / release key
//   click:X,Y[,button] click at GAME coords (480x270 space); button 0 left, 2 right
//   move:X,Y           move mouse to GAME coords
//   until:JS[,TIMEOUTMS]  poll until JS expression is truthy (default 30000)
// Console errors / exceptions are printed as [console.error] / [exception]. Exit code 1 if any exception.
const {spawn}=require('child_process'),path=require('path'),fs=require('fs'),os=require('os');
const args=process.argv.slice(2);if(!args.length){console.log('usage: shot.js page.html[?q] steps...');process.exit(2)}
let page=args[0];const steps=args.slice(1);
if(!/^(file|https?):/.test(page)){const[q0,...q]=page.split('?');page='file://'+encodeURI(path.resolve(q0))+(q.length?'?'+q.join('?'):'')}
const prof=fs.mkdtempSync(path.join(os.homedir(),'.lwshot-'));
const ch=spawn('chromium',['--headless=new','--disable-gpu','--no-sandbox','--mute-audio','--hide-scrollbars','--remote-debugging-port=0','--user-data-dir='+prof,'--window-size=960,540','--allow-file-access-from-files','about:blank'],{stdio:['ignore','ignore','pipe']});
let bad=0,done=false;
const quit=c=>{if(done)return;done=true;try{ch.kill('SIGKILL')}catch(e){}setTimeout(()=>{try{fs.rmSync(prof,{recursive:true,force:true})}catch(e){}process.exit(c)},300)};
setTimeout(()=>{console.log('[shot.js] global timeout');quit(3)},240000);
let buf='';ch.stderr.on('data',d=>{buf+=d;const m=buf.match(/DevTools listening on (ws:\/\/\S+)/);if(m&&!ch._c){ch._c=1;run(m[1]).catch(e=>{console.log('[shot.js] '+e.stack);quit(3)})}});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function run(wsUrl){
 const port=wsUrl.match(/:(\d+)\//)[1];
 let targets;for(let i=0;i<20;i++){try{targets=await(await fetch(`http://127.0.0.1:${port}/json`)).json();if(targets.find(t=>t.type==='page'))break}catch(e){}await sleep(200)}
 const tgt=targets.find(t=>t.type==='page');const ws=new WebSocket(tgt.webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 let id=0;const pend=new Map();
 ws.onmessage=ev=>{const m=JSON.parse(ev.data);
  if(m.id&&pend.has(m.id)){const p=pend.get(m.id);pend.delete(m.id);m.error?p.j(new Error(m.error.message)):p.r(m.result)}
  else if(m.method==='Runtime.consoleAPICalled'){const t=m.params.type;if(t==='error'||t==='warning'||process.env.SHOT_LOG)console.log(`[console.${t}] `+m.params.args.map(a=>a.value!==undefined?a.value:a.description||'').join(' '))}
  else if(m.method==='Runtime.exceptionThrown'){bad++;const d=m.params.exceptionDetails;console.log('[exception] '+(d.exception&&d.exception.description||d.text)+(d.url?` @${d.url.split('/').pop()}:${d.lineNumber+1}`:''))}};
 const send=(method,params={})=>new Promise((r,j)=>{const i=++id;pend.set(i,{r,j});ws.send(JSON.stringify({id:i,method,params}))});
 await send('Runtime.enable');await send('Page.enable');
 await send('Emulation.setDeviceMetricsOverride',{width:960,height:540,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:page});await sleep(400);
 const ev=async js=>{const r=await send('Runtime.evaluate',{expression:js,returnByValue:true,awaitPromise:true});if(r.exceptionDetails){bad++;return'[eval error] '+(r.exceptionDetails.exception&&r.exceptionDetails.exception.description||r.exceptionDetails.text)}return r.result.value};
 const VK={Enter:13,Space:32,Escape:27,Tab:9,ShiftLeft:16,ArrowLeft:37,ArrowUp:38,ArrowRight:39,ArrowDown:40};
 const keyEv=(type,code)=>{const key=code.startsWith('Key')?code.slice(3).toLowerCase():code.startsWith('Digit')?code.slice(5):code==='Space'?' ':code;
  const vk=VK[code]||(code.startsWith('Key')?code.charCodeAt(3):code.startsWith('Digit')?code.charCodeAt(5):0);
  return send('Input.dispatchKeyEvent',{type,code,key,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk})};
 const mouse=(type,x,y,button=0)=>send('Input.dispatchMouseEvent',{type,x:x*2,y:y*2,button:['left','middle','right'][button],buttons:type==='mouseReleased'?0:type==='mouseMoved'?0:[1,4,2][button],clickCount:type==='mouseMoved'?0:1,pointerType:'mouse'});
 for(const s of steps){const i=s.indexOf(':'),cmd=i<0?s:s.slice(0,i),arg=i<0?'':s.slice(i+1);
  if(cmd==='wait')await sleep(+arg);
  else if(cmd==='eval'){const v=await ev(arg);console.log(typeof v==='string'?v:JSON.stringify(v))}
  else if(cmd==='shot'){const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(arg,Buffer.from(r.data,'base64'));console.log('wrote '+arg)}
  else if(cmd==='key'){await keyEv('keyDown',arg);await sleep(60);await keyEv('keyUp',arg);await sleep(60)}
  else if(cmd==='down')await keyEv('keyDown',arg);
  else if(cmd==='up')await keyEv('keyUp',arg);
  else if(cmd==='move'){const[x,y]=arg.split(',').map(Number);await mouse('mouseMoved',x,y)}
  else if(cmd==='click'){const[x,y,b]=arg.split(',').map(Number);await mouse('mouseMoved',x,y);await sleep(40);await mouse('mousePressed',x,y,b||0);await sleep(60);await mouse('mouseReleased',x,y,b||0);await sleep(60)}
  else if(cmd==='until'){const m=arg.match(/^(.*?)(?:,(\d+))?$/s),t0=Date.now(),to=+(m[2]||30000);let ok=false;while(Date.now()-t0<to){if(await ev('!!('+m[1]+')')===true){ok=true;break}await sleep(150)}if(!ok){console.log('[until timeout] '+m[1]);bad++}}
  else console.log('[shot.js] unknown step '+s)}
 quit(bad?1:0)}
