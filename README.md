# KEBUN NUSA — a gardening game

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/competitions/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/jekojek/kebun-nusa-gardening/rank.svg)](https://make.fun/competitions/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/jekojek/kebun-nusa-gardening/reward.svg)](https://make.fun/competitions/best-gardening-game-20261201-2200)

Made for the [make.fun gardening game bounty](https://make.fun/competitions/best-gardening-game-20261201-2200). Play it here: https://jekojek.github.io/kebun-nusa-gardening/

**KEBUN NUSA** is an Indonesian garden: 12 beds, four crops (Padi, Cabai,
Tomat, Wortel), four seasons of 10 days each. Plant a seed, keep the soil
wet, pull the weeds, shoo the pests, and harvest before the day ends. Each
season favours one crop with a +50% sell price.

## How to play

- **Click a bed** to plant / water / harvest — the mouse does everything.
- **1–4** pick a seed, **W** picks the watering can, **Space** ends the day early.
- Dry soil stops growth. Weeds slow a bed to half speed. A pest eats its
  crop after 12 seconds unless you click it away.
- A day is 60 seconds. Day 10 ends the season; the next season brings a
  new bonus crop.

## Run it

Open `game/index.html` in a desktop browser, or serve the folder:

```
node serve.ts   # http://localhost:8080
```

The entrypoint for the make.fun grader is `main.ts` (Node 22, standard
library only): it copies `game/` and `screenshots/` to the output directory
and writes `dossier.json`.

## Screenshots

The four screenshots are real renders of the game, staged through the real
rules (see `game/src/shots.js`): the cover garden, watering with the can,
a harvest that pays, and the season summary.

Built with make.fun — come build on [make.fun](https://make.fun/?ref=xesesfrd) (referral code `xesesfrd`).
