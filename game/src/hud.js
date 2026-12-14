// Build the edge overlays from live simulation values, never decorative counters.
import { islands as waters, dayTime, weatherAt } from './islands.js';
import { rods as tackle, describeFish } from './economy.js';
import { species as catalog, tiers as rarities, mutations as finishes } from './species.js';
import { frenzyLeft, streakBonus, quotaFor } from './contracts.js';
import { fightTell as describeMove } from './reel-fight.js';
import { dayTotal } from './day-race.js';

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
  if (session.phase === 'fight' && !session.fish?.boss) return '';
  const remaining = frenzyLeft(session), target = quotaFor(session.p.day), landed = session.p.dayValue || 0;
  const headline = remaining ? `REEF FRENZY · ${Math.ceil(remaining)}s` : 'BUILD YOUR STREAK';
  const detail = remaining ? '2× BITES · RARE ODDS ↑' : '3 clean catches trigger a frenzy';
  const contractCaption = session.p.quotaPaid
    ? `+${session.p.contractReward} coins awarded`
    : `Land ${money(target)} in fish · reward ${Math.round(target / 3)} coins`;
  return `<aside class="expedition ${session.fish?.boss ? 'boss-expedition' : ''}">
      <div class="frenzy ${remaining ? 'live' : ''}"><b>${headline}</b><span>${detail}</span></div>
      <div class="streak">${session.p.streak || 0} STREAK <b>+${streakBonus(session)}% NEXT</b></div>
      <div class="quota ${session.phase === 'catch' ? '' : 'fishing-quota'}">
        <b>${session.p.quotaPaid ? 'CONTRACT WON' : 'DAY CONTRACT'} · ${money(landed)} / ${money(target)}</b>
        <div class="progress"><i style="width:${Math.min(100, landed / target * 100)}%"></i></div>
        <span>${contractCaption}</span></div>
    </aside>`;
}

function dailyPanels(session) {
  if (session.phase !== 'fight' || !session.fish?.boss) return '';
  const race = session.dayRace, quests = session.dayQuests || [];
  const yours = dayTotal(session), rival = race?.coins || 0;
  const ceiling = Math.max(1, yours, rival);
  return `<aside class="daily-panels">
      <section class="race-panel panel">
        <span class="eyebrow">SAME-DAY RACE</span><h3>YOU <i>VS</i> ${race?.rival || 'NARA'}</h3>
        <div class="race-row"><b>${money(yours)}</b><span>YOU</span><i style="width:${Math.max(4, yours / ceiling * 100)}%"></i></div>
        <div class="race-row rival"><b>${money(rival)}</b><span>${race?.rival || 'NARA'}</span><i style="width:${Math.max(4, rival / ceiling * 100)}%"></i></div>
        <p>LAST HAUL · ${race?.last || 'No catch yet'} <b>WIN ${race?.purse || 520}</b></p>
      </section>
      <section class="quest-panel panel"><span class="eyebrow">TODAY’S QUESTS</span>
        ${quests.map(quest => `<div class="quest"><span>${quest.paid ? '✓' : '○'} ${quest.name}</span><b>${quest.progress}/${quest.target}</b><small>+${quest.reward}</small></div>`).join('')}
      </section>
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
  return `<div class="ledger panel ${session.fish?.boss ? 'boss-ledger' : ''}"><span class="eyebrow">TODAY’S WORTH</span>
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
  const boss = Boolean(session.fish?.boss && session.phase === 'fight');
  const stamina = boss ? Math.max(0, (3 - session.bossProgress) / 3 * 100) : staminaPercent;
  const phase = boss ? Math.min(3, session.bossPhase) : 0;
  const stageName = boss ? `PHASE ${['I', 'II', 'III'][phase - 1]}` : session.behavior;
  const advice = session.tension > 0.78 ? 'EASE — too much tension!'
    : session.behavior === 'SURGE' ? 'RELEASE — let it run!'
    : session.behavior === 'BRACING' ? 'BRACING — a surge is coming.' : 'HOLD — bring it closer.';
  return `<section class="fight panel ${boss ? 'boss-fight' : ''}">
      ${boss ? `<span class="boss-name">OLD PAPAYA · THE REEF KING</span><div class="boss-health"><i style="width:${stamina}%"></i>${[1, 2].map(mark => `<b style="left:${100 - mark / 3 * 100}%">${mark + 1}</b>`).join('')}</div><div class="boss-phase">${stageName} <span>SURGES INTENSIFY</span></div>` : '<span class="eyebrow">LINE TENSION</span>'}
      <h2>${tensionPercent}% <span class="behavior">${boss ? stageName : session.behavior}</span></h2>
      <div class="meter"><i class="needle" style="left:${session.tension * 100}%"></i></div>
      <div class="meter-labels"><span>SLACK / REEL</span><span>${boss ? 'SWEET SPOT' : 'SAFE'}</span><span>SNAP / EASE</span></div>
      <p class="tell">${describeMove(session)}</p><p class="steering">${advice} · A / D STEER</p>
      <div class="stamina-label"><span>${boss ? 'REEF KING STAMINA' : 'FISH STAMINA'}</span><b>${Math.round(stamina)}%</b></div>
      <div class="stamina"><i style="width:${stamina}%"></i></div></section>`;
}

export function hud(session) {
  const rail = navigation(session);
  if (session.menu) return rail;
  const rod = tackle[session.p.rod];
  const boss = Boolean(session.fish?.boss && session.phase === 'fight');
  const equipment = `<div class="rodhud panel"><span class="eyebrow">YOUR ROD</span>
      <strong>${rod.name}</strong><small>Luck +${rod.luck} · Reel ${rod.speed.toFixed(2)}× · ${rod.max} kg</small></div>`;
  const fighting = session.phase === 'fight', landed = session.phase === 'catch';
  const footer = `<div class="bottom ${boss ? 'boss-bottom' : ''}">${fighting || landed ? '' : castingHelp(session)}${fighting && !boss ? '' : dockReceipt(session)}</div>`;
  const encounter = fighting ? fightBoard(session) : landed && session.lastCatch ? landingReceipt(session) : '';
  const notification = session.toastTime > 0 && session.toast && !session.shot
    ? `<div class="toast">${session.toast}</div>` : '';
  const controls = boss ? '<div class="boss-controls">A / D STEER · HOLD TO REEL · EASE ON THE RUN</div>' : '';
  return rail + (boss ? '' : equipment) + expeditionStatus(session) + dailyPanels(session) + footer + encounter + controls + notification;
}
