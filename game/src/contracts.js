// Landing value funds contracts; selling only moves that value out of the basket.
export function quotaFor(dayNumber) { return 900 + 450 * (dayNumber - 1); }
export function streakBonus(session) { return Math.min((session.p.streak || 0) * 10, 50); }
export function frenzyLeft(session) { return Math.max((session.frenzyUntil || 0) - session.elapsed, 0); }
export function breakStreak(session) {
  session.p.streak = 0;
  session.cleanStreak = 0;
  for (const quest of session.dayQuests || []) if (quest.key === 'clean' && !quest.paid) quest.progress = 0;
  session.save();
}

export function rewardLanding(session, landing) {
  const premium = streakBonus(session), accounts = session.p;
  landing.value = Math.round(landing.value * (100 + premium) / 100);
  landing.streakBonus = premium;
  accounts.streak = (accounts.streak || 0) + 1;
  accounts.dayValue = (accounts.dayValue || 0) + landing.value;
  if (accounts.streak % 3 === 0) {
    session.frenzyUntil = session.elapsed + 38;
    session.sound.play('catch');
    session.notify('REEF FRENZY! 38 seconds · double bites · rare fish rising');
  }
  const target = quotaFor(accounts.day);
  if (accounts.quotaPaid || accounts.dayValue < target) return;
  accounts.quotaPaid = true;
  accounts.contractReward = Math.round(target / 3);
  for (const account of ['coins', 'earned', 'lifetime']) accounts[account] += accounts.contractReward;
  session.notify(`CONTRACT LANDED! +${accounts.contractReward} coins`);
}
