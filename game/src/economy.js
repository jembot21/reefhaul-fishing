// Permanent gear and routes, plus the single transaction path for landed fish.
import { species as residents, mutations as finishes } from './species.js';
import { islands as routes } from './islands.js';
import { rewardLanding as applyContract } from './contracts.js';
import { questLanding } from './day-race.js';

// Columns: name, supported kg, price, retrieval, luck, reach, charge cadence.
const tackleRows = [
  ['Bamboo Buddy', 5, 0, 1, 0, 1, 1],
  ['Citrus Whip', 8, 90, 1.12, 8, 1.08, 0.96],
  ['Reef Runner', 12, 260, 1.25, 15, 1.18, 0.91],
  ['Copper Flex', 18, 600, 1.4, 23, 1.28, 0.86],
  ['Kiteweaver', 25, 1400, 1.55, 32, 1.4, 0.81],
  ['Petalspine', 32, 3000, 1.72, 43, 1.52, 0.76],
  ['Squall Singer', 40, 6500, 1.9, 55, 1.64, 0.71],
  ['Sunvault', 50, 12000, 2.15, 70, 1.8, 0.66],
  ['Meridian Master', 65, 22000, 2.45, 90, 2, 0.6]
];
export const rods = tackleRows.map(([name, max, price, speed, luck, cast, charge]) => ({ name, max, price, speed, luck, cast, charge }));
export const baits = [
  { habitat: null, name: 'Shellcrumb', bonus: 'Balanced • free', price: 0 },
  { habitat: 'Coral head', name: 'Coral Candy', bonus: '3× coral species', price: 15 },
  { habitat: 'Wreck', name: 'Rust Grub', bonus: '3× wreck species', price: 15 },
  { habitat: 'Weed bed', name: 'Kelp Twist', bonus: '3× weed species', price: 15 }
];

export function initialProgress() {
  return {
    rod: 0, bait: 0, coins: 0, owned: [0], unlocked: [0], book: {}, creel: [],
    day: 1, earned: 0, lifetime: 0, caught: 0, casts: 0,
    streak: 0, dayValue: 0, quotaPaid: false, contractReward: 0
  };
}

export function recordCatch(session, landing) {
  if (landing.boss) landing.value = Math.round(landing.value * 1.8);
  applyContract(session, landing);
  landing.tier = residents[landing.id].tier;
  session.p.creel.push({ ...landing });
  const previous = session.p.book[landing.id] || { count: 0, best: 0 };
  session.p.book[landing.id] = { count: previous.count + 1, best: Math.max(previous.best, landing.kg) };
  session.p.caught += 1;
  session.cleanStreak = (session.cleanStreak || 0) + 1;
  session.lastCatch = landing;
  questLanding(session, landing);
  session.save();
}

export function sell(session) {
  const revenue = session.p.creel.reduce((sum, landing) => sum + landing.value, 0);
  for (const account of ['coins', 'earned', 'lifetime']) session.p[account] += revenue;
  session.p.creel.length = 0;
  session.sound.play('coin');
  session.notify(revenue ? `Sold the haul · +${revenue} coins` : 'Empty creel. Go fishing!');
  session.save();
  return revenue;
}

export function buyRod(session, index) {
  const purchase = rods[index];
  if (!purchase) return false;
  if (!session.p.owned.includes(index)) {
    if (session.p.coins < purchase.price) {
      session.notify(`Need ${purchase.price - session.p.coins} more coins`); return false;
    }
    session.p.coins -= purchase.price;
    session.p.owned.push(index); session.sound.play('coin');
  }
  session.p.rod = index; session.save(); return true;
}

export function buyBait(session, index) {
  const purchase = baits[index];
  if (!purchase || session.p.bait === index) return false;
  if (session.p.coins < purchase.price) { session.notify('Not enough coins'); return false; }
  session.p.coins -= purchase.price; session.p.bait = index;
  session.save(); return true;
}

export function travel(session, destination) {
  const route = routes[destination];
  if (!route) return false;
  if (!session.p.unlocked.includes(destination)) {
    if (session.p.coins < route.price) { session.notify(`Need ${route.price} coins to sail here`); return false; }
    session.p.coins -= route.price; session.p.unlocked.push(destination);
  }
  Object.assign(session, { island: destination, phase: 'ready', menu: null, held: false, steer: 0 });
  session.fish = null;
  session.notify(`Arrived at ${route.name}`); session.save(); return true;
}

export function describeFish(landing) {
  if (landing.boss) return 'OLD PAPAYA · THE REEF KING';
  const prefix = landing.mutation ? `${finishes[landing.mutation].name} ` : '';
  return prefix + residents[landing.id].name;
}
