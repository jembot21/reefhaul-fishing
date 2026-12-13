import { describeFish } from './economy.js';
import { species, tiers, mutations } from './species.js';
import { button, money } from './hud.js';

export function creelScreen(state) {
  const total = state.p.creel.reduce((sum, fish) => sum + fish.value, 0);
  const weight = state.p.creel.reduce((sum, fish) => sum + fish.kg, 0);
  return `<section class="modal panel">
    <div class="modal-header">
      <div><h2>Your haul · ${state.p.creel.length} fish</h2><p>${weight.toFixed(2)} kg / ${money(total)} coins waiting at the dock</p></div>
      ${button('shop', 'BACK TO SHOP')}
    </div>
    <div class="creel-list">${state.p.creel.length ? state.p.creel.map(fish => `
      <div class="creel-row" style="border-left-color:${tiers[species[fish.id].tier].color}">
        <strong>${describeFish(fish)}</strong>
        <span>${tiers[species[fish.id].tier].name} / ${mutations[fish.mutation].multiplier}×</span>
        <b>${fish.kg.toFixed(2)} kg</b><b class="gold-text">${money(fish.value)} c</b>
      </div>`).join('') : '<h3>Nothing yet. The reef is waiting.</h3>'}</div>
    <div class="shop-footer">${button('sell', 'SELL ALL · ' + money(total) + ' c', 'gold')}${button('close', 'BACK TO WATER')}</div>
  </section>`;
}

