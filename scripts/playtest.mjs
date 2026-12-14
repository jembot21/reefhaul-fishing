// Browser regression runner: actual key events first, then bounded simulation probes.
import { spawn as launch } from 'node:child_process';
import { mkdtempSync as temporaryDirectory, readdirSync } from 'node:fs';
import { join as pathJoin } from 'node:path';
import check from 'node:assert/strict';

const cacheRoot = pathJoin(process.env.HOME, '.cache', 'ms-playwright');
const shellInstall = readdirSync(cacheRoot).filter(name => name.startsWith('chromium_headless_shell-')).sort().at(-1);
const executable = pathJoin(cacheRoot, shellInstall, 'chrome-headless-shell-linux64', 'chrome-headless-shell');
const profileDirectory = temporaryDirectory('/tmp/reefhaul-cdp-');
const debuggerPort = 9300 + Math.floor(Math.random() * 500);
const localServer = launch('node', ['serve.ts'], { stdio: 'ignore' });
const chrome = launch(executable, [
  '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--hide-scrollbars',
  `--remote-debugging-port=${debuggerPort}`, `--user-data-dir=${profileDirectory}`,
  '--window-size=1280,720', 'about:blank'
], { stdio: ['ignore', 'ignore', 'pipe'] });
let browserDiagnostics = '';
chrome.stderr.on('data', bytes => { browserDiagnostics += bytes.toString(); });
const delay = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));
let connection;

async function waitForJson(address) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try { const response = await fetch(address); if (response.ok) return await response.json(); }
    catch { /* Startup has not opened the socket yet. */ }
    await delay(100);
  }
  throw new Error(`Timed out opening ${address}\n${browserDiagnostics}`);
}

