// Forty-eight originals; each row names its pigment, body, tier, weight and livery.
const rarityRows = [
  ['Common', '#bdd8d5', 14], ['Uncommon', '#8cdf75', 26], ['Rare', '#54d9ff', 48],
  ['Epic', '#cc9cff', 95], ['Legend', '#ffc45a', 170], ['Mythic', '#ff8ca4', 280], ['Secret', '#fff3ae', 520]
];
export const tiers = rarityRows.map(([name, color, base]) => ({ name, color, base }));
const residentRows = [
  ['Pebblefin', '#ffd563', 'round', 0, 0.4, 1.8, 'dots'],
  ['Pepperkip', '#fa785c', 'dart', 0, 0.3, 1.5, 'stripes'],
  ['Lime Skipper', '#bbdf66', 'long', 0, 0.5, 2.4, 'line'],
  ['Ribbon Pip', '#68d5f0', 'long', 1, 0.7, 3, 'stripes'],
  ['Apricot Puff', '#ffb069', 'puff', 1, 1, 3.4, 'dots'],
  ['Cobalt Beak', '#398ee3', 'beak', 2, 1.5, 5, 'bands'],
  ['Coral Comet', '#ff637f', 'dart', 2, 2, 6, 'line'],
  ['Sunbutton Ray', '#f2c24e', 'ray', 3, 3, 8, 'dots'],
  ['Moss Muncher', '#b1d66a', 'round', 0, 0.6, 2.6, 'dots'],
  ['Tangerine Sail', '#ff9b54', 'sail', 1, 1, 4, 'bands'],
  ['Bramble Gill', '#b275b7', 'beak', 1, 1, 4, 'stripes'],
  ['Mint Lantern', '#6df0c1', 'round', 2, 2, 5, 'line'],
  ['Orchid Dart', '#d580d9', 'dart', 2, 2, 7, 'dots'],
  ['Bumble Keel', '#ffe16b', 'sail', 3, 3, 9, 'bands'],
  ['Glass Petal', '#9eece5', 'ray', 3, 4, 10, 'line'],
  ['Velvet Crown', '#9666dd', 'puff', 4, 5, 13, 'dots'],
  ['Rusty Chisel', '#de9a68', 'beak', 1, 1, 4, 'bands'],
  ['Copper Cobb', '#da774b', 'round', 1, 1.5, 5, 'dots'],
  ['Anchor Fang', '#6bc4c7', 'long', 2, 2, 8, 'bands'],
  ['Flareback', '#fe916a', 'sail', 2, 3, 9, 'stripes'],
  ['Barnacle Drum', '#c4b99d', 'puff', 3, 4, 12, 'dots'],
  ['Serrate Snap', '#ea6c54', 'dart', 3, 5, 14, 'line'],
  ['Brass Corsair', '#eabe50', 'beak', 4, 7, 18, 'bands'],
  ['Wreck Regent', '#f06b8c', 'sail', 5, 10, 24, 'dots'],
  ['Cloud Sprat', '#c7eff6', 'dart', 2, 2, 6, 'line'],
  ['Foam Nib', '#74decb', 'beak', 2, 2, 7, 'dots'],
  ['Azure Disc', '#59abef', 'round', 3, 4, 11, 'bands'],
  ['Windneedle', '#b4ceef', 'long', 3, 5, 14, 'line'],
  ['Crimson Kite', '#f47990', 'ray', 4, 7, 19, 'dots'],
  ['Thunder Tuft', '#c2a3ef', 'puff', 4, 8, 20, 'stripes'],
  ['Tempest Sail', '#5887ce', 'sail', 5, 12, 28, 'bands'],
  ['Skyvault', '#b0f8ee', 'ray', 6, 15, 34, 'stars'],
  ['Plum Peeper', '#ab75b9', 'puff', 2, 2, 7, 'dots'],
  ['Ember Flute', '#f4a45d', 'long', 3, 4, 12, 'bands'],
  ['Bloomjaw', '#f57ca7', 'beak', 3, 5, 14, 'line'],
  ['Violet Dancer', '#ae89ed', 'sail', 4, 8, 20, 'stripes'],
  ['Rose Mosaic', '#ed8eab', 'round', 4, 9, 21, 'dots'],
  ['Prism Thorn', '#91e3d7', 'dart', 5, 12, 28, 'bands'],
  ['Petal Leviathan', '#dba3e3', 'ray', 5, 15, 32, 'stars'],
  ['The Blush Below', '#fff0bf', 'puff', 6, 20, 40, 'stars'],
  ['Obsidian Wink', '#597b99', 'round', 3, 5, 14, 'dots'],
  ['Sulfur Flit', '#f6cc63', 'dart', 3, 6, 15, 'bands'],
  ['Lava Quill', '#f78058', 'long', 4, 8, 22, 'line'],
  ['Cinder Crest', '#de6583', 'sail', 4, 10, 24, 'stripes'],
  ['Opal Maw', '#a5dddc', 'beak', 5, 14, 30, 'dots'],
  ['Caldera Wing', '#f4b668', 'ray', 5, 16, 35, 'bands'],
  ['Crown of Salt', '#ffe29b', 'sail', 6, 24, 45, 'stars'],
  ['Last Meridian', '#d6f9f5', 'long', 6, 28, 55, 'stars']
];
const patterns = ['surger', 'diver', 'circler', 'bulldog'];
const periods = ['Dawn', 'Noon', 'Dusk', 'Night'];
const climates = ['Calm', 'Breeze', 'Rain'];
const structures = ['Coral head', 'Wreck', 'Weed bed'];
export const species = residentRows.map(([name, color, shape, tier, min, max, pattern], id) => ({
  id, name, color, shape, tier, min, max, pattern, island: Math.floor(id / 8),
  behavior: patterns[id % 4], time: periods[id % 4], weather: climates[id % 3], habitat: structures[id % 3]
}));
export const mutations = [
  { chance: 0.88, multiplier: 1, color: null, name: 'Natural' },
  { chance: 0.06, multiplier: 2.5, color: '#ffd34e', name: 'Sunfoil' },
  { chance: 0.04, multiplier: 3.5, color: '#d8fff5', name: 'Pearlglass' },
  { chance: 0.02, multiplier: 5, color: '#977bff', name: 'Squallink' }
];
