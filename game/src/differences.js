// Scene registry: six places, escalating difference counts and timers.
// Each scene defines a larger pool of possible differences than one run
// uses; a campaign run takes the hand-picked first set, Remix re-draws
// a fresh subset from the pool by seed so replays differ.
import { paintLanternMarket, lanternMarketDifferences } from './scene-lantern-market.js';
import { paintHarborDusk, harborDuskDifferences } from './scene-harbor-dusk.js';
import { paintBookshopLane, bookshopLaneDifferences } from './scene-bookshop-lane.js';
import { paintAlpineObservatory, alpineObservatoryDifferences } from './scene-alpine-observatory.js';
import { paintOasisCaravan, oasisCaravanDifferences } from './scene-oasis-caravan.js';
import { paintCoralReef, coralReefDifferences } from './scene-coral-reef.js';
import { shuffledCopy } from './random.js';

export const SCENES = [
  {
    id: 'lantern-market', name: 'Lantern Night Market', shortName: 'Night Market',
    difficulty: 'Gentle', differenceCount: 7, timeLimit: 180,
    paint: paintLanternMarket, pool: lanternMarketDifferences,
    accent: '#ffb340', blurb: 'Steam, bunting and a cat who may not stay put.',
  },
  {
    id: 'harbor-dusk', name: 'Harbor at Dusk', shortName: 'Harbor Dusk',
    difficulty: 'Easy', differenceCount: 9, timeLimit: 180,
    paint: paintHarborDusk, pool: harborDuskDifferences,
    accent: '#ff8a5e', blurb: 'Boats, gulls and one very proud lighthouse.',
  },
  {
    id: 'bookshop-lane', name: 'Rainy Bookshop Lane', shortName: 'Bookshop Lane',
    difficulty: 'Medium', differenceCount: 10, timeLimit: 165,
    paint: paintBookshopLane, pool: bookshopLaneDifferences,
    accent: '#3fd9c0', blurb: 'Warm windows, wet cobbles, umbrella weather.',
  },
  {
    id: 'alpine-observatory', name: 'Alpine Observatory', shortName: 'Observatory',
    difficulty: 'Hard', differenceCount: 12, timeLimit: 165,
    paint: paintAlpineObservatory, pool: alpineObservatoryDifferences,
    accent: '#8fd8ff', blurb: 'Aurora skies over a snowbound village.',
  },
  {
    id: 'oasis-caravan', name: 'Oasis Caravan', shortName: 'Oasis',
    difficulty: 'Expert', differenceCount: 13, timeLimit: 150,
    paint: paintOasisCaravan, pool: oasisCaravanDifferences,
    accent: '#ffd76a', blurb: 'Camels rest while the campfire crackles.',
  },
  {
    id: 'coral-reef', name: 'Coral Reef Observatory', shortName: 'Coral Reef',
    difficulty: 'Master', differenceCount: 15, timeLimit: 150,
    paint: paintCoralReef, pool: coralReefDifferences,
    accent: '#ff7eb0', blurb: 'A turtle, a diver and fifteen small secrets.',
  },
];

export function sceneByIndex(index) {
  return SCENES[Math.max(0, Math.min(SCENES.length - 1, index))];
}

// The differences active in one run. Campaign: the curated first set.
// Remix: a seeded draw from the whole pool.
export function pickRunDifferences(scene, remix, seed) {
  if (!remix) return scene.pool.slice(0, scene.differenceCount);
  return shuffledCopy(scene.pool, seed).slice(0, scene.differenceCount);
}

export function mutationSetFor(differences) {
  return new Set(differences.map((d) => d.id));
}

// Nearest unfound difference within its click radius, or null.
// Panel coordinates are normalized 0..1; radius is in panel pixels.
export function findDifferenceAt(differences, foundIds, u, v, panelW, panelH) {
  let best = null;
  let bestDist = Infinity;
  for (const d of differences) {
    if (foundIds.has(d.id)) continue;
    const dx = (u - d.x) * panelW;
    const dy = (v - d.y) * panelH;
    const dist = Math.hypot(dx, dy);
    if (dist <= d.r && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  return best;
}

export function validateDifferencePools() {
  const problems = [];
  for (const scene of SCENES) {
    if (scene.pool.length <= scene.differenceCount) {
      problems.push(scene.id + ': pool must exceed run count for Remix');
    }
    const seen = new Set();
    for (const d of scene.pool) {
      if (seen.has(d.id)) problems.push(scene.id + ': duplicate id ' + d.id);
      seen.add(d.id);
      if (d.x < 0.02 || d.x > 0.98 || d.y < 0.02 || d.y > 0.98) {
        problems.push(scene.id + '/' + d.id + ': outside panel');
      }
      if (d.r < 24 || d.r > 48) problems.push(scene.id + '/' + d.id + ': radius ' + d.r);
      if (!d.label || d.label.length < 8) problems.push(scene.id + '/' + d.id + ': weak label');
    }
  }
  return problems;
}
