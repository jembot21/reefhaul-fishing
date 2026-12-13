// Compare controllers against the production integrator without rendering or cheats.
import verify from 'node:assert/strict';
import { fight as integrate, behaviorAt as nextBehavior } from '../game/src/reel-fight.js';
import { species as residents } from '../game/src/species.js';
import { initialProgress as freshProgress } from '../game/src/economy.js';
import { random as seededRandom } from '../game/src/rng.js';

function encounter(resident, rodIndex, controller, seed = 71) {
  const nextFraction = seededRandom(seed), increment = 0.025;
  const session = {
    p: freshProgress(), fish: { id: resident.id, kg: resident.max, mutation: 0, value: 100 },
    phase: 'fight', phaseTime: 0, fightTime: 0, progress: 0, tension: 0.42,
    slack: 0, held: false, steer: 0, behavior: 'TIRED',
    sound: { play() {} }, notify() {}, save() {}
  };
  session.p.rod = rodIndex;
  let duration = 0;
  while (session.phase === 'fight' && duration < 150) {
    if (controller === 'reader') {
      const upcoming = nextBehavior(session.fightTime + increment, resident.id);
      session.held = upcoming === 'SURGE' ? false : session.tension < (upcoming === 'BRACING' ? 0.24 : 0.49);
    } else if (controller === 'continuous') session.held = true;
    else if (Math.floor(duration * 10) !== Math.floor((duration - increment) * 10)) session.held = nextFraction() > 0.5;
    integrate(session, increment); duration += increment;
  }
  return { landed: session.phase === 'catch', seconds: Number(duration.toFixed(2)) };
}

const lateGame = residents.map(resident => ({ name: resident.name, ...encounter(resident, 8, 'reader') }));
verify.equal(lateGame.filter(result => result.landed).length, 48, 'Every maximum-weight fish can be landed');
const earlyGame = residents.slice(0, 8).map(resident => encounter(resident, 0, 'reader'));
verify.ok(earlyGame.slice(0, 3).every(result => result.landed), 'Starter commons remain achievable');
const victories = { reader: 0, random: 0, continuous: 0 };
for (let trial = 0; trial < 100; trial += 1) {
  for (const controller of Object.keys(victories)) victories[controller] += Number(encounter(residents[trial % 8], 0, controller, trial).landed);
}
verify.ok(victories.reader > victories.random && victories.reader > victories.continuous, 'Reading beats mashing and permanent holding');
console.log(JSON.stringify({
  speciesLandable: lateGame.length,
  finalRodSeconds: [Math.min(...lateGame.map(result => result.seconds)), Math.max(...lateGame.map(result => result.seconds))],
  starterRodSeconds: earlyGame.map(result => result.seconds), victories
}, null, 2));
