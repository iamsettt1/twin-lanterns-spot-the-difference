// Deterministic screenshot states (?shot=cover|hint|late|map&seed=1):
// real game states with preset found sets, timers and hint/loupe
// layers, frozen at a good-looking animation frame.
import { SCENES } from './differences.js';
import { createHunt } from './game-state.js';
import { freshProgress } from './campaign-progress.js';
import { spawnFloater } from './markers-and-particles.js';
import { panelRect, PANEL_W, PANEL_H, COLORS } from './config.js';

export const SHOT_NOW = 123456;

function presetHunt(app, sceneIndex, foundCount, options) {
  const hunt = createHunt(sceneIndex, SCENES[sceneIndex], { seed: 1 });
  hunt.status = 'hunting';
  for (let i = 0; i < foundCount; i++) {
    const d = hunt.differences[i];
    hunt.foundIds.add(d.id);
    hunt.foundOrder.push(d.id);
    app.effects.foundPops.set(d.id, SHOT_NOW - 5000);
  }
  hunt.timeLeft = options.timeLeft;
  hunt.score = options.score;
  hunt.streak = options.streak;
  hunt.bestStreak = options.streak;
  hunt.clicks = foundCount + (options.wrongClicks || 0);
  hunt.wrongClicks = options.wrongClicks || 0;
  hunt.hintsLeft = options.hintsLeft ?? 3;
  hunt.hintsUsed = 3 - hunt.hintsLeft;
  const lastFound = hunt.differences[foundCount - 1];
  hunt.toast = options.toast || (lastFound ? lastFound.label : null);
  hunt.toastUntil = SHOT_NOW + 60000;
  app.hunt = hunt;
  app.screen = 'hunt';
  return hunt;
}

function addFindFloaters(app, hunt) {
  const last = hunt.differences[hunt.foundOrder.length - 1];
  if (!last) return;
  for (const side of [0, 1]) {
    const rect = panelRect(side);
    const x = rect.x + last.x * PANEL_W;
    const y = rect.y + last.y * PANEL_H;
    const score = spawnFloater(app.effects, x, y - 52, '+' + (100 * hunt.streak), COLORS.goldBright, SHOT_NOW - 500, 30);
    void score;
    spawnFloater(app.effects, x + 44, y - 18, '+2s', COLORS.mint, SHOT_NOW - 500, 24);
  }
}

export function applyShotPreset(app, search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  if (!shot) return null;
  app.shotMode = shot;
  app.frozenNow = SHOT_NOW;
  if (shot === 'cover') {
    // Harbor at Dusk, 5 of 9 found: rings both panels, 4 LEFT, streak flame
    const hunt = presetHunt(app, 1, 5, {
      timeLeft: 108, score: 2450, streak: 4, wrongClicks: 1, hintsLeft: 3,
    });
    addFindFloaters(app, hunt);
  } else if (shot === 'hint') {
    // Rainy Bookshop Lane: hint region + dashed ring, mirrored loupe open
    const hunt = presetHunt(app, 2, 4, {
      timeLeft: 96, score: 1320, streak: 3, wrongClicks: 1, hintsLeft: 1,
      toast: 'Hint: it is inside the dashed ring!',
    });
    const target = hunt.differences[4];
    hunt.hintTargetId = target.id;
    hunt.hintStage = 2;
    app.ui.loupeOn = true;
    app.ui.pointer = { x: 0, y: 0, side: 0, inside: true, u: 0.13, v: 0.74 };
  } else if (shot === 'late') {
    // Coral Reef, 11 of 15 found, last-seconds pressure
    const hunt = presetHunt(app, 5, 11, {
      timeLeft: 12, score: 4850, streak: 6, wrongClicks: 2, hintsLeft: 1,
    });
    addFindFloaters(app, hunt);
  } else if (shot === 'scene' || shot === 'intro' || shot === 'win' || shot === 'timeup' || shot === 'pause') {
    // generic verification states: ?shot=scene&index=0&found=3
    const index = Math.max(0, Math.min(SCENES.length - 1, Number(params.get('index') || 0)));
    const total = SCENES[index].differenceCount;
    const found = shot === 'win' ? total : Math.max(0, Math.min(total, Number(params.get('found') || 3)));
    const hunt = presetHunt(app, index, found, {
      timeLeft: shot === 'timeup' ? 0 : 100, score: 1500, streak: 3, wrongClicks: 1, hintsLeft: 2,
    });
    if (shot === 'intro') hunt.status = 'intro';
    if (shot === 'pause') hunt.status = 'paused';
    if (shot === 'win') {
      hunt.status = 'won';
      hunt.recorded = true;
      app.overlaySince = SHOT_NOW - 3000;
    }
    if (shot === 'timeup') {
      hunt.status = 'timeup';
      app.overlaySince = SHOT_NOW - 1000;
    }
  } else if (shot === 'map') {
    app.screen = 'map';
    app.progress = freshProgress();
    app.progress.stars = [3, 3, 2, 2, 0, 0];
    app.progress.cleared = [true, true, true, true, false, false];
    app.progress.bestScore = [2100, 2450, 1980, 2640, 0, 0];
  } else {
    return null;
  }
  return shot;
}
