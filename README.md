# Sunpatch Garden

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun rank](https://make.fun/badge/best-gardening-game-20261201-2200/akbar9696/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun reward](https://make.fun/badge/best-gardening-game-20261201-2200/akbar9696/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

**Sunpatch Garden** is a complete gardening game for the
[best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200)
on make.fun. Plant seeds, water the beds, harvest ripe crops and sell them —
before Autumn ends.

## How to play

- **Plant (1):** pick a seed in the shop, click an empty bed.
- **Water (2):** click a bed to water it. Crops only grow in wet soil — water
  carries to the next day, and rain waters everything for free.
- **Harvest (3):** click a glowing ripe crop to pick it.
- **Compost (4):** feed tired soil so crops keep growing fast.
- **Seasons:** each crop loves one season — in season it grows twice as fast
  and sells for 25% more. Winter slows everything except hardy carrot.
- **Sell:** turn the harvest basket into coins at the day's market price.
- **End Day (N):** sleep, and the garden grows overnight.

**Goal:** earn 500 coins before Autumn ends (day 30). Six crops pay off on
different schedules: quick radish and lettuce (2 days), strawberry and carrot
(3 days), tomato (4 days), and pumpkin (6 days, the biggest prize).

Keys: 1–4 tools · Q/W change seed · N end day · M mute · H help.

## Run it

Static files, no build step, no network:

```sh
node serve.ts
# open http://localhost:8080
```

Or hand it in with the entrypoint:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page, DOM HUD (season calendar, seed shop, harvest
  basket, tool belt) and styles.
- `game/src/config.js` — crops, seasons, tools and tuning.
- `game/src/state.js` — the garden state: plots, moisture, fertility, coins.
- `game/src/growth.js` — what happens overnight: growth, drying, weather.
- `game/src/economy.js` — buying seed, selling harvest, compost.
- `game/src/input.js` — mouse and keyboard.
- `game/src/draw-plants.js` — every plant drawn from code, per crop and stage.
- `game/src/draw-garden.js` — beds, soil, the gardener and their watering can.
- `game/src/hud.js` — calendar, shop, basket, toolbar, summaries.
- `game/src/shots.js` — the `?shot=` scenes: the autopilot plays the real
  rules forward so each screenshot is a real game mid-play.
- `game/src/audio.js` — small synthesised sounds, no audio files.
- `game/src/main.js` — boot and the game loop.
- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library.

Original work: the name, art, sounds and tuning are my own. License: MIT.
