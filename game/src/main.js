// Coordinate encounters, menus and one paused simulation clock.
import { random as seededRandom } from './rng.js';
import { loadProgress as restore, saveProgress as persist } from './save.js';
import { sell as sellBasket, buyRod, buyBait, travel } from './economy.js';
import { beginCharge, charge as advanceCharge, releaseCast } from './cast.js';
import { waitForBite, tickBite } from './bite.js';
import { hook, fight as advanceFight } from './reel-fight.js';
import { breakStreak } from './contracts.js';
import { SeaAudio } from './audio.js';
import { render as paintScene } from './render.js';
import { hud as paintHud } from './hud.js';
import { shopScreen } from './shop.js';
import { creelScreen } from './creel.js';
import { indexScreen, paintIndex } from './fish-index.js';
import { startScreen, pauseScreen, endScreen } from './screens.js';
import { installInput as connectControls } from './input.js';
import { stage as exhibit } from './shots.js';
import { advanceRival, racePurse, resetDay } from './day-race.js';

const query = new URLSearchParams(window.location.search);
const session = {
  p: restore(), rng: seededRandom(Number(query.get('seed')) || 18391),
  sound: new SeaAudio(), menu: 'start', phase: 'ready', phaseTime: 0,
  elapsed: 0, spot: 0, island: 0, held: false, steer: 0,
  charge: 0, quality: 0, target: { x: 600, y: 415 },
  tension: 0.4, progress: 0, toastTime: 0
};
const interfaceRoot = document.getElementById('ui');
const drawing = document.getElementById('sea').getContext('2d');
const announcements = document.getElementById('announcer');
session.notify = message => {
  session.toast = message;
  session.toastTime = 3.5;
  announcements.textContent = message;
};
session.save = () => {
  if (!session.shot && !persist(session.p)) session.notify('Storage unavailable · keep this tab open');
};
if (query.has('shot')) exhibit(session, query.get('shot'));
if (!session.dayRace) resetDay(session);

const menuViews = {
  start: startScreen, shop: shopScreen, creel: creelScreen,
  index: indexScreen, pause: pauseScreen, end: endScreen
};
let previousHtml = '', previousMenu = '', previousFrame = 0;
function redrawInterface() {
  const page = paintHud(session) + (menuViews[session.menu]?.(session) || '');
  const focusedAction = document.activeElement?.dataset?.action;
  if (page !== previousHtml) {
    interfaceRoot.innerHTML = page;
    previousHtml = page;
    if (session.menu === 'index') paintIndex(interfaceRoot, session);
    if (focusedAction) interfaceRoot.querySelector(`[data-action="${focusedAction}"]`)?.focus({ preventScroll: true });
  }
  if (previousMenu === session.menu) return;
  previousMenu = session.menu;
  if (session.menu) {
    const selector = session.menu === 'start' ? '[data-action="start"]' : 'button';
    interfaceRoot.querySelector(selector)?.focus({ preventScroll: true });
  }
}

function beginNextDay() {
  if (session.menu !== 'end') { sellBasket(session); racePurse(session); }
  Object.assign(session.p, {
    day: session.p.day + 1, earned: 0, caught: 0, casts: 0,
    streak: 0, dayValue: 0, quotaPaid: false, contractReward: 0
  });
  Object.assign(session, { frenzyUntil: 0, elapsed: 0, menu: null, phase: 'ready', held: false, steer: 0 });
  resetDay(session);
  session.save();
}

function dispatch(command) {
  session.sound.unlock();
  const lockedMenu = ['start', 'end'].includes(session.menu);
  switch (command) {
    case 'mute': session.sound.muted = !session.sound.muted; return;
    case 'start': session.menu = null; session.phase = 'ready'; return;
    case 'close':
      session.menu = null; session.held = false; session.steer = 0;
      document.activeElement?.blur(); return;
    case 'creel': session.menu = 'creel'; session.held = false; return;
    case 'pause':
      session.held = false; session.steer = 0;
      if (!lockedMenu) session.menu = session.menu === 'pause' ? null : 'pause';
      return;
    case 'restart':
      if (session.menu === 'start') return;
      if (['pause', 'end'].includes(session.menu)) beginNextDay();
      else { session.menu = 'pause'; session.notify('Finish the day from the pause screen.'); }
      return;
    case 'shop': case 'index':
      if (!lockedMenu) { session.menu = session.menu === command ? null : command; session.held = false; session.steer = 0; }
      return;
    case 'left': case 'right':
      if (session.menu) return;
      if (session.phase === 'fight') session.steer = command === 'left' ? -1 : 1;
      if (session.phase === 'ready') session.spot = (session.spot + (command === 'left' ? 2 : 1)) % 3;
      return;
    case 'sell':
      if (['shop', 'creel'].includes(session.menu)) sellBasket(session);
      return;
  }
  const [kind, number] = command.split(':');
  const item = Number(number);
  if (!Number.isInteger(item)) return;
  if (kind === 'rod' && session.menu === 'shop' && item >= 0 && item < 9) buyRod(session, item);
  if (kind === 'bait' && session.menu === 'shop' && item >= 0 && item < 4) buyBait(session, item);
  const maySail = session.menu === 'shop' || (!session.menu && ['ready', 'catch'].includes(session.phase));
  if (kind === 'island' && maySail && item >= 0 && item < 6) travel(session, item);
}

function holdLine() {
  session.sound.unlock();
  if (session.menu) return;
  session.held = true;
  switch (session.phase) {
    case 'ready': case 'catch': beginCharge(session); break;
    case 'bite': hook(session); break;
    case 'wait':
      breakStreak(session);
      session.phase = 'ready'; session.held = false;
      session.notify('Too soon! That was a nibble. Wait for !');
      session.sound.play('snap'); break;
  }
}
function easeLine() {
  if (!session.menu && session.phase === 'charge') releaseCast(session);
  session.held = false;
}

const encounters = new Set(['fight', 'bite', 'flight', 'wait', 'catch']);
function advance(seconds) {
  if (session.menu || session.shot) return;
  session.elapsed = Math.min(360, session.elapsed + seconds);
  advanceRival(session);
  session.phaseTime += seconds;
  session.toastTime -= seconds;
  session.sound.update(seconds);
  if (session.phase === 'charge') advanceCharge(session, seconds);
  if (session.phase === 'flight' && session.phaseTime > 0.7) waitForBite(session);
  if (['wait', 'bite'].includes(session.phase)) tickBite(session);
  if (session.phase === 'fight') advanceFight(session, seconds);
  if (session.phase === 'catch' && session.phaseTime > 5) { session.phase = 'ready'; session.phaseTime = 0; }
  if (session.elapsed >= 360 && !encounters.has(session.phase)) {
    sellBasket(session);
    const purse = racePurse(session);
    Object.assign(session, { phase: 'ready', menu: 'end', held: false, steer: 0 });
    if (purse) session.notify(`Day won · ${session.dayRace.rival} beaten · +${purse} coins`);
  }
}

connectControls(session, dispatch, holdLine, easeLine);
function animate(timestamp) {
  const seconds = Math.min(0.05, (timestamp - previousFrame) / 1000 || 0);
  previousFrame = timestamp;
  advance(seconds);
  paintScene(drawing, session, session.shot ? 2.4 : timestamp / 1000);
  redrawInterface();
  window.requestAnimationFrame(animate);
}
window.requestAnimationFrame(animate);
// Opt-in browser instrumentation delegates to the same actions used by real input.
if (query.has('debug')) window.reefhaul = {
  state: session, step: advance, press: holdLine, release: easeLine,
  action: dispatch, refresh: redrawInterface
};
