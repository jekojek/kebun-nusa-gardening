// KEBUN NUSA — the simulation. One job: garden state, growth, clicks, days.
// Pure logic: no DOM, no canvas. The renderer only reads this state.
import { BELT, COLORS, CROPS, CROP_ORDER, DAY_LENGTH, DAYS_PER_SEASON, ECONOMY, GRID, GROWTH, PANEL, SEASONS } from './config.js';
import { mulberry32, range } from './random.js';
import { sfxCoin, sfxDay, sfxHarvest, sfxPest, sfxPlant, sfxSeason, sfxWater, sfxWeed } from './audio.js';

export function newGame(seed) {
  const rng = mulberry32(seed);
  const plots = [];
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) {
    plots.push({ crop: null, growth: 0, moisture: 55, weed: false, pest: null });
  }
  return {
    rng,
    seed,
    screen: 'title', // 'title' | 'play' | 'summary'
    time: 0,
    day: 1,
    seasonIdx: 0,
    dayTime: 0,
    coins: ECONOMY.startCoins,
    totalEarned: 0,
    totalHarvested: 0,
    seeds: { ...ECONOMY.startSeeds },
    harvested: { padi: 0, cabai: 0, tomat: 0, wortel: 0 },
    plots,
    tool: 'seed:padi',   // 'can' or 'seed:<crop>' — start with a seed in hand
    selectedSeed: 'padi',
    particles: [],        // {x, y, vx, vy, t, life, color, size}
    floaters: [],         // {x, y, text, color, t, life}
    banner: null,         // {text, sub, t, life}
    summary: null,        // {kind: 'day' | 'season', ...}
    dayHarvested: 0,
    dayEarned: 0,
    seasonHarvested: 0,
    seasonEarned: 0,
  };
}

export function seasonOf(state) {
  return SEASONS[state.seasonIdx % SEASONS.length];
}

export function sellPrice(state, crop) {
  const s = seasonOf(state);
  const base = CROPS[crop].sell;
  return s.bonusCrop === crop ? Math.round(base * s.bonusMult) : base;
}

export function plotRect(i) {
  const col = i % GRID.cols;
  const row = Math.floor(i / GRID.cols);
  return {
    x: GRID.x + col * (GRID.plotW + GRID.gap),
    y: GRID.y + row * (GRID.plotH + GRID.gap),
    w: GRID.plotW,
    h: GRID.plotH,
  };
}

export function plotAt(x, y) {
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) {
    const r = plotRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

export function seedCardRect(i) {
  return { x: BELT.x + i * 165, y: BELT.y + 8, w: 155, h: 64 };
}

export function canButtonRect() {
  return { x: BELT.x + 670, y: BELT.y + 8, w: 90, h: 64 };
}

export function endDayButtonRect() {
  return { x: BELT.x + 770, y: BELT.y + 8, w: 100, h: 64 };
}

export function shopRowRect(i) {
  return { x: PANEL.x + 8, y: PANEL.y + 34 + i * 52, w: PANEL.w - 16, h: 44 };
}

export function continueButtonRect() {
  return { x: 350, y: 430, w: 260, h: 56 };
}

function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

function burst(state, x, y, color, n, speed) {
  for (let i = 0; i < n; i += 1) {
    const a = state.rng() * Math.PI * 2;
    const v = range(state.rng, speed * 0.3, speed);
    state.particles.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 50,
      t: 0, life: range(state.rng, 0.4, 0.8),
      color, size: range(state.rng, 2, 5),
    });
  }
}

function droplets(state, x, y) {
  for (let i = 0; i < 14; i += 1) {
    state.particles.push({
      x: x + range(state.rng, -40, 40),
      y: y - 30,
      vx: range(state.rng, -12, 12),
      vy: range(state.rng, 120, 220),
      t: 0, life: range(state.rng, 0.35, 0.6),
      color: COLORS.water, size: range(state.rng, 2, 4),
    });
  }
}

function floater(state, x, y, text, color) {
  state.floaters.push({ x, y, text, color, t: 0, life: 1.2 });
}

export function growthStage(plot) {
  if (!plot.crop) return -1;
  if (plot.growth >= 1) return 3; // ready
  if (plot.growth >= 0.67) return 2;
  if (plot.growth >= 0.34) return 1;
  return 0;
}

