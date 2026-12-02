// Sunpatch Garden — mouse and keyboard input. The canvas knows where the
// beds are; a click on a plot runs the selected tool there, and hovering a
// plot shows what is growing in it. Keys 1-4 pick tools, Q/W cycle the seed,
// N ends the day, H opens help, M mutes.

import { TOOLS } from './config.js';

export function createInput(canvas, handlers) {
  const input = {
    tool: 'plant',
    hover: null, // { bed, index } or null
    mouse: { x: 0, y: 0, inside: false },
  };

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const pos = toCanvas(event);
    input.mouse = { ...pos, inside: true };
    input.hover = handlers.plotAtPoint(pos.x, pos.y);
  });

  canvas.addEventListener('pointerleave', () => {
    input.mouse.inside = false;
    input.hover = null;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const pos = toCanvas(event);
    const plot = handlers.plotAtPoint(pos.x, pos.y);
    if (plot !== null) handlers.useTool(plot.bed, plot.index);
  });

  window.addEventListener('keydown', (event) => {
    if (event.target && (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA')) return;
    const key = event.key.toLowerCase();
    const tool = TOOLS.find((t) => t.key === key);
    if (tool) {
      input.tool = tool.id;
      handlers.onToolChange(tool.id);
      return;
    }
    if (key === 'q') handlers.cycleSeed(-1);
    else if (key === 'w' || key === 'e') handlers.cycleSeed(1);
    else if (key === 'n' || key === ' ') { event.preventDefault(); handlers.endDay(); }
    else if (key === 'h') handlers.toggleHelp();
    else if (key === 'm') handlers.toggleMute();
    else if (key === 'escape') handlers.closeOverlays();
  });

  return input;
}
