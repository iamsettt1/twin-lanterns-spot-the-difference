// Scene 2 — Harbor at Dusk (Easy, 9 differences).
// Lighthouse beam, fishing boats, gulls and lantern reflections on water.
import {
  makePainter, verticalGradient, fillPanel, circle, ellipse, rect, roundRect,
  polygon, strokeLine, quadraticStroke, glowDot, paperLantern, stringLights,
  litWindow, crateBox, barrel, birdGlyph, drawStarShape, speckleTexture, vignette,
} from './drawing-helpers.js';

export const harborDuskDifferences = [
  { id: 'harbor-lighthouse-stripe', x: 0.82, y: 0.36, r: 40, kind: 'color', label: 'The lighthouse stripe turned teal!' },
  { id: 'harbor-gull', x: 0.3, y: 0.17, r: 38, kind: 'count', label: 'One gull flew away!' },
  { id: 'harbor-sail-patch', x: 0.375, y: 0.47, r: 40, kind: 'color', label: 'The sail patch changed color!' },
  { id: 'harbor-window', x: 0.135, y: 0.42, r: 36, kind: 'light', label: 'A harbor window went dark!' },
  { id: 'harbor-buoy', x: 0.62, y: 0.76, r: 38, kind: 'color', label: 'The buoy turned green!' },
  { id: 'harbor-flag', x: 0.545, y: 0.345, r: 36, kind: 'flip', label: 'The boat flag flipped!' },
  { id: 'harbor-reflection', x: 0.235, y: 0.845, r: 40, kind: 'reflection', label: 'A lantern reflection is missing!' },
  { id: 'harbor-crate-star', x: 0.775, y: 0.855, r: 38, kind: 'symbol', label: 'The crate star became a ring!' },
  { id: 'harbor-fish-jump', x: 0.475, y: 0.71, r: 38, kind: 'missing', label: 'The jumping fish is gone!' },
  { id: 'harbor-net-float', x: 0.155, y: 0.79, r: 36, kind: 'color', label: 'A net float changed color!' },
  { id: 'harbor-roof', x: 0.255, y: 0.335, r: 38, kind: 'color', label: 'One rooftop turned violet!' },
  { id: 'harbor-beam', x: 0.68, y: 0.22, r: 44, kind: 'light', label: 'The lighthouse beam narrowed!' },
  { id: 'harbor-anchor', x: 0.9, y: 0.72, r: 36, kind: 'missing', label: 'The dock anchor vanished!' },
];

function drawBoat(p, u, v, scale, hull, sail, patchColor, flagFlip) {
  // hull with rim, mast, two sails, rigging, lantern at the bow
  polygon(p, [[u - 0.11 * scale, v], [u + 0.11 * scale, v], [u + 0.075 * scale, v + 0.055 * scale], [u - 0.07 * scale, v + 0.055 * scale]], hull);
  rect(p, u - 0.115 * scale, v - 0.014 * scale, 0.23 * scale, 0.018 * scale, '#4a2c17');
  for (let i = 0; i < 4; i++) strokeLine(p, u - 0.09 * scale + i * 0.055 * scale, v + 0.012 * scale, u - 0.08 * scale + i * 0.055 * scale, v + 0.045 * scale, 2.4, 'rgba(0,0,0,0.35)');
  strokeLine(p, u, v, u, v - 0.3 * scale, 4.5, '#3d2415');
  polygon(p, [[u + 0.008 * scale, v - 0.29 * scale], [u + 0.008 * scale, v - 0.03 * scale], [u + 0.1 * scale, v - 0.03 * scale]], sail);
  polygon(p, [[u - 0.008 * scale, v - 0.26 * scale], [u - 0.008 * scale, v - 0.03 * scale], [u - 0.082 * scale, v - 0.03 * scale]], '#fff3d6');
  // sail seams and sunset shading
  for (let s = 1; s <= 3; s++) {
    const seamV = v - (0.03 + s * 0.062) * scale;
    const seamW = 0.1 * scale * (1 - s * 0.24);
    strokeLine(p, u + 0.01 * scale, seamV, u + 0.01 * scale + seamW, seamV, 1.8, 'rgba(190,140,90,0.55)');
    strokeLine(p, u - 0.01 * scale, seamV + 0.01 * scale, u - 0.01 * scale - seamW * 0.8, seamV + 0.01 * scale, 1.8, 'rgba(190,140,90,0.45)');
  }
  polygon(p, [[u + 0.008 * scale, v - 0.29 * scale], [u + 0.008 * scale, v - 0.03 * scale], [u + 0.038 * scale, v - 0.03 * scale]], 'rgba(255,170,110,0.35)');
  if (patchColor) {
    polygon(p, [[u + 0.03 * scale, v - 0.17 * scale], [u + 0.062 * scale, v - 0.17 * scale], [u + 0.062 * scale, v - 0.1 * scale], [u + 0.03 * scale, v - 0.1 * scale]], patchColor);
  }
  strokeLine(p, u, v - 0.3 * scale, u + 0.11 * scale, v, 1.6, 'rgba(30,18,40,0.75)');
  strokeLine(p, u, v - 0.3 * scale, u - 0.11 * scale, v, 1.6, 'rgba(30,18,40,0.75)');
  const flagDir = flagFlip ? -1 : 1;
  polygon(p, [[u, v - 0.3 * scale], [u + flagDir * 0.045 * scale, v - 0.285 * scale], [u, v - 0.268 * scale]], '#ff5e4d');
  paperLantern(p, u + 0.095 * scale, v - 0.045 * scale, 12 * scale, '#ffb340');
  ellipse(p, u, v + 0.075 * scale, 0.12 * scale, 0.014 * scale, 'rgba(255,220,170,0.35)');
}

