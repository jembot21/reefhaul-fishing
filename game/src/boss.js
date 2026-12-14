// Legendary encounter tuning: three stamina windows, each tougher than the last.
import { species } from './species.js';

export const reefKing = {
  ...species[30], id: 30, name: 'OLD PAPAYA', title: 'THE REEF KING',
  color: '#eeae4c', pattern: 'stripes', shape: 'sail', behavior: 'surger',
  tier: 5, min: 25, max: 34, kg: 31.8, value: 3200, boss: true
};

export function phaseFor(progress) { return Math.min(3, Math.floor(progress) + 1); }
