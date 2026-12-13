// The gold interval controls habitat access; rod reach changes the actual landing.
import { rods as tackle } from './economy.js';
import { habitats as structures } from './islands.js';

export function beginCharge(session) {
  Object.assign(session, { phase: 'charge', charge: 0, chargeTime: 0 });
  session.sound.play('cast');
}
export function charge(session, seconds) {
  session.chargeTime += seconds * tackle[session.p.rod].charge;
  session.charge = (1 + Math.sin(2.3 * session.chargeTime - Math.PI / 2)) / 2;
}
export function releaseCast(session) {
  const rod = tackle[session.p.rod], structure = structures[session.spot];
  const accurate = session.charge >= 0.64 && session.charge <= 0.86;
  session.quality = accurate ? 1 : 0.24;
  session.target = {
    x: structure.x,
    y: accurate ? structure.y - (rod.cast - 1) * 48 : 555 - (rod.cast - 1) * 20
  };
  session.distance = Math.round(rod.cast * (accurate ? 28 : 10));
  session.phase = 'flight'; session.phaseTime = 0; session.p.casts += 1;
  session.notify(accurate ? 'Perfect cast · structure bonus!' : 'Shallow cast · release in the gold band');
  session.sound.play('cast'); session.save();
}
