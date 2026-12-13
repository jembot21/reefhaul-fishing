// Node standard library only: Chromium CDP, real keyboard events, then deterministic loop checks.
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const base=join(process.env.HOME,'.cache/ms-playwright/chromium_headless_shell-1255');
const browser=join(base,'chrome-headless-shell-linux64/chrome-headless-shell');
const profile=mkdtempSync('/tmp/reefhaul-playtest-');
const server=spawn('node',['serve.ts'],{stdio:'ignore'});
const port=9300+Math.floor(Math.random()*500);
const child=spawn(browser,['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--hide-scrollbars','--remote-debugging-port='+port,'--user-data-dir='+profile,'--window-size=1280,720','about:blank'],{stdio:['ignore','ignore','pipe']});
let launchLog='';child.stderr.on('data',chunk=>{launchLog+=chunk;});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ws;
try {
 let pages;
 for(let i=0;i<60;i++){try{pages=await(await fetch('http://127.0.0.1:'+port+'/json')).json();break;}catch{await sleep(100);}}
 assert.ok(pages?.length,'Chromium remote debugger ready: '+launchLog);
 for(let i=0;i<60;i++){
  try{const response=await fetch('http://127.0.0.1:8080/');if(response.ok)break;}catch{}
  await sleep(100);
 }
 ws=new WebSocket(pages[0].webSocketDebuggerUrl);
 await new Promise(r=>ws.addEventListener('open',r,{once:true}));
 let id=0;const pending=new Map(),errors=[];
 ws.addEventListener('message',e=>{
  const m=JSON.parse(e.data);
  if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text+JSON.stringify(m.params.exceptionDetails.exception));
  if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}
 });
 const call=(method,params={})=>new Promise((resolve,reject)=>{pending.set(++id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 const evaluate=async expression=>{const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 await call('Runtime.enable');await call('Page.enable');
 await call('Page.navigate',{url:'http://127.0.0.1:8080/?debug=1&seed=731'});
 for(let i=0;i<50;i++){await sleep(100);if(await evaluate('!!window.reefhaul'))break;}
 assert.equal(await evaluate('!!window.reefhaul'),true,'Local game booted: '+JSON.stringify(errors));
 await evaluate('localStorage.clear()');
 const key=async(type,code,key=code)=>call('Input.dispatchKeyEvent',{type,code,key,windowsVirtualKeyCode:code==='Space'?32:13});
 await key('keyDown','Enter','Enter');await key('keyUp','Enter','Enter');await sleep(50);
 assert.equal(await evaluate('reefhaul.state.menu'),null,'Enter starts play');
 await key('keyDown','Space',' ');await sleep(50);
 assert.equal(await evaluate('reefhaul.state.phase'),'charge','Real space key begins cast');
 await evaluate('reefhaul.step(.85)');
 await key('keyUp','Space',' ');
 assert.equal(await evaluate('reefhaul.state.phase'),'flight','Real key release casts');
 const result=await evaluate(`(async()=>{
  const d=reefhaul,s=d.state;
  s.menu=null;s.phase='ready';
  function cast(){d.press();s.charge=.75;d.release();d.step(.71);while(s.phase==='wait')d.step(.05);}
  const catches=[];
  for(let attempt=0;attempt<9;attempt++){
   s.elapsed=90;s.phase='ready';cast();if(s.phase!=='bite')throw Error('Bite never arrived');
   d.press();d.release();
   let ticks=0;
   while(s.phase==='fight'&&ticks++<6000){
    const want=s.behavior==='SURGE'?false:s.behavior==='BRACING'?s.tension<.24:s.tension<.49;
    s.held=want;d.step(.025);
   }
   if(s.phase!=='catch')throw Error('Read-the-fish bot failed: '+s.phase+' / '+s.toast);
   catches.push({id:s.lastCatch.id,kg:s.lastCatch.kg,value:s.lastCatch.value,ticks});
  }
  const before=s.p.coins,worth=s.p.creel.reduce((n,f)=>n+f.value,0);
  if(s.p.streak!==9||!s.p.quotaPaid||s.p.contractReward!==300)throw Error('Streak or quota reward');
  const contracts=await import('./src/contracts.js'),fight=await import('./src/reel-fight.js');
  const economy=await import('./src/economy.js');
  const probe={p:economy.initialProgress(),elapsed:30,sound:{play(){}},notify(){}};
  for(let i=0;i<9;i++)contracts.rewardLanding(probe,{value:100});
  if(probe.p.coins!==300||probe.p.dayValue!==1200||probe.p.streak!==9)throw Error('Contract once-only accounting');
  if(contracts.frenzyLeft(s)<=0)throw Error('Third-catch frenzy missing');
  if(contracts.streakBonus(s)!==50)throw Error('Streak cap');
  const biteModule=await import('./src/bite.js');
  const rng=s.rng;s.rng=()=>.5;s.frenzyUntil=0;biteModule.waitForBite(s);const slow=s.wait;
  s.frenzyUntil=s.elapsed+38;biteModule.waitForBite(s);if(s.wait!==slow/2)throw Error('Frenzy bite multiplier');s.rng=rng;
  s.fish={id:6,kg:3,mutation:0,value:100};s.phase='fight';s.fightTime=4;s.tension=.5;s.progress=0;s.slack=0;s.held=false;s.steer=1;
  fight.fight(s,.1);const correct=s.tension;
  s.fightTime=4;s.tension=.5;s.steer=-1;fight.fight(s,.1);
  if(s.tension<=correct)throw Error('Steering must affect tension');
  s.phase='ready';
  d.action('shop');d.action('sell');
  if(s.p.coins!==before+worth||s.p.creel.length)throw Error('Sell accounting');
  d.action('rod:1');if(s.p.rod!==1)throw Error('First rod unaffordable');
  if(s.p.coins>=240){d.action('island:1');if(s.island!==1)throw Error('Sailing');}
  s.menu=null;s.phase='wait';s.phaseTime=1;d.press();d.release();
  if(s.phase!=='ready')throw Error('Nibble must spook');
  if(s.p.streak!==0)throw Error('Miss must break streak');
  s.phase='ready';cast();d.step(1.6);if(s.phase!=='ready')throw Error('Missed bite recovery');
  s.phase='bite';d.press();s.tension=.95;s.behavior='SURGE';s.fightTime=4;s.held=true;d.step(.5);
  if(s.phase!=='ready')throw Error('Snap recovery');
  s.phase='bite';d.press();s.tension=0;s.fightTime=0;s.held=false;
  for(let i=0;i<100&&s.phase==='fight';i++)d.step(.05);
  if(s.phase!=='ready')throw Error('Slack recovery');
  s.phase='ready';s.elapsed=359.99;d.step(.05);
  if(s.menu!=='end')throw Error('End of day');
  d.action('restart');if(s.menu||s.elapsed!==0||s.p.day!==2)throw Error('Restart');
  const sp=await import('./src/species.js'),en=await import('./src/bite.js'),is=await import('./src/islands.js');
  let secretChecks=0;
  for(const f of sp.species.filter(f=>f.tier===6)){
   s.island=f.island;s.quality=1;
   for(let day=1;day<4;day++)for(let t=0;t<360;t+=5){
    s.p.day=day;s.elapsed=t;
    const appears=en.eligible(s).some(x=>x.id===f.id);
    const expected=f.time===is.dayTime(t)&&f.weather===is.weatherAt(t,day);
    if(appears!==expected)throw Error('Secret condition mismatch '+f.name);secretChecks++;
   }
  }
  const persistence=JSON.parse(localStorage.getItem('reefhaul.progress.v1'));
  return {catches,sold:worth,coins:persistence.coins,rod:persistence.rod,species:sp.species.length,tiers:sp.tiers.length,secretChecks,failuresRecover:true,dayRestart:true};
 })()`);
 console.log(JSON.stringify(result,null,2));
 assert.equal(result.species,48);assert.equal(result.tiers,7);
 // Exhibit overflow test: text and all controls stay in the visible viewport.
 for(const scene of ['cover','fight','shop','index']){
  await call('Page.navigate',{url:'http://127.0.0.1:8080/?shot='+scene});
  await sleep(450);
  const overflow=await evaluate(`[...document.querySelectorAll('.modal strong,.modal p,.modal button,.modal footer,.catchcard,.ledger')].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>720||r.right>1280||r.left<0}).map(e=>e.textContent)`);
  assert.deepEqual(overflow,[],scene+' viewport overflow');
 }
 assert.deepEqual(errors,[],'No browser exceptions');
 console.log('PASS: real input, nine full catches, sale, rod, island, nibble/miss/snap/slack recovery, day end, restart, save, all secret gates, four layouts.');
} finally {ws?.close();child.kill();server.kill();}

