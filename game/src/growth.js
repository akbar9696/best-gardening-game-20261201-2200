// Sunpatch Garden — what happens overnight when the player ends the day.
// Crops grow only when their soil is wet enough; growth is faster in the
// crop's own season and in rich soil, slower out of season and in winter.
// Rain waters every bed for free. Moisture and fertility carry over, so a
// bed left dry or spent yesterday is still dry or spent tomorrow.

import { CROP_BY_ID, TUNING, seasonOfDay } from './config.js';
import { isReady, rollPrices, rollWeather } from './state.js';

export function growthRate(game, plot) {
  const crop = CROP_BY_ID[plot.crop];
  const season = seasonOfDay(game.day);
  let rate = crop.season === season.id ? TUNING.growthInSeason : TUNING.growthOutSeason;
  if (season.id === 'winter' && crop.id !== 'carrot') rate *= TUNING.growthWinter;
  const soil = TUNING.growthFertilityFloor
    + (1 - TUNING.growthFertilityFloor) * (plot.fertility / 100);
  return rate * soil;
}

// End the day: grow every watered crop, dry the soil, roll tomorrow's
// weather and prices, and write the summary lines the panel shows.
export function advanceDay(game) {
  const summary = [];
  const season = seasonOfDay(game.day);
  let grew = 0;
  let becameReady = 0;
  let thirsty = 0;

  for (const plot of game.plots) {
    if (plot.crop === null) {
      plot.moisture = Math.max(0, plot.moisture - TUNING.moistureDryPerDay);
      continue;
    }
    const wasReady = isReady(plot);
    if (plot.moisture >= TUNING.moistureNeed) {
      const rate = growthRate(game, plot);
      plot.progress = Math.min(1, plot.progress + rate / CROP_BY_ID[plot.crop].days);
      grew += 1;
      if (!wasReady && isReady(plot)) becameReady += 1;
    } else {
      thirsty += 1;
    }
    plot.moisture = Math.max(0, plot.moisture - TUNING.moistureDryPerDay);
    plot.wateredToday = false;
  }

  if (game.weather === 'rain') {
    for (const plot of game.plots) {
      plot.moisture = Math.min(100, plot.moisture + TUNING.moistureRain);
    }
    summary.push('Rain fell overnight — every bed is soaked.');
  }
  if (grew > 0) summary.push(`${grew} crop${grew === 1 ? '' : 's'} grew overnight.`);
  if (becameReady > 0) summary.push(`${becameReady} crop${becameReady === 1 ? ' is' : 's are'} ready to harvest!`);
  if (thirsty > 0) summary.push(`${thirsty} crop${thirsty === 1 ? '' : 's'} stayed thirsty — no growth without water.`);

  game.day += 1;
  if (game.day > 40) {
    game.day = 1;
    game.year += 1;
    summary.push(`Year ${game.year} begins — a fresh spring.`);
  }
  const nextSeason = seasonOfDay(game.day);
  if (nextSeason.id !== season.id) {
    summary.push(`${nextSeason.name} arrives: ${nextSeason.bonus}.`);
  }
  if (game.day === TUNING.goalDay + 1 && game.earned < TUNING.goalCoins) {
    game.lost = true;
    summary.push(`Autumn ended at ${game.earned} of ${TUNING.goalCoins} coins — the goal slipped away, but the garden goes on.`);
  }
  if (game.earned >= TUNING.goalCoins && !game.won) {
    game.won = true;
    summary.push(`Goal reached — ${game.earned} coins earned! The garden is yours.`);
  }

  game.weather = rollWeather(game.seed, game.day);
  game.prices = rollPrices(game.seed, game.day);
  game.lastSummary = summary;
  return summary;
}
