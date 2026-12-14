// Paint the archipelago back to front: atmosphere, shelves, habitats, shore.
import { islands as destinations, dayTime, weatherAt, habitats as structures } from './islands.js';
import { species as fishCatalog } from './species.js';
import { drawFish, ellipse as oval, path as curve } from './render-fish.js';

function palmTree(brush, left, ground, magnification = 1) {
  brush.save(); brush.translate(left, ground); brush.scale(magnification, magnification);
  curve(brush, [['moveTo', 0, 0], ['quadraticCurveTo', 16, -52, 3, -100]], null, '#9e6c48', 12);
  for (let frond = 0; frond < 6; frond += 1) {
    const spread = -Math.PI + frond * 0.58;
    curve(brush, [
      ['moveTo', 3, -100],
      ['quadraticCurveTo', Math.cos(spread) * 45, -136 + Math.sin(spread) * 23, Math.cos(spread) * 75, -96 + Math.sin(spread) * 24],
      ['quadraticCurveTo', Math.cos(spread) * 34, -111, 3, -100]
    ], frond % 2 ? '#237c61' : '#36a06e', null);
  }
  brush.restore();
}

function coralFan(brush, left, ground, pigment, magnification = 1) {
  brush.save(); brush.translate(left, ground); brush.scale(magnification, magnification);
  brush.strokeStyle = pigment; brush.lineWidth = 10; brush.lineCap = 'round';
  for (let branch = -2; branch <= 2; branch += 1) {
    brush.beginPath(); brush.moveTo(branch * 8, 0);
    brush.quadraticCurveTo(branch * 22, -25, branch * 15, -42 - ((branch + 2) % 2) * 15);
    brush.stroke(); brush.beginPath(); brush.moveTo(branch * 13, -20);
    brush.lineTo(branch * 19 + 10, -38); brush.stroke();
  }
  brush.restore();
}

function skyAndDistance(brush, session, clock, palette, darkness) {
  const legendary = session.fish?.boss || session.shot === 'cover' || session.shot === 'fight';
  const skyWash = brush.createLinearGradient(0, 0, 0, 240);
  skyWash.addColorStop(0, darkness ? '#182d58' : legendary ? '#49334f' : dayTime(session.elapsed) === 'Dusk' ? '#f2a490' : '#76d9ec');
  skyWash.addColorStop(1, darkness ? '#5b7894' : legendary ? '#ffb55f' : '#e1f6db');
  brush.fillStyle = skyWash; brush.fillRect(0, 0, 1280, 240);
  oval(brush, 1050, 126, 43, 43, darkness ? '#fff4d1' : '#fff3a1');
  oval(brush, 1050, 126, 58, 58, darkness ? '#fff4d111' : '#fff8c522');
  for (let cloud = 0; cloud < 5; cloud += 1) {
    const left = 150 + cloud * 240, altitude = (cloud % 2) * 30;
    oval(brush, left, 132 + altitude, 67, 12, '#ffffe35c');
    oval(brush, left + 30, 125 + altitude, 39, 19, '#ffffe36b');
  }
  if (legendary) {
    brush.save(); brush.globalCompositeOperation = 'screen'; brush.globalAlpha = 0.5;
    for (let ray = 0; ray < 7; ray += 1) {
      const left = 1025 - ray * 55;
      const beam = brush.createLinearGradient(left, 100, left - 130, 245);
      beam.addColorStop(0, '#fff4c760'); beam.addColorStop(1, '#ffe1ad00');
      curve(brush, [['moveTo', left - 8, 104], ['lineTo', left + 9, 104], ['lineTo', left - 100, 239], ['lineTo', left - 155, 239], ['closePath']], beam, null);
    }
    brush.restore();
  }
  // Atmospheric layers move less than the foreground vegetation.
  for (let depth = 0; depth < 3; depth += 1) {
    brush.save(); brush.globalAlpha = 0.13 + depth * 0.07;
    const drift = Math.sin(clock * 0.08) * depth * 4;
    for (let ridge = 0; ridge < 5; ridge += 1) {
      const left = ridge * 335 - 80 + drift + depth * 65, baseline = 211 + depth * 5;
      curve(brush, [
        ['moveTo', left - 190, baseline],
        ['bezierCurveTo', left - 110, baseline - 10, left - 80, baseline - 110 + depth * 18, left - 20, baseline - 61],
        ['quadraticCurveTo', left + 31, baseline - 118 + depth * 15, left + 89, baseline - 25],
        ['lineTo', left + 190, baseline], ['closePath']
      ], depth === 0 ? '#247f99' : '#176c83', null);
    }
    brush.restore();
  }
  for (let landmass = 0; landmass < 4; landmass += 1) {
    const left = 100 + landmass * 350;
    oval(brush, left, 216, 160, 16, '#f2dfa6');
    curve(brush, [
      ['moveTo', left - 140, 216], ['quadraticCurveTo', left - 104, 194, left - 72, 199],
      ['quadraticCurveTo', left - 27, 150 - (landmass % 2) * 22, left + 26, 182],
      ['quadraticCurveTo', left + 67, 166, left + 95, 197],
      ['quadraticCurveTo', left + 128, 199, left + 140, 216], ['closePath']
    ], palette.rock, null);
    curve(brush, [['moveTo', left - 65, 202], ['quadraticCurveTo', left - 24, 161, left + 22, 190], ['lineTo', left - 5, 214], ['closePath']], '#b0dca23b', null);
    drawLandmark(brush, session.island, left, landmass);
  }
}

