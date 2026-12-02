// Sunpatch Garden — the interface around the canvas: the season calendar,
// the seed shop and harvest basket, the tool belt, the message line, the
// end-of-day summary and the help panel. All of it is plain DOM so the text
// stays crisp in a screenshot.

import { CROP_BY_ID, CROPS, SEASONS, SEASON_LENGTH, TOOLS, TUNING, dayInSeason, seasonOfDay } from './config.js';
import { harvestValue, sellPrice } from './economy.js';
import { isReady, readyCount, stageOf } from './state.js';
import { STAGE_NAMES } from './config.js';

function el(id) {
  return document.getElementById(id);
}

function weatherIcon(weather) {
  return weather === 'sunny' ? '☀️ Sunny' : weather === 'rain' ? '🌧️ Rain' : '☁️ Cloudy';
}

function seasonDots(game) {
  const season = seasonOfDay(game.day);
  const dots = [];
  for (let i = 0; i < SEASON_LENGTH; i += 1) {
    dots.push(`<span class="dot${i < dayInSeason(game.day) ? ' past' : ''}${i === dayInSeason(game.day) - 1 ? ' today' : ''}" style="--sc:${season.color}"></span>`);
  }
  return dots.join('');
}

// Rebuild the seed shop rows (seed counts, prices, season tags, buy buttons).
export function renderSeeds(game, selectedSeed, onSelect, onBuy) {
  const list = el('seed-list');
  const season = seasonOfDay(game.day);
  list.innerHTML = '';
  for (const crop of CROPS) {
    const owned = game.seeds[crop.id] ?? 0;
    const inSeason = crop.season === season.id;
    const row = document.createElement('div');
    row.className = `seed-row${selectedSeed === crop.id ? ' selected' : ''}${inSeason ? ' in-season' : ''}`;
    row.innerHTML = `
      <button class="seed-pick" type="button">
        <span class="seed-dot" style="background:${crop.fruit}"></span>
        <span class="seed-name">${crop.name}</span>
        <span class="seed-meta">${crop.days}d · ${crop.seedCost}c · sells ${sellPrice(game, crop)}c</span>
        <span class="seed-count">×${owned}</span>
        ${inSeason ? '<span class="tag">IN SEASON ★</span>' : `<span class="tag dim">${SEASONS.find((s) => s.id === crop.season).name}</span>`}
      </button>
      <button class="buy-btn" type="button" ${game.coins < crop.seedCost ? 'disabled' : ''}>Buy +1</button>`;
    row.querySelector('.seed-pick').addEventListener('click', () => onSelect(crop.id));
    row.querySelector('.buy-btn').addEventListener('click', () => onBuy(crop.id));
    list.appendChild(row);
  }
}

export function renderHarvest(game, onSell) {
  const list = el('harvest-list');
  const items = CROPS.filter((c) => (game.harvest[c.id] ?? 0) > 0);
  if (items.length === 0) {
    list.innerHTML = '<div class="empty-note">Nothing picked yet — harvest a ripe crop.</div>';
  } else {
    list.innerHTML = items.map((crop) => `
      <div class="harvest-row">
        <span class="seed-dot" style="background:${crop.fruit}"></span>
        <span>${crop.name}</span>
        <span class="seed-count">×${game.harvest[crop.id]}</span>
        <span class="seed-meta">${sellPrice(game, crop)}c each</span>
      </div>`).join('');
  }
  const sellBtn = el('sell-btn');
  const value = harvestValue(game);
  sellBtn.disabled = value === 0;
  sellBtn.textContent = value === 0 ? 'Sell harvest' : `Sell harvest (+${value}c)`;
  sellBtn.onclick = onSell;
}

export function renderCalendar(game) {
  const season = seasonOfDay(game.day);
  el('cal-season').textContent = `${season.name} · Year ${game.year}`;
  el('cal-season').style.background = season.color;
  el('cal-day').textContent = `Day ${game.day} — ${dayInSeason(game.day)} of ${SEASON_LENGTH}`;
  el('cal-dots').innerHTML = seasonDots(game);
  el('cal-weather').textContent = weatherIcon(game.weather);
  el('cal-bonus').textContent = season.bonus;
  const next = SEASONS[(SEASONS.indexOf(season) + 1) % SEASONS.length];
  el('cal-next').textContent = `Next: ${next.name} — ${next.bonus}`;
}

