// An inspectable basket keeps species, weight, finish and value attached together.
import { describeFish as landingName } from './economy.js';
import { species as residents, tiers as rarities, mutations as finishes } from './species.js';
import { button as control, money as coins } from './hud.js';

export function creelScreen(session) {
  const basket = session.p.creel;
  const totals = basket.reduce((sum, landing) => ({ kg: sum.kg + landing.kg, coins: sum.coins + landing.value }), { kg: 0, coins: 0 });
  const entries = basket.map(landing => {
    const rarity = rarities[residents[landing.id].tier];
    return `<div class="creel-row" style="border-left-color:${rarity.color}">
        <strong>${landingName(landing)}</strong><span>${rarity.name} / ${finishes[landing.mutation].multiplier}×</span>
        <b>${landing.kg.toFixed(2)} kg</b><b class="gold-text">${coins(landing.value)} c</b></div>`;
  }).join('');
  return `<section class="modal panel"><div class="modal-header">
      <div><h2>Your haul · ${basket.length} fish</h2><p>${totals.kg.toFixed(2)} kg / ${coins(totals.coins)} coins waiting at the dock</p></div>
      ${control('shop', 'BACK TO SHOP')}</div>
      <div class="creel-list">${entries || '<h3>Nothing yet. The reef is waiting.</h3>'}</div>
      <div class="shop-footer">${control('sell', `SELL ALL · ${coins(totals.coins)} c`, 'gold')}${control('close', 'BACK TO WATER')}</div></section>`;
}
