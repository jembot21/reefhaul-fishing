// Teaching, pause and day-end panels have no hidden simulation side effects.
import { button as control, money as coins } from './hud.js';
import { quotaFor as dailyTarget } from './contracts.js';

export function startScreen() {
  const lessons = [
    ['01 · CAST', 'Hold, then release in the gold band.', 'A / D aims at coral, wreck or weeds.'],
    ['02 · READ', 'Ignore tiny nibbles. Hook the big splash.', 'Reel when tired. Ease during a surge.'],
    ['03 · GROW', 'Sell your creel, upgrade, sail farther.', 'Fill the register. Find all four secret fish.']
  ];
  return `<section class="start modal panel"><span class="eyebrow">A SUN-SOAKED FISHING EXPEDITION</span>
      <h1>REEFHAUL</h1><p class="intro">Small pier. Ridiculously big possibilities.</p>
      <p class="gold-text">6 islands / 48 fish / 7 tiers / 9 rods</p>
      <div class="steps">${lessons.map(([name, first, second]) => `<p><b>${name}</b> ${first}<br>${second}</p>`).join('')}</div>
      ${control('start', 'LET’S GO FISHING →', 'gold')}
      <p class="tiny muted" style="margin-top:12px">Mouse / Space · S shop · B index · Esc pause<br>6-minute days. Progress saves on this device.</p></section>`;
}
export function pauseScreen() {
  return `<section class="summary modal panel"><span class="eyebrow">A MOMENT IN THE SHADE</span>
      <h2>Lines at rest.</h2><p>Your day and your fish are paused.</p>
      ${control('close', 'BACK TO THE REEF', 'gold')}<br>${control('restart', 'FINISH DAY & START NEXT')}</section>`;
}
export function endScreen(session) {
  const accounts = session.p;
  const contract = accounts.quotaPaid ? `COMPLETE · +${accounts.contractReward} coins` : 'MISSED';
  return `<section class="summary modal panel"><span class="eyebrow">DAY ${accounts.day} / THE DOCK RECEIPT</span>
      <h2>What a haul.</h2><div class="total">${coins(accounts.earned)} coins</div><h3>CONTRACT ${contract}</h3>
      <p>${coins(accounts.dayValue || 0)} / ${dailyTarget(accounts.day)} fish value<br>
        ${accounts.caught} fish landed · ${accounts.casts} casts<br>${Object.keys(accounts.book).length} / 48 species discovered<br>
        Creel sold automatically. Your coins and gear are safe.</p>${control('restart', `SAIL INTO DAY ${accounts.day + 1} →`, 'gold')}</section>`;
}
