// Sunpatch Garden — the screenshot scenes behind ?shot=cover|water|market|harvest.
// Each one plays the real rules forward from a fresh garden for a fixed
// number of days, steered by a simple autopilot (harvest what is ripe, plant
// the season's best seed the purse can afford, water what is thirsty), so
// every frame is what a real game looks like after that many days, and the
// same seed always gives the same frame. No state is faked: the screenshots
// are renders of the game itself, mid-play.

import { CROPS, TUNING } from './config.js';
import { buySeed, compostPlot, harvestPlot, plantSeed, sellAll, waterPlot } from './economy.js';
import { advanceDay } from './growth.js';
import { isReady, newGame } from './state.js';

// Which seed the autopilot plants in a plot: each plot has its own slot
// crop, cycled across all six crops, so the garden always shows variety —
// fast radish beside slow pumpkin — and the beds fall out of step, with
// some crops ripe while others are still young.
function pickSeed(game, plotIndex) {
  const slot = CROPS[plotIndex % CROPS.length];
  if (game.coins >= slot.seedCost || (game.seeds[slot.id] ?? 0) > 0) return slot;
  const affordable = CROPS.filter((c) => game.coins >= c.seedCost || (game.seeds[c.id] ?? 0) > 0);
  if (affordable.length > 0) return affordable[plotIndex % affordable.length];
  return null;
}

function playOneDay(game) {
  // Harvest everything ripe first, then sell it so the purse stays full.
  for (const plot of game.plots) {
    if (isReady(plot)) harvestPlot(game, plot);
  }
  sellAll(game);
  // Plant every empty bed with the season's seed.
  game.plots.forEach((plot, i) => {
    if (plot.crop !== null) return;
    const crop = pickSeed(game, i);
    if (crop === null) return;
    if ((game.seeds[crop.id] ?? 0) < 1) buySeed(game, crop.id, 1);
    plantSeed(game, plot, crop.id);
  });
  // Water anything thirsty, feed soil that is spent.
  for (const plot of game.plots) {
    if (plot.crop !== null && plot.moisture < 60) waterPlot(game, plot);
    if (plot.fertility < 55 && game.coins >= TUNING.compostCost) compostPlot(game, plot);
  }
  advanceDay(game);
}

function playDays(game, days) {
  for (let d = 0; d < days; d += 1) playOneDay(game);
  // One last morning round so the frame shows ripe crops and full beds.
  for (const plot of game.plots) {
    if (isReady(plot)) continue;
    if (plot.crop !== null && plot.moisture < 60) waterPlot(game, plot);
  }
}

function firstReadyPlot(game) {
  const i = game.plots.findIndex(isReady);
  if (i === -1) return { bed: 1, index: 1 };
  return { bed: Math.floor(i / TUNING.plotsPerBed), index: i % TUNING.plotsPerBed };
}

function firstPlantedPlot(game) {
  const i = game.plots.findIndex((p) => p.crop !== null);
  if (i === -1) return { bed: 1, index: 1 };
  return { bed: Math.floor(i / TUNING.plotsPerBed), index: i % TUNING.plotsPerBed };
}

// Stage one scene and return how the frame should be posed: which tool is
// in hand and which plot the mouse rests on.
export function stageShot(name, seed = 1) {
  const game = newGame(seed);
  if (name === 'water') {
    playDays(game, 3);
    const hover = firstPlantedPlot(game);
    return { game, tool: 'water', hover, mouse: plotCenter(hover) };
  }
  if (name === 'market') {
    playDays(game, 13);
    // Leave the morning's harvest in the basket so the inventory is full,
    // then replant the emptied beds so the garden still looks alive.
    for (const plot of game.plots) {
      if (isReady(plot)) harvestPlot(game, plot);
    }
    game.plots.forEach((plot, i) => {
      if (plot.crop !== null) return;
      const crop = pickSeed(game, i);
      if (crop === null) return;
      if ((game.seeds[crop.id] ?? 0) < 1) buySeed(game, crop.id, 1);
      plantSeed(game, plot, crop.id);
      waterPlot(game, plot);
    });
    const hover = firstPlantedPlot(game);
    return { game, tool: 'harvest', hover, mouse: plotCenter(hover) };
  }
  if (name === 'harvest') {
    playDays(game, 22);
    const hover = firstReadyPlot(game);
    return { game, tool: 'harvest', hover, mouse: plotCenter(hover) };
  }
  // Cover: a full summer garden, beds at every stage, can in hand.
  playDays(game, 12);
  const hover = { bed: 1, index: 2 };
  return { game, tool: 'water', hover, mouse: plotCenter(hover) };
}

function plotCenter({ bed, index }) {
  // Virtual garden coordinates of a plot's centre (see draw-garden.js).
  const bedY = 56 + bed * 110;
  const plotW = (760 - 48 - 8 * 3) / 4;
  return {
    x: 24 + index * (plotW + 8) + plotW / 2,
    y: bedY + 8 + 40,
  };
}