function drawHarborHouse(p, u, v, wu, hv, wall, roof) {
  rect(p, u, v, wu, hv, wall);
  polygon(p, [[u - 0.012, v], [u + wu + 0.012, v], [u + wu / 2, v - 0.055]], roof);
  rect(p, u + wu * 0.68, v - 0.045, 0.016, 0.04, '#4a3040');
}

export function paintHarborDusk(ctx, x, y, w, h, mutations) {
  const p = makePainter(ctx, x, y, w, h, 2202);
  const m = mutations;
  fillPanel(p, verticalGradient(p, [[0, '#2b1b5e'], [0.34, '#7a2f63'], [0.55, '#e05a4e'], [0.66, '#ffb35c'], [1, '#ffb35c']]));
  // early stars up top, low sun with halo
  for (let i = 0; i < 55; i++) {
    p.ctx.save();
    p.ctx.globalAlpha = 0.25 + p.rng() * 0.7;
    circle(p, p.rng(), p.rng() * 0.3, 1 + p.rng() * 1.6, '#ffe9f2');
    p.ctx.restore();
  }
  glowDot(p, 0.44, 0.6, 150, '#ffd76a', 0.75);
  circle(p, 0.44, 0.6, 44, '#ffe3a1');
  circle(p, 0.44, 0.6, 36, '#fff0c0');
  // layered clouds catching the sunset
  const clouds = [[0.16, 0.14, 0.2], [0.52, 0.1, 0.24], [0.78, 0.3, 0.16], [0.3, 0.3, 0.18], [0.62, 0.42, 0.2], [0.08, 0.42, 0.14]];
  for (const [cu, cv, cw] of clouds) {
    ellipse(p, cu, cv, cw * 0.5, 0.026, 'rgba(94,38,92,0.85)');
    ellipse(p, cu + cw * 0.18, cv - 0.02, cw * 0.34, 0.024, 'rgba(122,47,99,0.9)');
    ellipse(p, cu - cw * 0.1, cv + 0.018, cw * 0.42, 0.018, 'rgba(255,150,110,0.55)');
  }
  // gulls (one can vanish)
  const gulls = [[0.14, 0.22, 1], [0.22, 0.13, 0.8], [0.3, 0.17, 1.45], [0.4, 0.24, 0.9], [0.58, 0.16, 1], [0.68, 0.28, 0.75], [0.9, 0.12, 0.9]];
  gulls.forEach(([gu, gv, gs], i) => {
    if (i === 2 && m.has('harbor-gull')) return;
    birdGlyph(p, gu, gv, gs, '#2a1844');
  });
  // distant headland + harbor houses on the left shore
  polygon(p, [[0, 0.62], [0.34, 0.5], [0.46, 0.62]], '#3c2150');
  const houses = [
    [0.015, 0.44, 0.085, 0.13, '#8a4a63', '#4a2545'],
    [0.105, 0.4, 0.09, 0.16, '#b45a4a', '#5d2a3a'],
    [0.2, 0.435, 0.085, 0.125, '#7a5a8a', null],
    [0.29, 0.47, 0.075, 0.095, '#c97a4a', '#6b3444'],
  ];
  houses.forEach(([hu, hv, hw, hh, wall, roof], i) => {
    const roofColor = i === 2 ? (m.has('harbor-roof') ? '#7a3fd0' : '#3f7a6b') : roof;
    drawHarborHouse(p, hu, hv, hw, hh, wall, roofColor);
  });
  // house windows; the counted one is exact
  for (let i = 0; i < 20; i++) {
    const u = 0.025 + p.rng() * 0.32;
    const v = 0.45 + p.rng() * 0.13;
    if (Math.abs(u - 0.135) < 0.045 && Math.abs(v - 0.42) < 0.05) continue;
    litWindow(p, u, v, 0.018, 0.03, p.rng() < 0.8);
  }
  litWindow(p, 0.124, 0.405, 0.022, 0.036, !m.has('harbor-window'));
  // sea
  rect(p, 0, 0.62, 1, 0.38, verticalGradient(p, [[0.62, '#e07a52'], [0.72, '#8a3a63'], [1, '#2c1a56']]));
  // sun glitter path
  for (let i = 0; i < 46; i++) {
    const v = 0.635 + p.rng() * 0.3;
    const spread = 0.03 + (v - 0.62) * 0.35;
    const u = 0.44 + (p.rng() - 0.5) * 2 * spread;
    strokeLine(p, u - 0.016 - p.rng() * 0.02, v, u + 0.016 + p.rng() * 0.02, v, 2.6, 'rgba(255,214,130,0.75)');
  }
  // general wave sparkle
  for (let i = 0; i < 70; i++) {
    const u = p.rng();
    const v = 0.64 + p.rng() * 0.33;
    strokeLine(p, u, v, u + 0.02 + p.rng() * 0.03, v, 2, p.rng() < 0.5 ? 'rgba(255,180,160,0.4)' : 'rgba(160,200,255,0.35)');
  }
  // boats: hero boat carries the sail patch, second carries the flag
  drawBoat(p, 0.36, 0.6, 1.05, '#7a2f42', '#ffe9c9', m.has('harbor-sail-patch') ? '#2fb6a6' : '#ff5e4d', false);
  drawBoat(p, 0.545, 0.645, 0.92, '#24506b', '#fff3d6', null, m.has('harbor-flag'));
  drawBoat(p, 0.13, 0.66, 0.62, '#5d3a6b', '#ffd9b0', null, false);
  // jumping fish arc (difference: gone)
  if (!m.has('harbor-fish-jump')) {
    quadraticStroke(p, 0.44, 0.735, 0.475, 0.675, 0.515, 0.735, 5, '#bfe8ff');
    polygon(p, [[0.462, 0.705], [0.488, 0.688], [0.49, 0.712]], '#8fd8ff');
    circle(p, 0.482, 0.7, 2.4, '#1b2a4a');
    ellipse(p, 0.44, 0.738, 0.02, 0.007, 'rgba(255,255,255,0.65)');
    ellipse(p, 0.515, 0.738, 0.02, 0.007, 'rgba(255,255,255,0.65)');
  }
  // buoy (difference: color)
  const buoyColor = m.has('harbor-buoy') ? '#2ecc71' : '#ff4757';
  polygon(p, [[0.6, 0.785], [0.64, 0.785], [0.63, 0.735], [0.61, 0.735]], buoyColor);
  rect(p, 0.602, 0.758, 0.036, 0.012, '#fff3d6');
  circle(p, 0.62, 0.728, 5, '#ffd76a');
  glowDot(p, 0.62, 0.728, 16, '#ffd76a', 0.6);
  ellipse(p, 0.62, 0.792, 0.035, 0.01, 'rgba(255,255,255,0.5)');
  // lighthouse on rocks, beam sweeping left (difference: beam narrows, stripe color)
  polygon(p, [[0.7, 0.68], [0.78, 0.6], [0.88, 0.6], [0.97, 0.68], [1, 0.78], [0.68, 0.78]], '#33204d');
  polygon(p, [[0.74, 0.68], [0.82, 0.62], [0.9, 0.68]], '#453064');
  const beamHalf = m.has('harbor-beam') ? 0.018 : 0.055;
  p.ctx.save();
  p.ctx.globalAlpha = 0.34;
  polygon(p, [[0.82, 0.245], [0.4, 0.245 - beamHalf], [0.4, 0.245 + beamHalf]], '#ffe9a8');
  p.ctx.restore();
  // tower with bands
  polygon(p, [[0.775, 0.62], [0.79, 0.3], [0.85, 0.3], [0.865, 0.62]], '#f2e6d0');
  const stripe = m.has('harbor-lighthouse-stripe') ? '#1fb6a6' : '#e83e4d';
  polygon(p, [[0.782, 0.52], [0.786, 0.42], [0.854, 0.42], [0.858, 0.52]], '#e83e4d');
  polygon(p, [[0.788, 0.4], [0.791, 0.325], [0.849, 0.325], [0.852, 0.4]], stripe);
  rect(p, 0.782, 0.275, 0.076, 0.03, '#2a1844');
  rect(p, 0.8, 0.235, 0.04, 0.045, '#ffd76a');
  glowDot(p, 0.82, 0.257, 46, '#ffd76a', 0.8);
  polygon(p, [[0.79, 0.235], [0.85, 0.235], [0.82, 0.19]], '#2a1844');
  litWindow(p, 0.81, 0.46, 0.02, 0.032, true);
  rect(p, 0.806, 0.555, 0.028, 0.065, '#4a2c17');
  // foreground dock with crates, barrels, net and lanterns
  polygon(p, [[0, 0.86], [1, 0.82], [1, 1], [0, 1]], '#3a2438');
  for (let i = 0; i < 8; i++) strokeLine(p, i * 0.14, 0.865 - i * 0.005, i * 0.14 + 0.05, 1, 3, 'rgba(0,0,0,0.35)');
  stringLights(p, 0.02, 0.7, 0.4, 0.66, 0.05, 7, ['#ffb340', '#ff7eb0', '#3fd9c0']);
  strokeLine(p, 0.03, 0.7, 0.03, 0.88, 5, '#2a1a2e');
  strokeLine(p, 0.39, 0.66, 0.39, 0.85, 5, '#2a1a2e');
  // lantern reflections in the water (one can go missing)
  const reflSpots = [[0.08, 0.82], [0.16, 0.86], [0.235, 0.845], [0.31, 0.82], [0.55, 0.86], [0.68, 0.84]];
  reflSpots.forEach(([ru, rv], i) => {
    if (i === 2 && m.has('harbor-reflection')) return;
    for (let s = 0; s < 4; s++) {
      const wHalf = 0.012 + s * 0.004;
      strokeLine(p, ru - wHalf, rv + s * 0.016, ru + wHalf, rv + s * 0.016, 3, 'rgba(255,183,64,0.8)');
    }
    glowDot(p, ru, rv + 0.02, 20, '#ffb340', 0.4);
  });
  // fishing net draped on the dock with floats (one float changes color)
  for (let i = 0; i < 6; i++) {
    quadraticStroke(p, 0.06 + i * 0.03, 0.76, 0.075 + i * 0.03, 0.83, 0.09 + i * 0.03, 0.76, 1.6, 'rgba(220,230,240,0.55)');
    quadraticStroke(p, 0.06, 0.775 + i * 0.012, 0.15, 0.8 + i * 0.012, 0.24, 0.775 + i * 0.012, 1.4, 'rgba(220,230,240,0.45)');
  }
  for (let i = 0; i < 6; i++) {
    const fu = 0.075 + i * 0.032;
    const color = i === 2 && m.has('harbor-net-float') ? '#ff5e7a' : '#ffd76a';
    circle(p, fu, 0.762, i === 2 ? 8 : 6, color);
  }
  crateBox(p, 0.72, 0.8, 0.13, 0.115);
  crateBox(p, 0.855, 0.845, 0.12, 0.11, '#7a4c28');
  if (m.has('harbor-crate-star')) {
    p.ctx.beginPath();
    p.ctx.arc(p.X(0.785), p.Y(0.857), 13 * p.U, 0, Math.PI * 2);
    p.ctx.lineWidth = 5 * p.U;
    p.ctx.strokeStyle = '#ffe9a8';
    p.ctx.stroke();
  } else {
    drawStarShape(p, 0.785, 0.857, 15, '#ffe9a8');
  }
  barrel(p, 0.63, 0.845, 0.055, 0.1);
  barrel(p, 0.45, 0.875, 0.05, 0.09, '#6b3f24');
  paperLantern(p, 0.52, 0.83, 17, '#ff7eb0');
  paperLantern(p, 0.96, 0.8, 15, '#3fd9c0');
  // anchor leaning on the dock (difference: gone)
  if (!m.has('harbor-anchor')) {
    strokeLine(p, 0.9, 0.665, 0.9, 0.775, 6, '#1e2a3e');
    circle(p, 0.9, 0.655, 7, '#1e2a3e');
    strokeLine(p, 0.868, 0.685, 0.932, 0.685, 5, '#1e2a3e');
    quadraticStroke(p, 0.862, 0.72, 0.865, 0.785, 0.9, 0.79, 6, '#1e2a3e');
    quadraticStroke(p, 0.938, 0.72, 0.935, 0.785, 0.9, 0.79, 6, '#1e2a3e');
    polygon(p, [[0.862, 0.72], [0.85, 0.745], [0.878, 0.742]], '#1e2a3e');
    polygon(p, [[0.938, 0.72], [0.95, 0.745], [0.922, 0.742]], '#1e2a3e');
  }
  speckleTexture(p, 90, 0.62, 1, ['#ffd9a0', '#241650'], 0.1);
  vignette(p, 0.28);
}
