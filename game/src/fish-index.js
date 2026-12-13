// The register reads discovery records; silhouettes and hints do not grant catches.
import { species as residents, tiers as rarities } from './species.js';
import { islands as destinations } from './islands.js';
import { drawFish as paintResident } from './render-fish.js';
import { button as control, money as coins } from './hud.js';

function residentCard(session, resident) {
  const discovery = session.p.book[resident.id];
  const hint = resident.tier === 6 ? `${resident.time} + ${resident.weather}` : destinations[resident.island].name;
  const caption = discovery ? `${discovery.count} caught · ${discovery.best.toFixed(2)} kg` : hint;
  const mystery = resident.tier === 6 && !discovery ? '? ' : '';
  return `<div style="--rarity:${rarities[resident.tier].color}" class="fishcard ${discovery ? '' : 'unknown'}"
      title="${destinations[resident.island].name} · ${resident.time} · ${resident.weather}">
      <canvas width="124" height="58" data-fish="${resident.id}"></canvas>
      <strong>${mystery}${resident.name}</strong><small>${caption}</small></div>`;
}

export function indexScreen(session) {
  const discovered = Object.keys(session.p.book).length;
  const legend = rarities.map(rarity => `<span style="color:${rarity.color}">● ${rarity.name}</span>`).join('');
  return `<section class="modal panel"><div class="modal-header">
      <div><h2>The Reef Register <span class="gold-text">${discovered} / 48</span></h2>
        <p>SPECIES DISCOVERED · 7 RARITY TIERS</p></div>${control('close', 'BACK TO WATER ×')}</div>
      <div class="rarity-key">${legend}</div>
      <div class="book-grid">${residents.map(resident => residentCard(session, resident)).join('')}</div>
      <footer class="book-footer"><div><span class="eyebrow">DAY ${session.p.day} · SOLD</span><br>
        <strong>${coins(session.p.earned)} coins</strong></div>
        <div><span class="eyebrow">ALL DAYS</span><br><strong>${coins(session.p.lifetime)} coins</strong></div>
        <p>SECRET WATER: Skyvault waits at Kitebreak in Night + Breeze.
          The Blush Below: Bloomglass, Night + Calm. Crown of Salt: Caldera, Dusk + Breeze.
          Last Meridian: Caldera, Night + Rain. Perfect casts only.</p></footer></section>`;
}

export function paintIndex(interfaceRoot, session) {
  for (const canvas of interfaceRoot.querySelectorAll('[data-fish]')) {
    const resident = residents[Number(canvas.dataset.fish)];
    paintResident(canvas.getContext('2d'), resident, 65, 29, 76, 0, 0, session.p.book[resident.id] ? false : 'index');
  }
}