export function plantPlot(state, i) {
  const plot = state.plots[i];
  const crop = state.selectedSeed;
  if (plot.crop) return false;
  if ((state.seeds[crop] || 0) <= 0) {
    floater(state, plotRect(i).x + GRID.plotW / 2, plotRect(i).y + 20, 'BENIH HABIS!', COLORS.danger);
    return false;
  }
  state.seeds[crop] -= 1;
  plot.crop = crop;
  plot.growth = 0;
  plot.weed = false;
  plot.pest = null;
  burst(state, plotRect(i).x + GRID.plotW / 2, plotRect(i).y + GRID.plotH / 2, CROPS[crop].leaf, 8, 120);
  sfxPlant();
  return true;
}

export function waterPlot(state, i) {
  const plot = state.plots[i];
  plot.moisture = 100;
  const r = plotRect(i);
  droplets(state, r.x + GRID.plotW / 2, r.y + GRID.plotH / 2);
  sfxWater();
  return true;
}

export function harvestPlot(state, i) {
  const plot = state.plots[i];
  if (!plot.crop || plot.growth < 1) return false;
  const crop = plot.crop;
  const price = sellPrice(state, crop);
  state.coins += price;
  state.totalEarned += price;
  state.dayEarned += price;
  state.seasonEarned += price;
  state.harvested[crop] += 1;
  state.totalHarvested += 1;
  state.dayHarvested += 1;
  state.seasonHarvested += 1;
  const r = plotRect(i);
  burst(state, r.x + GRID.plotW / 2, r.y + GRID.plotH / 2, CROPS[crop].color, 14, 200);
  floater(state, r.x + GRID.plotW / 2, r.y + 16, `+${price}`, COLORS.gold);
  plot.crop = null;
  plot.growth = 0;
  plot.weed = false;
  plot.pest = null;
  sfxHarvest();
  sfxCoin();
  return true;
}

export function pullWeed(state, i) {
  const plot = state.plots[i];
  if (!plot.weed) return false;
  plot.weed = false;
  const r = plotRect(i);
  burst(state, r.x + GRID.plotW / 2, r.y + GRID.plotH / 2, COLORS.weed, 8, 140);
  sfxWeed();
  return true;
}

export function shooPest(state, i) {
  const plot = state.plots[i];
  if (!plot.pest) return false;
  plot.pest = null;
  const r = plotRect(i);
  burst(state, r.x + GRID.plotW / 2, r.y + GRID.plotH / 2, COLORS.pest, 10, 160);
  floater(state, r.x + GRID.plotW / 2, r.y + 16, 'ULAT DIUSIR!', COLORS.pest);
  sfxPest();
  return true;
}

export function buySeed(state, crop) {
  const cost = CROPS[crop].seedCost;
  if (state.coins < cost) return false;
  state.coins -= cost;
  state.seeds[crop] = (state.seeds[crop] || 0) + 1;
  sfxCoin();
  return true;
}

// One click in view units. Hit order: summary button, end-day, belt, shop, plot.
export function handleClick(state, x, y) {
  if (state.screen === 'summary') {
    if (inRect(x, y, continueButtonRect())) nextDay(state);
    return;
  }
  if (state.screen !== 'play') return;

  if (inRect(x, y, endDayButtonRect())) { endDay(state); return; }
  if (inRect(x, y, canButtonRect())) { state.tool = 'can'; return; }
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    if (inRect(x, y, seedCardRect(i))) {
      state.selectedSeed = CROP_ORDER[i];
      state.tool = `seed:${CROP_ORDER[i]}`;
      return;
    }
  }
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const r = shopRowRect(i);
    // The BELI button is the right 54px of the shop row.
    if (x >= r.x + r.w - 54 && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
      buySeed(state, CROP_ORDER[i]);
      return;
    }
  }
  const pi = plotAt(x, y);
  if (pi >= 0) {
    const plot = state.plots[pi];
    if (plot.pest) { shooPest(state, pi); return; }
    if (plot.weed) { pullWeed(state, pi); return; }
    if (plot.crop && plot.growth >= 1) { harvestPlot(state, pi); return; }
    if (state.tool === 'can') waterPlot(state, pi);
    else plantPlot(state, pi);
  }
}

export function endDay(state) {
  const seasonEnd = state.day >= DAYS_PER_SEASON;
  state.summary = {
    kind: seasonEnd ? 'season' : 'day',
    day: state.day,
    season: seasonOf(state).name,
    nextSeason: SEASONS[(state.seasonIdx + 1) % SEASONS.length].name,
    harvested: state.dayHarvested,
    earned: state.dayEarned,
    seasonHarvested: state.seasonHarvested,
    seasonEarned: state.seasonEarned,
    coins: state.coins,
  };
  state.screen = 'summary';
  if (seasonEnd) sfxSeason();
  else sfxDay();
}

