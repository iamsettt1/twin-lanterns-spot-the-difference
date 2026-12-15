// Mouse, touch and keyboard input. Pointer positions are converted to
// logical 1280x800 coordinates and, inside a panel, to normalized
// panel coordinates shared by both twin pictures.
import { PANEL_W, PANEL_H, panelRect } from './config.js';

export function panelPointAt(x, y) {
  for (const side of [0, 1]) {
    const rect = panelRect(side);
    if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
      return {
        x, y, side, inside: true,
        u: (x - rect.x) / PANEL_W,
        v: (y - rect.y) / PANEL_H,
      };
    }
  }
  return { x, y, side: 0, inside: false, u: 0, v: 0 };
}

export function buttonAt(buttons, x, y) {
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  }
  return null;
}

const KEY_ACTIONS = {
  ArrowLeft: 'move-left', a: 'move-left',
  ArrowRight: 'move-right', d: 'move-right',
  ArrowUp: 'move-up', w: 'move-up',
  ArrowDown: 'move-down', s: 'move-down',
  Enter: 'mark', ' ': 'mark',
  Tab: 'switch-panel',
  h: 'hint', H: 'hint',
  m: 'loupe', M: 'loupe',
  p: 'pause', P: 'pause',
  r: 'restart', R: 'restart',
  Escape: 'back',
};

export function attachInput(canvas, toLogical, handlers) {
  function pointerFromEvent(event) {
    const logical = toLogical(event.clientX, event.clientY);
    return panelPointAt(logical.x, logical.y);
  }
  canvas.addEventListener('pointermove', (event) => {
    handlers.onPointerMove(pointerFromEvent(event), event.shiftKey);
  });
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    handlers.onPointerDown(pointerFromEvent(event), event.shiftKey);
  });
  canvas.addEventListener('pointerleave', () => handlers.onPointerLeave());
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Shift') {
      handlers.onShiftChange(true);
      return;
    }
    let action = KEY_ACTIONS[event.key];
    if (!action && /^[1-6]$/.test(event.key)) action = 'scene-' + (Number(event.key) - 1);
    if (!action) return;
    if (['mark', 'switch-panel', 'move-left', 'move-right', 'move-up', 'move-down'].includes(action)) {
      event.preventDefault();
    }
    handlers.onKeyAction(action, event.repeat);
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === 'Shift') handlers.onShiftChange(false);
  });
}
