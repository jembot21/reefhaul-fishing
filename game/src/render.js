// Compose the water, fisher, attached tackle and encounter effects in draw order.
import { drawWater as paintOcean } from './render-water.js';
import { fisher as paintAngler } from './fisher.js';
import { drawFish, ellipse as oval, path as curve } from './render-fish.js';
import { species as catalog } from './species.js';

export function splash(brush, left, top, clock, heavy = false) {
  brush.save(); brush.translate(left, top); brush.scale(heavy ? 1.7 : 1, heavy ? 1.7 : 1);
  oval(brush, 0, 9, 57, 12, '#aaf7e28c');
  brush.strokeStyle = '#e5fff1'; brush.lineWidth = 4;
  brush.beginPath(); brush.ellipse(0, 3, 59, 16, 0, 0, Math.PI * 2); brush.stroke();
  for (let droplet = 0; droplet < 12; droplet += 1) {
    const angle = droplet * Math.PI / 6;
    oval(brush, Math.cos(angle) * 48, -Math.abs(Math.sin(angle)) * 52 - 7 - Math.sin(clock * 4 + droplet) * 8, 3 + droplet % 3, 7 + droplet % 4, '#d6fff0');
  }
  brush.restore();
}

function landingEffect(brush, session, clock, left, top) {
  splash(brush, 827, 477, clock, true);
  const landing = session.lastCatch || session.fish;
  const stretch = session.shot ? 1 : 1 + Math.sin(Math.min(1, session.phaseTime / 0.65) * Math.PI) * 0.13;
  brush.save(); brush.shadowColor = '#fff4aa'; brush.shadowBlur = landing.mutation ? 24 : 0;
  drawFish(brush, catalog[landing.id], left, top, 300 * stretch, landing.mutation, -0.2); brush.restore();
  for (let glint = 0; glint < 7; glint += 1) {
    const sparkleX = 680 + glint * 45, sparkleY = 225 + (glint % 3) * 45;
    curve(brush, [['moveTo', sparkleX - 7, sparkleY], ['lineTo', sparkleX + 7, sparkleY], ['moveTo', sparkleX, sparkleY - 7], ['lineTo', sparkleX, sparkleY + 7]], null, '#fff5bb', 3);
  }
}

export function render(brush, session, clock) {
  brush.clearRect(0, 0, 1280, 720);
  paintOcean(brush, session, clock);
  const rodTip = paintAngler(brush, session, clock);
  if (!['flight', 'wait', 'bite', 'fight', 'catch'].includes(session.phase)) return;
  let left = session.target.x, top = session.target.y;
  const landed = session.phase === 'catch', fighting = session.phase === 'fight';
  if (session.phase === 'flight') {
    const portion = Math.min(1, session.phaseTime / 0.7);
    left = rodTip.x + (left - rodTip.x) * portion;
    top = rodTip.y + (top - rodTip.y) * portion - Math.sin(portion * Math.PI) * 100;
  }
  if (fighting) { left += Math.sin(clock * 2) * 55; top += Math.cos(clock * 3) * 9; }
  if (landed) {
    const age = Math.min(1.6, session.phaseTime);
    left = 815;
    top = session.shot ? 336 : 372 - Math.sin(Math.min(1, age / 0.9) * Math.PI) * 70 + Math.sin(age * 9) * 6 * Math.exp(-age * 2);
  }
  brush.strokeStyle = session.tension > 0.8 ? '#ffcf7d' : '#fff8ce'; brush.lineWidth = landed ? 3 : 2.3;
  brush.beginPath(); brush.moveTo(rodTip.x, rodTip.y);
  if (landed) brush.lineTo(left + 135, top - 20);
  else if (fighting) brush.lineTo(left, top);
  else brush.quadraticCurveTo((rodTip.x + left) / 2, rodTip.y + 28, left, top);
  brush.stroke();
  if (landed) { landingEffect(brush, session, clock, left, top); return; }
  if (fighting) {
    drawFish(brush, catalog[session.fish.id], left + 35, top + 32, 168, session.fish.mutation, 0.13, true);
    if (session.behavior === 'SURGE') splash(brush, left, top, clock);
  }
  const dip = session.phase === 'bite' ? 16 : session.phase === 'wait' ? Math.max(0, Math.sin(session.phaseTime * 7)) ** 14 * 9 : 0;
  oval(brush, left, top + 7, 22, 6, '#c1ffea55');
  oval(brush, left, top + dip - 7, 8, 13, '#fff0c6', '#164b58', 2);
  oval(brush, left, top + dip - 13, 8, 7, '#ff7054');
  if (session.phase !== 'bite') return;
  splash(brush, left, top, clock);
  brush.font = '900 74px sans-serif'; brush.textAlign = 'center'; brush.strokeStyle = '#133e50'; brush.lineWidth = 7;
  brush.strokeText('!', left, top - 54); brush.fillStyle = '#fff2a4'; brush.fillText('!', left, top - 54);
}
