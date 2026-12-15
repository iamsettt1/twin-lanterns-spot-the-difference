// Campaign progress: stars per scene, unlocks and best scores,
// persisted in localStorage (never in screenshot/shot mode).
import { SCENES } from './differences.js';

const STORAGE_KEY = 'twin-lanterns-progress-v1';

export function freshProgress() {
  return {
    stars: SCENES.map(() => 0),
    bestScore: SCENES.map(() => 0),
    cleared: SCENES.map(() => false),
  };
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshProgress();
    const parsed = JSON.parse(raw);
    const base = freshProgress();
    for (let i = 0; i < SCENES.length; i++) {
      base.stars[i] = Math.max(0, Math.min(3, parsed.stars?.[i] | 0));
      base.bestScore[i] = Math.max(0, parsed.bestScore?.[i] | 0);
      base.cleared[i] = Boolean(parsed.cleared?.[i]) || base.stars[i] > 0;
    }
    return base;
  } catch {
    return freshProgress();
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // storage unavailable (private mode): the hunt still plays
  }
}

export function isSceneUnlocked(progress, index) {
  if (index <= 0) return true;
  return progress.cleared[index - 1] || progress.cleared[index];
}

export function totalStars(progress) {
  return progress.stars.reduce((sum, s) => sum + s, 0);
}

// 1 star for clearing, +1 for time to spare, +1 for a clean hunt
// (high accuracy and at most one hint).
export function starsForRun({ timeLeft, timeLimit, accuracy, hintsUsed }) {
  let stars = 1;
  if (timeLeft >= timeLimit * 0.25) stars += 1;
  if (accuracy >= 0.85 && hintsUsed <= 1) stars += 1;
  return stars;
}

export function recordClear(progress, index, stars, score) {
  progress.cleared[index] = true;
  if (stars > progress.stars[index]) progress.stars[index] = stars;
  if (score > progress.bestScore[index]) progress.bestScore[index] = score;
  return progress;
}
