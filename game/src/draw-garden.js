// Sunpatch Garden — the garden scene: grass, four soil beds, the gardener
// with their watering can, and the weather. The gardener stands at the
// bottom of the garden holding the can, and when the watering tool is out
// the can tilts and droplets arc from its spout to the plot under the mouse,
// so the can in hand is visible in every screenshot.

import { CROP_BY_ID, TUNING } from './config.js';
import { drawPlant } from './draw-plants.js';
import { isReady, stageOf } from './state.js';

// The garden is laid out in a fixed virtual space and scaled to the canvas.
export const VIEW_W = 760;
export const VIEW_H = 600;

export function bedRects() {
  const beds = [];
  const x = 24;
  const w = VIEW_W - 48;
  const bedH = 96;
  const gap = 14;
  for (let b = 0; b < TUNING.beds; b += 1) {
    beds.push({ x, y: 56 + b * (bedH + gap), w, h: bedH });
  }
  return beds;
}

export function plotRect(bed, index) {
  const bedRect = bedRects()[bed];
  const gap = 8;
  const pw = (bedRect.w - gap * (TUNING.plotsPerBed - 1)) / TUNING.plotsPerBed;
  return {
    x: bedRect.x + index * (pw + gap),
    y: bedRect.y + 8,
    w: pw,
    h: bedRect.h - 16,
  };
}