export function renderCoins(game) {
  el('coins').textContent = `🪙 ${game.coins}`;
  const goal = el('goal');
  const pct = Math.min(100, Math.round((game.earned / TUNING.goalCoins) * 100));
  goal.innerHTML = `Goal ${game.earned}/${TUNING.goalCoins}c by end of Autumn <span class="goal-bar"><span style="width:${pct}%"></span></span> ${pct}%`;
  goal.classList.toggle('done', game.earned >= TUNING.goalCoins);
}

export function renderToolbar(input, onTool) {
  const bar = el('toolbar');
  bar.innerHTML = '';
  for (const tool of TOOLS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `tool-btn${input.tool === tool.id ? ' active' : ''}`;
    btn.textContent = `${tool.key} · ${tool.name}`;
    btn.title = tool.hint;
    btn.addEventListener('click', () => onTool(tool.id));
    bar.appendChild(btn);
  }
  el('tool-hint').textContent = TOOLS.find((t) => t.id === input.tool).hint;
}

export function renderStats(game) {
  el('stats').textContent = `🌱 Planted ${game.plantedCount} · 💧 Watered ${game.wateredCount} · 🧺 Picked ${game.harvestedCount} · ✅ Ready ${readyCount(game)}`;
}

export function logMessage(text, kind = '') {
  const line = el('log');
  line.textContent = text;
  line.className = kind;
}

export function showSummary(game) {
  const modal = el('summary');
  const lines = game.lastSummary ?? [];
  el('summary-title').textContent = `Day ${game.day - 1} ends — Day ${game.day} begins`;
  el('summary-body').innerHTML = lines.length === 0
    ? '<li>A quiet night in the garden.</li>'
    : lines.map((l) => `<li>${l}</li>`).join('');
  const season = seasonOfDay(game.day);
  el('summary-foot').textContent = `${season.name}, day ${dayInSeason(game.day)} of ${SEASON_LENGTH} · ${weatherIcon(game.weather)} today · ${readyCount(game)} crop${readyCount(game) === 1 ? '' : 's'} ready`;
  modal.classList.remove('hidden');
}

export function hideSummary() {
  el('summary').classList.add('hidden');
}

export function showHelp(show) {
  el('help').classList.toggle('hidden', !show);
}

export function renderTooltip(game, input) {
  const tip = el('tooltip');
  if (input.hover === null || !input.mouse.inside) {
    tip.classList.add('hidden');
    return;
  }
  const plot = game.plots[input.hover.bed * TUNING.plotsPerBed + input.hover.index];
  const canvas = document.getElementById('game');
  const rect = canvas.getBoundingClientRect();
  const x = rect.left + (input.mouse.x / canvas.width) * rect.width;
  const y = rect.top + (input.mouse.y / canvas.height) * rect.height;
  tip.style.left = `${Math.min(window.innerWidth - 220, x + 14)}px`;
  tip.style.top = `${y + 14}px`;
  if (plot.crop === null) {
    tip.innerHTML = `<b>Empty bed</b><br>Soil ${Math.round(plot.fertility)}% · Water ${Math.round(plot.moisture)}%<br><span class="dim">Plant a seed to begin.</span>`;
  } else {
    const crop = CROP_BY_ID[plot.crop];
    const stage = stageOf(plot);
    tip.innerHTML = `<b>${crop.name}</b> — ${STAGE_NAMES[stage]}<br>`
      + `Growth ${Math.round(plot.progress * 100)}% · ${crop.days} days to ripe<br>`
      + `Soil ${Math.round(plot.fertility)}% · Water ${Math.round(plot.moisture)}%<br>`
      + (isReady(plot)
        ? '<span class="ready">Ready to harvest!</span>'
        : plot.moisture < TUNING.moistureNeed
          ? '<span class="thirsty">Thirsty — water it or it will not grow.</span>'
          : `<span class="dim">Sells for ${sellPrice(game, crop)}c · ${crop.season === seasonOfDay(game.day).id ? 'in season ★' : `loves ${crop.season}`}</span>`);
  }
  tip.classList.remove('hidden');
}
