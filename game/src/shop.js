import { rods, baits } from './economy.js';
import { islands } from './islands.js';
import { button, money } from './hud.js';

function rodRow(progress, rod, index) {
  const equipped = progress.rod === index;
  const price = equipped ? 'EQUIPPED' : progress.owned.includes(index) ? 'EQUIP' : money(rod.price) + ' c';
  return `<button data-action="rod:${index}" class="rodrow ${equipped ? 'active' : ''}">
    <span class="name">${index + 1}. ${rod.name}</span>
    <span class="stats">L${rod.luck} / ${rod.speed.toFixed(2)}× / ${rod.max}kg</span>
    <span class="price">${price}</span>
  </button>`;
}

function islandButton(state, island, index) {
  const unlocked = state.p.unlocked.includes(index);
  return `<button data-action="island:${index}" class="island ${state.island === index ? 'selected' : ''}">
    <span class="map-number">${index + 1}</span>
    <svg viewBox="0 0 110 44" aria-hidden="true">
      <ellipse cx="55" cy="35" rx="44" ry="7" fill="${island.sand}"/>
      <path d="M16 33 Q25 19 35 27 L48 ${10 + index % 3 * 4} L61 22 Q79 9 96 34 Z" fill="${island.rock}"/>
      <path d="M53 29 Q58 16 54 8 M54 8 Q42 0 37 10 M54 8 Q66 0 74 10" fill="none" stroke="#92d7a7" stroke-width="4"/>
    </svg>
    <b>${island.name}</b><small>${island.feature}</small>
    <div class="price">${unlocked ? 'SAIL · KEY ' + (index + 1) : 'LOCKED · ' + money(island.price) + ' c'}</div>
  </button>`;
}

export function shopScreen(state) {
  const progress = state.p;
  const value = progress.creel.reduce((sum, fish) => sum + fish.value, 0);
  return `<section class="modal panel">
    <div class="modal-header">
      <div><h2>TACKLE SHACK <span class="gold-text">${money(progress.coins)} c</span></h2><p class="shop-headline">${progress.unlocked.length} / 6 ISLANDS UNLOCKED · 9 RODS</p></div>
      ${button('close', 'BACK TO WATER ×')}
    </div>
    <div class="shop-columns">
      <div>
        <div class="eyebrow" style="margin-bottom:9px">9 RODS · LUCK / REEL SPEED / KG</div>
        <div class="rodrows">${rods.map((rod, index) => rodRow(progress, rod, index)).join('')}</div>
        <p class="tiny muted" style="margin-top:9px">L = luck · × = reel speed · kg = comfortable weight limit<br>
        Higher rods reach deeper water, charge slower, and tame bigger fish.</p>
      </div>
      <div>
        <div class="eyebrow" style="margin-bottom:9px">THE VOYAGE MAP · 6 ISLANDS / 48 FISH</div>
        <div class="voyage-map">
          <svg class="route" viewBox="0 0 540 228" preserveAspectRatio="none" aria-hidden="true">
            <path d="M80 47 H450 Q535 47 535 115 Q535 165 450 165 H80" fill="none" stroke="#b9ded9" stroke-width="2" stroke-dasharray="5 8"/>
          </svg>
          <div class="islandgrid">${islands.map((island, index) => islandButton(state, island, index)).join('')}</div>
        </div>
        <div class="baitrow">${baits.map((bait, index) => button('bait:' + index,
          bait.name + '<small>' + bait.bonus + '</small><small>' +
          (progress.bait === index ? 'EQUIPPED' : bait.price + ' c') + '</small>',
          progress.bait === index ? 'selected' : '')).join('')}</div>
        <p class="tiny muted" style="margin-top:10px">Reusable lures. Structure, time and weather bonuses stack.</p>
        <div class="shop-footer">
          ${button('sell', 'SELL ALL · ' + money(value) + ' c', 'gold')}
          <div><strong>${money(progress.coins)} coins</strong><p class="tiny muted">${progress.creel.length} fish in creel</p></div>
          ${button('creel', 'VIEW HAUL')}
        </div>
      </div>
    </div>
  </section>`;
}