export function plotAtPoint(x, y) {
  for (let b = 0; b < TUNING.beds; b += 1) {
    for (let i = 0; i < TUNING.plotsPerBed; i += 1) {
      const r = plotRect(b, i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { bed: b, index: i };
    }
  }
  return null;
}

// The gardener stands on the grass strip below the beds.
export function gardenerPos() {
  return { x: 80, y: 572 };
}

// Where the can's spout is when the gardener holds it out.
export function spoutPos(tool) {
  const g = gardenerPos();
  return tool === 'water' ? { x: g.x + 52, y: g.y - 42 } : { x: g.x + 38, y: g.y - 30 };
}

// ---- little effects: droplets, sparkles, floating coin text ----

export function createFx() {
  return { drops: [], floats: [] };
}

export function fxWater(fx, x, y) {
  for (let i = 0; i < 10; i += 1) {
    fx.drops.push({
      x: x + (Math.random() - 0.5) * 26,
      y: y - 6 - Math.random() * 10,
      vy: 60 + Math.random() * 60,
      life: 0.5 + Math.random() * 0.3,
    });
  }
}

export function fxHarvest(fx, x, y, text) {
  fx.floats.push({ x, y, text, life: 1.2 });
}

export function updateFx(fx, dt) {
  for (const d of fx.drops) {
    d.y += d.vy * dt;
    d.life -= dt;
  }
  fx.drops = fx.drops.filter((d) => d.life > 0);
  for (const f of fx.floats) {
    f.y -= 30 * dt;
    f.life -= dt;
  }
  fx.floats = fx.floats.filter((f) => f.life > 0);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawGardener(ctx, input) {
  const g = gardenerPos();
  const watering = input.tool === 'water';
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath();
  ctx.ellipse(g.x, g.y + 2, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs and overalls.
  ctx.fillStyle = '#3b6ea5';
  ctx.fillRect(g.x - 14, g.y - 34, 12, 34);
  ctx.fillRect(g.x + 2, g.y - 34, 12, 34);
  ctx.fillStyle = '#5b8bc4';
  ctx.fillRect(g.x - 16, g.y - 58, 32, 28);
  // Arms reaching toward the can.
  ctx.strokeStyle = '#f2c89b';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(g.x + 10, g.y - 52);
  ctx.lineTo(g.x + 34, g.y - 40);
  ctx.stroke();
  // Head with a straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(g.x, g.y - 68, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.ellipse(g.x, g.y - 76, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(g.x - 11, g.y - 88, 22, 12);
  // Smile.
  ctx.strokeStyle = '#5b3a1e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(g.x + 3, g.y - 66, 5, 0.2, Math.PI - 0.2);
  ctx.stroke();
  // The watering can, held out in front.
  const can = spoutPos(input.tool);
  ctx.save();
  ctx.translate(can.x, can.y);
  ctx.rotate(watering ? -0.5 : -0.15);
  ctx.fillStyle = '#4a90d9';
  roundRect(ctx, -16, -12, 32, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#3570b0';
  ctx.fillRect(-16, -12, 32, 6);
  // Spout pointing up-forward, rose head on its tip.
  ctx.strokeStyle = '#4a90d9';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(14, -6);
  ctx.lineTo(28, -16);
  ctx.stroke();
  ctx.fillStyle = '#3570b0';
  ctx.beginPath();
  ctx.arc(30, -18, 5, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#3570b0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-16, 0, 9, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.stroke();
  ctx.restore();
}

function drawWeather(ctx, game, t) {
  if (game.weather === 'sunny') {
    const sx = VIEW_W - 60;
    const sy = 30;
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(sx, sy, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + t / 4000;
      ctx.beginPath();
      ctx.moveTo(sx + Math.cos(a) * 26, sy + Math.sin(a) * 26);
      ctx.lineTo(sx + Math.cos(a) * 34, sy + Math.sin(a) * 34);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [cx, cy, s] of [[120, 26, 1], [560, 20, 0.8]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 18 * s, 0, Math.PI * 2);
      ctx.arc(cx + 20 * s, cy - 6, 14 * s, 0, Math.PI * 2);
      ctx.arc(cx + 38 * s, cy, 16 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (game.weather === 'rain') {
    ctx.strokeStyle = 'rgba(90,140,200,0.55)';
    ctx.lineWidth = 2;
    const offset = (t / 12) % 26;
    for (let x = -20; x < VIEW_W + 20; x += 26) {
      for (let y = -20; y < VIEW_H; y += 52) {
        const yy = y + offset;
        ctx.beginPath();
        ctx.moveTo(x, yy);
        ctx.lineTo(x - 6, yy + 16);
        ctx.stroke();
      }
    }
  }
}

export function drawGarden(ctx, game, input, fx, t) {
  // Grass.
  const grass = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grass.addColorStop(0, '#8fce62');
  grass.addColorStop(1, '#6db34a');
  ctx.fillStyle = grass;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  drawWeather(ctx, game, t);

  // Beds and plots.
  for (let b = 0; b < TUNING.beds; b += 1) {
    const bed = bedRects()[b];
    ctx.fillStyle = '#7a4a22';
    roundRect(ctx, bed.x - 4, bed.y - 4, bed.w + 8, bed.h + 8, 12);
    ctx.fill();
    for (let i = 0; i < TUNING.plotsPerBed; i += 1) {
      const plot = game.plots[b * TUNING.plotsPerBed + i];
      const r = plotRect(b, i);
      // Soil darkens when wet, pales when dry and spent.
      const wet = plot.moisture / 100;
      const rich = plot.fertility / 100;
      const base = Math.round(92 + wet * 30 - (1 - rich) * 18);
      ctx.fillStyle = `rgb(${base + 40}, ${Math.round(base * 0.62)}, ${Math.round(base * 0.34)})`;
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      // Furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 2;
      for (let f = 1; f <= 2; f += 1) {
        const fy = r.y + (r.h / 3) * f;
        ctx.beginPath();
        ctx.moveTo(r.x + 6, fy);
        ctx.lineTo(r.x + r.w - 6, fy);
        ctx.stroke();
      }
      // Moisture bar along the bottom of the plot.
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(r.x + 6, r.y + r.h - 10, r.w - 12, 5);
      ctx.fillStyle = plot.moisture < TUNING.moistureNeed ? '#ff9d5c' : '#4aa8e8';
      ctx.fillRect(r.x + 6, r.y + r.h - 10, (r.w - 12) * (plot.moisture / 100), 5);
      // Thirsty marker.
      if (plot.crop !== null && plot.moisture < TUNING.moistureNeed) {
        ctx.fillStyle = '#ff9d5c';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('💧', r.x + 6, r.y + 18);
      }
      // The plant itself.
      if (plot.crop !== null) {
        const stage = stageOf(plot);
        drawPlant(ctx, plot.crop, stage, r.x + r.w / 2, r.y + r.h - 14, 76, t);
        // Growth progress ticks at the top of the plot, clear of the plant.
        if (stage < 4) {
          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          ctx.font = '11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`${CROP_BY_ID[plot.crop].name} ${Math.round(plot.progress * 100)}%`, r.x + r.w / 2, r.y + 14);
        }
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('empty bed', r.x + r.w / 2, r.y + r.h / 2 + 4);
      }
      // Ready crops get a golden pulse so they are easy to spot.
      if (isReady(plot)) {
        const pulse = 0.5 + 0.5 * Math.sin(t / 300);
        ctx.strokeStyle = `rgba(255, 210, 60, ${0.5 + 0.5 * pulse})`;
        ctx.lineWidth = 3;
        roundRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 8);
        ctx.stroke();
      }
    }
  }

  // Watering stream: droplets arc from the can's spout to the hovered plot.
  if (input.tool === 'water' && input.hover !== null && input.mouse.inside) {
    const target = plotRect(input.hover.bed, input.hover.index);
    const spout = spoutPos('water');
    const tx = target.x + target.w / 2;
    const ty = target.y + target.h / 2;
    for (let i = 0; i < 7; i += 1) {
      const p = ((t / 500 + i / 7) % 1);
      const x = spout.x + (tx - spout.x) * p;
      const y = spout.y + (ty - spout.y) * p + Math.sin(p * Math.PI) * -30;
      ctx.fillStyle = 'rgba(90,170,240,0.9)';
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawGardener(ctx, input);

  // Hover highlight.
  if (input.hover !== null && input.mouse.inside) {
    const r = plotRect(input.hover.bed, input.hover.index);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    roundRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 8);
    ctx.stroke();
  }

  // Splash droplets and floating texts.
  for (const d of fx.drops) {
    ctx.fillStyle = `rgba(90,170,240,${Math.max(0, d.life * 1.6)})`;
    ctx.beginPath();
    ctx.arc(d.x, d.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const f of fx.floats) {
    ctx.fillStyle = `rgba(255, 215, 60, ${Math.max(0, f.life)})`;
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 3;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillText(f.text, f.x, f.y);
  }
}
