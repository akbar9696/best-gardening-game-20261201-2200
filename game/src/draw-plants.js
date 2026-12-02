// Sunpatch Garden — every plant is drawn from code, no image files. Each
// crop keeps its own shape at every stage so it is recognisable at a glance:
// radish shows a red root, lettuce a green ball, strawberry red berries,
// tomato red fruit on a vine, carrot an orange shoulder, pumpkin a big
// ribbed fruit. Stages: 0 seed mound, 1 sprout, 2 young, 3 grown, 4 ready.

import { CROP_BY_ID } from './config.js';

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, y, height, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - height);
  ctx.stroke();
}

function berry(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
}

// Draw one plant of `cropId` at growth `stage` (0-4), centred at (x, y),
// about `size` pixels tall. `t` is the animation clock for a gentle sway.
export function drawPlant(ctx, cropId, stage, x, y, size, t) {
  const crop = CROP_BY_ID[cropId];
  const sway = Math.sin(t / 600 + x * 0.05) * (stage >= 2 ? 2 : 0);
  ctx.save();
  ctx.translate(x + sway, y);

  if (stage === 0) {
    // A fresh seed: a little mound with two seed dots.
    ctx.fillStyle = '#5d3a1e';
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.22, size * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2e1c0c';
    ctx.beginPath();
    ctx.arc(-size * 0.06, -size * 0.04, 2.5, 0, Math.PI * 2);
    ctx.arc(size * 0.06, -size * 0.02, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (stage === 1) {
    // Sprout: two small leaves breaking the soil.
    leaf(ctx, -3, -2, size * 0.22, -0.5, crop.leaf);
    leaf(ctx, 3, -2, size * 0.22, 0.5, crop.leaf);
    stem(ctx, 0, 0, size * 0.14, crop.leaf);
    ctx.restore();
    return;
  }

  const h = size * (stage === 2 ? 0.42 : stage === 3 ? 0.62 : 0.72);
  stem(ctx, 0, 0, h, crop.leaf);

  if (cropId === 'radish') {
    leaf(ctx, -6, -h * 0.5, size * 0.3, -0.6, crop.leaf);
    leaf(ctx, 6, -h * 0.5, size * 0.3, 0.6, crop.leaf);
    leaf(ctx, 0, -h * 0.75, size * 0.34, 0, crop.leaf);
    if (stage >= 3) {
      // Red root shouldering out of the soil.
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.02, size * 0.16, size * 0.13, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 4) {
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${Math.round(size * 0.16)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('✦', size * 0.2, -h - 4);
    }
  } else if (cropId === 'lettuce') {
    // A ruffled green ball.
    const r = size * (stage === 2 ? 0.2 : stage === 3 ? 0.28 : 0.34);
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(0, -h * 0.55, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(-r * 0.35, -h * 0.62, r * 0.55, 0, Math.PI * 2);
    ctx.arc(r * 0.3, -h * 0.5, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
    if (stage === 4) {
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${Math.round(size * 0.16)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('✦', r, -h - r * 0.6);
    }
  } else if (cropId === 'strawberry') {
    leaf(ctx, -8, -h * 0.4, size * 0.32, -0.7, crop.leaf);
    leaf(ctx, 8, -h * 0.4, size * 0.32, 0.7, crop.leaf);
    leaf(ctx, 0, -h * 0.6, size * 0.3, 0, crop.leaf);
    if (stage >= 3) {
      berry(ctx, -size * 0.14, -h * 0.35, size * 0.09, crop.fruit);
      berry(ctx, size * 0.15, -h * 0.28, size * 0.08, crop.fruit);
    }
    if (stage === 4) {
      berry(ctx, 0, -h * 0.55, size * 0.12, crop.fruit);
      berry(ctx, -size * 0.2, -h * 0.6, size * 0.09, '#ff7fa5');
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(size * 0.2, -h * 0.62, size * 0.05, 0, Math.PI * 2);
      ctx.arc(-size * 0.05, -h * 0.7, size * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'tomato') {
    leaf(ctx, -9, -h * 0.45, size * 0.3, -0.8, crop.leaf);
    leaf(ctx, 9, -h * 0.45, size * 0.3, 0.8, crop.leaf);
    leaf(ctx, 0, -h * 0.7, size * 0.3, 0, crop.leaf);
    if (stage >= 3) {
      berry(ctx, -size * 0.16, -h * 0.4, size * 0.1, crop.fruit);
      berry(ctx, size * 0.14, -h * 0.55, size * 0.09, crop.fruit);
    }
    if (stage === 4) {
      berry(ctx, 0, -h * 0.3, size * 0.13, crop.fruit);
      berry(ctx, -size * 0.2, -h * 0.68, size * 0.11, crop.fruit);
      berry(ctx, size * 0.2, -h * 0.75, size * 0.1, '#ff6b52');
    }
  } else if (cropId === 'carrot') {
    // Feathery leaves, orange shoulder in the soil.
    leaf(ctx, -5, -h * 0.4, size * 0.4, -0.9, crop.leaf);
    leaf(ctx, 5, -h * 0.4, size * 0.4, 0.9, crop.leaf);
    leaf(ctx, 0, -h * 0.55, size * 0.44, 0, crop.leaf);
    if (stage >= 3) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.moveTo(-size * 0.1, -size * 0.04);
      ctx.lineTo(size * 0.1, -size * 0.04);
      ctx.lineTo(0, size * 0.14);
      ctx.closePath();
      ctx.fill();
    }
    if (stage === 4) {
      ctx.fillStyle = '#ffb35c';
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.02, size * 0.13, size * 0.07, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'pumpkin') {
    // Sprawling vine leaves and one big ribbed pumpkin.
    leaf(ctx, -size * 0.2, -h * 0.25, size * 0.34, -0.9, crop.leaf);
    leaf(ctx, size * 0.2, -h * 0.25, size * 0.34, 0.9, crop.leaf);
    leaf(ctx, 0, -h * 0.5, size * 0.3, 0, crop.leaf);
    if (stage >= 3) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.06, size * 0.2, size * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d96f0e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.06, size * 0.1, size * 0.15, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (stage === 4) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.08, size * 0.3, size * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c25e08';
      ctx.lineWidth = 2;
      for (const off of [-0.14, 0, 0.14]) {
        ctx.beginPath();
        ctx.ellipse(off * size, -size * 0.08, size * 0.07, size * 0.22, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.28);
      ctx.quadraticCurveTo(size * 0.08, -size * 0.38, size * 0.14, -size * 0.34);
      ctx.stroke();
    }
  }

  // Ready crops sparkle so the player can spot them across the garden.
  if (stage === 4) {
    const tw = 0.5 + 0.5 * Math.sin(t / 240 + x);
    ctx.fillStyle = `rgba(255, 240, 120, ${0.5 + 0.5 * tw})`;
    ctx.font = `bold ${Math.round(size * 0.18)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('✦', -size * 0.28, -h - size * 0.1);
    ctx.fillText('✦', size * 0.28, -h - size * 0.02);
  }
  ctx.restore();
}
