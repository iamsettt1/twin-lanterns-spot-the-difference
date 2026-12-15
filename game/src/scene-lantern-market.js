// Scene 1 — Lantern Night Market (Gentle, 7 differences).
// Stalls, paper lanterns, bunting, steam and a cat on a crate.
import {
  makePainter, verticalGradient, fillPanel, circle, ellipse, rect, roundRect,
  polygon, strokeLine, quadraticStroke, glowDot, starField, paperLantern,
  stringLights, litWindow, catSilhouette, crateBox, clayJar, steamCurl,
  drawStarShape, crescentMoon, speckleTexture, vignette, buntingFlags,
} from './drawing-helpers.js';

export const lanternMarketDifferences = [
  { id: 'market-blue-lantern', x: 0.22, y: 0.24, r: 40, kind: 'color', label: 'The blue lantern turned gold!' },
  { id: 'market-moon-bite', x: 0.855, y: 0.135, r: 38, kind: 'shape', label: 'The moon lost a bite!' },
  { id: 'market-cat', x: 0.095, y: 0.66, r: 42, kind: 'missing', label: 'The crate cat slipped away!' },
  { id: 'market-sign-star', x: 0.685, y: 0.375, r: 38, kind: 'symbol', label: 'The sign star became a moon!' },
  { id: 'market-steam', x: 0.435, y: 0.545, r: 40, kind: 'missing', label: 'The dumpling steam vanished!' },
  { id: 'market-awning-stripe', x: 0.34, y: 0.41, r: 40, kind: 'pattern', label: 'One awning stripe turned teal!' },
  { id: 'market-string-bulb', x: 0.545, y: 0.205, r: 36, kind: 'count', label: 'A string bulb went out!' },
  { id: 'market-jar', x: 0.79, y: 0.745, r: 38, kind: 'color', label: 'The tall jar changed its glaze!' },
  { id: 'market-flag-flip', x: 0.5, y: 0.315, r: 36, kind: 'flip', label: 'One bunting flag flipped up!' },
  { id: 'market-window', x: 0.905, y: 0.345, r: 36, kind: 'light', label: 'A top window went dark!' },
  { id: 'market-oranges', x: 0.365, y: 0.805, r: 38, kind: 'count', label: 'An extra orange joined the pile!' },
];

const LANTERN_COLORS = ['#ff5e4d', '#ffb340', '#ff7eb0', '#3fd9c0', '#ffd76a', '#ff8a3d'];

function drawStall(p, u, v, wu, awningA, awningB, stripeDiffAt) {
  // counter, posts, striped awning with scalloped edge
  rect(p, u, v + 0.16, wu, 0.2, '#5d3a22');
  rect(p, u, v + 0.16, wu, 0.035, '#8a5a33');
  for (let i = 0; i < 5; i++) rect(p, u + 0.01 + i * (wu / 5), v + 0.21, 0.006, 0.14, 'rgba(40,22,10,0.5)');
  rect(p, u + 0.008, v, 0.014, 0.36, '#3d2415');
  rect(p, u + wu - 0.022, v, 0.014, 0.36, '#3d2415');
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    const su = u - 0.02 + (i * (wu + 0.04)) / stripes;
    const sw = (wu + 0.04) / stripes;
    const color = i === stripeDiffAt ? '#1fb6a6' : (i % 2 === 0 ? awningA : awningB);
    polygon(p, [[su, v + 0.045], [su + sw, v + 0.045], [su + sw - 0.01, v - 0.018], [su + 0.01, v - 0.018]], color);
    ellipse(p, su + sw / 2, v + 0.048, sw / 2, 0.014, color);
  }
  glowDot(p, u + wu / 2, v + 0.13, 60, '#ffb340', 0.3);
}

