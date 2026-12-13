// Test the actual fight integrator, with no browser renderer or fake progress grants.
import assert from 'node:assert/strict';
import { fight, behaviorAt } from '../game/src/reel-fight.js';
import { species } from '../game/src/species.js';
import { initialProgress } from '../game/src/economy.js';
import { random } from '../game/src/rng.js';

function run(fish, rod, mode, seed=71) {
  const rng = random(seed);
  const state = {
    p: initialProgress(), fish: {id:fish.id,kg:fish.max,mutation:0,value:100},
    phase:'fight', phaseTime:0, fightTime:0, progress:0, tension:.42, slack:0,
    held:false, behavior:'TIRED', sound:{play(){}}, notify(){}, save(){}
  };
  state.p.rod=rod;
  let seconds=0;
  while(state.phase==='fight' && seconds<150) {
    if(mode==='read') {
      const next=behaviorAt(state.fightTime+.025,fish.id);
      state.held=next==='SURGE'?false:next==='BRACING'?state.tension<.24:state.tension<.49;
    } else if(mode==='hold') {
      state.held=true;
    } else {
      if(Math.floor(seconds*10)!==Math.floor((seconds-.025)*10))state.held=rng()>.5;
    }
    fight(state,.025);seconds+=.025;
  }
  return {landed:state.phase==='catch',seconds:+seconds.toFixed(2)};
}

const fullGear = species.map(fish => ({name:fish.name,...run(fish,8,'read')}));
assert.equal(fullGear.filter(result=>result.landed).length,48,'Every species is landable');
const starter = species.slice(0,8).map(fish=>run(fish,0,'read'));
assert.ok(starter.slice(0,3).every(result=>result.landed),'Starter commons all land');
let skilled=0,randomWins=0,heldWins=0;
for(let i=0;i<100;i++){
 const fish=species[i%8];
 skilled+=+run(fish,0,'read',i).landed;
 randomWins+=+run(fish,0,'random',i).landed;
 heldWins+=+run(fish,0,'hold',i).landed;
}
assert.ok(skilled>randomWins,'Reading beats random mashing');
assert.ok(skilled>heldWins,'Reading beats holding forever');
console.log(JSON.stringify({
 allSpeciesOnFinalRod:fullGear.length,
 finalRodFightSeconds:[Math.min(...fullGear.map(r=>r.seconds)),Math.max(...fullGear.map(r=>r.seconds))],
 starterFightSeconds:starter.map(r=>r.seconds),
 skilled,randomWins,heldWins
},null,2));

