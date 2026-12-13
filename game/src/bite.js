import { species, mutations } from './species.js';
import { dayTime, weatherAt, islands, habitats } from './islands.js';
import { rods, baits } from './economy.js';
import { weighted } from './rng.js';
import { frenzyLeft, breakStreak } from './contracts.js';
export function eligible(s) {
  const time=dayTime(s.elapsed),weather=weatherAt(s.elapsed,s.p.day);
  return islands[s.island].species.map(i=>species[i]).filter(f=>f.tier!==6||(f.time===time&&f.weather===weather&&s.quality===1));
}
export function chooseFish(s) {
  const rod=rods[s.p.rod],time=dayTime(s.elapsed),weather=weatherAt(s.elapsed,s.p.day);
  const fish=weighted(eligible(s),f=>Math.pow(.34,f.tier-islands[s.island].floor)*
  (1+f.tier*(s.quality*.85+rod.luck/35))*Math.pow(frenzyLeft(s)>0?1.8:1,f.tier)*(f.time===time?2.8:.5)*(f.weather===weather?2:1)*
  (s.quality===1&&f.habitat===habitats[s.spot].name?2.5:1)*(baits[s.p.bait].habitat===f.habitat?3:1),s.rng);
  const kg=+(fish.min+(fish.max-fish.min)*s.rng()).toFixed(2),m=weighted(mutations,m=>m.chance,s.rng);
  return  {
    id:fish.id,kg,mutation:mutations.indexOf(m),value:Math.round((18+kg*12)*(1+fish.tier*.7)*m.multiplier)
  };
}
export function waitForBite(s) {
  s.phase='wait';
  s.phaseTime=0;
  s.nibbles=0;
  s.wait=(2.8+s.rng()*2.8)/(frenzyLeft(s)>0?2:1);
  s.sound.play('plop');
}
export function tickBite(s) {
  const t=s.phaseTime;
  if(s.phase==='wait') {
    const n=Math.floor(t/.9);
    if(n>s.nibbles&&t<s.wait-.6) {
      s.nibbles=n;
      s.sound.play('nibble');
    }
    if(t>=s.wait) {
      s.phase='bite';
      s.phaseTime=0;
      s.sound.play('bite');
      s.notify('BITE! Press to hook!');
    }
  }
  else if(s.phase==='bite'&&t>1.45) {
    breakStreak(s);
    s.phase='ready';
    s.notify('Missed it. The big splash is your cue.');
  }
}