function drawLandmark(brush, destination, left, ordinal) {
  switch (destination) {
    case 5:
      curve(brush, [['moveTo', left - 55, 213], ['lineTo', left - 12, 142], ['lineTo', left + 10, 150], ['lineTo', left + 65, 213]], '#53617c', null);
      curve(brush, [['moveTo', left - 12, 142], ['lineTo', left + 10, 150], ['lineTo', left + 3, 162], ['lineTo', left - 6, 156]], '#ffb078', null);
      return;
    case 3:
      curve(brush, [['moveTo', left, 216], ['lineTo', left + 5, 151]], null, '#476f78', 3);
      curve(brush, [['moveTo', left + 5, 151], ['lineTo', left + 23, 163], ['lineTo', left + 8, 178], ['lineTo', left - 10, 164], ['closePath']], '#f1b26f', '#576f7c', 2);
      return;
    case 4:
      coralFan(brush, left, 209, '#d58abb', 0.9);
      coralFan(brush, left - 52, 218, '#ffc7a6', 0.7); return;
    case 2:
      if (ordinal % 2) {
        curve(brush, [['moveTo', left - 55, 203], ['lineTo', left + 50, 203], ['lineTo', left + 25, 226], ['lineTo', left - 39, 225], ['closePath']], '#795e4a', null);
        curve(brush, [['moveTo', left - 3, 204], ['lineTo', left - 7, 154], ['lineTo', left + 23, 198]], null, '#604c47', 5);
        return;
      }
  }
  palmTree(brush, left + 10, 202, 0.53); palmTree(brush, left - 40, 204, 0.35);
  if (destination === 1) {
    for (let root = 0; root < 4; root += 1) curve(brush, [['moveTo', left + 9, 194], ['quadraticCurveTo', left - 20 + root * 15, 216, left - 25 + root * 21, 229]], null, '#765c42', 4);
  }
}

function seaSurface(brush, clock, palette, darkness) {
  const depthWash = brush.createLinearGradient(0, 220, 0, 720);
  for (const [stop, tint] of [[0, darkness ? '#246684' : palette.sea], [0.35, darkness ? '#164e70' : '#16bdb8'], [0.72, darkness ? '#103c66' : palette.deep], [1, palette.deep]]) depthWash.addColorStop(stop, tint);
  brush.fillStyle = depthWash; brush.fillRect(0, 229, 1280, 491);
  brush.save(); brush.globalCompositeOperation = 'screen';
  for (let shaft = 0; shaft < 7; shaft += 1) {
    const left = 440 + shaft * 149 + Math.sin(clock * 0.16 + shaft) * 12;
    const sunlight = brush.createLinearGradient(left, 229, left - 150, 710);
    sunlight.addColorStop(0, darkness ? '#a8ceff16' : '#ffffcc28');
    sunlight.addColorStop(0.6, '#a9ffe010'); sunlight.addColorStop(1, '#a9ffe000');
    curve(brush, [['moveTo', left, 229], ['lineTo', left + 29, 229], ['lineTo', left - 40, 720], ['lineTo', left - 215, 720], ['closePath']], sunlight, null);
  }
  brush.restore();
  for (let mote = 0; mote < 110; mote += 1) {
    const left = (mote * 137.7 + Math.sin(clock * 0.2 + mote) * 9) % 1280, top = 254 + (mote * 53.9) % 440;
    oval(brush, left, top, 1 + (mote % 3) * 0.4, 0.7, '#c8ffdf42');
    if (mote % 9 === 0) curve(brush, [['moveTo', left - 5, top], ['lineTo', left + 5, top], ['moveTo', left, top - 4], ['lineTo', left, top + 4]], null, '#d6ffdb88', 1);
  }
  oval(brush, 800, 475, 520, 185, '#88f1cc25'); oval(brush, 120, 520, 350, 230, '#73eac742');
  brush.lineWidth = 1.5; brush.strokeStyle = '#c3ffe33a';
  for (let row = 0; row < 13; row += 1) {
    for (let cell = 0; cell < 12; cell += 1) {
      const left = cell * 122 + (row % 2) * 50 + Math.sin(clock * 0.3 + row) * 12, top = 254 + row * 34;
      brush.beginPath(); brush.moveTo(left, top);
      brush.bezierCurveTo(left + 20, top - 8, left + 30, top + 12, left + 54, top + 1); brush.stroke();
    }
  }
  brush.strokeStyle = '#d9fff49c'; brush.lineWidth = 2;
  for (let ribbon = 0; ribbon < 13; ribbon += 1) {
    const left = (ribbon * 173 + Math.sin(clock * 0.3 + ribbon) * 15) % 1280, top = 250 + (ribbon * 67) % 360;
    brush.beginPath(); brush.moveTo(left, top); brush.quadraticCurveTo(left + 25, top + 5, left + 54, top); brush.stroke();
  }
}

