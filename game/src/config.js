// Senja di Danau Kail — tuning and species data.
// One clear job: every number the game balances on lives here.

export const VIEW = { width: 1280, height: 720 };
export const WATER_TOP = 430; // y where the lake surface starts
export const DAY_SECONDS = 180;

export const ANGLER = { x: 300, y: 560 }; // feet of the angler on the pier
export const ROD_TIP = { x: 352, y: 490 }; // where the line leaves the rod

export const SPECIES = [
  {
    id: 'lele', name: 'Catfish', latin: 'Clarias',
    rarity: 'common', minKg: 0.4, maxKg: 1.8, coinsPerKg: 6,
    color: '#4a5568', belly: '#9aa5b1', length: 62,
    fight: 0.7, depth: 0.2, bite: 1.0,
    blurb: 'The whiskered night owl, always hungry.',
  },
  {
    id: 'nila', name: 'Tilapia', latin: 'Oreochromis',
    rarity: 'common', minKg: 0.3, maxKg: 1.2, coinsPerKg: 8,
    color: '#5b7d6b', belly: '#c8d6b0', length: 52,
    fight: 0.8, depth: 0.3, bite: 1.0,
    blurb: 'Always cruising just under the surface.',
  },
  {
    id: 'gabus', name: 'Snakehead', latin: 'Channa',
    rarity: 'uncommon', minKg: 0.6, maxKg: 2.4, coinsPerKg: 10,
    color: '#6b4a2f', belly: '#d9c49a', length: 70,
    fight: 1.1, depth: 0.5, bite: 0.8,
    blurb: 'An ambush hunter hiding in the reeds.',
  },
  {
    id: 'koki', name: 'Goldfish', latin: 'Carassius',
    rarity: 'uncommon', minKg: 0.2, maxKg: 0.9, coinsPerKg: 22,
    color: '#e2703a', belly: '#f6c453', length: 44,
    fight: 0.9, depth: 0.4, bite: 0.7,
    blurb: 'Pretty, orange, and quicker than it looks.',
  },
  {
    id: 'koi', name: 'Golden Koi', latin: 'Cyprinus',
    rarity: 'rare', minKg: 0.8, maxKg: 2.8, coinsPerKg: 26,
    color: '#d9a441', belly: '#fff3c4', length: 78,
    fight: 1.4, depth: 0.75, bite: 0.45,
    blurb: 'A flash of gold in the dusk water. Rare!',
  },
  {
    id: 'raja', name: 'Lake King', latin: 'Legend of the Lake',
    rarity: 'legendary', minKg: 3.0, maxKg: 6.5, coinsPerKg: 30,
    color: '#2f3e5e', belly: '#8fb8d8', length: 120,
    fight: 2.0, depth: 1.0, bite: 0.15,
    blurb: 'The one every lake angler is waiting for.',
  },
];

export const SHOP = [
  {
    id: 'bait', name: 'Fragrant Bait', key: '1',
    desc: 'Worm and sweet-corn scent. Fish bite sooner.',
    levels: [25, 45, 70],
    effect: (lvl) => `Bites ${25 + lvl * 20}% faster`,
  },
  {
    id: 'rod', name: 'Sturdy Bamboo Rod', key: '2',
    desc: 'Chosen old bamboo. The line survives bigger fish.',
    levels: [40, 65, 95],
    effect: (lvl) => `Line snaps ${20 + lvl * 15}% less easily`,
  },
  {
    id: 'hook', name: 'Big Hook', key: '3',
    desc: 'A large, sharp hook. Big fish strike more often.',
    levels: [35, 60, 90],
    effect: (lvl) => `Big fish +${15 + lvl * 10}% more often`,
  },
];

export const TENSION = {
  safeHigh: 0.72, // above this the line strains (red zone)
  snapSeconds: 1.4, // seconds in the red zone before the line snaps
  slackSeconds: 3.0, // seconds fully slack before the fish escapes
};

export const COLORS = {
  skyTop: '#2b1e4f',
  skyMid: '#b34a6b',
  skyLow: '#ff9a56',
  sunCore: '#ffd98a',
  sunGlow: '#ff7e5f',
  waterDeep: '#1d3a5f',
  waterMid: '#2e6b8a',
  waterGlow: '#ff9a56',
  pierWood: '#6b4a2f',
  pierDark: '#4a3220',
  hudPanel: 'rgba(16, 20, 38, 0.82)',
  hudLine: 'rgba(255, 255, 255, 0.16)',
  text: '#fff7e8',
  textDim: '#c9c2b4',
  gold: '#f6c453',
  green: '#7ddb8a',
  red: '#ff6b5e',
};
