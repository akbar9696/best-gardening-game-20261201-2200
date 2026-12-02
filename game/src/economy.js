// Sunpatch Garden — the garden economy: buying seed, selling the harvest,
// feeding the soil. Prices move with the season (the season's crops pay a
// premium) and with the daily market drift, so when to sell is a real call.

import { CROP_BY_ID, TUNING, seasonOfDay } from './config.js';

export function seedCost(crop) {
  return crop.seedCost;
}

export function sellPrice(game, crop) {
  const season = seasonOfDay(game.day);
  const seasonMult = crop.season === season.id ? TUNING.sellInSeason : TUNING.sellOutSeason;
  return Math.max(1, Math.round(crop.sellBase * seasonMult * game.prices[crop.id]));
}

export function buySeed(game, cropId, count = 1) {
  const crop = CROP_BY_ID[cropId];
  const cost = crop.seedCost * count;
  if (game.coins < cost) return { ok: false, reason: `Need ${cost} coins for ${count} ${crop.name} seed${count === 1 ? '' : 's'}.` };
  game.coins -= cost;
  game.seeds[cropId] = (game.seeds[cropId] ?? 0) + count;
  return { ok: true, reason: `Bought ${count} ${crop.name} seed${count === 1 ? '' : 's'} for ${cost} coins.` };
}

export function plantSeed(game, plot, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (plot.crop !== null) return { ok: false, reason: 'That bed is already planted.' };
  if ((game.seeds[cropId] ?? 0) < 1) return { ok: false, reason: `No ${crop.name} seeds left — buy more in the seed shop.` };
  game.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.progress = 0;
  plot.fertility = Math.max(0, plot.fertility - 2);
  game.plantedCount += 1;
  return { ok: true, reason: `Planted ${crop.name}. Keep it watered!` };
}

export function waterPlot(game, plot) {
  if (plot.moisture >= 100) return { ok: false, reason: 'This soil is already soaked.' };
  plot.moisture = Math.min(100, plot.moisture + TUNING.moistureWater);
  plot.wateredToday = true;
  game.wateredCount += 1;
  return { ok: true, reason: 'Watered. The soil drinks it in.' };
}

export function harvestPlot(game, plot) {
  if (plot.crop === null) return { ok: false, reason: 'Nothing planted here.' };
  if (plot.progress < 1) return { ok: false, reason: 'Not ripe yet — give it another day or two.' };
  const crop = CROP_BY_ID[plot.crop];
  game.harvest[crop.id] += 1;
  game.harvestedCount += 1;
  plot.crop = null;
  plot.progress = 0;
  plot.fertility = Math.max(0, plot.fertility - TUNING.fertilityPerHarvest);
  return { ok: true, reason: `Picked a ${crop.name}! Worth ${sellPrice(game, crop)} coins at today's market.`, crop };
}

export function compostPlot(game, plot) {
  if (game.coins < TUNING.compostCost) return { ok: false, reason: `Compost costs ${TUNING.compostCost} coins.` };
  if (plot.fertility >= 100) return { ok: false, reason: 'This soil is already rich.' };
  game.coins -= TUNING.compostCost;
  plot.fertility = Math.min(100, plot.fertility + TUNING.fertilityCompost);
  return { ok: true, reason: 'Compost worked in — the soil is rich again.' };
}

export function sellAll(game) {
  let total = 0;
  let count = 0;
  for (const cropId of Object.keys(game.harvest)) {
    const n = game.harvest[cropId];
    if (n <= 0) continue;
    const crop = CROP_BY_ID[cropId];
    total += sellPrice(game, crop) * n;
    count += n;
    game.harvest[cropId] = 0;
  }
  if (count === 0) return { ok: false, reason: 'Nothing to sell yet — harvest a crop first.' };
  game.coins += total;
  game.earned += total;
  return { ok: true, reason: `Sold ${count} crop${count === 1 ? '' : 's'} for ${total} coins!`, total, count };
}

export function harvestValue(game) {
  let total = 0;
  for (const cropId of Object.keys(game.harvest)) {
    total += sellPrice(game, CROP_BY_ID[cropId]) * game.harvest[cropId];
  }
  return total;
}
