// Scene 3 — Rainy Bookshop Lane (Medium, 10 differences).
// Glowing bookshop windows, umbrellas, puddle reflections and a window cat.
import {
  makePainter, verticalGradient, fillPanel, circle, ellipse, rect, roundRect,
  polygon, strokeLine, quadraticStroke, glowDot, paperLantern, stringLights, litWindow,
  catSilhouette, crateBox, drawStarShape, crescentMoon, speckleTexture, vignette,
} from './drawing-helpers.js';

export const bookshopLaneDifferences = [
  { id: 'book-cat', x: 0.215, y: 0.52, r: 40, kind: 'missing', label: 'The window cat wandered off!' },
  { id: 'book-umbrella', x: 0.62, y: 0.6, r: 42, kind: 'color', label: 'The red umbrella turned violet!' },
  { id: 'book-spine', x: 0.335, y: 0.44, r: 38, kind: 'color', label: 'One book spine changed color!' },
  { id: 'book-poster', x: 0.845, y: 0.435, r: 38, kind: 'symbol', label: 'The poster star became a moon!' },
  { id: 'book-lamp', x: 0.5, y: 0.3, r: 40, kind: 'light', label: 'The lane lamp went out!' },
  { id: 'book-basket', x: 0.2, y: 0.725, r: 38, kind: 'missing', label: 'The bicycle basket flowers are gone!' },
  { id: 'book-clock', x: 0.72, y: 0.24, r: 38, kind: 'pattern', label: 'The clock hands jumped!' },
  { id: 'book-puddle-sign', x: 0.42, y: 0.88, r: 42, kind: 'reflection', label: 'The puddle reflection changed!' },
  { id: 'book-awning', x: 0.67, y: 0.345, r: 40, kind: 'pattern', label: 'An awning stripe turned gold!' },
  { id: 'book-plant', x: 0.925, y: 0.72, r: 36, kind: 'missing', label: 'A flowerpot vanished!' },
  { id: 'book-sign-letter', x: 0.21, y: 0.375, r: 38, kind: 'symbol', label: 'The shop sign letter changed!' },
  { id: 'book-window-light', x: 0.08, y: 0.3, r: 36, kind: 'light', label: 'An upstairs window went dark!' },
  { id: 'book-rain-ring', x: 0.68, y: 0.9, r: 36, kind: 'count', label: 'A rain ring is missing!' },
  { id: 'book-scarf', x: 0.82, y: 0.735, r: 38, kind: 'color', label: 'Her scarf changed color!' },
];

const BOOK_COLORS = ['#c94f4f', '#2f7a8a', '#e0a83d', '#5d8a4a', '#7a4a9e', '#d06a8a', '#3f6fb5', '#b56a35'];

function drawBookShelfWindow(p, u, v, wu, hv, spineDiffIndex) {
  // warm shop window full of book spines, mullions and a hanging lamp
  rect(p, u - 0.008, v - 0.01, wu + 0.016, hv + 0.02, '#2c1e33');
  rect(p, u, v, wu, hv, '#ffca7a');
  rect(p, u, v, wu, hv * 0.4, '#ffdca0');
  const shelves = 3;
  for (let s = 0; s < shelves; s++) {
    const shelfV = v + hv * (0.3 + s * 0.31);
    rect(p, u + 0.006, shelfV, wu - 0.012, 0.012, '#6b4222');
    let bu = u + 0.012;
    let idx = 0;
    while (bu < u + wu - 0.03) {
      const bw = 0.014 + p.rng() * 0.01;
      const bh = hv * (0.17 + p.rng() * 0.07);
      let color = BOOK_COLORS[Math.floor(p.rng() * BOOK_COLORS.length)];
      if (s === 0 && idx === spineDiffIndex) color = '#19d3c5';
      rect(p, bu, shelfV - bh, bw, bh, color);
      rect(p, bu, shelfV - bh, bw, 0.008, 'rgba(255,255,255,0.4)');
      bu += bw + 0.0035;
      idx++;
    }
  }
  strokeLine(p, u + wu / 2, v, u + wu / 2, v + hv, 4, '#2c1e33');
  glowDot(p, u + wu / 2, v + hv / 2, 80, '#ffbe5c', 0.35);
}

