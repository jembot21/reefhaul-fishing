// Habitat-weighted encounters share the same secret gates in play and tests.
import { species as residents, mutations as finishes } from './species.js';
import { dayTime, weatherAt, islands as waters, habitats as structures } from './islands.js';
import { rods as tackle, baits as lures } from './economy.js';
import { weighted as lottery } from './rng.js';
import { frenzyLeft, breakStreak } from './contracts.js';
import { reefKing } from './boss.js';

export function eligible(session) {
  const period = dayTime(session.elapsed), weather = weatherAt(session.elapsed, session.p.day);
  return waters[session.island].species.map(identifier => residents[identifier]).filter(resident =>
    resident.tier !== 6 || (session.quality === 1 && resident.time === period && resident.weather === weather));
}

export function chooseFish(session) {
  const rod = tackle[session.p.rod], lure = lures[session.p.bait];
  const period = dayTime(session.elapsed), weather = weatherAt(session.elapsed, session.p.day);
  const frenzy = frenzyLeft(session) > 0;
  if (frenzy && session.rng() < 0.14) return { ...reefKing, mutation: 0 };
  const resident = lottery(eligible(session), candidate => {
    const rarityWeight = 0.34 ** (candidate.tier - waters[session.island].floor);
    const castWeight = 1 + candidate.tier * (session.quality * 0.85 + rod.luck / 35);
    const timeWeight = candidate.time === period ? 2.8 : 0.5;
    const weatherWeight = candidate.weather === weather ? 2 : 1;
    const structureWeight = session.quality === 1 && candidate.habitat === structures[session.spot].name ? 2.5 : 1;
    const lureWeight = lure.habitat === candidate.habitat ? 3 : 1;
    return rarityWeight * castWeight * (frenzy ? 1.8 ** candidate.tier : 1) * timeWeight * weatherWeight * structureWeight * lureWeight;
  }, session.rng);
  const kilograms = Number((resident.min + (resident.max - resident.min) * session.rng()).toFixed(2));
  const finish = lottery(finishes, candidate => candidate.chance, session.rng);
  return {
    id: resident.id, kg: kilograms, mutation: finishes.indexOf(finish),
    value: Math.round((18 + kilograms * 12) * (1 + resident.tier * 0.7) * finish.multiplier)
  };
}

export function waitForBite(session) {
  Object.assign(session, { phase: 'wait', phaseTime: 0, nibbles: 0 });
  session.wait = (2.8 + session.rng() * 2.8) / (frenzyLeft(session) > 0 ? 2 : 1);
  session.sound.play('plop');
}
export function tickBite(session) {
  const age = session.phaseTime;
  if (session.phase === 'bite') {
    if (age > 1.45) { breakStreak(session); session.phase = 'ready'; session.notify('Missed it. The big splash is your cue.'); }
    return;
  }
  if (session.phase !== 'wait') return;
  const dipNumber = Math.floor(age / 0.9);
  if (dipNumber > session.nibbles && age < session.wait - 0.6) {
    session.nibbles = dipNumber; session.sound.play('nibble');
  }
  if (age >= session.wait) {
    session.phase = 'bite'; session.phaseTime = 0;
    session.sound.play('bite'); session.notify('BITE! Press to hook!');
  }
}