// This function runs inside the game page and never writes repository sources.
async function exerciseGame() {
  const driver = window.reefhaul, run = driver.state;
  const requireThat = (condition, explanation) => { if (!condition) throw new Error(explanation); };
  run.menu = null; run.phase = 'ready';
  function castToBite() {
    driver.press(); run.charge = 0.75; driver.release(); driver.step(0.71);
    let remaining = 300;
    while (run.phase === 'wait' && remaining-- > 0) driver.step(0.05);
    requireThat(run.phase === 'bite', 'A completed cast must reach a real bite');
  }
  const landed = [];
  for (let encounter = 0; encounter < 9; encounter += 1) {
    run.elapsed = 90; run.phase = 'ready'; castToBite(); driver.press(); driver.release();
    let frames = 0;
    while (run.phase === 'fight' && frames++ < 6000) {
      run.held = run.behavior === 'SURGE' ? false : run.tension < (run.behavior === 'BRACING' ? 0.24 : 0.49);
      driver.step(0.025);
    }
    requireThat(run.phase === 'catch', `Reading controller lost: ${run.toast}`);
    landed.push({ species: run.lastCatch.id, kilograms: run.lastCatch.kg, coins: run.lastCatch.value, frames });
  }
  const contracts = await import('./src/contracts.js');
  const encounterRules = await import('./src/reel-fight.js');
  const transactions = await import('./src/economy.js');
  const bites = await import('./src/bite.js');
  requireThat(run.p.streak === 9 && run.p.quotaPaid && run.p.contractReward === 300, 'Catch chain and quota reward');
  requireThat(contracts.frenzyLeft(run) > 0 && contracts.streakBonus(run) === 50, 'Frenzy trigger and bonus ceiling');
  const isolated = { p: transactions.initialProgress(), elapsed: 30, sound: { play() {} }, notify() {} };
  for (let entry = 0; entry < 9; entry += 1) contracts.rewardLanding(isolated, { value: 100 });
  requireThat(isolated.p.coins === 300 && isolated.p.dayValue === 1200, 'Quota payout is granted exactly once');

  const originalRandom = run.rng;
  run.rng = () => 0.5; run.frenzyUntil = 0; bites.waitForBite(run);
  const ordinaryWait = run.wait;
  run.frenzyUntil = run.elapsed + 38; bites.waitForBite(run);
  requireThat(run.wait === ordinaryWait / 2, 'Frenzy halves the bite waiting time'); run.rng = originalRandom;
  Object.assign(run, { fish: { id: 6, kg: 3, mutation: 0, value: 100 }, phase: 'fight', fightTime: 4, tension: 0.5, progress: 0, slack: 0, held: false, steer: 1 });
  encounterRules.fight(run, 0.1); const correctSteeringTension = run.tension;
  Object.assign(run, { fightTime: 4, tension: 0.5, steer: -1 }); encounterRules.fight(run, 0.1);
  requireThat(run.tension > correctSteeringTension, 'Steering must change physical line tension');

  const raceAndQuests = await import('./src/day-race.js');
  const checklist = { p: transactions.initialProgress(), elapsed: 0, notify() {}, save() {} };
  raceAndQuests.resetDay(checklist);
  for (let catchNumber = 0; catchNumber < 8; catchNumber += 1) {
    checklist.cleanStreak += 1;
    raceAndQuests.questLanding(checklist, { tier: 0 });
  }
  for (let rareCatch = 0; rareCatch < 3; rareCatch += 1) raceAndQuests.questLanding(checklist, { tier: 4 });
  requireThat(checklist.dayQuests.every(quest => quest.paid), 'Daily fish, clean streak and rarity quests pay once');
  checklist.elapsed = 220; raceAndQuests.advanceRival(checklist);
  requireThat(checklist.dayRace.catches > 0 && checklist.dayRace.last !== 'Waiting on a bite', 'Rival catches accrue on the day clock');
  checklist.p.earned = checklist.dayRace.coins + 1; const rivalPurse = raceAndQuests.racePurse(checklist);
  requireThat(rivalPurse === checklist.dayRace.purse && raceAndQuests.racePurse(checklist) === 0, 'Winning the day pays the purse once');

  run.rng = () => 0; run.frenzyUntil = run.elapsed + 38;
  encounterRules.hook(run);
  requireThat(run.fish.boss && run.fish.name === 'OLD PAPAYA' && run.bossPhase === 1, 'Frenzy can hook the phase-one Reef King');
  const surgeCounts = [1, 2, 3].map(phase => {
    let count = 0, previous = '';
    for (let moment = 0; moment < 30; moment += 0.1) {
      const behavior = encounterRules.behaviorAt(moment, 30, phase, true);
      if (behavior === 'SURGE' && previous !== 'SURGE') count += 1;
      previous = behavior;
    }
    return count;
  });
  requireThat(surgeCounts[0] < surgeCounts[1] && surgeCounts[1] < surgeCounts[2], 'Each boss phase increases its surge frequency');
  const driftStart = run.underwaterX; run.p.rod = 8;
  Object.assign(run, { phase: 'fight', fish: { id: 30, boss: true, tier: 5, kg: 31.8, mutation: 0, value: 3200 }, fightTime: 1, tension: 0.45, progress: 0, bossProgress: 0, bossPhase: 1, slack: 0, held: false, steer: -1, underwaterX: 152 });
  encounterRules.fight(run, 0.25);
  requireThat(run.underwaterX < 152 && run.depth > 17, 'A/D moves the live underwater fish and depth');

  const balanceBefore = run.p.coins;
  const basketValue = run.p.creel.reduce((sum, fish) => sum + fish.value, 0);
  run.phase = 'ready'; driver.action('shop'); driver.action('sell');
  requireThat(run.p.coins === balanceBefore + basketValue && run.p.creel.length === 0, 'Sale preserves accounting');
  driver.action('rod:1'); requireThat(run.p.rod === 1, 'First upgrade is affordable from a haul');
  if (run.p.coins >= 240) { driver.action('island:1'); requireThat(run.island === 1, 'Purchased route allows travel'); }
  Object.assign(run, { menu: null, phase: 'wait', phaseTime: 1 }); driver.press(); driver.release();
  requireThat(run.phase === 'ready' && run.p.streak === 0, 'Nibble mistake resets the encounter and streak');
  castToBite(); driver.step(1.6); requireThat(run.phase === 'ready', 'Missed hook returns control');
  run.phase = 'bite'; driver.press();
  Object.assign(run, { tension: 0.95, fightTime: 4, held: true }); driver.step(0.5);
  requireThat(run.phase === 'ready', 'Snapped line returns control');
  run.phase = 'bite'; driver.press();
  Object.assign(run, { tension: 0, fightTime: 0, held: false });
  for (let tick = 0; tick < 100 && run.phase === 'fight'; tick += 1) driver.step(0.05);
  requireThat(run.phase === 'ready', 'Slack escape returns control');
  run.elapsed = 359.99; driver.step(0.05); requireThat(run.menu === 'end', 'Day closes after the encounter');
  driver.action('restart'); requireThat(!run.menu && run.elapsed === 0 && run.p.day === 2, 'Next-day reset');

  const catalog = await import('./src/species.js'), geography = await import('./src/islands.js');
  let secretCases = 0;
  for (const resident of catalog.species.filter(fish => fish.tier === 6)) {
    run.island = resident.island; run.quality = 1;
    for (let day = 1; day <= 3; day += 1) {
      for (let second = 0; second < 360; second += 5) {
        run.p.day = day; run.elapsed = second;
        const allowed = bites.eligible(run).some(fish => fish.id === resident.id);
        const expected = resident.time === geography.dayTime(second) && resident.weather === geography.weatherAt(second, day);
        requireThat(allowed === expected, `Secret gate: ${resident.name}`); secretCases += 1;
      }
    }
  }
  const saved = JSON.parse(localStorage.getItem('reefhaul.progress.v1'));
  return { landed, sold: basketValue, savedCoins: saved.coins, savedRod: saved.rod, species: catalog.species.length, tiers: catalog.tiers.length, secretCases };
}

