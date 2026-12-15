// Twin Lanterns — spot the difference across six lantern-lit places.
// This module wires input, state, rendering and sound together; the
// scenes, rules and screens each live in their own file.
import { VIEW_W, VIEW_H, PANEL_W, PANEL_H, COLORS, panelRect } from './config.js';
import { SCENES, validateDifferencePools } from './differences.js';
import { createHunt, markPoint, useHint, tickHuntTimer, huntResult, remainingCount } from './game-state.js';
import { loadProgress, saveProgress, isSceneUnlocked, recordClear } from './campaign-progress.js';
import { attachInput, buttonAt } from './input-controls.js';
import { createEffectsLayer, spawnFoundBurst, spawnFloater, spawnWrongMark, updateEffects, drawEffects } from './markers-and-particles.js';
import { drawHintRegion, drawMirroredLoupe, drawMirroredReticle } from './hint-and-loupe.js';
import { drawTwinPanels } from './render-panels.js';
import { drawHuntHud } from './render-hud.js';
import { drawBackdrop, drawCampaignMap, drawSceneIntro, drawPauseOverlay, drawWinOverlay, drawTimeUpOverlay } from './render-screens.js';
import {
  playFoundChime, playWrongThud, playHintSparkle, playClockTick,
  playWinArpeggio, playTimeUpTone, playUiClick, toggleMute, isMuted,
  setAmbientPad, unlockAudioOnGesture,
} from './sound-effects.js';
import { applyShotPreset } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const app = {
  screen: 'map',
  hunt: null,
  progress: loadProgress(),
  effects: createEffectsLayer(),
  buttons: [],
  ui: { pointer: null, loupeOn: false, shiftHeld: false, muted: false },
  overlaySince: 0,
  shotMode: null,
  frozenNow: null,
  lastFrameAt: 0,
};

