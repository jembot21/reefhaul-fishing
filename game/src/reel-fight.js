// The fish telegraphs its next effort. Holding through a surge is costly.
import { species } from './species.js';
import { rods, recordCatch } from './economy.js';
import { chooseFish } from './bite.js';
import { clamp } from './rng.js';

export function hook(state) {
  state.fish = chooseFish(state);
  state.phase = 'fight';
  state.phaseTime = 0;
  state.tension = .42;
  state.progress = 0;
  state.slack = 0;
  state.fightTime = 0;
  state.behavior = 'TIRED';
  state.sound.play('hook');
  state.notify(state.fish.kg > rods[state.p.rod].max
    ? 'Heavy fish! Upgrade for more control.'
    : 'Hooked! Keep tension green. Ease during a surge.');
}

export function behaviorAt(time, speciesId) {
  const phase = (time + (speciesId % 3) * .28) % 5.8;
  return phase < 2.5 ? 'TIRED' : phase < 3.1 ? 'BRACING' : 'SURGE';
}

export function fight(state, dt) {
  const fish = species[state.fish.id];
  const rod = rods[state.p.rod];
  state.fightTime += dt;
  state.behavior = behaviorAt(state.fightTime, fish.id);
  const surge = state.behavior === 'SURGE';
  const relativeWeight = state.fish.kg / rod.max;
  const overload = Math.max(0, relativeWeight - 1);

  // Runs add tension even with the reel released. The bracing beat is a warning.
  const pull = surge
    ? .29 + fish.tier * .012 + Math.min(.15, overload * .07)
    : -.07;
  state.tension = clamp(state.tension + dt * (pull + (state.held ? .23 : -.23)), 0, 1);
  state.slack = state.tension < .13
    ? state.slack + dt : Math.max(0, state.slack - dt);

  const safe = state.tension > .22 && state.tension < .79;
  if (state.held && safe) {
    const difficulty = 1 + fish.tier * .14 + relativeWeight * .18 + overload * .35;
    state.progress += dt * (surge ? .025 : .215) * rod.speed / difficulty;
  }

  const crossedTick = frequency =>
    Math.floor(state.fightTime * frequency) !== Math.floor((state.fightTime - dt) * frequency);
  if (state.tension > .86 && crossedTick(5)) state.sound.play('creak');
  if (state.held && crossedTick(9)) state.sound.play('reel');

  if (state.tension >= 1 || state.slack > 2.4) {
    state.phase = 'ready';
    state.held = false;
    state.notify(state.tension >= 1
      ? 'Line snapped! Ease during surges.'
      : 'Gone slack! Keep some tension.');
    state.sound.play('snap');
    return;
  }

  if (state.progress >= 1) {
    recordCatch(state, state.fish);
    state.phase = 'catch';
    state.phaseTime = 0;
    state.held = false;
    state.sound.play('catch');
    state.notify('Landed! ' + state.fish.kg + ' kg · ' + state.fish.value + ' coins in your creel');
  }
}

