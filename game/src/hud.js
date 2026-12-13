// Build the edge overlays from live simulation values, never decorative counters.
import { islands as waters, dayTime, weatherAt } from './islands.js';
import { rods as tackle, describeFish } from './economy.js';
import { species as catalog, tiers as rarities, mutations as finishes } from './species.js';
import { frenzyLeft, streakBonus, quotaFor } from './contracts.js';
import { fightTell as describeMove } from './reel-fight.js';

export function money(amount) { return Number(amount).toLocaleString('en-US'); }
export function button(command, caption, styling = '') {
  return `<button data-action="${command}" class="${styling}">${caption}</button>`;
}

function navigation(session) {
  const book = session.p, seconds = Math.max(0, Math.ceil(360 - session.elapsed));
  return `<header class="topbar">
      <div class="brand">REEFHAUL</div>
      <div class="location panel"><strong>${waters[session.island].name}</strong>
        <small>${dayTime(session.elapsed)} / ${weatherAt(session.elapsed, book.day)} · DAY ${book.day} · ${seconds}s</small></div>
      <div class="stat panel"><b>${money(book.coins)}</b><small>COINS</small></div>
      <div class="stat panel"><b>${book.creel.length}</b><small>IN CREEL</small></div>
      <nav class="top-actions">${button('shop', 'S · SHOP')}${button('index', 'B · INDEX')}
        ${button('mute', session.sound.muted ? '♪ OFF' : '♪ ON')}${button('pause', 'Ⅱ')}</nav>
    </header>`;
}

function expeditionStatus(session) {
  if (session.phase === 'fight') return '';
  const remaining = frenzyLeft(session), target = quotaFor(session.p.day), landed = session.p.dayValue || 0;
  const headline = remaining ? `REEF FRENZY · ${Math.ceil(remaining)}s` : 'BUILD YOUR STREAK';
  const detail = remaining ? '2× BITES · RARE ODDS ↑' : '3 clean catches trigger a frenzy';
  const contractCaption = session.p.quotaPaid
    ? `+${session.p.contractReward} coins awarded`
    : `Land ${money(target)} in fish · reward ${Math.round(target / 3)} coins`;
  return `<aside class="expedition">
      <div class="frenzy ${remaining ? 'live' : ''}"><b>${headline}</b><span>${detail}</span></div>
      <div class="streak">${session.p.streak || 0} STREAK <b>+${streakBonus(session)}% NEXT</b></div>
      <div class="quota ${session.phase === 'catch' ? '' : 'fishing-quota'}">
        <b>${session.p.quotaPaid ? 'CONTRACT WON' : 'DAY CONTRACT'} · ${money(landed)} / ${money(target)}</b>
        <div class="progress"><i style="width:${Math.min(100, landed / target * 100)}%"></i></div>
        <span>${contractCaption}</span></div>
    </aside>`;
}

const guidance = {
  ready: ['Find your next big story.', 'Hold mouse / Space, release in gold to cast.'],
  charge: ['Release in the gold band.', 'A / D picks coral, wreck or weed bed.'],
  flight: ['Watch the landing.', 'Perfect casts reach structure and rarer fish.'],
  wait: ['Tiny dips are a trick.', 'WAIT for the big splash and !'],
  bite: ['BITE! HOOK NOW!', 'Click / Space — one confident press.']
};
function castingHelp(session) {
  const [headline = '', instruction = ''] = guidance[session.phase] || [];
  const meter = session.phase !== 'charge' ? '' :
    `<div class="castbar"><i class="sweet"></i><div class="charge-fill" style="width:${session.charge * 100}%"></div></div>`;
  return `<div class="controls panel"><strong>${headline}</strong><p>${instruction}</p>${meter}
      <div class="keys">${button('left', 'A ←')}${button('right', 'D →')}
        ${button('shop', 'SELL / GEAR')}${button('index', 'FISH LOG')}</div></div>`;
}

function dockReceipt(session) {
  const basketValue = session.p.creel.reduce((total, entry) => total + entry.value, 0);
  return `<div class="ledger panel"><span class="eyebrow">TODAY’S WORTH</span>
      <strong>${money(session.p.earned + basketValue)} coins</strong>
      <p>${money(session.p.earned)} sold + ${money(basketValue)} in creel</p></div>`;
}

function landingReceipt(session) {
  const landing = session.lastCatch, resident = catalog[landing.id], finish = finishes[landing.mutation];
  return `<section class="catchcard panel">
      <div class="tag">✓ IN THE CREEL · ${rarities[resident.tier].name.toUpperCase()} / ${finish.name.toUpperCase()}</div>
      <h2>${describeFish(landing)}</h2>
      <div class="weight">${landing.kg.toFixed(2)} kg <span class="worth">${money(landing.value)} coins</span></div>
    </section>`;
}

function fightBoard(session) {
  const tensionPercent = Math.round(session.tension * 100);
  const staminaPercent = Math.max(0, (1 - session.progress) * 100);
  const advice = session.tension > 0.78 ? 'EASE — too much tension!'
    : session.behavior === 'SURGE' ? 'RELEASE — let it run!'
    : session.behavior === 'BRACING' ? 'BRACING — a surge is coming.' : 'HOLD — bring it closer.';
  return `<section class="fight panel"><span class="eyebrow">LINE TENSION</span>
      <h2>${tensionPercent}% <span class="behavior">${session.behavior}</span></h2>
      <div class="meter"><i class="needle" style="left:${session.tension * 100}%"></i></div>
      <div class="meter-labels"><span>SLACK / REEL</span><span>SAFE</span><span>SNAP / EASE</span></div>
      <p class="tell">${describeMove(session)}</p><p class="steering">${advice} · A / D STEER</p>
      <div class="stamina-label">FISH STAMINA <b>${Math.round(staminaPercent)}%</b></div>
      <div class="stamina"><i style="width:${staminaPercent}%"></i></div></section>`;
}

export function hud(session) {
  const rail = navigation(session);
  if (session.menu) return rail;
  const rod = tackle[session.p.rod];
  const equipment = `<div class="rodhud panel"><span class="eyebrow">YOUR ROD</span>
      <strong>${rod.name}</strong><small>Luck +${rod.luck} · Reel ${rod.speed.toFixed(2)}× · ${rod.max} kg</small></div>`;
  const fighting = session.phase === 'fight', landed = session.phase === 'catch';
  const footer = `<div class="bottom">${fighting || landed ? '' : castingHelp(session)}${fighting ? '' : dockReceipt(session)}</div>`;
  const encounter = fighting ? fightBoard(session) : landed && session.lastCatch ? landingReceipt(session) : '';
  const notification = session.toastTime > 0 && session.toast && !session.shot
    ? `<div class="toast">${session.toast}</div>` : '';
  return rail + equipment + expeditionStatus(session) + footer + encounter + notification;
}
