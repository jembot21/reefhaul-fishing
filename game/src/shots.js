// Fixed exhibitions use the real landing path and explicitly suppress persistence.
import { initialProgress as freshProgress, recordCatch as registerLanding } from './economy.js';
import { species as residents } from './species.js';
import { reefKing } from './boss.js';
import { advanceRival, resetDay } from './day-race.js';

export function stage(session, sceneName) {
  Object.assign(session, {
    shot: sceneName, p: freshProgress(), menu: null, elapsed: 139,
    phase: 'catch', island: 0, target: { x: 815, y: 336 }, tension: 0.65, progress: 0.64
  });
  Object.assign(session.p, { coins: 2480, rod: 2, owned: [0, 1, 2], unlocked: [0, 1, 2], earned: 1860, lifetime: 12480 });
  const knownResidents = [0, 1, 2, 3, 4, 5, 8, 10, 11, 12, 16, 17, 18, 19, 20, 21, 24, 25, 26, 28, 32, 33, 34, 35, 40, 41];
  knownResidents.forEach((identifier, ordinal) => {
    const resident = residents[identifier];
    registerLanding(session, {
      id: identifier, kg: Number((resident.min + 0.73 * (resident.max - resident.min)).toFixed(2)),
      mutation: 0, value: 80 + ordinal * 7
    });
  });
  session.p.creel = session.p.creel.slice(0, 5);
  registerLanding(session, { id: 6, kg: 5.84, mutation: 1, value: 529 });
  Object.assign(session.p, {
    coins: 2480, earned: 1860, streak: 4, quotaPaid: true,
    contractReward: 300, lifetime: 12480, caught: session.p.creel.length + 8
  });
  session.p.dayValue = session.p.earned - 300 + session.p.creel.reduce((sum, entry) => sum + entry.value, 0);
  session.p.day = 4;
  session.frenzyUntil = session.elapsed + 27;
  if (sceneName === 'fight') {
    Object.assign(session, {
    island: 3, elapsed: 225, frenzyUntil: 252, phase: 'fight', behavior: 'SURGE',
      fish: { ...reefKing }, tension: 0.66, target: { x: 565, y: 345 }, bossProgress: 1.38,
      bossPhase: 2, progress: 1.38, underwaterX: 152, depth: 17
    });
  }
  if (sceneName === 'cover') {
    Object.assign(session, {
      island: 0, elapsed: 225, phase: 'fight', behavior: 'SURGE', fish: { ...reefKing },
      tension: 0.67, target: { x: 565, y: 345 }, bossProgress: 1.38,
      bossPhase: 2, progress: 1.38, underwaterX: 152, depth: 17, frenzyUntil: 252
    });
  }
  resetDay(session);
  advanceRival(session);
  if (session.dayQuests) {
    session.dayQuests[0].progress = 6;
    session.dayQuests[1].progress = 4; session.dayQuests[1].paid = true;
    session.dayQuests[2].progress = 2;
  }
  if (['shop', 'index'].includes(sceneName)) session.menu = sceneName;
}
