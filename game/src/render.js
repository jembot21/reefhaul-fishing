// Compose the water, fisher, attached tackle and encounter effects in draw order.
import { drawWater as paintOcean } from './render-water.js';
import { fisher as paintAngler } from './fisher.js';
import { drawFish, ellipse as oval, path as curve } from './render-fish.js';
import { species as catalog } from './species.js';
import { reefKing } from './boss.js';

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

function underwaterInset(brush, session, clock) {
  if (!session.fish?.boss || session.phase !== 'fight') return;
  const left = 958, top = 474, width = 296, height = 174;
  brush.save();
  brush.beginPath(); brush.roundRect(left, top, width, height, 13); brush.clip();
  const water = brush.createLinearGradient(0, top, 0, top + height);
  water.addColorStop(0, '#168b9d'); water.addColorStop(1, '#073a62');
  brush.fillStyle = water; brush.fillRect(left, top, width, height);
  for (let ray = 0; ray < 4; ray += 1) {
    brush.fillStyle = '#a6f1e51b';
    brush.beginPath(); brush.moveTo(left + 72 + ray * 65, top); brush.lineTo(left + 96 + ray * 65, top);
    brush.lineTo(left + 33 + ray * 65, top + height); brush.lineTo(left - 3 + ray * 65, top + height); brush.fill();
  }
  curve(brush, [['moveTo', left, top + 147], ['quadraticCurveTo', left + 138, top + 128, left + width, top + 147], ['lineTo', left + width, top + height], ['lineTo', left, top + height], ['closePath']], '#083c55', null);
  curve(brush, [['moveTo', left + 34, top + 164], ['lineTo', left + 46, top + 132], ['lineTo', left + 59, top + 161], ['lineTo', left + 70, top + 136], ['lineTo', left + 83, top + 165], ['closePath']], '#fa957b', '#ffd29a', 2);
  curve(brush, [['moveTo', left + 228, top + 160], ['lineTo', left + 232, top + 118], ['lineTo', left + 244, top + 160], ['lineTo', left + 254, top + 126], ['lineTo', left + 273, top + 164]], null, '#bc8a6d', 8);
  curve(brush, [['moveTo', left + 214, top + 143], ['lineTo', left + 270, top + 143]], null, '#d5a47d', 9);
  const fishX = left + session.underwaterX, fishY = top + 99 + Math.sin(clock * 2.2) * 5;
  brush.strokeStyle = session.tension > 0.78 ? '#ff8169' : '#fff4bc'; brush.lineWidth = 3;
  brush.beginPath(); brush.moveTo(left + width - 8, top + 23); brush.quadraticCurveTo(fishX + 49, top + 35, fishX, fishY - 8); brush.stroke();
  drawFish(brush, reefKing, fishX, fishY, 78, 0, 0, false);
  brush.fillStyle = '#082f45dd'; brush.fillRect(left, top, width, 36);
  brush.font = '900 15px sans-serif'; brush.fillStyle = '#fff2c8'; brush.textAlign = 'left'; brush.fillText('UNDERWATER · ON THE LINE', left + 12, top + 24);
  brush.font = '900 17px sans-serif'; brush.textAlign = 'right'; brush.fillStyle = '#e0fff2'; brush.fillText(`${session.depth || 17} m`, left + width - 14, top + 61);
  brush.font = '800 11px sans-serif'; brush.textAlign = 'left'; brush.fillStyle = '#fff0bb';
  brush.fillText('CORAL HEAD', left + 12, top + 122); brush.fillText('WRECK TIMBER', left + 199, top + 111);
  brush.fillStyle = '#ffe391'; brush.fillText(session.tension > 0.78 ? 'SNAG RISK · A / D' : 'STEER A / D · AVOID SNAGS', left + 92, top + 158);
  brush.restore();
  brush.strokeStyle = '#fff0bd'; brush.lineWidth = 3; brush.beginPath(); brush.roundRect(left, top, width, height, 13); brush.stroke();
}

function reefKingSpray(brush, left, waterline, clock) {
  for (let drop = 0; drop < 17; drop += 1) {
    const arc = -Math.PI + drop / 16 * Math.PI;
    const reach = 188 + (drop % 4) * 18;
    const drift = Math.sin(clock * 4 + drop) * 5;
    oval(brush, left + Math.cos(arc) * reach, waterline + Math.sin(arc) * 47 + drift,
      2.5 + drop % 3, 4 + drop % 4, drop % 2 ? '#fff2c9' : '#c9fff2');
  }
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
  if (fighting) { left += Math.sin(clock * 2) * (session.fish.boss ? 20 : 55); top += Math.cos(clock * 3) * 9; }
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
    const boss = Boolean(session.fish.boss);
    const fish = boss ? reefKing : catalog[session.fish.id];
    const scale = session.shot === 'fight' ? 490 : 390;
    if (boss) reefKingSpray(brush, left + 15, 242, clock);
    drawFish(brush, fish, left + (boss ? 15 : 35), top + (boss ? 24 : 32), boss ? scale : 168, session.fish.mutation, boss ? 0.04 : 0.13, false);
    if (boss) {
      brush.save(); brush.font = '1000 22px sans-serif'; brush.textAlign = 'center';
      const labelTop = top + 30, labelWidth = 345;
      brush.fillStyle = '#08394bea'; brush.strokeStyle = '#ffe3a1'; brush.lineWidth = 2;
      brush.beginPath(); brush.roundRect(left - labelWidth / 2, labelTop, labelWidth, 34, 8); brush.fill(); brush.stroke();
      brush.fillStyle = '#fff0bd'; brush.fillText('OLD PAPAYA · THE REEF KING', left, labelTop + 24); brush.restore();
    }
    if (session.behavior === 'SURGE' && !boss) splash(brush, left, top, clock);
  }
  underwaterInset(brush, session, clock);
  if (fighting && session.fish?.boss) return;
  const dip = session.phase === 'bite' ? 16 : session.phase === 'wait' ? Math.max(0, Math.sin(session.phaseTime * 7)) ** 14 * 9 : 0;
  oval(brush, left, top + 7, 22, 6, '#c1ffea55');
  oval(brush, left, top + dip - 7, 8, 13, '#fff0c6', '#164b58', 2);
  oval(brush, left, top + dip - 13, 8, 7, '#ff7054');
  if (session.phase !== 'bite') return;
  splash(brush, left, top, clock);
  brush.font = '900 74px sans-serif'; brush.textAlign = 'center'; brush.strokeStyle = '#133e50'; brush.lineWidth = 7;
  brush.strokeText('!', left, top - 54); brush.fillStyle = '#fff2a4'; brush.fillText('!', left, top - 54);
}