function drawUmbrellaPerson(p, u, vBase, height, umbrella, coat, scarf) {
  ellipse(p, u, vBase + 0.006, height * 0.22, 0.012, 'rgba(0,0,0,0.45)');
  polygon(p, [[u - height * 0.15, vBase], [u - height * 0.09, vBase - height * 0.68], [u + height * 0.09, vBase - height * 0.68], [u + height * 0.15, vBase]], coat);
  circle(p, u, vBase - height * 0.78, height * 52, '#e8b48f');
  if (scarf) {
    rect(p, u - height * 0.1, vBase - height * 0.72, height * 0.2, height * 0.07, scarf);
    rect(p, u + height * 0.04, vBase - height * 0.66, height * 0.07, height * 0.2, scarf);
  }
  // umbrella canopy with scallops and ribs
  const cu = u, cv = vBase - height * 0.98;
  p.ctx.beginPath();
  p.ctx.arc(p.X(cu), p.Y(cv), height * 0.42 * p.w, Math.PI, 0);
  p.ctx.closePath();
  p.ctx.fillStyle = umbrella;
  p.ctx.fill();
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    const su = cu - height * 0.42 + t * height * 0.84;
    ellipse(p, su, cv, height * 0.105, height * 0.05, umbrella);
    strokeLine(p, cu, cv - height * 0.4, su, cv, 1.8, 'rgba(0,0,0,0.3)');
  }
  strokeLine(p, cu, cv - height * 0.44, cu, vBase - height * 0.55, 3.4, '#241a30');
  quadraticStroke(p, cu, vBase - height * 0.55, cu + height * 0.06, vBase - height * 0.5, cu + height * 0.05, vBase - height * 0.44, 3, '#241a30');
  // wet sheen on the canopy
  p.ctx.save();
  p.ctx.globalAlpha = 0.35;
  ellipse(p, cu - height * 0.14, cv - height * 0.22, height * 0.16, height * 0.07, '#ffffff', -0.5);
  p.ctx.restore();
}

function drawStreetLamp(p, u, vBase, height, lit) {
  strokeLine(p, u, vBase, u, vBase - height, 5, '#1c2a33');
  polygon(p, [[u - 0.02, vBase], [u + 0.02, vBase], [u + 0.008, vBase - 0.05], [u - 0.008, vBase - 0.05]], '#1c2a33');
  if (lit) glowDot(p, u, vBase - height - 0.02, 62, '#ffd76a', 0.75);
  circle(p, u, vBase - height - 0.02, 13, lit ? '#ffe9a8' : '#3a4750');
  polygon(p, [[u - 0.026, vBase - height - 0.038], [u + 0.026, vBase - height - 0.038], [u, vBase - height - 0.085]], '#1c2a33');
}