try {
  const tabs = await waitForJson(`http://127.0.0.1:${debuggerPort}/json`);
  check.ok(tabs.length, 'Chromium opened a debugging target');
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try { if ((await fetch('http://127.0.0.1:8080/')).ok) break; } catch { /* Wait for server. */ }
    await delay(100);
  }
  connection = new WebSocket(tabs[0].webSocketDebuggerUrl);
  await new Promise(resolve => connection.addEventListener('open', resolve, { once: true }));
  let sequence = 0;
  const pendingCalls = new Map(), exceptions = [];
  connection.addEventListener('message', event => {
    const packet = JSON.parse(event.data);
    if (packet.method === 'Runtime.exceptionThrown') exceptions.push(packet.params.exceptionDetails);
    if (!packet.id) return;
    const waiter = pendingCalls.get(packet.id); pendingCalls.delete(packet.id);
    if (packet.error) waiter.reject(packet.error); else waiter.resolve(packet.result);
  });
  const rpc = (method, params = {}) => new Promise((resolve, reject) => {
    sequence += 1; pendingCalls.set(sequence, { resolve, reject });
    connection.send(JSON.stringify({ id: sequence, method, params }));
  });
  const inspect = async expression => {
    const answer = await rpc('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (answer.exceptionDetails) throw new Error(JSON.stringify(answer.exceptionDetails));
    return answer.result.value;
  };
  await rpc('Runtime.enable'); await rpc('Page.enable');
  await rpc('Page.navigate', { url: 'http://127.0.0.1:8080/?debug=1&seed=731' });
  for (let attempt = 0; attempt < 60; attempt += 1) { await delay(100); if (await inspect('Boolean(window.reefhaul)')) break; }
  check.equal(await inspect('Boolean(window.reefhaul)'), true, 'Game boots without imports failing');
  await inspect('localStorage.clear()');
  const sendKey = (type, code, key) => rpc('Input.dispatchKeyEvent', { type, code, key, windowsVirtualKeyCode: code === 'Space' ? 32 : 13 });
  await sendKey('keyDown', 'Enter', 'Enter'); await sendKey('keyUp', 'Enter', 'Enter'); await delay(50);
  check.equal(await inspect('reefhaul.state.menu'), null, 'Enter starts the game');
  await sendKey('keyDown', 'Space', ' '); await delay(50);
  check.equal(await inspect('reefhaul.state.phase'), 'charge', 'Space-down charges');
  await inspect('reefhaul.step(0.85)'); await sendKey('keyUp', 'Space', ' ');
  check.equal(await inspect('reefhaul.state.phase'), 'flight', 'Space-up launches');
  const evidence = await inspect(`(${exerciseGame.toString()})()`);
  check.equal(evidence.species, 48); check.equal(evidence.tiers, 7); check.equal(evidence.secretCases, 864);
  console.log(JSON.stringify(evidence, null, 2));
  for (const scene of ['cover', 'fight', 'shop', 'index']) {
    await rpc('Page.navigate', { url: `http://127.0.0.1:8080/?shot=${scene}` }); await delay(450);
    const outside = await inspect(`Array.from(document.querySelectorAll('.modal strong,.modal p,.modal button,.modal footer,.catchcard,.ledger')).filter(node => { const box = node.getBoundingClientRect(); return box.bottom > 720 || box.right > 1280 || box.left < 0; }).map(node => node.textContent)`);
    check.deepEqual(outside, [], `${scene}: all content fits the artboard`);
  }
  check.deepEqual(exceptions, [], 'No uncaught browser exceptions');
  console.log('PASS: keyboard input, nine catches, frenzy, contracts, steering, economy, recovery, save, secrets and four screens.');
} finally {
  connection?.close(); chrome.kill(); localServer.kill();
}
