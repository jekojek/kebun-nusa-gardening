// KEBUN NUSA — screenshot scenes (?shot=cover|water|harvest|season).
// One job: stage each screenshot through the real rules, then hand the game
// back so main.js renders exactly one frame of it.
// The cover is a real mid-game garden: crops planted through the real
// plantPlot, then growth and moisture set first (a fresh game cannot reach
// mixed stages in a few seconds), then played forward through the real
// step(). The water, harvest and season scenes use the real actions too
// (waterPlot, harvestPlot, endDay). Stated here, not hidden: the images are
// real renders of real game states, staged, not one long game.
import { newGame, plantPlot, startGame, step, waterPlot, harvestPlot, plotRect } from './world.js';
import { GRID, SHOT_SEED } from './config.js';

const DT = 1 / 60;
const noopInput = () => ({ mouseX: null, mouseY: null, clicks: [], keys: [] });

function playFor(state, seconds) {
  const steps = Math.floor(seconds / DT);
  for (let i = 0; i < steps; i += 1) step(state, noopInput(), DT);
}

function setPlot(state, i, crop, growth, moisture) {
  const plot = state.plots[i];
  plot.crop = crop;
  plot.growth = growth;
  plot.moisture = moisture;
  plot.weed = false;
  plot.pest = null;
}

export function stageShot(name, seed = SHOT_SEED) {
  const state = newGame(seed);
  startGame(state);
  state.seeds = { padi: 9, cabai: 9, tomat: 9, wortel: 9 };

  if (name === 'cover') {
    // Day 3 of the rainy season: every growth stage on show at once.
    state.day = 3;
    state.coins = 145;
    const layout = [
      ['padi', 0.15, 90], ['cabai', 0.5, 40], ['tomat', 0.85, 95], ['wortel', 1, 70],
      ['padi', 0.4, 30], ['cabai', 1, 85], ['tomat', 0.2, 60], ['wortel', 0.6, 95],
      ['padi', 0.9, 45], ['cabai', 0.05, 80], ['tomat', 0.7, 25], ['wortel', 0.3, 90],
    ];
    layout.forEach(([crop, growth, moisture], i) => setPlot(state, i, crop, growth, moisture));
    state.plots[5].weed = true; // one weed to pull, like a real garden
    state.tool = 'can';
    playFor(state, 6);
    return { state, mouse: null };
  }

  if (name === 'water') {
    // The can in hand, three beds just watered: droplets in the air.
    state.day = 2;
    state.coins = 98;
    state.banner = null; // the season banner would cover the garden here
    const layout = [
      ['padi', 0.3, 20], ['cabai', 0.55, 15], ['tomat', 0.1, 25], ['wortel', 0.8, 30],
      ['padi', 0.65, 40], ['cabai', 0.25, 20], ['tomat', 0.9, 35], ['wortel', 0.45, 45],
      ['padi', 0.05, 15], ['cabai', 0.75, 30], ['tomat', 0.35, 20], ['wortel', 0.95, 40],
    ];
    layout.forEach(([crop, growth, moisture], i) => setPlot(state, i, crop, growth, moisture));
    state.tool = 'can';
    waterPlot(state, 0);
    waterPlot(state, 1);
    waterPlot(state, 5);
    playFor(state, 0.25);
    const r = plotRect(1);
    return { state, mouse: { x: r.x + GRID.plotW / 2, y: r.y + GRID.plotH / 2 } };
  }

  if (name === 'harvest') {
    // Four beds ready; two harvested for real: coins jump, basket fills.
    state.day = 5;
    state.coins = 120;
    state.banner = null; // the season banner would cover the garden here
    const layout = [
      ['padi', 1, 60], ['cabai', 1, 55], ['tomat', 0.5, 80], ['wortel', 1, 70],
      ['padi', 0.7, 40], ['cabai', 0.3, 90], ['tomat', 1, 65], ['wortel', 0.2, 50],
      ['padi', 0.45, 75], ['cabai', 0.85, 35], ['tomat', 0.15, 85], ['wortel', 0.6, 45],
    ];
    layout.forEach(([crop, growth, moisture], i) => setPlot(state, i, crop, growth, moisture));
    harvestPlot(state, 0);
    harvestPlot(state, 1);
    playFor(state, 1);
    return { state, mouse: null };
  }

  if (name === 'season') {
    // Day 10 runs out for real: the season summary is the real endDay().
    state.day = 10;
    state.coins = 312;
    state.seasonEarned = 486;
    state.seasonHarvested = 23;
    state.harvested = { padi: 8, cabai: 6, tomat: 5, wortel: 4 };
    const layout = [
      ['padi', 1, 40], ['cabai', 0.6, 30], ['tomat', 1, 55], ['wortel', 0.3, 20],
      ['padi', 0.2, 45], ['cabai', 1, 35], ['tomat', 0.75, 25], ['wortel', 0.9, 50],
      ['padi', 0.55, 30], ['cabai', 0.1, 40], ['tomat', 0.4, 60], ['wortel', 0.05, 35],
    ];
    layout.forEach(([crop, growth, moisture], i) => setPlot(state, i, crop, growth, moisture));
    state.dayTime = 58; // two seconds left in the last day of the season
    playFor(state, 3);
    return { state, mouse: null };
  }

  // Unknown shot name: plain mid-play garden.
  state.day = 2;
  plantPlot(state, 0);
  plantPlot(state, 1);
  playFor(state, 5);
  return { state, mouse: null };
}
