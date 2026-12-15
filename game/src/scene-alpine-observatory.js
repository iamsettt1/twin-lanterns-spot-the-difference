// Scene 4 — Alpine Observatory (Hard, 12 differences).
// Aurora, a snow village, telescope dome and a lantern path through pines.
import {
  makePainter, verticalGradient, fillPanel, circle, ellipse, rect, roundRect,
  polygon, strokeLine, quadraticStroke, glowDot, starField, paperLantern,
  litWindow, snowPineTree, smokePuffs, drawStarShape, crescentMoon,
  speckleTexture, vignette,
} from './drawing-helpers.js';

export const alpineObservatoryDifferences = [
  { id: 'alpine-constellation', x: 0.18, y: 0.16, r: 40, kind: 'count', label: 'A constellation star went out!' },
  { id: 'alpine-aurora', x: 0.62, y: 0.13, r: 44, kind: 'color', label: 'The aurora ribbon turned rose!' },
  { id: 'alpine-telescope', x: 0.765, y: 0.36, r: 42, kind: 'moved', label: 'The telescope tilted!' },
  { id: 'alpine-window', x: 0.245, y: 0.585, r: 36, kind: 'light', label: 'A cottage window went dark!' },
  { id: 'alpine-sled', x: 0.16, y: 0.83, r: 40, kind: 'color', label: 'The sled turned blue!' },
  { id: 'alpine-smoke', x: 0.36, y: 0.47, r: 40, kind: 'missing', label: 'The chimney smoke stopped!' },
  { id: 'alpine-lantern', x: 0.5, y: 0.78, r: 38, kind: 'color', label: 'A path lantern changed color!' },
  { id: 'alpine-moon', x: 0.9, y: 0.14, r: 38, kind: 'shape', label: 'The moon shrank to a crescent!' },
  { id: 'alpine-scarf', x: 0.845, y: 0.8, r: 38, kind: 'color', label: "The snowman's scarf changed!" },
  { id: 'alpine-dome-light', x: 0.72, y: 0.435, r: 36, kind: 'light', label: 'The dome slit light went out!' },
  { id: 'alpine-icicles', x: 0.43, y: 0.615, r: 38, kind: 'count', label: 'Icicles grew on the eaves!' },
  { id: 'alpine-sign', x: 0.585, y: 0.64, r: 38, kind: 'symbol', label: 'The trail sign star became a ring!' },
  { id: 'alpine-pine-ornament', x: 0.06, y: 0.62, r: 36, kind: 'color', label: 'A pine ornament changed color!' },
  { id: 'alpine-footprints', x: 0.33, y: 0.92, r: 38, kind: 'missing', label: 'The footprints vanished!' },
  { id: 'alpine-roof-snow', x: 0.13, y: 0.545, r: 38, kind: 'pattern', label: 'Snow slid off one roof!' },
  { id: 'alpine-owl', x: 0.94, y: 0.52, r: 36, kind: 'missing', label: 'The owl left its branch!' },
];

function drawCottage(p, u, v, wu, hv, wall, roofSnow) {
  rect(p, u, v, wu, hv, wall);
  for (let i = 0; i < 4; i++) rect(p, u, v + i * hv * 0.26, wu, 0.006, 'rgba(0,0,0,0.25)');
  polygon(p, [[u - 0.018, v], [u + wu + 0.018, v], [u + wu / 2, v - 0.075]], '#4a2c3a');
  if (roofSnow) {
    polygon(p, [[u - 0.01, v - 0.008], [u + wu / 2, v - 0.075], [u + wu * 0.62, v - 0.045], [u + wu * 0.3, v - 0.02]], '#eef6ff');
    ellipse(p, u + wu / 2, v - 0.072, wu * 0.2, 0.012, '#ffffff');
  }
  rect(p, u + wu * 0.72, v - 0.07, 0.02, 0.055, '#5d3a44');
  rect(p, u + wu * 0.7, v - 0.078, 0.024, 0.012, '#eef6ff');
}

function drawAuroraRibbon(p, vBase, color, alpha, phase) {
  const c = p.ctx;
  c.save();
  c.globalAlpha = alpha;
  c.beginPath();
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const v = vBase + Math.sin(u * 5.2 + phase) * 0.035 + u * 0.05;
    if (i === 0) c.moveTo(p.X(u), p.Y(v));
    else c.lineTo(p.X(u), p.Y(v));
  }
  for (let i = 24; i >= 0; i--) {
    const u = i / 24;
    const v = vBase + 0.09 + Math.sin(u * 5.2 + phase) * 0.035 + u * 0.05;
    c.lineTo(p.X(u), p.Y(v));
  }
  c.closePath();
  const g = c.createLinearGradient(0, p.Y(vBase - 0.02), 0, p.Y(vBase + 0.16));
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fill();
  c.restore();
}

