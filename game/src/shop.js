// Present gear and routes; purchasing logic stays in the economy module.
import { rods as tackle, baits as lures } from './economy.js';
import { islands as destinations } from './islands.js';
import { button as control, money as coins } from './hud.js';

function tackleButton(accounts, rod, identifier) {
  const equipped = accounts.rod === identifier;
  const caption = equipped ? 'EQUIPPED' : accounts.owned.includes(identifier) ? 'EQUIP' : `${coins(rod.price)} c`;
  return `<button class="rodrow ${equipped ? 'active' : ''}" data-action="rod:${identifier}">
      <span class="name">${identifier + 1}. ${rod.name}</span>
      <span class="stats">L${rod.luck} / ${rod.speed.toFixed(2)}× / ${rod.max}kg</span>
      <span class="price">${caption}</span></button>`;
}

function destinationButton(session, destination, identifier) {
  const owned = session.p.unlocked.includes(identifier);
  const fare = owned ? `SAIL · KEY ${identifier + 1}` : `LOCKED · ${coins(destination.price)} c`;
  return `<button class="island ${session.island === identifier ? 'selected' : ''}" data-action="island:${identifier}">
      <span class="map-number">${identifier + 1}</span>
      <svg aria-hidden="true" viewBox="0 0 110 44">
        <ellipse fill="${destination.sand}" cx="55" cy="35" rx="44" ry="7"/>
        <path fill="${destination.rock}" d="M16 33 Q25 19 35 27 L48 ${10 + identifier % 3 * 4} L61 22 Q79 9 96 34 Z"/>
        <path stroke-width="4" stroke="#92d7a7" fill="none" d="M53 29 Q58 16 54 8 M54 8 Q42 0 37 10 M54 8 Q66 0 74 10"/>
      </svg><b>${destination.name}</b><div class="price">${fare}</div></button>`;
}

function lureButtons(accounts) {
  return lures.map((lure, identifier) => {
    const selected = accounts.bait === identifier;
    const caption = `${lure.name}<small>${lure.bonus}</small><small>${selected ? 'EQUIPPED' : `${lure.price} c`}</small>`;
    return control(`bait:${identifier}`, caption, selected ? 'selected' : '');
  }).join('');
}

export function shopScreen(session) {
  const accounts = session.p, basketValue = accounts.creel.reduce((sum, landing) => sum + landing.value, 0);
  return `<section class="modal panel"><div class="modal-header">
      <div><h2>TACKLE SHACK <span class="gold-text">${coins(accounts.coins)} c</span></h2>
        <p class="shop-headline">${accounts.unlocked.length} / 6 ISLANDS UNLOCKED · 9 RODS</p></div>
      ${control('close', 'BACK TO WATER ×')}</div>
      <div class="shop-columns"><div>
        <div style="margin-bottom:9px" class="eyebrow">9 RODS · LUCK / REEL SPEED / KG</div>
        <div class="rodrows">${tackle.map((rod, identifier) => tackleButton(accounts, rod, identifier)).join('')}</div>
      </div><div>
        <div style="margin-bottom:9px" class="eyebrow">THE VOYAGE MAP · 6 ISLANDS / 48 FISH</div>
        <div class="voyage-map"><svg aria-hidden="true" class="route" viewBox="0 0 540 228" preserveAspectRatio="none">
          <path stroke-dasharray="5 8" stroke-width="2" stroke="#b9ded9" fill="none" d="M80 47 H450 Q535 47 535 115 Q535 165 450 165 H80"/>
        </svg><div class="islandgrid">${destinations.map((destination, identifier) => destinationButton(session, destination, identifier)).join('')}</div></div>
        <div class="baitrow">${lureButtons(accounts)}</div>
        <div class="shop-footer">${control('sell', `SELL ALL · ${coins(basketValue)} c`, 'gold')}
          <div><strong>${coins(accounts.coins)} coins</strong></div>${control('creel', 'VIEW HAUL')}</div>
      </div></div></section>`;
}
