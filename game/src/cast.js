import { rods } from './economy.js';
import { habitats } from './islands.js';
export function beginCharge(s) {
  s.phase='charge';
  s.charge=0;
  s.chargeTime=0;
  s.sound.play('cast');
}
export function charge(s,dt) {
  s.chargeTime+=dt*rods[s.p.rod].charge;
  s.charge=(Math.sin(s.chargeTime*2.3-Math.PI/2)+1)/2;
}
export function releaseCast(s) {
  const rod=rods[s.p.rod],sweet=s.charge>=.64&&s.charge<=.86;
  s.quality=sweet?1:.24;
  // Better rods physically reach deeper water beyond the selected structure.
  s.target= {
    x:habitats[s.spot].x,y:sweet?habitats[s.spot].y-(rod.cast-1)*48:555-(rod.cast-1)*20
  };
  s.distance=Math.round((sweet?28:10)*rod.cast);
  s.phase='flight';
  s.phaseTime=0;
  s.p.casts++;
  s.notify(sweet?'Perfect cast · structure bonus!':'Shallow cast · release in the gold band');
  s.sound.play('cast');
  s.save();
}

