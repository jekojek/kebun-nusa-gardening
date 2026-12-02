// KEBUN NUSA — screenshot scenes (?shot=cover|water|harvest|season).
// One job: stage each screenshot through the real rules, then hand the game
// back so main.js renders exactly one frame of it.
// The cover, water and harvest scenes are staged setups (a fresh game cannot
// reach a full mixed garden in a few seconds): the beds, growth and coins
// shown there are setup values, stated in each scene's comment. What is
// never staged is a RESULT: the water scene waters for real, the harvest
// scene harvests for real, and the season scene plays a whole 10-day season
// for real — every figure in its summary was earned by the actions below,
// nothing is assigned.
import { newGame, plantPlot, startGame, step, waterPlot, harvestPlot, plotRect, nextDay, buySeed, pullWeed, shooPest } from './world.js';
import { DAYS_PER_SEASON, GRID, SHOT_SEED } from './config.js';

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

// Tend the garden through the real actions: shoo pests, pull weeds,
// harvest what is ready, water dry beds, plant empty beds (buying seed
// with earned coins when out). Crops rotate so the garden stays mixed.
const ROTATION = ['padi', 'cabai', 'tomat', 'wortel'];
function tendGarden(state) {
  for (let i = 0; i < state.plots.length; i += 1) {
    const plot = state.plots[i];
    if (plot.pest) shooPest(state, i);
    if (plot.weed) pullWeed(state, i);
    if (plot.crop && plot.growth >= 1) harvestPlot(state, i);
  }
  for (let i = 0; i < state.plots.length; i += 1) {
    const plot = state.plots[i];
    if (plot.crop && plot.moisture < 60) waterPlot(state, i);
  }
  for (let i = 0; i < state.plots.length; i += 1) {
    const plot = state.plots[i];
    if (plot.crop) continue;
    const crop = ROTATION[(i + state.day) % ROTATION.length];
    state.selectedSeed = crop;
    state.tool = `seed:${crop}`;
    if ((state.seeds[crop] || 0) <= 0) buySeed(state, crop);
    plantPlot(state, i);
  }
}

// Play a whole season for real: 10 days of tending, one day at a time.
// Days end on their own clock; after day 10 the screen is the season
// summary produced by the real endDay() from these earnings.
function playSeason(state) {
  for (let day = 1; day <= DAYS_PER_SEASON; day += 1) {
    tendGarden(state);
    while (state.screen === 'play') {
      playFor(state, 1);
      if (state.screen !== 'play') break;
      tendGarden(state);
    }
    if (day < DAYS_PER_SEASON) nextDay(state);
  }
}

export function stageShot(name, seed = SHOT_SEED) {
  const state = newGame(seed);
  startGame(state);

  if (name === 'cover') {
    // Day 3 of the rainy season (staged setup): every growth stage on show
    // at once. Coins and beds are setup values; the garden is then played
    // forward 6 seconds through the real step().
    state.day = 3;
    state.coins = 145;
    state.seeds = { padi: 9, cabai: 9, tomat: 9, wortel: 9 };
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
    // The can in hand, three beds just watered for real: droplets in the air.
    state.day = 2;
    state.coins = 98;
    state.seeds = { padi: 9, cabai: 9, tomat: 9, wortel: 9 };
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
    state.seeds = { padi: 9, cabai: 9, tomat: 9, wortel: 9 };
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
    // A whole season played for real from the real starting economy
    // (60 coins, 7 seeds): 10 days of planting, watering, weeding and
    // harvesting through the real actions. The season summary that appears
    // after day 10 is produced by the real endDay() from these earnings —
    // no figure is assigned. (The garden behind the summary is whatever
    // is left growing at the end of day 10.)
    playSeason(state);
    if (state.screen !== 'summary' || !state.summary || state.summary.kind !== 'season') {
      throw new Error('season shot: season summary not reached after 10 real days');
    }
    return { state, mouse: null };
  }

  // Unknown shot name: plain mid-play garden.
  state.day = 2;
  plantPlot(state, 0);
  plantPlot(state, 1);
  playFor(state, 5);
  return { state, mouse: null };
}
