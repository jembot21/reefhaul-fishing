// Travel prices and ecology limits belong to destinations, not the shop renderer.
const destinationRows = [
  ['Papaya Pier', 0, 0, 3, '#12b8b4', '#087e9a', '#ffe9ad', '#389c76', 'Coral gardens'],
  ['Mangrove Mews', 240, 0, 4, '#31bf9c', '#086b76', '#efe0a3', '#327657', 'Tangled roots'],
  ['Copperwreck Cay', 700, 1, 5, '#13aeb3', '#205d88', '#f9d0a1', '#ab7357', 'Sunken hull'],
  ['Kitebreak Atoll', 1700, 2, 6, '#51c6cf', '#236b99', '#fff1ca', '#6a9993', 'Storm channel'],
  ['Bloomglass Isle', 3800, 2, 6, '#56cabc', '#6662a5', '#fbd5c6', '#a26a9e', 'Violet coral'],
  ['Caldera Crown', 8000, 3, 6, '#1dbdb9', '#214e79', '#e7c7a1', '#53617c', 'Volcanic shelf']
];
export const islands = destinationRows.map(([name, price, floor, ceiling, sea, deep, sand, rock, feature], destination) => ({
  name, price, floor, ceiling, sea, deep, sand, rock, feature,
  species: Array.from({ length: 8 }, (_, localIndex) => destination * 8 + localIndex)
}));
export const habitats = [
  { x: 600, y: 415, name: 'Coral head' },
  { x: 855, y: 350, name: 'Wreck' },
  { x: 1100, y: 430, name: 'Weed bed' }
];
export function dayTime(seconds) {
  const periods = ['Dawn', 'Noon', 'Dusk', 'Night'];
  return periods[Math.min(3, Math.floor(seconds / 90))];
}
export function weatherAt(seconds, dayNumber) {
  const phases = ['Calm', 'Breeze', 'Rain'];
  return phases[Math.floor(seconds / 40 + dayNumber - 1) % phases.length];
}
