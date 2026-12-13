import { species, tiers } from './species.js';
import { islands } from './islands.js';
import { drawFish } from './render-fish.js';
import { button, money } from './hud.js';

function speciesCard(state, fish) {
  const caught = state.p.book[fish.id];
  const detail = caught
    ? caught.count + ' caught · ' + caught.best.toFixed(2) + ' kg'
    : fish.tier === 6 ? fish.time + ' + ' + fish.weather : islands[fish.island].name;
  return `<div class="fishcard ${caught ? '' : 'unknown'}" style="--rarity:${tiers[fish.tier].color}"
    title="${islands[fish.island].name} · ${fish.time} · ${fish.weather}">
    <canvas data-fish="${fish.id}" width="124" height="58"></canvas>
    <strong>${fish.tier === 6 && !caught ? '? ' : ''}${fish.name}</strong>
    <small>${detail}</small>
  </div>`;
}

export function indexScreen(state) {
  const count = Object.keys(state.p.book).length;
  return `<section class="modal panel">
    <div class="modal-header">
      <div><h2>The Reef Register <span class="gold-text">${count} / 48</span></h2>
      <p>Six waters. Forty-eight originals. Every silhouette has a story.</p></div>
      ${button('close', 'BACK TO WATER ×')}
    </div>
    <div class="rarity-key">${tiers.map(tier =>
      '<span style="color:' + tier.color + '">● ' + tier.name + '</span>').join('')}
    </div>
    <div class="book-grid">${species.map(fish => speciesCard(state, fish)).join('')}</div>
    <footer class="book-footer">
      <div><span class="eyebrow">DAY ${state.p.day} · SOLD</span><br>
        <strong>${money(state.p.earned)} coins</strong></div>
      <div><span class="eyebrow">ALL DAYS</span><br>
        <strong>${money(state.p.lifetime)} coins</strong></div>
      <p>SECRET WATER: Skyvault waits at Kitebreak in Night + Breeze.
        The Blush Below: Bloomglass, Night + Calm. Crown of Salt: Caldera, Dusk + Breeze.
        Last Meridian: Caldera, Night + Rain. Perfect casts only.</p>
    </footer>
  </section>`;
}

export function paintIndex(root, state) {
  root.querySelectorAll('[data-fish]').forEach(canvas => {
    const fish = species[+canvas.dataset.fish];
    drawFish(canvas.getContext('2d'), fish, 65, 29, 76, 0, 0,
      state.p.book[fish.id] ? false : 'index');
  });
}

