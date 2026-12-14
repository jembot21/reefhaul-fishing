// Daily competition and checklist share the expedition clock and landing events.
const rivals = [
  { name: 'Nara', first: 34, interval: 47, purse: 520 },
  { name: 'Tavi', first: 41, interval: 53, purse: 430 },
  { name: 'Koa', first: 38, interval: 49, purse: 480 }
];
const catchNames = ['Blue tang', 'Coral trout', 'Spotted drum', 'Moon snapper', 'Reef jack'];
const goals = [
  { key: 'fill', name: 'Fill the creel', target: 8, reward: 180 },
  { key: 'clean', name: 'Clean hands', target: 4, reward: 140 },
  { key: 'rare', name: 'Rare company', target: 3, reward: 240 }
];

export function resetDay(session) {
  const rival = rivals[(session.p.day - 1) % rivals.length];
  session.dayRace = { rival: rival.name, purse: rival.purse, catches: 0, coins: 0, next: rival.first, last: 'Waiting on a bite' };
  session.dayQuests = goals.map(goal => ({ ...goal, progress: 0, paid: false }));
  session.cleanStreak = 0;
}

export function advanceRival(session) {
  if (!session.dayRace) resetDay(session);
  const race = session.dayRace;
  while (session.elapsed >= race.next) {
    race.catches += 1;
    const value = 86 + ((race.catches * 71 + session.p.day * 29) % 175);
    race.coins += value;
    race.last = catchNames[(race.catches + session.p.day) % catchNames.length];
    race.next += 39 + ((race.catches * 13 + session.p.day * 7) % 23);
  }
}

export function questLanding(session, fish) {
  if (!session.dayQuests) resetDay(session);
  for (const quest of session.dayQuests) {
    if (quest.paid || quest.progress >= quest.target) continue;
    if (quest.key === 'rare' && fish.tier < 3) continue;
    if (quest.key === 'clean' && (session.cleanStreak || 0) < 1) continue;
    quest.progress += 1;
    if (quest.progress === quest.target) {
      quest.paid = true;
      session.p.coins += quest.reward;
      session.p.earned += quest.reward;
      session.p.lifetime += quest.reward;
      session.notify(`${quest.name} complete · +${quest.reward} coins`);
    }
  }
  session.save();
}

export function racePurse(session) {
  if (!session.dayRace) resetDay(session);
  if (session.dayRace.settled) return 0;
  session.dayRace.settled = true;
  const yours = session.p.earned + session.p.creel.reduce((sum, fish) => sum + fish.value, 0);
  if (yours <= session.dayRace.coins) return 0;
  session.p.coins += session.dayRace.purse;
  session.p.earned += session.dayRace.purse;
  session.p.lifetime += session.dayRace.purse;
  session.save();
  return session.dayRace.purse;
}

export function dayTotal(session) {
  return session.p.earned + session.p.creel.reduce((sum, fish) => sum + fish.value, 0);
}