export function paintAlpineObservatory(ctx, x, y, w, h, mutations) {
  const p = makePainter(ctx, x, y, w, h, 4404);
  const m = mutations;
  fillPanel(p, verticalGradient(p, [[0, '#0a1230'], [0.4, '#14264f'], [0.68, '#1d3a5f'], [1, '#274b63']]));
  starField(p, 130, 0.5);
  // aurora ribbons (middle ribbon can turn rose)
  drawAuroraRibbon(p, 0.02, '#2fe8a8', 0.5, 0.4);
  drawAuroraRibbon(p, 0.075, m.has('alpine-aurora') ? '#ff7eb0' : '#3fd9c0', 0.55, 1.6);
  drawAuroraRibbon(p, 0.14, '#7a5fd0', 0.4, 2.8);
  // moon (difference: crescent)
  glowDot(p, 0.9, 0.14, 62, '#ffe9a8', 0.55);
  if (m.has('alpine-moon')) crescentMoon(p, 0.9, 0.14, 28, '#ffedb3', '#14264f', 0.45);
  else circle(p, 0.9, 0.14, 28, '#ffedb3');
  // constellation with connecting lines (one star can go out)
  const constellation = [[0.08, 0.1], [0.13, 0.19], [0.18, 0.16], [0.23, 0.24], [0.29, 0.2]];
  for (let i = 0; i < constellation.length - 1; i++) {
    strokeLine(p, constellation[i][0], constellation[i][1], constellation[i + 1][0], constellation[i + 1][1], 1.6, 'rgba(190,225,255,0.55)');
  }
  constellation.forEach(([cu, cv], i) => {
    if (i === 2 && m.has('alpine-constellation')) {
      circle(p, cu, cv, 2, 'rgba(190,225,255,0.35)');
      return;
    }
    glowDot(p, cu, cv, 16, '#bfe3ff', 0.7);
    drawStarShape(p, cu, cv, 8, '#ffffff');
  });
  // mountain ranges with snow caps
  const ranges = [
    { base: 0.52, color: '#22355c', peaks: [[0, 0.34], [0.14, 0.22], [0.3, 0.38], [0.44, 0.26], [0.6, 0.4], [0.76, 0.28], [0.92, 0.4], [1, 0.34]] },
    { base: 0.62, color: '#2c4470', peaks: [[0, 0.46], [0.18, 0.34], [0.36, 0.5], [0.55, 0.36], [0.72, 0.5], [0.88, 0.38], [1, 0.48]] },
  ];
  for (const range of ranges) {
    polygon(p, [...range.peaks, [1, range.base], [0, range.base]], range.color);
    for (const [pu, pv] of range.peaks) {
      if (pv < range.base - 0.12) {
        polygon(p, [[pu - 0.035, pv + 0.055], [pu, pv], [pu + 0.035, pv + 0.055], [pu + 0.012, pv + 0.04], [pu, pv + 0.058], [pu - 0.014, pv + 0.038]], '#e8f2ff');
      }
    }
  }
  // snowfield
  polygon(p, [[0, 0.62], [0.3, 0.58], [0.62, 0.63], [1, 0.59], [1, 1], [0, 1]], '#dfeaf8');
  polygon(p, [[0, 0.78], [0.4, 0.72], [0.75, 0.8], [1, 0.76], [1, 1], [0, 1]], '#cdddf2');
  ellipse(p, 0.22, 0.9, 0.24, 0.05, 'rgba(255,255,255,0.7)');
  ellipse(p, 0.78, 0.94, 0.26, 0.045, 'rgba(255,255,255,0.65)');
  // village cottages (roof snow + window + smoke + icicle differences)
  drawCottage(p, 0.045, 0.575, 0.17, 0.13, '#6b4222', !m.has('alpine-roof-snow'));
  drawCottage(p, 0.235, 0.545, 0.15, 0.12, '#7a4a3a', true);
  drawCottage(p, 0.395, 0.59, 0.14, 0.11, '#5d4a6b', true);
  if (!m.has('alpine-smoke')) smokePuffs(p, 0.36, 0.5, 6, 0.035);
  smokePuffs(p, 0.155, 0.53, 5, 0.025);
  litWindow(p, 0.075, 0.61, 0.03, 0.045, true);
  litWindow(p, 0.15, 0.61, 0.03, 0.045, true);
  litWindow(p, 0.23, 0.565, 0.03, 0.045, !m.has('alpine-window'));
  litWindow(p, 0.31, 0.565, 0.03, 0.045, true);
  litWindow(p, 0.42, 0.62, 0.028, 0.042, true);
  litWindow(p, 0.48, 0.62, 0.028, 0.042, p.rng() < 0.8);
  roundRect(p, 0.11, 0.65, 0.04, 0.055, 6, '#3d2415');
  roundRect(p, 0.27, 0.615, 0.038, 0.05, 6, '#33204d');
  // icicles under the third cottage eaves (difference: they grow)
  const icicleCount = m.has('alpine-icicles') ? 7 : 2;
  for (let i = 0; i < icicleCount; i++) {
    const iu = 0.395 + i * 0.02;
    polygon(p, [[iu, 0.595], [iu + 0.012, 0.595], [iu + 0.006, 0.595 + 0.03 + (i % 3) * 0.012]], 'rgba(200,235,255,0.95)');
  }
  // observatory: stone tower, dome, slit light, telescope (tilt difference)
  rect(p, 0.63, 0.46, 0.18, 0.24, '#8a93a8');
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 4; col++) {
      rect(p, 0.638 + col * 0.045 + (row % 2) * 0.02, 0.475 + row * 0.045, 0.038, 0.034, row % 2 ? '#7a8398' : '#98a1b5');
    }
  }
  litWindow(p, 0.7, 0.55, 0.032, 0.05, true);
  roundRect(p, 0.695, 0.625, 0.05, 0.075, 8, '#33204d');
  // dome
  p.ctx.beginPath();
  p.ctx.arc(p.X(0.72), p.Y(0.46), p.W(0.105), Math.PI, 0);
  p.ctx.closePath();
  p.ctx.fillStyle = '#c7d2e4';
  p.ctx.fill();
  p.ctx.beginPath();
  p.ctx.arc(p.X(0.72), p.Y(0.46), p.W(0.105), Math.PI, Math.PI * 1.55);
  p.ctx.lineWidth = 7 * p.U;
  p.ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  p.ctx.stroke();
  rect(p, 0.608, 0.452, 0.224, 0.018, '#5d6a84');
  // slit with light (difference: light out)
  polygon(p, [[0.705, 0.46], [0.712, 0.362], [0.735, 0.362], [0.74, 0.46]], m.has('alpine-dome-light') ? '#2c3a55' : '#ffd76a');
  if (!m.has('alpine-dome-light')) glowDot(p, 0.72, 0.4, 34, '#ffd76a', 0.7);
  // telescope tube poking from the slit (difference: angle)
  const tilt = m.has('alpine-telescope') ? 0.5 : 0.95;
  const tx = 0.72 + Math.cos(-tilt) * 0.085;
  const ty = 0.42 + Math.sin(-tilt) * 0.085;
  strokeLine(p, 0.72, 0.44, tx, ty, 13, '#e8b84d');
  strokeLine(p, 0.72, 0.44, tx, ty, 6, '#fff0c0');
  circle(p, tx, ty, 9, '#2c3a55');
  circle(p, tx, ty, 5, '#8fd8ff');
  // pine forest edges (ornament + owl differences)
  const pines = [[0.03, 0.78, 0.34], [0.09, 0.74, 0.26], [0.56, 0.76, 0.3], [0.6, 0.72, 0.22], [0.88, 0.74, 0.28], [0.95, 0.8, 0.36], [0.42, 0.74, 0.2]];
  for (const [pu, pv, ph] of pines) snowPineTree(p, pu, pv, ph);
  // ornaments on the left pine
  const ornamentSpots = [[0.045, 0.56], [0.06, 0.62], [0.025, 0.66], [0.055, 0.7]];
  ornamentSpots.forEach(([ou, ov], i) => {
    const color = i === 1 && m.has('alpine-pine-ornament') ? '#3fd9c0' : ['#ff5e4d', '#ffd76a', '#ff7eb0', '#8fd8ff'][i];
    circle(p, ou, ov, i === 1 ? 8 : 6, color);
    glowDot(p, ou, ov, 13, color, 0.5);
  });
  drawStarShape(p, 0.03, 0.455, 10, '#ffd76a');
  // owl on a branch (difference: gone)
  strokeLine(p, 0.9, 0.56, 0.985, 0.535, 5, '#3d2415');
  if (!m.has('alpine-owl')) {
    ellipse(p, 0.94, 0.52, 0.02, 0.032, '#7a5a3a');
    circle(p, 0.94, 0.492, 13, '#8a6a44');
    circle(p, 0.933, 0.49, 5.5, '#fff3d6');
    circle(p, 0.947, 0.49, 5.5, '#fff3d6');
    circle(p, 0.933, 0.49, 2.6, '#1b1430');
    circle(p, 0.947, 0.49, 2.6, '#1b1430');
    polygon(p, [[0.936, 0.5], [0.944, 0.5], [0.94, 0.508]], '#ffb340');
    ellipse(p, 0.94, 0.528, 0.012, 0.02, '#e8d8b8');
  }
  // lantern path winding to the observatory (one lantern color differs)
  const pathSpots = [[0.3, 0.97, 18], [0.4, 0.885, 17], [0.5, 0.8, 16], [0.585, 0.725, 15], [0.655, 0.665, 14]];
  pathSpots.forEach(([lu, lv, lr], i) => {
    strokeLine(p, lu, lv + 0.05, lu, lv, 4, '#3d2c1c');
    const color = i === 2 && m.has('alpine-lantern') ? '#3fd9c0' : '#ffb340';
    paperLantern(p, lu, lv - 0.018, lr, color);
    ellipse(p, lu, lv + 0.055, 0.035, 0.01, 'rgba(255,183,64,0.35)');
  });
  // trail sign (difference: symbol)
  rect(p, 0.578, 0.66, 0.012, 0.09, '#4a2c17');
  roundRect(p, 0.545, 0.615, 0.08, 0.05, 6, '#6b4222');
  if (m.has('alpine-sign')) {
    p.ctx.beginPath();
    p.ctx.arc(p.X(0.585), p.Y(0.64), 11 * p.U, 0, Math.PI * 2);
    p.ctx.lineWidth = 4.5 * p.U;
    p.ctx.strokeStyle = '#ffe9a8';
    p.ctx.stroke();
  } else {
    drawStarShape(p, 0.585, 0.64, 13, '#ffe9a8');
  }
  // sled (difference: color)
  const sledColor = m.has('alpine-sled') ? '#3f8cff' : '#e83e4d';
  quadraticStroke(p, 0.075, 0.885, 0.16, 0.905, 0.25, 0.87, 7, '#8a93a8');
  quadraticStroke(p, 0.25, 0.87, 0.275, 0.845, 0.262, 0.822, 7, '#8a93a8');
  for (let i = 0; i < 4; i++) rect(p, 0.09 + i * 0.04, 0.832 - i * 0.003, 0.034, 0.02, sledColor);
  strokeLine(p, 0.1, 0.852, 0.1, 0.888, 5, '#5d3a22');
  strokeLine(p, 0.225, 0.843, 0.225, 0.878, 5, '#5d3a22');
  rect(p, 0.115, 0.8, 0.07, 0.034, '#7a4c28');
  paperLantern(p, 0.16, 0.775, 14, '#ff7eb0');
  // snowman (scarf difference)
  ellipse(p, 0.845, 0.9, 0.045, 0.014, 'rgba(120,150,200,0.4)');
  circle(p, 0.845, 0.868, 30, '#f4f9ff');
  circle(p, 0.845, 0.8, 21, '#ffffff');
  circle(p, 0.838, 0.792, 2.8, '#1b1430');
  circle(p, 0.852, 0.792, 2.8, '#1b1430');
  polygon(p, [[0.845, 0.8], [0.878, 0.806], [0.845, 0.812]], '#ff8a2a');
  const scarfColor = m.has('alpine-scarf') ? '#3fd9c0' : '#e83e4d';
  rect(p, 0.818, 0.822, 0.054, 0.016, scarfColor);
  rect(p, 0.855, 0.835, 0.016, 0.045, scarfColor);
  strokeLine(p, 0.815, 0.855, 0.765, 0.815, 4, '#4a2c17');
  strokeLine(p, 0.875, 0.855, 0.925, 0.82, 4, '#4a2c17');
  circle(p, 0.845, 0.855, 3.4, '#1b1430');
  circle(p, 0.845, 0.878, 3.4, '#1b1430');
  // footprints in the snow (difference: gone)
  if (!m.has('alpine-footprints')) {
    for (let i = 0; i < 6; i++) {
      const fu = 0.27 + i * 0.028;
      const fv = 0.95 - i * 0.016 + (i % 2) * 0.014;
      ellipse(p, fu, fv, 0.013, 0.007, 'rgba(110,145,195,0.65)', 0.5);
    }
  }
  // falling snow
  for (let i = 0; i < 110; i++) {
    p.ctx.save();
    p.ctx.globalAlpha = 0.35 + p.rng() * 0.6;
    circle(p, p.rng(), p.rng(), 1 + p.rng() * 2.2, '#ffffff');
    p.ctx.restore();
  }
  speckleTexture(p, 60, 0.62, 1, ['#ffffff', '#a8c4e4'], 0.14);
  vignette(p, 0.26);
}
