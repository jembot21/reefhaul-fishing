// Deterministic exhibitions of real rendering and inventory code. Never saved.
import { initialProgress, recordCatch, sell } from './economy.js';
import { species } from './species.js';
export function stage(s,name) {
  s.shot=name;
  s.p=initialProgress();
  s.menu=null;
  s.elapsed=139;
  s.phase='catch';
  s.island=0;
  s.p.coins=2480;
  s.p.rod=2;
  s.p.owned=[0,1,2];
  s.p.unlocked=[0,1,2];
  s.p.earned=1860;
  s.p.lifetime=12480;
  s.target= {
    x:815,y:336
  };
  s.tension=.65;
  s.progress=.64;
  [0,1,2,3,4,5,8,10,11,12,16,17,18,19,20,21,24,25,26,28,32,33,34,35,40,41].forEach((id,i)=>recordCatch(s, {
    id,kg:+(species[id].min+.73*(species[id].max-species[id].min)).toFixed(2),mutation:0,value:80+i*7
  }));
  s.p.creel=s.p.creel.slice(0,5);
  s.p.caught=6;
  recordCatch(s, {
    id:6,kg:5.84,mutation:1,value:529
  });
  if(name==='fight') {
    s.island=3;
    s.elapsed=95;
    s.phase='fight';
    s.fish= {
      id:30,kg:21.6,mutation:0,value:3200
    };
    s.behavior='SURGE';
    s.tension=.84;
    s.target= {
      x:840,y:405
    };
  }
  if(name==='shop')s.menu='shop';
  if(name==='index')s.menu='index';
}

