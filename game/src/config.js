// KEBUN NUSA — tuning & palette. One job: every number the garden balances on.
export const VIEW_W = 960;
export const VIEW_H = 600;

export const DAY_LENGTH = 60;    // seconds of real time in one garden day
export const DAYS_PER_SEASON = 10;

export const GRID = {
  cols: 4,
  rows: 3,
  x: 70,
  y: 92,
  plotW: 150,
  plotH: 104,
  gap: 14,
};

// Right panel (shop + basket) and bottom bar (seed belt + tools).
export const PANEL = { x: 736, y: 92, w: 204, h: 348 };
export const BELT = { x: 70, y: 452, w: 870, h: 128 };

export const CROPS = {
  padi:   { name: 'Padi',   days: 3, sell: 40, seedCost: 8, color: '#e8c84a', leaf: '#7fae3e' },
  cabai:  { name: 'Cabai',  days: 2, sell: 25, seedCost: 5, color: '#e8443c', leaf: '#3e8e4a' },
  tomat:  { name: 'Tomat',  days: 2, sell: 30, seedCost: 6, color: '#ff6b4a', leaf: '#4a9e4a' },
  wortel: { name: 'Wortel', days: 1, sell: 15, seedCost: 3, color: '#ff8c2e', leaf: '#5aa844' },
};
export const CROP_ORDER = ['padi', 'cabai', 'tomat', 'wortel'];

export const SEASONS = [
  { name: 'Hujan',   bonusCrop: 'padi',   bonusMult: 1.5, dryRate: 0.55, sky: '#1d3a5f' },
  { name: 'Kemarau', bonusCrop: 'cabai',  bonusMult: 1.5, dryRate: 1.6,  sky: '#5f3a1d' },
  { name: 'Semi',    bonusCrop: 'tomat',  bonusMult: 1.5, dryRate: 1.0,  sky: '#2d5f3a' },
  { name: 'Panen',   bonusCrop: 'wortel', bonusMult: 1.5, dryRate: 1.0,  sky: '#5f4a1d' },
];

export const GROWTH = {
  dryPerSec: 2.2,      // moisture points lost per second (times season dryRate)
  wateredAt: 25,       // growth only advances above this moisture
  weedSlow: 0.5,       // growth multiplier while a weed sits on the plot
  weedChance: 0.012,   // per plot, per second, a weed sprouts
  pestChance: 0.006,   // per planted plot, per second, a pest arrives
  pestEatSecs: 12,     // seconds a pest gets before it eats the crop
};

export const ECONOMY = {
  startCoins: 60,
  startSeeds: { padi: 2, cabai: 2, tomat: 1, wortel: 2 },
};

export const COLORS = {
  skyTop: '#274b2f',
  skyBottom: '#16281c',
  soilDry: '#6b4a2f',
  soilWet: '#4a2f1d',
  soilEdge: '#8a6a45',
  plotEmpty: '#5d4028',
  hudBg: 'rgba(6,14,8,0.6)',
  hudText: '#ffffff',
  hudDim: '#b8d4b0',
  gold: '#ffd94a',
  water: '#5db8ff',
  panelBg: 'rgba(10,22,12,0.72)',
  panelEdge: '#3c5a40',
  button: '#3e7a44',
  buttonText: '#ffffff',
  danger: '#ff5470',
  weed: '#2e6b2e',
  pest: '#b44dff',
};

export const SHOT_SEED = 11;
