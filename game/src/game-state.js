// Hunt state and rules: timer, streak, score, hints, win and time-up.
// Rendering and input live elsewhere; this file only decides outcomes.
import {
  SCORE_PER_FIND, TIME_BONUS_PER_FIND, WRONG_CLICK_PENALTY_SECONDS,
  HINTS_PER_SCENE, HINT_SCORE_COST,
} from './config.js';
import { pickRunDifferences, findDifferenceAt } from './differences.js';
import { starsForRun } from './campaign-progress.js';

export function createHunt(sceneIndex, scene, options = {}) {
  const remix = Boolean(options.remix);
  const seed = options.seed ?? ((Date.now() % 1000003) + sceneIndex * 7919);
  const differences = pickRunDifferences(scene, remix, seed);
  return {
    sceneIndex,
    scene,
    remix,
    seed,
    differences,
    foundIds: new Set(),
    foundOrder: [],
    timeLeft: scene.timeLimit,
    timeLimit: scene.timeLimit,
    score: 0,
    streak: 0,
    bestStreak: 0,
    clicks: 0,
    wrongClicks: 0,
    hintsLeft: HINTS_PER_SCENE,
    hintsUsed: 0,
    hintTargetId: null,
    hintStage: 0,
    status: 'intro', // intro | hunting | paused | won | timeup
    toast: null,
    toastUntil: 0,
    shakeUntil: 0,
    lastTickSecond: Math.ceil(scene.timeLimit),
    startedAt: 0,
  };
}

export function remainingCount(hunt) {
  return hunt.differences.length - hunt.foundIds.size;
}

export function accuracyOf(hunt) {
  if (hunt.clicks === 0) return 1;
  return (hunt.clicks - hunt.wrongClicks) / hunt.clicks;
}

// Mark a panel-normalized point. Returns an event describing what
// happened so the caller can play sound and spawn particles.
export function markPoint(hunt, u, v, panelW, panelH, now) {
  if (hunt.status !== 'hunting') return { type: 'ignored' };
  hunt.clicks += 1;
  const hit = findDifferenceAt(hunt.differences, hunt.foundIds, u, v, panelW, panelH);
  if (hit) {
    hunt.foundIds.add(hit.id);
    hunt.foundOrder.push(hit.id);
    hunt.streak += 1;
    hunt.bestStreak = Math.max(hunt.bestStreak, hunt.streak);
    const gained = SCORE_PER_FIND * hunt.streak;
    hunt.score += gained;
    hunt.timeLeft = Math.min(hunt.timeLimit, hunt.timeLeft + TIME_BONUS_PER_FIND);
    if (hunt.hintTargetId === hit.id) {
      hunt.hintTargetId = null;
      hunt.hintStage = 0;
    }
    hunt.toast = hit.label;
    hunt.toastUntil = now + 2600;
    const won = remainingCount(hunt) === 0;
    if (won) hunt.status = 'won';
    return { type: 'found', difference: hit, gained, streak: hunt.streak, won };
  }
  hunt.wrongClicks += 1;
  hunt.streak = 0;
  hunt.timeLeft = Math.max(0, hunt.timeLeft - WRONG_CLICK_PENALTY_SECONDS);
  hunt.shakeUntil = now + 260;
  hunt.toast = 'Not there — minus ' + WRONG_CLICK_PENALTY_SECONDS + ' seconds!';
  hunt.toastUntil = now + 1600;
  if (hunt.timeLeft <= 0) hunt.status = 'timeup';
  return { type: 'wrong', penalty: WRONG_CLICK_PENALTY_SECONDS };
}

// Two-stage hint: first press glows the region, second press on the
// same difference draws a pulsing ring near it. Each stage costs a
// hint and some score; the target is the first unfound difference
// in a seeded order so hints feel varied between runs.
export function useHint(hunt, now) {
  if (hunt.status !== 'hunting') return { type: 'ignored' };
  if (hunt.hintsLeft <= 0) {
    hunt.toast = 'No hints left — trust your eyes!';
    hunt.toastUntil = now + 1600;
    return { type: 'empty' };
  }
  const unfound = hunt.differences.filter((d) => !hunt.foundIds.has(d.id));
  if (unfound.length === 0) return { type: 'ignored' };
  let target = unfound.find((d) => d.id === hunt.hintTargetId);
  if (!target || hunt.hintStage >= 2) {
    const offset = (hunt.seed + hunt.hintsUsed * 3) % unfound.length;
    target = unfound[offset];
    hunt.hintTargetId = target.id;
    hunt.hintStage = 1;
  } else {
    hunt.hintStage = 2;
  }
  hunt.hintsLeft -= 1;
  hunt.hintsUsed += 1;
  hunt.score = Math.max(0, hunt.score - HINT_SCORE_COST);
  hunt.toast = hunt.hintStage === 1
    ? 'Hint: search the glowing region…'
    : 'Hint: it is inside the dashed ring!';
  hunt.toastUntil = now + 2400;
  return { type: 'hint', difference: target, stage: hunt.hintStage };
}

export function tickHuntTimer(hunt, dtSeconds) {
  if (hunt.status !== 'hunting') return null;
  hunt.timeLeft = Math.max(0, hunt.timeLeft - dtSeconds);
  const whole = Math.ceil(hunt.timeLeft);
  let event = null;
  if (whole !== hunt.lastTickSecond) {
    hunt.lastTickSecond = whole;
    if (whole <= 15 && whole > 0) event = { type: 'tick', seconds: whole };
  }
  if (hunt.timeLeft <= 0) {
    hunt.status = 'timeup';
    event = { type: 'timeup' };
  }
  return event;
}

export function huntResult(hunt) {
  const accuracy = accuracyOf(hunt);
  return {
    found: hunt.foundIds.size,
    total: hunt.differences.length,
    score: hunt.score,
    accuracy,
    timeLeft: hunt.timeLeft,
    bestStreak: hunt.bestStreak,
    hintsUsed: hunt.hintsUsed,
    stars: hunt.status === 'won'
      ? starsForRun({ timeLeft: hunt.timeLeft, timeLimit: hunt.timeLimit, accuracy, hintsUsed: hunt.hintsUsed })
      : 0,
  };
}