function nowMs() {
  return app.frozenNow ?? performance.now();
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

// ---- canvas fitting: fixed 1280x800 logical stage, letterboxed ----
let viewScale = 1;
let viewOffsetX = 0;
let viewOffsetY = 0;
function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  viewScale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  viewOffsetX = (canvas.width - VIEW_W * viewScale) / 2;
  viewOffsetY = (canvas.height - VIEW_H * viewScale) / 2;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function toLogical(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const px = (clientX - rect.left) * (canvas.width / rect.width);
  const py = (clientY - rect.top) * (canvas.height / rect.height);
  return {
    x: (px - viewOffsetX) / viewScale,
    y: (py - viewOffsetY) / viewScale,
  };
}

// ---- scene flow ----
function openScene(index, remix = false, startImmediately = false) {
  if (!isSceneUnlocked(app.progress, index) && !app.shotMode) return;
  app.hunt = createHunt(index, SCENES[index], { remix });
  app.effects = createEffectsLayer();
  app.screen = 'hunt';
  app.ui.loupeOn = false;
  app.ui.pointer = null;
  if (startImmediately) beginHunt();
  announce(SCENES[index].name + ': find ' + SCENES[index].differenceCount + ' differences.');
}

function beginHunt() {
  if (!app.hunt) return;
  app.hunt.status = 'hunting';
  app.hunt.startedAt = nowMs();
  setAmbientPad(true);
}

function goToMap() {
  app.screen = 'map';
  app.hunt = null;
  app.ui.loupeOn = false;
  setAmbientPad(false);
  announce('Campaign map. Choose a scene.');
}

function finishWinIfNeeded() {
  const hunt = app.hunt;
  if (!hunt || hunt.status !== 'won' || hunt.recorded) return;
  hunt.recorded = true;
  app.overlaySince = nowMs();
  const result = huntResult(hunt);
  if (!app.shotMode) {
    recordClear(app.progress, hunt.sceneIndex, result.stars, result.score);
    saveProgress(app.progress);
  }
  playWinArpeggio();
  announce('All differences found in ' + hunt.scene.name + '!');
}

// ---- marking differences ----
function markAt(u, v) {
  const hunt = app.hunt;
  if (!hunt || hunt.status !== 'hunting') return null;
  const now = nowMs();
  const event = markPoint(hunt, u, v, PANEL_W, PANEL_H, now);
  if (event.type === 'found') {
    const d = event.difference;
    app.effects.foundPops.set(d.id, now);
    for (const side of [0, 1]) {
      const rect = panelRect(side);
      const x = rect.x + d.x * PANEL_W;
      const y = rect.y + d.y * PANEL_H;
      spawnFoundBurst(app.effects, x, y, now);
      spawnFloater(app.effects, x, y - 54, '+' + event.gained, COLORS.goldBright, now, 30);
      spawnFloater(app.effects, x + 46, y - 20, '+2s', COLORS.mint, now, 24);
    }
    playFoundChime(event.streak);
    announce(d.label + ' ' + remainingCount(hunt) + ' left.');
    finishWinIfNeeded();
  } else if (event.type === 'wrong') {
    for (const side of [0, 1]) {
      const rect = panelRect(side);
      spawnWrongMark(app.effects, rect.x + u * PANEL_W, rect.y + v * PANEL_H, now);
    }
    const rect = panelRect(app.ui.pointer?.side ?? 0);
    spawnFloater(app.effects, rect.x + u * PANEL_W, rect.y + v * PANEL_H - 44, '-5s', COLORS.coral, now, 28);
    playWrongThud();
    if (hunt.status === 'timeup') onTimeUp();
  }
  return event;
}

function onTimeUp() {
  app.overlaySince = nowMs();
  playTimeUpTone();
  announce("Time's up in " + app.hunt.scene.name + '.');
}

function requestHint() {
  const hunt = app.hunt;
  if (!hunt) return;
  const event = useHint(hunt, nowMs());
  if (event.type === 'hint') {
    playHintSparkle();
    announce(hunt.toast);
  }
}

// ---- buttons and keys ----
function handleButton(id) {
  playUiClick();
  const hunt = app.hunt;
  if (id.startsWith('scene-')) {
    openScene(Number(id.slice(6)));
  } else if (id === 'start-hunt') {
    beginHunt();
  } else if (id === 'toggle-remix' && hunt) {
    openScene(hunt.sceneIndex, !hunt.remix);
  } else if (id === 'hint') {
    requestHint();
  } else if (id === 'loupe') {
    app.ui.loupeOn = !app.ui.loupeOn;
  } else if (id === 'pause' && hunt && hunt.status === 'hunting') {
    hunt.status = 'paused';
  } else if (id === 'resume' && hunt) {
    hunt.status = 'hunting';
  } else if (id === 'restart' && hunt) {
    openScene(hunt.sceneIndex, hunt.remix, true);
  } else if (id === 'retry' && hunt) {
    openScene(hunt.sceneIndex, hunt.remix);
  } else if (id === 'next-scene' && hunt) {
    openScene(Math.min(SCENES.length - 1, hunt.sceneIndex + 1));
  } else if (id === 'replay-remix' && hunt) {
    openScene(hunt.sceneIndex, true);
  } else if (id === 'map') {
    goToMap();
  } else if (id === 'sound') {
    app.ui.muted = toggleMute();
    if (!app.ui.muted && app.screen === 'hunt') setAmbientPad(true);
  }
}

function ensureReticle() {
  if (!app.ui.pointer || !app.ui.pointer.inside) {
    app.ui.pointer = { x: 0, y: 0, side: 0, inside: true, u: 0.5, v: 0.5 };
  }
  return app.ui.pointer;
}

function handleKeyAction(action) {
  const hunt = app.hunt;
  if (action.startsWith('scene-')) {
    const index = Number(action.slice(6));
    if (app.screen === 'map') openScene(index);
    return;
  }
  if (!hunt) {
    if (action === 'mark') {
      const firstOpen = SCENES.findIndex((scene, i) => isSceneUnlocked(app.progress, i) && !app.progress.cleared[i]);
      openScene(firstOpen === -1 ? 0 : firstOpen);
    }
    return;
  }
  const step = 0.035;
  switch (action) {
    case 'move-left': ensureReticle().u = Math.max(0.01, ensureReticle().u - step); break;
    case 'move-right': ensureReticle().u = Math.min(0.99, ensureReticle().u + step); break;
    case 'move-up': ensureReticle().v = Math.max(0.01, ensureReticle().v - step); break;
    case 'move-down': ensureReticle().v = Math.min(0.99, ensureReticle().v + step); break;
    case 'switch-panel': ensureReticle().side = 1 - ensureReticle().side; break;
    case 'mark':
      if (hunt.status === 'intro') beginHunt();
      else if (hunt.status === 'hunting') {
        const pointer = ensureReticle();
        markAt(pointer.u, pointer.v);
      }
      break;
    case 'hint': requestHint(); break;
    case 'loupe': app.ui.loupeOn = !app.ui.loupeOn; break;
    case 'pause':
      if (hunt.status === 'hunting') hunt.status = 'paused';
      else if (hunt.status === 'paused') hunt.status = 'hunting';
      break;
    case 'restart': openScene(hunt.sceneIndex, hunt.remix, true); break;
    case 'back':
      if (hunt.status === 'paused') hunt.status = 'hunting';
      else goToMap();
      break;
    default: break;
  }
}

attachInput(canvas, toLogical, {
  onPointerMove(point) {
    if (point.inside) app.ui.pointer = point;
    else if (app.ui.pointer) app.ui.pointer = { ...app.ui.pointer, inside: false };
  },
  onPointerDown(point) {
    unlockAudioOnGesture();
    const button = buttonAt(app.buttons, point.x, point.y);
    if (button) {
      handleButton(button.id);
      return;
    }
    if (app.screen === 'hunt' && point.inside) {
      app.ui.pointer = point;
      markAt(point.u, point.v);
    }
  },
  onPointerLeave() {
    if (app.ui.pointer) app.ui.pointer = { ...app.ui.pointer, inside: false };
  },
  onKeyAction(action) {
    unlockAudioOnGesture();
    handleKeyAction(action);
  },
  onShiftChange(held) {
    app.ui.shiftHeld = held;
  },
});

// ---- render loop ----
function render(now) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#120e24';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(viewScale, 0, 0, viewScale, viewOffsetX, viewOffsetY);
  const hunt = app.hunt;
  const shaking = hunt && hunt.shakeUntil > now;
  if (shaking) {
    const amp = 5 * ((hunt.shakeUntil - now) / 260);
    ctx.translate((Math.random() - 0.5) * 2 * amp, (Math.random() - 0.5) * 2 * amp);
  }
  app.buttons = [];
  if (app.screen === 'map' || !hunt) {
    drawCampaignMap(ctx, app.progress, app.ui, app.buttons, now);
    return;
  }
  drawBackdrop(ctx, now);
  const reveal = hunt.status === 'timeup';
  const panelCanvases = drawTwinPanels(ctx, hunt, app.effects, now, reveal);
  if (hunt.status === 'hunting' || hunt.status === 'paused') {
    drawHintRegion(ctx, hunt, now);
    const loupeActive = app.ui.loupeOn || app.ui.shiftHeld;
    if (loupeActive) drawMirroredLoupe(ctx, app.ui.pointer, panelCanvases);
    else drawMirroredReticle(ctx, app.ui.pointer, now);
  }
  drawEffects(ctx, app.effects, now);
  drawHuntHud(ctx, hunt, app.ui, app.buttons, now);
  if (hunt.status === 'intro') {
    app.buttons = app.buttons.filter((b) => b.id === 'sound');
    drawSceneIntro(ctx, hunt, app.progress, app.buttons, now);
  } else if (hunt.status === 'paused') {
    app.buttons = [];
    drawPauseOverlay(ctx, hunt, app.ui, app.buttons);
  } else if (hunt.status === 'won') {
    app.buttons = [];
    drawWinOverlay(ctx, hunt, huntResult(hunt), app.buttons, now, app.overlaySince);
  } else if (hunt.status === 'timeup') {
    app.buttons = [];
    drawTimeUpOverlay(ctx, hunt, huntResult(hunt), app.buttons);
  }
}

function frame(timestamp) {
  const now = app.frozenNow ?? timestamp;
  const dt = app.lastFrameAt ? Math.min(0.05, (timestamp - app.lastFrameAt) / 1000) : 0;
  app.lastFrameAt = timestamp;
  if (!app.shotMode) {
    updateEffects(app.effects, now, dt);
    if (app.hunt && app.hunt.status === 'hunting') {
      const event = tickHuntTimer(app.hunt, dt);
      if (event?.type === 'tick') playClockTick(event.seconds <= 5);
      if (event?.type === 'timeup') onTimeUp();
    }
  }
  render(now);
  requestAnimationFrame(frame);
}

applyShotPreset(app, window.location.search);
app.ui.muted = isMuted();
requestAnimationFrame(frame);

// Test and harness hooks: inspect state, drive a hunt headlessly.
window.__game = {
  app,
  scenes: SCENES,
  validateDifferencePools,
  openScene,
  beginHunt,
  markAt,
  requestHint,
  goToMap,
  handleButton,
  huntResult: () => (app.hunt ? huntResult(app.hunt) : null),
};