function drawGoodsRow(p, u, v, count, palette, seedStep) {
  for (let i = 0; i < count; i++) {
    const gu = u + i * seedStep;
    const color = palette[i % palette.length];
    if (i % 3 === 0) clayJar(p, gu, v, 0.72, color, '#fff3d6');
    else if (i % 3 === 1) {
      circle(p, gu, v - 0.012, 11, color);
      circle(p, gu + 0.018, v - 0.004, 10, palette[(i + 2) % palette.length]);
      circle(p, gu + 0.008, v - 0.03, 10, palette[(i + 1) % palette.length]);
    } else {
      roundRect(p, gu - 0.016, v - 0.045, 0.034, 0.05, 5, color);
      rect(p, gu - 0.016, v - 0.045, 0.034, 0.012, 'rgba(255,255,255,0.35)');
    }
  }
}

export function paintLanternMarket(ctx, x, y, w, h, mutations) {
  const p = makePainter(ctx, x, y, w, h, 1101);
  const m = mutations;
  fillPanel(p, verticalGradient(p, [[0, '#171138'], [0.45, '#2c1a56'], [0.75, '#57254f'], [1, '#7a2f42']]));
  starField(p, 90, 0.42);
  // moon (difference: bite appears)
  glowDot(p, 0.855, 0.135, 74, '#ffe9a8', 0.5);
  if (m.has('market-moon-bite')) crescentMoon(p, 0.855, 0.135, 34, '#ffedb3', '#241650', 0.5);
  else circle(p, 0.855, 0.135, 34, '#ffedb3');
  circle(p, 0.84, 0.12, 6, 'rgba(214,180,110,0.55)');
  circle(p, 0.87, 0.155, 4.5, 'rgba(214,180,110,0.5)');
  // distant rooftops
  const roofs = [[0, 0.3, 0.2], [0.16, 0.26, 0.18], [0.34, 0.31, 0.2], [0.52, 0.25, 0.17], [0.68, 0.3, 0.19], [0.86, 0.27, 0.16]];
  for (const [ru, rv, rw] of roofs) {
    rect(p, ru, rv, rw, 0.34, '#221544');
    polygon(p, [[ru - 0.015, rv], [ru + rw + 0.015, rv], [ru + rw / 2, rv - 0.055]], '#180f38');
  }
  // lit windows in the rooftops (one goes dark)
  for (let i = 0; i < 26; i++) {
    const u = 0.02 + p.rng() * 0.94;
    const v = 0.3 + p.rng() * 0.2;
    if (Math.abs(u - 0.905) < 0.05 && Math.abs(v - 0.345) < 0.06) continue;
    litWindow(p, u, v, 0.02, 0.032, p.rng() < 0.72);
  }
  litWindow(p, 0.895, 0.33, 0.024, 0.04, !m.has('market-window'));
  // overhead wires: lantern rows + string lights + bunting
  stringLights(p, -0.02, 0.1, 0.52, 0.06, 0.07, 9, LANTERN_COLORS);
  stringLights(p, 0.5, 0.05, 1.02, 0.11, 0.075, 9, LANTERN_COLORS, -1, m.has('market-string-bulb') ? 0 : -1);
  // the counted bulb sits on its own short wire so its spot is exact
  stringLights(p, 0.47, 0.155, 0.62, 0.155, 0.035, 3, ['#ffd76a', '#ff7eb0', '#3fd9c0'], -1, m.has('market-string-bulb') ? 1 : -1);
  if (m.has('market-string-bulb')) circle(p, 0.545, 0.207, 8, '#4a4368');
  else { glowDot(p, 0.545, 0.207, 24, '#ff7eb0', 0.65); circle(p, 0.545, 0.207, 8, '#ff7eb0'); circle(p, 0.541, 0.2, 2.6, '#ffffff'); }
  buntingFlags(p, 0.06, 0.27, 0.94, 0.27, 0.055, 11, ['#ff5e4d', '#ffd76a', '#3fd9c0', '#ff7eb0'], m.has('market-flag-flip') ? 5 : -1);
  // hero lanterns hanging at varied depths
  const heroSpots = [
    [0.08, 0.2, 24], [0.36, 0.16, 20], [0.66, 0.19, 26], [0.95, 0.22, 21],
    [0.14, 0.36, 17], [0.58, 0.34, 16], [0.8, 0.44, 18], [0.04, 0.48, 19],
  ];
  heroSpots.forEach(([u, v, r], i) => {
    strokeLine(p, u, v - 0.09, u, v - r * 0.0014, 1.8, 'rgba(16,10,36,0.9)');
    paperLantern(p, u, v, r, LANTERN_COLORS[i % LANTERN_COLORS.length]);
  });
  // THE blue lantern (difference: turns gold)
  strokeLine(p, 0.22, 0.12, 0.22, 0.2, 2, 'rgba(16,10,36,0.9)');
  paperLantern(p, 0.22, 0.24, 30, m.has('market-blue-lantern') ? '#ffc94d' : '#3f8cff');
  // ground: cobbled lane in perspective
  polygon(p, [[0, 0.66], [1, 0.66], [1, 1], [0, 1]], '#3a2140');
  polygon(p, [[0.3, 0.66], [0.7, 0.66], [0.92, 1], [0.08, 1]], '#54304a');
  for (let row = 0; row < 6; row++) {
    const v = 0.69 + row * 0.052;
    const spread = 0.16 + row * 0.055;
    for (let i = 0; i < 9; i++) {
      const u = 0.5 + (i - 4) * spread * 0.24 + (row % 2) * 0.02;
      ellipse(p, u, v, 0.045 + row * 0.008, 0.013 + row * 0.003, row % 2 ? 'rgba(255,190,130,0.13)' : 'rgba(20,10,34,0.35)');
    }
  }
  glowDot(p, 0.5, 0.82, 190, '#ff9a4d', 0.22);
  // stalls left and right
  drawStall(p, 0.015, 0.47, 0.3, '#e83e4d', '#fff0d0', -1);
  drawStall(p, 0.685, 0.47, 0.3, '#1f8a9e', '#fff0d0', -1);
  // center-back stall whose awning stripe can turn teal
  drawStall(p, 0.155, 0.4, 0.28, '#e83e4d', '#fff0d0', m.has('market-awning-stripe') ? 4 : -1);
  drawGoodsRow(p, 0.05, 0.655, 5, ['#ff8a3d', '#3fd9c0', '#ff5e7a', '#ffd76a'], 0.052);
  drawGoodsRow(p, 0.72, 0.655, 5, ['#ffd76a', '#ff5e4d', '#7fe8a8', '#ff7eb0'], 0.052);
  drawGoodsRow(p, 0.19, 0.585, 4, ['#ff7eb0', '#ffb340', '#3f8cff'], 0.055);
  // hanging sign boards with symbols
  const signs = [[0.06, 0.56, '#ffd76a'], [0.685, 0.375, null], [0.92, 0.56, '#3fd9c0']];
  for (const [su, sv, symbolColor] of signs) {
    strokeLine(p, su + 0.035, sv - 0.07, su + 0.035, sv - 0.035, 2.4, '#2a1a10');
    roundRect(p, su, sv - 0.035, 0.07, 0.085, 7, '#4a2c17');
    roundRect(p, su + 0.007, sv - 0.028, 0.056, 0.071, 5, '#6b4222');
    if (symbolColor) drawStarShape(p, su + 0.035, sv + 0.008, 15, symbolColor);
  }
  if (m.has('market-sign-star')) crescentMoon(p, 0.72, 0.383, 16, '#ffd76a', '#6b4222', 0.45);
  else drawStarShape(p, 0.72, 0.383, 17, '#ffd76a');
  // dumpling steamer with steam (difference: steam gone)
  ellipse(p, 0.435, 0.615, 0.055, 0.02, '#c98d54');
  rect(p, 0.385, 0.585, 0.1, 0.035, '#a9713d');
  ellipse(p, 0.435, 0.585, 0.05, 0.017, '#e0aa6a');
  for (let i = 0; i < 5; i++) ellipse(p, 0.405 + i * 0.016, 0.578, 0.011, 0.009, '#fff6e3');
  if (!m.has('market-steam')) steamCurl(p, 0.435, 0.565, 1.15, 0.85);
  // crates, jars and the cat
  crateBox(p, 0.055, 0.72, 0.15, 0.13);
  crateBox(p, 0.075, 0.845, 0.17, 0.13, '#7a4c28');
  if (!m.has('market-cat')) catSilhouette(p, 0.095, 0.66, 1.2);
  crateBox(p, 0.8, 0.83, 0.16, 0.14);
  clayJar(p, 0.79, 0.745, 1.25, m.has('market-jar') ? '#2fb6a6' : '#c94f6d', '#fff3d6');
  clayJar(p, 0.735, 0.765, 0.95, '#e07b39', '#5d2a3a');
  clayJar(p, 0.845, 0.77, 0.85, '#7a5fd0', '#ffe9a8');
  // orange pile (difference: one extra)
  crateBox(p, 0.3, 0.83, 0.15, 0.12, '#8a5a33');
  const oranges = [[0.325, 0.82], [0.355, 0.815], [0.385, 0.82], [0.415, 0.815], [0.34, 0.795], [0.4, 0.795]];
  for (const [ou, ov] of oranges) {
    circle(p, ou, ov, 13, '#ff8a2a');
    circle(p, ou - 0.006, ov - 0.008, 4, 'rgba(255,255,255,0.5)');
    ellipse(p, ou + 0.008, ov - 0.02, 0.009, 0.005, '#2e9e5b', -0.5);
  }
  if (m.has('market-oranges')) {
    circle(p, 0.37, 0.778, 16, '#ff8a2a');
    circle(p, 0.363, 0.768, 5, 'rgba(255,255,255,0.55)');
    ellipse(p, 0.378, 0.762, 0.009, 0.005, '#2e9e5b', -0.5);
  }
  // crowd silhouettes along the lane
  const crowd = [
    [0.27, 0.97, 0.21, '#33204d', '#e83e4d'], [0.47, 0.99, 0.24, '#274b63', null],
    [0.63, 0.96, 0.2, '#5d2a44', '#ffd76a'], [0.9, 0.98, 0.23, '#1e4a4a', '#3fd9c0'],
    [0.55, 0.9, 0.15, '#4a2c5a', null], [0.38, 0.88, 0.13, '#6b3444', '#ff7eb0'],
  ];
  for (const [cu, cv, ch, cc, hat] of crowd) {
    ellipse(p, cu, cv + 0.004, ch * 0.2, 0.012, 'rgba(0,0,0,0.4)');
    // simple body with head and hat, drawn big enough to read
    circle(p, cu, cv - ch * 0.88, ch * 58, '#e8b48f');
    polygon(p, [[cu - ch * 0.19, cv], [cu - ch * 0.13, cv - ch * 0.74], [cu + ch * 0.13, cv - ch * 0.74], [cu + ch * 0.19, cv]], cc);
    rect(p, cu - ch * 0.11, cv - ch * 0.78, ch * 0.22, ch * 0.07, hat || '#ffd76a');
    strokeLine(p, cu + ch * 0.12, cv - ch * 0.62, cu + ch * 0.24, cv - ch * 0.48, 5, cc);
    if (hat) {
      ellipse(p, cu, cv - ch * 0.97, ch * 0.16, ch * 0.045, hat);
      rect(p, cu - ch * 0.085, cv - ch * 1.06, ch * 0.17, ch * 0.1, hat);
    }
    paperLantern(p, cu + ch * 0.26, cv - ch * 0.44, 13, '#ffb340');
  }
  speckleTexture(p, 130, 0.64, 1, ['#ffd9a0', '#1c1132'], 0.12);
  vignette(p, 0.3);
}
