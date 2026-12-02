// Sunpatch Garden — boot and the game loop. Wires the canvas, the HUD and
// the input together, runs one tool action per click, and advances the day.
// With ?shot=<scene> in the URL it stages that screenshot scene instead of
// a fresh garden and freezes the animation clock, so the frame is stable.

import { CROPS, GAME_TITLE } from './config.js';
import { buySeed, compostPlot, harvestPlot, plantSeed, sellAll, waterPlot } from './economy.js';
import { advanceDay } from './growth.js';
import { createInput } from './input.js';
import { createFx, drawGarden, fxHarvest, fxWater, plotAtPoint, plotRect, updateFx, VIEW_W, VIEW_H } from './draw-garden.js';
import {
  hideSummary, logMessage, renderCalendar, renderCoins, renderHarvest,
  renderSeeds, renderStats, renderToolbar, renderTooltip, showHelp, showSummary,
} from './hud.js';
import { newGame, plotAt } from './state.js';
import { stageShot } from './shots.js';
import { playCoin, playDay, playError, playHarvest, playPlant, playWater, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const DPR = 2;
canvas.width = VIEW_W * DPR;
canvas.height = VIEW_H * DPR;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? 1) || 1;

let game;
let staged = null;
if (shotName !== null) {
  staged = stageShot(shotName, seed);
  game = staged.game;
} else {
  game = newGame(seed);
}

let selectedSeed = 'radish';
const fx = createFx();
const SHOT_TIME = 1400; // frozen clock for screenshots, so droplets sit mid-air

const input = createInput(canvas, {
  plotAtPoint: (x, y) => plotAtPoint(x / DPR, y / DPR),
  useTool: (bed, index) => useTool(bed, index),
  onToolChange: () => refreshHud(),
  cycleSeed: (dir) => {
    const i = CROPS.findIndex((c) => c.id === selectedSeed);
    selectedSeed = CROPS[(i + dir + CROPS.length) % CROPS.length].id;
    input.tool = 'plant';
    refreshHud();
    logMessage(`Seed selected: ${CROPS.find((c) => c.id === selectedSeed).name}. Click a bed to plant it.`);
  },
  endDay: () => endDay(),
  toggleHelp: () => showHelp(!document.getElementById('help').classList.contains('hidden')),
  toggleMute: () => {
    const muted = toggleMute();
    logMessage(muted ? 'Sound off.' : 'Sound on.');
    document.getElementById('mute-btn').textContent = muted ? '🔇 Muted' : '🔊 Sound';
  },
  closeOverlays: () => {
    hideSummary();
    showHelp(false);
  },
});

if (staged !== null) {
  input.tool = staged.tool;
  input.hover = staged.hover;
  input.mouse = { x: staged.mouse.x * DPR, y: staged.mouse.y * DPR, inside: true };
}

function refreshHud() {
  renderCalendar(game);
  renderSeeds(game, selectedSeed, (id) => {
    selectedSeed = id;
    input.tool = 'plant';
    refreshHud();
  }, (id) => {
    const res = buySeed(game, id, 1);
    if (res.ok) playCoin();
    else playError();
    logMessage(res.reason, res.ok ? '' : 'error');
    refreshHud();
  });
  renderHarvest(game, () => {
    const res = sellAll(game);
    if (res.ok) {
      playCoin();
      logMessage(res.reason);
    } else {
      playError();
      logMessage(res.reason, 'error');
    }
    refreshHud();
  });
  renderCoins(game);
  renderToolbar(input, (tool) => {
    input.tool = tool;
    refreshHud();
  });
  renderStats(game);
}

function useTool(bed, index) {
  const plot = plotAt(game, bed, index);
  const rect = plotRect(bed, index);
  let res;
  if (input.tool === 'plant') {
    res = plantSeed(game, plot, selectedSeed);
    if (res.ok) playPlant();
  } else if (input.tool === 'water') {
    res = waterPlot(game, plot);
    if (res.ok) {
      playWater();
      fxWater(fx, rect.x + rect.w / 2, rect.y + rect.h / 2);
    }
  } else if (input.tool === 'harvest') {
    res = harvestPlot(game, plot);
    if (res.ok) {
      playHarvest();
      fxHarvest(fx, rect.x + rect.w / 2, rect.y + 10, `+${res.crop.name}`);
    }
  } else {
    res = compostPlot(game, plot);
    if (res.ok) playPlant();
  }
  if (!res.ok) playError();
  logMessage(res.reason, res.ok ? '' : 'error');
  refreshHud();
}

function endDay() {
  hideSummary();
  advanceDay(game);
  playDay();
  showSummary(game);
  logMessage(`Day ${game.day} begins. Water what is thirsty, plant what the season rewards.`);
  refreshHud();
}

document.getElementById('end-day').addEventListener('click', endDay);
document.getElementById('summary-close').addEventListener('click', hideSummary);
document.getElementById('help-btn').addEventListener('click', () => showHelp(true));
document.getElementById('help-close').addEventListener('click', () => showHelp(false));
document.getElementById('mute-btn').addEventListener('click', () => {
  const muted = toggleMute();
  document.getElementById('mute-btn').textContent = muted ? '🔇 Muted' : '🔊 Sound';
  logMessage(muted ? 'Sound off.' : 'Sound on.');
});
document.getElementById('restart-btn').addEventListener('click', () => {
  game = newGame(seed);
  selectedSeed = 'radish';
  hideSummary();
  logMessage('A fresh garden. Plant something!');
  refreshHud();
});

document.title = GAME_TITLE;
refreshHud();
if (staged === null) {
  logMessage('Welcome to Sunpatch Garden! Plant a seed, water it, harvest it, sell it. Goal: 500 coins by the end of Autumn.');
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = staged !== null ? SHOT_TIME : now;
  if (staged === null) updateFx(fx, dt);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawGarden(ctx, game, input, fx, t);
  renderTooltip(game, input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
