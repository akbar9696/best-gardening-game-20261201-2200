// Sunpatch Garden — the game state: one object that holds the whole garden.
// A plot is one square of soil: what is planted there, how far along it is,
// how wet the soil is and how rich it is. Water and soil carry between days,
// which is what makes the day-to-day choices matter.

import { CROPS, TUNING, seasonOfDay } from './config.js';
import { daySeed, mulberry32, pickWeighted } from './rng.js';

export function newPlot() {
  return {
    crop: null, // crop id or null when empty
    progress: 0, // 0..1 of the way to harvest
    moisture: TUNING.moistureStart,
    fertility: TUNING.fertilityStart,
    wateredToday: false,
  };
}

export function newGame(seed = 1) {
  const plots = [];
  for (let b = 0; b < TUNING.beds; b += 1) {
    for (let p = 0; p < TUNING.plotsPerBed; p += 1) plots.push(newPlot());
  }
  const game = {
    seed,
    day: 1,
    year: 1,
    coins: TUNING.startCoins,
    seeds: { ...TUNING.startSeeds },
    harvest: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    plots,
    weather: rollWeather(seed, 1),
    prices: rollPrices(seed, 1),
    earned: 0, // coins earned from selling, for the goal
    harvestedCount: 0,
    plantedCount: 0,
    wateredCount: 0,
    lastSummary: null, // lines the end-of-day panel shows
    won: false,
    lost: false,
  };
  return game;
}

export function rollWeather(seed, day) {
  const rng = mulberry32(daySeed(seed, day));
  return pickWeighted(rng, [
    ['sunny', TUNING.weatherSun],
    ['cloudy', TUNING.weatherCloud],
    ['rain', 1 - TUNING.weatherSun - TUNING.weatherCloud],
  ]);
}

// The market drifts a little every day, per crop, so selling on the right
// day is worth a few extra coins.
export function rollPrices(seed, day) {
  const rng = mulberry32(daySeed(seed, day) ^ 0x9e3779b9);
  const prices = {};
  for (const crop of CROPS) prices[crop.id] = 0.85 + rng() * 0.3;
  return prices;
}

export function seasonNow(game) {
  return seasonOfDay(game.day);
}

export function plotAt(game, bed, index) {
  return game.plots[bed * TUNING.plotsPerBed + index];
}

export function isReady(plot) {
  return plot.crop !== null && plot.progress >= 1;
}

export function stageOf(plot) {
  if (plot.crop === null) return -1;
  if (plot.progress >= 1) return 4;
  return Math.min(3, Math.floor(plot.progress * 4));
}

export function readyCount(game) {
  return game.plots.filter(isReady).length;
}

export function plantedCount(game) {
  return game.plots.filter((p) => p.crop !== null).length;
}

export function goalMet(game) {
  return game.earned >= TUNING.goalCoins;
}
