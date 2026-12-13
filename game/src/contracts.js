// Day contracts count fish value once, when landed. Selling never double-counts it.
export const quotaFor = day => 900 + (day - 1) * 450;
export const streakBonus = s => Math.min(50, (s.p.streak || 0) * 10);
export const frenzyLeft = s => Math.max(0, (s.frenzyUntil || 0) - s.elapsed);
export function breakStreak(s) { s.p.streak = 0; s.save(); }
export function rewardLanding(s, fish) {
  const bonus = streakBonus(s);
  fish.value = Math.round(fish.value * (1 + bonus / 100));
  fish.streakBonus = bonus;
  s.p.streak = (s.p.streak || 0) + 1;
  s.p.dayValue = (s.p.dayValue || 0) + fish.value;
  if (s.p.streak % 3 === 0) {
    s.frenzyUntil = s.elapsed + 38;
    s.sound.play('catch');
    s.notify('REEF FRENZY! 38 seconds · double bites · rare fish rising');
  }
  if (!s.p.quotaPaid && s.p.dayValue >= quotaFor(s.p.day)) {
    s.p.quotaPaid = true;
    s.p.contractReward = Math.round(quotaFor(s.p.day) / 3);
    s.p.coins += s.p.contractReward;
    s.p.earned += s.p.contractReward;
    s.p.lifetime += s.p.contractReward;
    s.notify('CONTRACT LANDED! +' + s.p.contractReward + ' coins');
  }
}
