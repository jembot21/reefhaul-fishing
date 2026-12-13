import { islands, dayTime, weatherAt } from './islands.js';
import { rods, baits, describeFish } from './economy.js';
import { species, tiers, mutations } from './species.js';
import { frenzyLeft, streakBonus, quotaFor } from './contracts.js';
import { fightTell } from './reel-fight.js';

function expedition(s) {
  if(s.phase==='fight')return '';
  const left=frenzyLeft(s),quota=quotaFor(s.p.day),value=s.p.dayValue||0;
  return `<aside class="expedition"><div class="frenzy ${left?'live':''}"><b>${left?'REEF FRENZY · '+Math.ceil(left)+'s':'BUILD YOUR STREAK'}</b><span>${left?'2× BITES · RARE ODDS ↑':'3 clean catches trigger a frenzy'}</span></div><div class="streak">${s.p.streak||0} STREAK <b>+${streakBonus(s)}% NEXT</b></div><div class="quota ${s.phase==='catch'?'':'fishing-quota'}"><b>${s.p.quotaPaid?'CONTRACT WON':'DAY CONTRACT'} · ${money(value)} / ${money(quota)}</b><div class="progress"><i style="width:${Math.min(100,value/quota*100)}%"></i></div><span>${s.p.quotaPaid?'+'+s.p.contractReward+' coins awarded':'Land '+money(quota)+' in fish · reward '+Math.round(quota/3)+' coins'}</span></div></aside>`;
}

export const money = value => value.toLocaleString('en-US');
export const button = (action, label, className = '') =>
  `<button class="${className}" data-action="${action}">${label}</button>`;

const prompts = {
  ready: ['Find your next big story.', 'Hold mouse / Space, release in gold to cast.'],
  charge: ['Release in the gold band.', 'A / D picks coral, wreck or weed bed.'],
  flight: ['Watch the landing.', 'Perfect casts reach structure and rarer fish.'],
  wait: ['Tiny dips are a trick.', 'WAIT for the big splash and !'],
  bite: ['BITE! HOOK NOW!', 'Click / Space — one confident press.'],
  catch: ['That’s a keeper!', 'Click / Space to cast again. S to sell.'],
  fight: ['Read the fish.', 'Hold to reel. Keep tension in green.']
};

function header(state) {
  const progress = state.p;
  return `<header class="topbar">
    <div class="brand">REEFHAUL</div>
    <div class="panel location"><strong>${islands[state.island].name}</strong>
      <small>${dayTime(state.elapsed)} / ${weatherAt(state.elapsed, progress.day)} · DAY ${progress.day} · ${Math.max(0, Math.ceil(360 - state.elapsed))}s</small>
    </div>
    <div class="panel stat"><b>${money(progress.coins)}</b><small>COINS</small></div>
    <div class="panel stat"><b>${progress.creel.length}</b><small>IN CREEL</small></div>
    <nav class="top-actions">
      ${button('shop', 'S · SHOP')}${button('index', 'B · INDEX')}
      ${button('mute', state.sound.muted ? '♪ OFF' : '♪ ON')}${button('pause', 'Ⅱ')}
    </nav>
  </header>`;
}

function rodHud(state) {
  const rod = rods[state.p.rod];
  return `<div class="rodhud panel">
    <span class="eyebrow">YOUR ROD</span><strong>${rod.name}</strong>
    <small>Luck +${rod.luck} · Reel ${rod.speed.toFixed(2)}× · ${rod.max} kg</small>
    <small>Cast ${rod.cast.toFixed(2)}× · ${state.distance || 28} m · ${baits[state.p.bait].name}</small>
  </div>`;
}

function controls(state) {
  const prompt = prompts[state.phase] || ['', ''];
  const charge = state.phase === 'charge' ? `
    <div class="castbar"><i class="sweet"></i>
      <div class="charge-fill" style="width:${state.charge * 100}%"></div>
    </div>` : '';
  return `<div class="controls panel"><strong>${prompt[0]}</strong><p>${prompt[1]}</p>
    ${charge}<div class="keys">
      ${button('left', 'A ←')}${button('right', 'D →')}
      ${button('shop', 'SELL / GEAR')}${button('index', 'FISH LOG')}
    </div>
  </div>`;
}

function ledger(state) {
  const creel = state.p.creel.reduce((sum, fish) => sum + fish.value, 0);
  return `<div class="ledger panel">
    <span class="eyebrow">TODAY’S WORTH</span><strong>${money(state.p.earned + creel)} coins</strong>
    <p>${money(state.p.earned)} sold + ${money(creel)} in creel</p>
  </div>`;
}

function catchCard(state) {
  const catchInfo = state.lastCatch;
  const fish = species[catchInfo.id];
  const mutation = mutations[catchInfo.mutation];
  return `<section class="catchcard panel">
    <div class="tag">✓ IN THE CREEL · ${tiers[fish.tier].name.toUpperCase()} / ${mutation.name.toUpperCase()}</div>
    <h2>${describeFish(catchInfo)}</h2>
    <div class="weight">${catchInfo.kg.toFixed(2)} kg
      <span class="worth">${money(catchInfo.value)} coins</span>
    </div>
  </section>`;
}

function fightHud(state) {
  const advice = state.tension > .78 ? 'EASE — too much tension!'
    : state.behavior === 'SURGE' ? 'RELEASE — let it run!'
    : state.behavior === 'BRACING' ? 'BRACING — a surge is coming.'
    : 'HOLD — bring it closer.';
  return `<section class="fight panel">
    <span class="eyebrow">LINE TENSION</span>
    <h2>${Math.round(state.tension * 100)}% <span class="behavior">${state.behavior}</span></h2>
    <div class="meter"><i class="needle" style="left:${state.tension * 100}%"></i></div>
    <div class="meter-labels"><span>SLACK / REEL</span><span>SAFE</span><span>SNAP / EASE</span></div>
    <p class="tell">${fightTell(state)}</p><p class="steering">${advice} · A / D STEER</p>
    <div class="progress"><i style="width:${Math.min(100, state.progress * 100)}%"></i></div>
    <div class="stamina-label">FISH STAMINA <b>${Math.max(0,Math.round((1-state.progress)*100))}%</b></div><div class="stamina"><i style="width:${Math.max(0,(1-state.progress)*100)}%"></i></div>
  </section>`;
}

export function hud(state) {
  if (state.menu) return header(state);
  const catchBanner = state.phase === 'catch' && state.lastCatch ? catchCard(state) : '';
  const fight = state.phase === 'fight' ? fightHud(state) : '';
  const receipt = state.phase === 'fight' ? '' : ledger(state);
  const toast = state.toast && state.toastTime > 0 && !state.shot
    ? `<div class="toast">${state.toast}</div>` : '';
  return header(state) + rodHud(state) + expedition(state) +
    `<div class="bottom">${['fight','catch'].includes(state.phase)?'':controls(state)}${receipt}</div>` +
    catchBanner + fight + toast;
}

