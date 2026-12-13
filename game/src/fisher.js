// The human silhouette and the flexing rod share one grip position.
import { ellipse as oval, path as curve } from './render-fish.js';

function woodenPier(brush) {
  curve(brush, [['moveTo', -20, 603], ['lineTo', 332, 491], ['lineTo', 426, 536], ['lineTo', 87, 720], ['lineTo', 0, 720]], '#b77742', '#694a36', 4);
  curve(brush, [['moveTo', 87, 720], ['lineTo', 426, 536], ['lineTo', 426, 559], ['lineTo', 144, 720]], '#805034', '#634330', 3);
  for (let plank = 0; plank < 10; plank += 1) {
    const fraction = plank / 10;
    curve(brush, [['moveTo', -20 + fraction * 352, 603 - fraction * 112], ['lineTo', 87 + fraction * 339, 720 - fraction * 184]], null, '#714d34', 2);
  }
  for (let pile = 0; pile < 3; pile += 1) {
    const left = 148 + pile * 112, top = 638 - pile * 57;
    curve(brush, [['moveTo', left, top], ['lineTo', left + 4, top + 81]], null, '#614934', 21);
    oval(brush, left, top, 13, 7, '#e8b76e', '#735032', 2);
  }
}

function anglerBody(brush, straining) {
  oval(brush, 0, 59, 58, 12, '#443f3b44');
  curve(brush, [['moveTo', -22, 8], ['lineTo', -33, 46], ['lineTo', -52, 52]], null, '#18445c', 23);
  curve(brush, [['moveTo', 15, 10], ['lineTo', 26, 44], ['lineTo', 39, 51]], null, '#20556b', 23);
  oval(brush, -44, 55, 26, 11, '#f8d16e', '#103e50', 3); oval(brush, 35, 53, 25, 11, '#f8d16e', '#103e50', 3);
  curve(brush, [['moveTo', -37, -57], ['quadraticCurveTo', -51, -18, -30, 20], ['quadraticCurveTo', 5, 34, 34, 8], ['lineTo', 33, -49], ['closePath']], '#ff7559', '#123e50', 4);
  curve(brush, [['moveTo', -14, -57], ['lineTo', -12, 15], ['lineTo', 15, 17], ['lineTo', 14, -58]], '#fff0b5', null);
  curve(brush, [['moveTo', -30, -39], ['lineTo', -29, -13], ['lineTo', -7, -13]], null, '#bd523e', 3);
  oval(brush, 0, -82, 37, 38, '#cc8555', '#173f4c', 4); oval(brush, 31, -80, 9, 12, '#e7a36b', '#173f4c', 2);
  curve(brush, [['moveTo', 17, -88], ['quadraticCurveTo', 53, -80, 31, -71]], '#e7a36b', '#173f4c', 3);
  oval(brush, 17, -91, 9, 11, '#fff8de'); oval(brush, 21, -90, 4, 6, '#143e4f');
  curve(brush, [['moveTo', 8, -106], ['lineTo', 25, -110]], null, '#183c4c', 4);
  curve(brush, [['moveTo', 8, -66], ['quadraticCurveTo', 22, straining ? -75 : -57, 28, -65]], null, '#603d36', 3);
  oval(brush, -4, -115, 62, 15, '#fbd77a', '#855e3b', 3);
  curve(brush, [['moveTo', -40, -117], ['quadraticCurveTo', -44, -158, -7, -158], ['quadraticCurveTo', 27, -159, 33, -117]], '#efba5a', '#855e3b', 3);
  curve(brush, [['moveTo', -41, -125], ['quadraticCurveTo', 0, -114, 32, -126]], null, '#269c95', 12);
  curve(brush, [['moveTo', -32, -41], ['quadraticCurveTo', -6, -7, 48, -54]], null, '#cf885b', 17);
  curve(brush, [['moveTo', 26, -43], ['quadraticCurveTo', 39, -24, 58, -63]], null, '#e7a36b', 16);
  oval(brush, 53, -57, 12, 10, '#e7a36b', '#734e3b', 2);
}

export function fisher(brush, session) {
  woodenPier(brush);
  const left = 267 + session.spot * 14, ground = 477;
  const straining = ['fight', 'catch'].includes(session.phase);
  brush.save(); brush.translate(left, ground); brush.rotate(straining ? -Math.PI / 20 : 0);
  anglerBody(brush, straining); brush.restore();
  const grip = { x: left + 51, y: ground - 58 };
  const rodTip = { x: straining ? 480 : 434, y: straining ? 259 : 245 };
  const bend = [['moveTo', grip.x - 18, grip.y + 25], ['quadraticCurveTo', 393, straining ? 235 : 303, rodTip.x, rodTip.y]];
  curve(brush, bend, null, '#174857', 8); curve(brush, bend, null, '#edc778', 3);
  oval(brush, grip.x - 1, grip.y + 6, 13, 13, '#2a7b83', '#123d4a', 3);
  oval(brush, grip.x - 1, grip.y + 6, 5, 5, '#f3cf78');
  return rodTip;
}