export function paintBookshopLane(ctx, x, y, w, h, mutations) {
  const p = makePainter(ctx, x, y, w, h, 3303);
  const m = mutations;
  fillPanel(p, verticalGradient(p, [[0, '#10262e'], [0.4, '#17404a'], [0.72, '#1d4a4a'], [1, '#12333a']]));
  // misty rooftops and chimneys behind the lane
  polygon(p, [[0, 0.34], [0.12, 0.2], [0.3, 0.3], [0.44, 0.18], [0.62, 0.3], [0.76, 0.16], [0.92, 0.28], [1, 0.22], [1, 0.4], [0, 0.4]], '#0e2c33');
  for (const [cu, cv] of [[0.2, 0.22], [0.55, 0.2], [0.85, 0.2]]) rect(p, cu, cv - 0.05, 0.03, 0.07, '#0a2229');
  // festive string lights and paper lanterns strung across the lane
  stringLights(p, -0.02, 0.08, 0.52, 0.05, 0.07, 9, ['#ffb340', '#ff7eb0', '#3fd9c0', '#ffd76a']);
  stringLights(p, 0.5, 0.05, 1.02, 0.09, 0.075, 9, ['#3fd9c0', '#ffd76a', '#ff7eb0', '#ffb340']);
  paperLantern(p, 0.18, 0.17, 19, '#ff7eb0');
  paperLantern(p, 0.66, 0.14, 17, '#ffb340');
  paperLantern(p, 0.9, 0.18, 20, '#3fd9c0');
  // left building with the great bookshop window
  rect(p, 0, 0.24, 0.42, 0.56, '#274b4a');
  rect(p, 0, 0.24, 0.42, 0.03, '#17363a');
  for (let i = 0; i < 7; i++) rect(p, 0.01 + i * 0.06, 0.3, 0.04, 0.008, 'rgba(255,255,255,0.06)');
  litWindow(p, 0.065, 0.285, 0.032, 0.05, !m.has('book-window-light'));
  litWindow(p, 0.16, 0.285, 0.032, 0.05, true);
  litWindow(p, 0.255, 0.285, 0.032, 0.05, p.rng() < 0.8);
  litWindow(p, 0.345, 0.285, 0.032, 0.05, true);
  // shop sign with a letter (difference: letter changes)
  roundRect(p, 0.09, 0.345, 0.24, 0.062, 8, '#17363a');
  p.ctx.fillStyle = '#ffd76a';
  p.ctx.font = 'bold ' + Math.round(30 * p.U) + 'px Georgia, serif';
  p.ctx.textAlign = 'center';
  p.ctx.textBaseline = 'middle';
  p.ctx.fillText(m.has('book-sign-letter') ? 'MOON & INK' : 'BOOK & INK', p.X(0.21), p.Y(0.377));
  drawBookShelfWindow(p, 0.045, 0.425, 0.33, 0.3, -1);
  // one hero book spine on the top shelf (difference: color)
  rect(p, 0.324, 0.438, 0.022, 0.075, m.has('book-spine') ? '#19d3c5' : '#7a4a9e');
  rect(p, 0.324, 0.438, 0.022, 0.01, 'rgba(255,255,255,0.45)');
  rect(p, 0.328, 0.462, 0.014, 0.006, '#ffd76a');
  // the window cat sits on the sill inside the glow
  if (!m.has('book-cat')) catSilhouette(p, 0.215, 0.575, 0.95, '#241a2e', '#ffd76a');
  // door with wreath beside the window
  roundRect(p, 0.385, 0.5, 0.07, 0.28, 10, '#5d2a3a');
  circle(p, 0.42, 0.58, 13, '#2e7a4a');
  circle(p, 0.42, 0.58, 8, '#5d2a3a');
  circle(p, 0.442, 0.65, 3.4, '#ffd76a');
  // right buildings: cafe, poster wall, clock tower glimpse
  rect(p, 0.58, 0.2, 0.42, 0.6, '#3a3a55');
  rect(p, 0.58, 0.2, 0.42, 0.028, '#262640');
  litWindow(p, 0.615, 0.26, 0.032, 0.05, true);
  litWindow(p, 0.79, 0.26, 0.032, 0.05, true);
  litWindow(p, 0.885, 0.26, 0.032, 0.05, p.rng() < 0.7);
  // clock (difference: hands jump)
  circle(p, 0.72, 0.24, 24, '#f2e6d0');
  p.ctx.beginPath();
  p.ctx.arc(p.X(0.72), p.Y(0.24), 24 * p.U, 0, Math.PI * 2);
  p.ctx.lineWidth = 4 * p.U;
  p.ctx.strokeStyle = '#262640';
  p.ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(p, 0.72 + Math.cos(a) * 0.03, 0.24 + Math.sin(a) * 0.033, 1.8, '#262640');
  }
  const hourAngle = m.has('book-clock') ? -0.4 : -2.2;
  strokeLine(p, 0.72, 0.24, 0.72 + Math.cos(hourAngle) * 0.026, 0.24 + Math.sin(hourAngle) * 0.028, 5.5, '#262640');
  strokeLine(p, 0.72, 0.24, 0.72 + Math.cos(0.9) * 0.028, 0.24 + Math.sin(0.9) * 0.03, 3, '#c94f4f');
  circle(p, 0.72, 0.24, 3, '#262640');
  // cafe window with its own striped awning (difference: one stripe gold)
  drawBookShelfWindow(p, 0.6, 0.36, 0.17, 0.2, -1);
  for (let i = 0; i < 6; i++) {
    const su = 0.595 + i * 0.03;
    const color = i === 2 && m.has('book-awning') ? '#ffc94d' : (i % 2 ? '#f2e6d0' : '#2f7a8a');
    polygon(p, [[su, 0.368], [su + 0.03, 0.368], [su + 0.024, 0.322], [su + 0.006, 0.322]], color);
    ellipse(p, su + 0.015, 0.37, 0.015, 0.011, color);
  }
  const awnStripes = 6;
  for (let i = 0; i < awnStripes; i++) {
    const su = 0.735 + i * 0.028;
    const color = i % 2 ? '#f2e6d0' : '#2f7a8a';
    polygon(p, [[su, 0.61], [su + 0.028, 0.61], [su + 0.02, 0.545], [su + 0.006, 0.545]], color);
    ellipse(p, su + 0.014, 0.612, 0.014, 0.012, color);
  }
  rect(p, 0.745, 0.62, 0.15, 0.16, '#2c2c44');
  litWindow(p, 0.765, 0.645, 0.04, 0.07, true);
  litWindow(p, 0.83, 0.645, 0.04, 0.07, true);
  // posters on the wall (difference: symbol)
  const posters = [[0.815, 0.4, '#e0a83d'], [0.895, 0.52, '#d06a8a']];
  for (const [pu, pv, pc] of posters) {
    rect(p, pu, pv, 0.06, 0.085, '#e8e0cc');
    rect(p, pu + 0.006, pv + 0.006, 0.048, 0.05, pc);
    rect(p, pu + 0.01, pv + 0.064, 0.04, 0.007, '#8a8070');
    rect(p, pu + 0.016, pv + 0.075, 0.028, 0.006, '#8a8070');
  }
  if (m.has('book-poster')) crescentMoon(p, 0.845, 0.43, 14, '#fff3d6', '#e0a83d', 0.45);
  else drawStarShape(p, 0.845, 0.43, 15, '#fff3d6');
  // wet lane
  polygon(p, [[0, 0.78], [1, 0.78], [1, 1], [0, 1]], '#16303a');
  for (let row = 0; row < 4; row++) {
    const v = 0.8 + row * 0.05;
    for (let i = 0; i < 10; i++) {
      ellipse(p, 0.05 + i * 0.1 + (row % 2) * 0.04, v, 0.042, 0.012, row % 2 ? 'rgba(140,220,230,0.1)' : 'rgba(0,0,0,0.3)');
    }
  }
  // puddles with reflected lights (difference: reflected sign color)
  const puddles = [[0.2, 0.86, 0.13], [0.42, 0.88, 0.15], [0.68, 0.9, 0.12], [0.88, 0.85, 0.1]];
  puddles.forEach(([pu, pv, pw], i) => {
    ellipse(p, pu, pv, pw, 0.026, 'rgba(70,150,170,0.55)');
    ellipse(p, pu, pv - 0.004, pw * 0.8, 0.018, 'rgba(160,225,240,0.35)');
    if (i === 1) {
      const refl = m.has('book-puddle-sign') ? '#3fd9c0' : '#ffd76a';
      for (let s = 0; s < 3; s++) strokeLine(p, pu - 0.05 + s * 0.012, pv - 0.008 + s * 0.011, pu + 0.05 - s * 0.012, pv - 0.008 + s * 0.011, 4, refl);
    } else {
      for (let s = 0; s < 3; s++) strokeLine(p, pu - pw * 0.5, pv - 0.006 + s * 0.01, pu + pw * 0.5, pv - 0.006 + s * 0.01, 2.6, 'rgba(255,205,120,0.65)');
    }
  });
  // rain rings in puddles (one can vanish)
  const rings = [[0.16, 0.855], [0.26, 0.87], [0.38, 0.895], [0.68, 0.9], [0.74, 0.885], [0.88, 0.845]];
  rings.forEach(([ru, rv], i) => {
    if (i === 3 && m.has('book-rain-ring')) return;
    p.ctx.beginPath();
    p.ctx.ellipse(p.X(ru), p.Y(rv), 13 * p.U, 4.5 * p.U, 0, 0, Math.PI * 2);
    p.ctx.lineWidth = 2 * p.U;
    p.ctx.strokeStyle = 'rgba(200,240,250,0.8)';
    p.ctx.stroke();
    p.ctx.beginPath();
    p.ctx.ellipse(p.X(ru), p.Y(rv), 7 * p.U, 2.6 * p.U, 0, 0, Math.PI * 2);
    p.ctx.stroke();
  });
  // street lamps (the lane lamp can go out)
  drawStreetLamp(p, 0.5, 0.78, 0.44, !m.has('book-lamp'));
  drawStreetLamp(p, 0.06, 0.82, 0.4, true);
  drawStreetLamp(p, 0.96, 0.82, 0.4, true);
  paperLantern(p, 0.55, 0.42, 15, '#ff7eb0');
  paperLantern(p, 0.46, 0.52, 13, '#ffb340');
  // bicycle with flower basket (difference: flowers gone)
  const bx = 0.13, by = 0.8;
  for (const wx of [bx - 0.055, bx + 0.055]) {
    p.ctx.beginPath();
    p.ctx.arc(p.X(wx), p.Y(by), 26 * p.U, 0, Math.PI * 2);
    p.ctx.lineWidth = 3.4 * p.U;
    p.ctx.strokeStyle = '#141e26';
    p.ctx.stroke();
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2;
      strokeLine(p, wx, by, wx + Math.cos(a) * 0.04, by + Math.sin(a) * 0.045, 1.4, 'rgba(200,220,230,0.6)');
    }
  }
  strokeLine(p, bx - 0.055, by, bx - 0.005, by - 0.055, 4, '#c94f4f');
  strokeLine(p, bx - 0.005, by - 0.055, bx + 0.04, by - 0.06, 4, '#c94f4f');
  strokeLine(p, bx + 0.04, by - 0.06, bx + 0.055, by, 4, '#c94f4f');
  strokeLine(p, bx - 0.005, by - 0.055, bx + 0.005, by, 4, '#c94f4f');
  strokeLine(p, bx + 0.005, by, bx + 0.04, by - 0.06, 3.4, '#c94f4f');
  rect(p, bx - 0.03, by - 0.075, 0.045, 0.012, '#5d3a22');
  strokeLine(p, bx + 0.04, by - 0.06, bx + 0.05, by - 0.085, 3.4, '#141e26');
  quadraticStroke(p, bx + 0.05, by - 0.085, bx + 0.075, by - 0.09, bx + 0.07, by - 0.07, 3, '#141e26');
  // basket at the front
  polygon(p, [[bx + 0.045, by - 0.075], [bx + 0.095, by - 0.075], [bx + 0.085, by - 0.035], [bx + 0.055, by - 0.035]], '#a9713d');
  for (let i = 0; i < 3; i++) strokeLine(p, bx + 0.05, by - 0.065 + i * 0.012, bx + 0.09, by - 0.065 + i * 0.012, 2, 'rgba(70,42,20,0.6)');
  if (!m.has('book-basket')) {
    const flowerColors = ['#ff7eb0', '#ffd76a', '#ff5e4d', '#c9a0ff', '#ff9ecb'];
    flowerColors.forEach((fc, i) => {
      circle(p, bx + 0.052 + i * 0.011, by - 0.082 - (i % 2) * 0.012, 7, fc);
      circle(p, bx + 0.052 + i * 0.011, by - 0.082 - (i % 2) * 0.012, 2.6, '#fff3d6');
    });
    ellipse(p, bx + 0.07, by - 0.078, 0.026, 0.012, '#2e7a4a');
  }
  // crates of books outside the shop + flowerpots (one pot can vanish)
  crateBox(p, 0.3, 0.76, 0.1, 0.085);
  for (let i = 0; i < 5; i++) rect(p, 0.31 + i * 0.017, 0.725, 0.013, 0.04, BOOK_COLORS[i % BOOK_COLORS.length]);
  const pots = [[0.885, 0.745], [0.925, 0.72], [0.962, 0.75]];
  pots.forEach(([pu, pv], i) => {
    if (i === 1 && m.has('book-plant')) return;
    polygon(p, [[pu - 0.02, pv], [pu + 0.02, pv], [pu + 0.014, pv + 0.045], [pu - 0.014, pv + 0.045]], '#b5563a');
    ellipse(p, pu, pv - 0.012, 0.026, 0.02, '#2e7a4a');
    circle(p, pu - 0.014, pv - 0.022, 5, '#ff7eb0');
    circle(p, pu + 0.012, pv - 0.03, 5, '#ffd76a');
    circle(p, pu + 0.002, pv - 0.012, 4.4, '#ff5e4d');
  });
  // umbrella people (hero umbrella + scarf differences)
  drawUmbrellaPerson(p, 0.62, 0.92, 0.34, m.has('book-umbrella') ? '#8a4fd0' : '#e83e4d', '#274b63', '#ffd76a');
  drawUmbrellaPerson(p, 0.82, 0.94, 0.3, '#2f7a8a', '#5d2a44', m.has('book-scarf') ? '#3fd9c0' : '#ff8a3d');
  drawUmbrellaPerson(p, 0.36, 0.95, 0.3, '#e0a83d', '#2c3a55', null);
  drawUmbrellaPerson(p, 0.52, 0.86, 0.22, '#5d8a4a', '#33284a', null);
  // rain streaks over everything
  p.ctx.save();
  p.ctx.strokeStyle = 'rgba(190,230,245,0.5)';
  p.ctx.lineCap = 'round';
  for (let i = 0; i < 150; i++) {
    const u = p.rng();
    const v = p.rng();
    const len = 0.02 + p.rng() * 0.03;
    p.ctx.lineWidth = (1 + p.rng() * 1.4) * p.U;
    p.ctx.beginPath();
    p.ctx.moveTo(p.X(u), p.Y(v));
    p.ctx.lineTo(p.X(u - len * 0.35), p.Y(v + len));
    p.ctx.stroke();
  }
  p.ctx.restore();
  speckleTexture(p, 70, 0.78, 1, ['#bfe8f2', '#0e2c33'], 0.12);
  vignette(p, 0.3);
}