export function nextDay(state) {
  const wasSeasonEnd = state.summary && state.summary.kind === 'season';
  state.summary = null;
  state.dayHarvested = 0;
  state.dayEarned = 0;
  if (wasSeasonEnd) {
    state.seasonIdx += 1;
    state.day = 1;
    state.seasonHarvested = 0;
    state.seasonEarned = 0;
    state.banner = {
      text: `MUSIM ${seasonOf(state).name.toUpperCase()}`,
      sub: `${CROPS[seasonOf(state).bonusCrop].name} panen +50%`,
      t: 0, life: 2.4,
    };
  } else {
    state.day += 1;
  }
  state.dayTime = 0;
  state.screen = 'play';
}

export function startGame(state) {
  const seed = state.seed;
  const fresh = newGame(seed);
  Object.assign(state, fresh);
  state.screen = 'play';
  state.banner = { text: 'MUSIM HUJAN', sub: 'Padi panen +50% · tanah lama basah', t: 0, life: 2.4 };
}

// One fixed step. `input` is {mouseX, mouseY, clicks[], keys[]}.
export function step(state, input, dt) {
  state.time += dt;

  if (state.banner) {
    state.banner.t += dt;
    if (state.banner.t > state.banner.life) state.banner = null;
  }
  for (const pt of state.particles) {
    pt.t += dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 300 * dt;
  }
  state.particles = state.particles.filter((pt) => pt.t < pt.life);
  for (const f of state.floaters) {
    f.t += dt;
    f.y -= 30 * dt;
  }
  state.floaters = state.floaters.filter((f) => f.t < f.life);

  // Keys: 1-4 pick a seed, W picks the can, Space ends the day early.
  if (input.keys) {
    for (const code of input.keys) {
      if (code === 'Digit1') { state.selectedSeed = 'padi'; state.tool = 'seed:padi'; }
      if (code === 'Digit2') { state.selectedSeed = 'cabai'; state.tool = 'seed:cabai'; }
      if (code === 'Digit3') { state.selectedSeed = 'tomat'; state.tool = 'seed:tomat'; }
      if (code === 'Digit4') { state.selectedSeed = 'wortel'; state.tool = 'seed:wortel'; }
      if (code === 'KeyW') state.tool = 'can';
      if (code === 'Space' && state.screen === 'play') endDay(state);
    }
    input.keys.length = 0;
  }

  // Clicks go through the same hit-testing a human click does.
  if (input.clicks) {
    for (const c of input.clicks) handleClick(state, c.x, c.y);
    input.clicks.length = 0;
  }

  if (state.screen !== 'play') return;

  state.dayTime += dt;
  if (state.dayTime >= DAY_LENGTH) { endDay(state); return; }

  const season = seasonOf(state);
  for (let i = 0; i < state.plots.length; i += 1) {
    const plot = state.plots[i];
    // Soil dries; dry soil stalls growth.
    plot.moisture = Math.max(0, plot.moisture - GROWTH.dryPerSec * season.dryRate * dt);
    if (plot.crop && plot.growth < 1) {
      if (!plot.pest && plot.moisture > GROWTH.wateredAt) {
        const slow = plot.weed ? GROWTH.weedSlow : 1;
        plot.growth = Math.min(1, plot.growth + (dt / (CROPS[plot.crop].days * DAY_LENGTH)) * slow);
      }
    }
    // A pest left alone eats the crop.
    if (plot.pest) {
      plot.pest.t += dt;
      if (plot.pest.t > GROWTH.pestEatSecs) {
        const r = plotRect(i);
        floater(state, r.x + GRID.plotW / 2, r.y + 16, 'DIMAKAN ULAT!', COLORS.danger);
        plot.crop = null;
        plot.growth = 0;
        plot.pest = null;
      }
    }
    // Weeds sprout only on planted beds: a weed on an empty bed has no
    // gameplay effect, so it must not spawn there. Pests arrive on planted
    // plots only (unchanged).
    if (plot.crop && !plot.weed && state.rng() < GROWTH.weedChance * dt) plot.weed = true;
    if (plot.crop && !plot.pest && state.rng() < GROWTH.pestChance * dt) {
      plot.pest = { t: 0 };
    }
  }
}
