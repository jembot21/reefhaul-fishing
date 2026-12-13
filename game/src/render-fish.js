// Reusable canvas primitives and seven anatomical silhouettes with distinct liveries.
export function path(brush, segments, pigment, outline = '#134759', thickness = 3) {
  brush.beginPath();
  for (const [operation, ...coordinates] of segments) brush[operation](...coordinates);
  if (pigment) { brush.fillStyle = pigment; brush.fill(); }
  if (outline) {
    brush.strokeStyle = outline; brush.lineWidth = thickness; brush.lineJoin = 'round'; brush.stroke();
  }
}
export function ellipse(brush, left, top, horizontal, vertical, pigment, outline = null, thickness = 2) {
  brush.beginPath(); brush.ellipse(left, top, horizontal, vertical, 0, 0, 2 * Math.PI);
  brush.fillStyle = pigment; brush.fill();
  if (outline) { brush.strokeStyle = outline; brush.lineWidth = thickness; brush.stroke(); }
}

function livery(brush, resident, height, finish, outline) {
  const glaze = brush.createLinearGradient(0, -height, 0, height);
  glaze.addColorStop(0, '#fff8c980'); glaze.addColorStop(0.45, '#ffffff00'); glaze.addColorStop(1, '#082f5e80');
  ellipse(brush, 0, 0, 72, height * 0.85, glaze);
  brush.save(); brush.globalAlpha = 0.27;
  ellipse(brush, 11, height * 0.32, 56, height * 0.42, '#fff9d5'); brush.restore();
  if (['dots', 'stars'].includes(resident.pattern)) {
    const radius = resident.shape === 'puff' ? 5 : 3.6;
    for (let spot = 0; spot < 9; spot += 1) ellipse(brush, -44 + (spot % 4) * 27, -height * 0.4 + Math.floor(spot / 4) * height * 0.32, radius, radius, finish ? '#fffbdc' : '#134b69');
  }
  if (['bands', 'stripes'].includes(resident.pattern)) {
    for (let band = 0; band < 4; band += 1) path(brush, [['moveTo', -45 + band * 23, -height * 0.68], ['quadraticCurveTo', -59 + band * 23, 0, -40 + band * 23, height * 0.69]], null, '#164d69', resident.pattern === 'bands' ? 9 : 3);
  }
  if (resident.pattern === 'line') {
    path(brush, [['moveTo', -62, 1], ['quadraticCurveTo', 5, -height * 0.2, 68, -3]], null, '#fff0a6', 6);
    for (let dash = 0; dash < 5; dash += 1) path(brush, [['moveTo', -49 + dash * 18, 7], ['lineTo', -57 + dash * 18, 17]], null, resident.color, 3);
  }
  if (resident.pattern === 'stars') {
    for (let star = 0; star < 5; star += 1) {
      const left = -40 + star * 20, top = (star % 2 ? 1 : -1) * height * 0.33;
      path(brush, [['moveTo', left - 5, top], ['lineTo', left + 5, top], ['moveTo', left, top - 6], ['lineTo', left, top + 6]], null, '#fffde4', 2);
    }
  }
  for (let ray = 0; ray < 5; ray += 1) path(brush, [['moveTo', -46 + ray * 15, -height * 0.8], ['lineTo', -35 + ray * 12, -height - (resident.shape === 'sail' ? 42 : 7)]], null, finish ? '#fff3b7' : resident.color, 2);
  path(brush, [['moveTo', 7, 4], ['quadraticCurveTo', -10, 40, -31, 26], ['quadraticCurveTo', -6, 8, 7, 4]], '#ffb356', outline, 3);
  path(brush, [['moveTo', 42, -height * 0.46], ['quadraticCurveTo', 30, 5, 43, height * 0.5]], null, outline, 2.5);
  ellipse(brush, 65, -height * 0.27, 14, 15, '#fffcdf', outline, 2);
  ellipse(brush, 70, -height * 0.27, 6.3, 8.5, '#102d43');
  ellipse(brush, 72, -height * 0.27 - 4, 2.3, 2.5, 'white');
  path(brush, [['moveTo', 79, 7], ['quadraticCurveTo', 88, 12, 91, 5]], null, outline, 2.5);
  if (resident.shape === 'puff') {
    for (let spine = 0; spine < 7; spine += 1) {
      const angle = spine / 6 * Math.PI;
      path(brush, [['moveTo', Math.cos(angle) * 58, -Math.sin(angle) * 60], ['lineTo', Math.cos(angle) * 72, -Math.sin(angle) * 75]], null, outline, 3);
    }
  }
  ellipse(brush, 22, -height * 0.63, 21, 5, '#fff6bc');
}

export function drawFish(brush, resident, left, top, length = 100, finish = 0, rotation = 0, silhouette = false) {
  brush.save(); brush.translate(left, top); brush.rotate(rotation); brush.scale(length / 200, length / 200);
  const pigment = silhouette === 'index' ? '#8bccc8' : silhouette ? '#075c76'
    : [resident.color, '#ffd34e', '#d8fff5', '#977bff'][finish];
  const outline = silhouette ? null : '#103f54';
  brush.globalAlpha = silhouette === 'index' ? 0.65 : silhouette ? 0.38 : 1;
  path(brush, [['moveTo', -63, -6], ['lineTo', -123, -51], ['quadraticCurveTo', -110, 0, -123, 48], ['lineTo', -62, 12], ['closePath']], pigment, outline, 4);
  if (!silhouette) path(brush, [['moveTo', -113, -30], ['lineTo', -75, 2], ['lineTo', -112, 29]], null, outline, 2);
  const bodyHeights = { long: 23, puff: 65, round: 58, ray: 75 };
  const height = bodyHeights[resident.shape] || 43;
  path(brush, [['moveTo', -48, -height * 0.7], ['quadraticCurveTo', -35, -height - (resident.shape === 'sail' ? 66 : 23), -10, -height - 13], ['lineTo', 10, -height - 23], ['lineTo', 37, -height * 0.7], ['closePath']], pigment, outline, 3);
  if (resident.shape === 'ray') {
    path(brush, [['moveTo', -65, 0], ['quadraticCurveTo', -25, -104, 66, -28], ['quadraticCurveTo', 105, 0, 65, 28], ['quadraticCurveTo', -25, 104, -65, 0]], pigment, outline, 4);
  } else {
    path(brush, [
      ['moveTo', -78, 0], ['bezierCurveTo', -62, -height * 1.3, 48, -height * 1.25, 79, -height * 0.25],
      ['quadraticCurveTo', resident.shape === 'beak' ? 118 : 100, 0, 78, height * 0.4],
      ['bezierCurveTo', 35, height * 1.15, -59, height * 1.25, -78, 0]
    ], pigment, outline, 4);
  }
  if (!silhouette) livery(brush, resident, height, finish, outline);
  brush.restore();
}