function reefAndShore(brush, session, clock, palette) {
  coralFan(brush, 605, 476, session.island === 4 ? '#c18be0' : '#f19189', 1.4);
  coralFan(brush, 650, 479, '#f6ca79', 0.8);
  brush.save(); brush.globalAlpha = 0.29;
  curve(brush, [['moveTo', 780, 428], ['lineTo', 805, 376], ['lineTo', 932, 370], ['lineTo', 904, 419], ['closePath']], '#6c5e53', '#145c68', 5);
  curve(brush, [['moveTo', 841, 379], ['lineTo', 849, 316], ['lineTo', 881, 369]], null, '#584e48', 9);
  brush.restore();
  for (let blade = 0; blade < 12; blade += 1) curve(brush, [['moveTo', 1030 + blade * 12, 508], ['quadraticCurveTo', 1006 + blade * 12, 468, 1040 + blade * 12, 438 - (blade % 3) * 13]], null, '#378b759c', 7);
  for (let swimmer = 0; swimmer < 13; swimmer += 1) {
    const resident = fishCatalog[session.island * 8 + swimmer % 8];
    drawFish(brush, resident, 480 + (swimmer * 117) % 760 + Math.sin(clock * 0.5 + swimmer) * 22, 300 + (swimmer * 83) % 260, 42 + swimmer % 3 * 10, 0, swimmer % 2 ? Math.PI : 0, true);
  }
  if (!session.menu && ['ready', 'charge'].includes(session.phase)) {
    structures.forEach((structure, index) => {
      const selected = index === session.spot;
      brush.strokeStyle = selected ? '#fff4ad' : '#d3fff46b'; brush.lineWidth = selected ? 3 : 1;
      brush.setLineDash([5, 7]); brush.beginPath(); brush.ellipse(structure.x, structure.y, 50, 18, 0, 0, Math.PI * 2); brush.stroke(); brush.setLineDash([]);
      if (selected) {
        brush.font = 'bold 16px sans-serif'; brush.fillStyle = '#06465b'; brush.textAlign = 'center';
        brush.fillText(structure.name.toUpperCase(), structure.x, structure.y - 28);
      }
    });
  }
  curve(brush, [['moveTo', 0, 474], ['quadraticCurveTo', 125, 492, 158, 720], ['lineTo', 0, 720], ['closePath']], palette.sand, null);
  palmTree(brush, 25, 626, 1.8); coralFan(brush, 1227, 714, '#ed9d90', 1.1); coralFan(brush, 1263, 702, '#ffcf86', 1.2);
}

export function drawWater(brush, session, clock) {
  const palette = destinations[session.island], darkness = dayTime(session.elapsed) === 'Night';
  skyAndDistance(brush, session, clock, palette, darkness);
  seaSurface(brush, clock, palette, darkness);
  reefAndShore(brush, session, clock, palette);
  if (weatherAt(session.elapsed, session.p.day) === 'Rain') {
    brush.strokeStyle = '#e7ffff77'; brush.lineWidth = 1.4;
    for (let drop = 0; drop < 95; drop += 1) {
      const left = (drop * 89 + clock * 180) % 1320, top = (drop * 61 + clock * 420) % 720;
      brush.beginPath(); brush.moveTo(left, top); brush.lineTo(left - 7, top + 18); brush.stroke();
    }
  }
  if (darkness) return;
  brush.strokeStyle = '#23718b'; brush.lineWidth = 2;
  for (let bird = 0; bird < 3; bird += 1) {
    const left = 650 + bird * 50 + Math.sin(clock * 0.2) * 15, top = 151 + bird * 8;
    brush.beginPath(); brush.moveTo(left, top);
    brush.quadraticCurveTo(left + 8, top - 10, left + 15, top);
    brush.quadraticCurveTo(left + 23, top - 9, left + 30, top); brush.stroke();
  }
}
