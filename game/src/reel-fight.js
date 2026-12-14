// Encounters telegraph, run and recover. Steering changes force, not just text.
import { species as residents } from './species.js';
import { rods as tackle, recordCatch as landFish } from './economy.js';
import { chooseFish as encounterRoll } from './bite.js';
import { clamp as limit } from './rng.js';
import { breakStreak as loseChain } from './contracts.js';
import { reefKing, phaseFor } from './boss.js';

const rhythms = {
  surger: { cycle: 5.8, rest: 2.5, pull: 0.02, action: 'Running hard' },
  diver: { cycle: 6.4, rest: 2.7, pull: 0.055, action: 'Diving deep' },
  circler: { cycle: 5.3, rest: 2.1, pull: -0.015, action: 'Circling fast' },
  bulldog: { cycle: 6.8, rest: 2.8, pull: 0.035, action: 'Digging in' }
};
export function behaviorAt(seconds, identifier, phase = 0, boss = false) {
  const rhythm = rhythms[boss ? 'surger' : residents[identifier].behavior];
  const cycle = rhythm.cycle / (1 + phase * 0.24);
  const rest = rhythm.rest / (1 + phase * 0.16);
  const beat = (seconds + (identifier % 3) * 0.28) % cycle;
  if (beat < rest) return 'TIRED';
  return beat < rest + 0.8 ? 'BRACING' : 'SURGE';
}
export function fightTell(session) {
  const resident = session.fish.boss ? reefKing : residents[session.fish.id], rhythm = rhythms[resident.behavior];
  const direction = resident.id % 2 ? 'A ←' : 'D →';
  if (session.behavior === 'TIRED') return 'Exhausted — reel it home!';
  if (session.behavior === 'SURGE') return `${rhythm.action} — ease + steer ${direction}!`;
  if (resident.behavior === 'diver') return 'It noses down — hold steady!';
  return resident.behavior === 'circler' ? `It turns broadside — steer ${direction}!` : 'It gathers itself — ease off!';
}
export function hook(session) {
  const fish = encounterRoll(session);
  Object.assign(session, {
    fish, phase: 'fight', phaseTime: 0, tension: 0.42,
    progress: 0, bossProgress: 0,
    bossPhase: fish.boss ? 1 : 0, slack: 0, fightTime: 0, steer: 0,
    underwaterX: fish.boss ? 158 : 150, behavior: 'TIRED'
  });
  session.sound.play('hook');
  session.notify(session.fish.kg > tackle[session.p.rod].max
    ? 'Heavy fish! Upgrade for more control.' : 'Hooked! Keep tension green. Ease during a surge.');
}

export function fight(session, seconds) {
  const boss = Boolean(session.fish.boss), resident = boss ? reefKing : residents[session.fish.id], rod = tackle[session.p.rod];
  session.fightTime += seconds;
  session.behavior = behaviorAt(session.fightTime, resident.id, boss ? session.bossPhase : 0, boss);
  const running = session.behavior === 'SURGE', load = session.fish.kg / rod.max;
  const excess = Math.max(load - 1, 0), aligned = session.steer === (resident.id % 2 ? -1 : 1);
  if (boss) {
    session.underwaterX = limit(session.underwaterX + session.steer * seconds * 70 + Math.sin(session.fightTime * 1.7) * seconds * 14, 45, 265);
    session.depth = 12 + Math.round((265 - session.underwaterX) / 22);
  }
  const fishPull = running ? 0.29 + rhythms[resident.behavior].pull + resident.tier * 0.012 + Math.min(0.15, excess * 0.07) : -0.07;
  const steeringForce = running && session.steer ? (aligned ? -0.12 : 0.10) : 0;
  const coralGap = Math.abs(session.underwaterX - 92), wreckGap = Math.abs(session.underwaterX - 224);
  const snagRisk = boss ? Math.max(0, 1 - Math.min(coralGap, wreckGap) / 48) * (aligned ? 0.025 : 0.16) : 0;
  session.tension = limit(session.tension + seconds * (fishPull + (session.held ? 0.23 : -0.23) + steeringForce + snagRisk), 0, 1);
  session.slack = session.tension < 0.13 ? session.slack + seconds : Math.max(session.slack - seconds, 0);
  if (session.held && session.tension > 0.22 && session.tension < 0.79) {
    const resistance = 1 + resident.tier * 0.14 + load * 0.18 + excess * 0.35;
    const gain = seconds * (running ? 0.025 : 0.215) * rod.speed * (aligned ? 1.18 : 1) / resistance;
    if (boss) {
      session.bossProgress = Math.min(3, session.bossProgress + gain * 0.48);
      session.progress = session.bossProgress;
      session.bossPhase = phaseFor(session.bossProgress);
    } else session.progress += gain;
  }
  const pulse = rate => Math.floor(session.fightTime * rate) !== Math.floor((session.fightTime - seconds) * rate);
  if (session.tension > 0.86 && pulse(5)) session.sound.play('creak');
  if (session.held && pulse(9)) session.sound.play('reel');
  if (session.tension >= 1 || session.slack > 2.4) {
    loseChain(session); session.phase = 'ready'; session.held = false;
    session.notify(session.tension >= 1 ? 'Line snapped! Ease during surges.' : 'Gone slack! Keep some tension.');
    session.sound.play('snap'); return;
  }
  if (session.progress < (boss ? 3 : 1)) return;
  landFish(session, session.fish);
  Object.assign(session, { phase: 'catch', phaseTime: 0, held: false });
  session.sound.play('catch');
  session.notify(`Landed! ${session.fish.kg} kg · ${session.fish.value} coins in your creel`);
}
