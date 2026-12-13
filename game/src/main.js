import { random } from './rng.js';
import { loadProgress, saveProgress } from './save.js';
import { rods, initialProgress, sell, buyRod, buyBait, travel } from './economy.js';
import { beginCharge, charge, releaseCast } from './cast.js';
import { waitForBite, tickBite } from './bite.js';
import { hook, fight } from './reel-fight.js';
import { SeaAudio } from './audio.js';
import { render } from './render.js';
import { hud } from './hud.js';
import { shopScreen } from './shop.js';
import { creelScreen } from './creel.js';
import { indexScreen, paintIndex } from './fish-index.js';
import { startScreen, pauseScreen, endScreen } from './screens.js';
import { installInput } from './input.js';
import { stage } from './shots.js';
import { breakStreak } from './contracts.js';
const params=new URLSearchParams(location.search),shot=params.get('shot');
const s= {
  p:loadProgress(),rng:random(Number(params.get('seed'))||18391),sound:new SeaAudio(),menu:'start',phase:'ready',phaseTime:0,elapsed:0,spot:0,island:0,held:false,charge:0,quality:0,target: {
    x:600,y:415
  },tension:.4,progress:0,toastTime:0
};
s.save=()=> {
  if(!s.shot&&!saveProgress(s.p))s.notify('Storage unavailable · keep this tab open');
};
s.notify=text=> {
  s.toast=text;
  s.toastTime=3.5;
  document.querySelector('#announcer').textContent=text;
};
if(shot)stage(s,shot);
const root=document.querySelector('#ui'),c=document.querySelector('canvas').getContext('2d');
let lastMarkup='',lastMenu='',lastTime=0;
function updateUI() {
  const screens= {
    start:()=>startScreen(),shop:()=>shopScreen(s),creel:()=>creelScreen(s),index:()=>indexScreen(s),pause:()=>pauseScreen(),end:()=>endScreen(s)
  };
  const markup=hud(s)+(screens[s.menu]?.()||'');
  const focus=document.activeElement?.dataset?.action;
  if(markup!==lastMarkup) {
    root.innerHTML=markup;
    lastMarkup=markup;
    if(s.menu==='index')paintIndex(root,s);
    if(focus)root.querySelector('[data-action="'+focus+'"]')?.focus( {
      preventScroll:true
    });
  }
  if(lastMenu!==s.menu) {
    lastMenu=s.menu;
    if(s.menu)root.querySelector(s.menu==='start'?'[data-action="start"]':'button')?.focus( {
      preventScroll:true
    });
  }
}
function restart() {
  if(s.menu!=='end')sell(s);
  s.p.day++;
  s.p.earned=0;
  s.p.caught=0;
  s.p.casts=0;
  s.p.streak=0;
  s.p.dayValue=0;
  s.p.quotaPaid=false;
  s.p.contractReward=0;
  s.frenzyUntil=0;
  s.elapsed=0;
  s.menu=null;
  s.phase='ready';
  s.held=false;
  s.save();
}
function action(a) {
  s.sound.unlock();
  if(a==='mute') {
    s.sound.muted=!s.sound.muted;
    return;
  }
  if(a==='start') {
    s.menu=null;
    s.phase='ready';
    return;
  }
  if(a==='close') {
    s.menu=null;
    s.held=false;
    document.activeElement?.blur();
    return;
  }
  if(a==='creel') {
    s.menu='creel';
    s.held=false;
    return;
  }
  if(a==='pause') {
    s.held=false;
    if(s.menu==='start'||s.menu==='end')return;
    s.menu=s.menu==='pause'?null:'pause';
    return;
  }
  if(a==='restart') {
    if(s.menu==='start')return;
    if(s.menu==='end'||s.menu==='pause')restart();
    else {
      s.menu='pause';
      s.notify('Finish the day from the pause screen.');
    }
    return;
  }
  if(a==='shop'||a==='index') {
    if(s.menu==='start'||s.menu==='end')return;
    s.menu=s.menu===a?null:a;
    s.held=false;
    return;
  }
  if(a==='left'||a==='right') {
    if(!s.menu&&s.phase==='fight')s.steer=a==='left'?-1:1;
    if(!s.menu&&s.phase==='ready')s.spot=(s.spot+(a==='left'?2:1))%3;
    return;
  }
  if(a==='sell'&&['shop','creel'].includes(s.menu)) {
    sell(s);
    return;
  }
  if(a.startsWith('rod:')&&s.menu==='shop')buyRod(s,+a.split(':')[1]);
  if(a.startsWith('bait:')&&s.menu==='shop')buyBait(s,+a.split(':')[1]);
  if(a.startsWith('island:')&&(s.menu==='shop'||(!s.menu&&['ready','catch'].includes(s.phase))))travel(s,+a.split(':')[1]);
}
function press() {
  s.sound.unlock();
  if(s.menu)return;
  s.held=true;
  if(s.phase==='ready'||s.phase==='catch')beginCharge(s);
  else if(s.phase==='wait') {
    breakStreak(s);
    s.phase='ready';
    s.held=false;
    s.notify('Too soon! That was a nibble. Wait for !');
    s.sound.play('snap');
  }
  else if(s.phase==='bite')hook(s);
}
function release() {
  if(s.phase==='charge'&&!s.menu)releaseCast(s);
  s.held=false;
}
function step(dt) {
  if(s.menu||s.shot)return;
  s.elapsed=Math.min(360,s.elapsed+dt);
  s.phaseTime+=dt;
  s.toastTime-=dt;
  s.sound.update(dt);
  if(s.phase==='charge')charge(s,dt);
  if(s.phase==='flight'&&s.phaseTime>.7)waitForBite(s);
  if(s.phase==='wait'||s.phase==='bite')tickBite(s);
  if(s.phase==='fight')fight(s,dt);
  if(s.phase==='catch'&&s.phaseTime>5) {
    s.phase='ready';
    s.phaseTime=0;
  }
  if(s.elapsed>=360&&!['fight','bite','flight','wait','catch'].includes(s.phase)) {
    sell(s);
    s.phase='ready';
    s.menu='end';
    s.held=false;
  }
}
installInput(s,action,press,release);
function frame(ms) {
  const dt=Math.min(.05,(ms-lastTime)/1000||0);
  lastTime=ms;
  step(dt);
  render(c,s,s.shot?2.4:ms/1000);
  updateUI();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// Deliberately opt-in test surface; shot exhibitions are never persisted.
if(params.has('debug'))window.reefhaul= {
  state:s,step,press,release,action,refresh:updateUI
};

