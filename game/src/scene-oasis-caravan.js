// Scene 5 — Oasis Caravan (Expert, 13 differences).
// Camels, striped tents, palms, campfire and a still reflecting pool.
import {
  makePainter, verticalGradient, fillPanel, circle, ellipse, rect, roundRect,
  polygon, strokeLine, quadraticStroke, glowDot, starField, paperLantern,
  stringLights, clayJar, crateBox, crescentMoon, drawStarShape,
  speckleTexture, vignette,
} from './drawing-helpers.js';

export const oasisCaravanDifferences = [
  { id: 'oasis-blanket', x: 0.3, y: 0.63, r: 42, kind: 'color', label: "The camel's blanket changed!" },
  { id: 'oasis-tent-stripe', x: 0.72, y: 0.56, r: 42, kind: 'pattern', label: 'A tent stripe turned teal!' },
  { id: 'oasis-coconuts', x: 0.13, y: 0.3, r: 38, kind: 'count', label: 'A coconut dropped!' },
  { id: 'oasis-fire', x: 0.52, y: 0.8, r: 40, kind: 'color', label: 'The campfire flames turned blue!' },
  { id: 'oasis-jar-pattern', x: 0.86, y: 0.78, r: 38, kind: 'pattern', label: 'The jar pattern changed!' },
  { id: 'oasis-carpet', x: 0.4, y: 0.945, r: 42, kind: 'pattern', label: 'The carpet diamond changed color!' },
  { id: 'oasis-star', x: 0.82, y: 0.13, r: 36, kind: 'count', label: 'The star beside the moon vanished!' },
  { id: 'oasis-lantern', x: 0.62, y: 0.7, r: 38, kind: 'light', label: 'A camp lantern went out!' },
  { id: 'oasis-reflection', x: 0.18, y: 0.88, r: 42, kind: 'reflection', label: 'The pool reflection changed!' },
  { id: 'oasis-saddle-bag', x: 0.68, y: 0.73, r: 38, kind: 'missing', label: 'A saddle bag is missing!' },
  { id: 'oasis-flag', x: 0.72, y: 0.39, r: 36, kind: 'flip', label: 'The tent flag flipped!' },
  { id: 'oasis-flower', x: 0.93, y: 0.66, r: 36, kind: 'color', label: 'The desert flower changed color!' },
  { id: 'oasis-camel-ear', x: 0.445, y: 0.45, r: 36, kind: 'missing', label: "The camel's ear tuft is gone!" },
  { id: 'oasis-teapot', x: 0.58, y: 0.88, r: 36, kind: 'color', label: 'The teapot turned silver!' },
  { id: 'oasis-dune-bush', x: 0.06, y: 0.58, r: 36, kind: 'missing', label: 'A dune bush vanished!' },
  { id: 'oasis-moon', x: 0.88, y: 0.16, r: 38, kind: 'shape', label: 'The crescent fattened!' },
  { id: 'oasis-bird', x: 0.45, y: 0.2, r: 36, kind: 'count', label: 'A night bird flew off!' },
];

function drawPalmTree(p, u, vBase, height, lean, coconutCount) {
  const topU = u + lean;
  const topV = vBase - height;
  quadraticStroke(p, u, vBase, u + lean * 0.3, vBase - height * 0.55, topU, topV, 11, '#6b4a2a');
  quadraticStroke(p, u, vBase, u + lean * 0.3, vBase - height * 0.55, topU, topV, 5, '#8a6538');
  for (let i = 0; i < 6; i++) {
    const t = i / 6;
    strokeLine(p, u + lean * t * 0.8 - 0.012, vBase - height * t, u + lean * t * 0.8 + 0.012, vBase - height * t - 0.012, 2.4, 'rgba(60,38,18,0.6)');
  }
  const fronds = 9;
  for (let i = 0; i < fronds; i++) {
    const a = (i / fronds) * Math.PI * 2;
    const len = 0.13 + (i % 3) * 0.02;
    const endU = topU + Math.cos(a) * len;
    const endV = topV + Math.sin(a) * len * 0.42 + 0.045;
    quadraticStroke(p, topU, topV, topU + Math.cos(a) * len * 0.6, topV + Math.sin(a) * len * 0.3 - 0.035, endU, endV, 5.5, i % 2 ? '#1e7a4a' : '#2e9e5b');
    for (let s = 1; s <= 3; s++) {
      const t = s / 4;
      const fu = topU + Math.cos(a) * len * t;
      const fv = topV + Math.sin(a) * len * 0.42 * t + 0.045 * t * t - 0.02 * Math.sin(t * Math.PI);
      strokeLine(p, fu, fv, fu + 0.012, fv + 0.03, 2.2, 'rgba(30,122,74,0.8)');
    }
  }
  for (let i = 0; i < coconutCount; i++) {
    const a = (i / Math.max(1, coconutCount)) * Math.PI * 2 + 0.4;
    circle(p, topU + Math.cos(a) * 0.018, topV + 0.022 + Math.sin(a) * 0.012, 7.5, '#5d8a3a');
    circle(p, topU + Math.cos(a) * 0.018 - 0.003, topV + 0.018 + Math.sin(a) * 0.012, 2.4, 'rgba(255,255,255,0.5)');
  }
}

function drawCamel(p, u, vBase, scale, body, blanket, facing = 1, earTuft = true) {
  const f = facing;
  ellipse(p, u, vBase + 0.008, 0.13 * scale, 0.014 * scale, 'rgba(90,50,20,0.4)');
  // legs with knees
  for (const lx of [-0.075, -0.045, 0.05, 0.082]) {
    const hipU = u + lx * scale * f;
    const kneeU = hipU + 0.012 * scale * f;
    strokeLine(p, hipU, vBase - 0.11 * scale, kneeU, vBase - 0.055 * scale, 9 * scale, body);
    strokeLine(p, kneeU, vBase - 0.055 * scale, hipU, vBase, 7.5 * scale, body);
    ellipse(p, hipU + 0.008 * scale * f, vBase, 0.016 * scale, 0.007 * scale, body);
  }
  // body and two humps
  ellipse(p, u, vBase - 0.145 * scale, 0.115 * scale, 0.055 * scale, body);
  ellipse(p, u - 0.04 * scale * f, vBase - 0.195 * scale, 0.042 * scale, 0.04 * scale, body);
  ellipse(p, u + 0.035 * scale * f, vBase - 0.2 * scale, 0.045 * scale, 0.042 * scale, body);
  ellipse(p, u - 0.04 * scale * f, vBase - 0.215 * scale, 0.03 * scale, 0.026 * scale, 'rgba(255,220,170,0.35)');
  // blanket over the humps
  polygon(p, [
    [u - 0.075 * scale, vBase - 0.185 * scale],
    [u + 0.075 * scale, vBase - 0.185 * scale],
    [u + 0.062 * scale, vBase - 0.1 * scale],
    [u - 0.062 * scale, vBase - 0.1 * scale],
  ], blanket);
  for (let i = 0; i < 4; i++) {
    const bu = u - 0.045 * scale + i * 0.03 * scale;
    polygon(p, [[bu, vBase - 0.16 * scale], [bu + 0.012 * scale, vBase - 0.14 * scale], [bu, vBase - 0.12 * scale], [bu - 0.012 * scale, vBase - 0.14 * scale]], '#ffd76a');
  }
  for (let i = 0; i < 6; i++) strokeLine(p, u - 0.06 * scale + i * 0.024 * scale, vBase - 0.1 * scale, u - 0.06 * scale + i * 0.024 * scale, vBase - 0.078 * scale, 2.6, '#ffd76a');
  // neck rising in an S, head with muzzle and ear
  const neckBaseU = u + 0.1 * scale * f;
  const headU = u + 0.155 * scale * f;
  const headV = vBase - 0.3 * scale;
  quadraticStroke(p, neckBaseU, vBase - 0.16 * scale, neckBaseU + 0.045 * scale * f, vBase - 0.22 * scale, headU, headV + 0.02 * scale, 17 * scale, body);
  ellipse(p, headU + 0.018 * scale * f, headV, 0.034 * scale, 0.02 * scale, body, f * 0.25);
  ellipse(p, headU + 0.045 * scale * f, headV + 0.008 * scale, 0.018 * scale, 0.013 * scale, '#e8c49a', f * 0.25);
  circle(p, headU + 0.012 * scale * f, headV - 0.008 * scale, 3.2 * scale, '#2a1a10');
  strokeLine(p, headU + 0.038 * scale * f, headV + 0.016 * scale, headU + 0.055 * scale * f, headV + 0.014 * scale, 2.2, '#8a6538');
  if (earTuft) {
    polygon(p, [[headU - 0.016 * scale * f, headV - 0.014 * scale], [headU - 0.005 * scale * f, headV - 0.052 * scale], [headU + 0.011 * scale * f, headV - 0.016 * scale]], body);
    circle(p, headU - 0.003 * scale * f, headV - 0.05 * scale, 6 * scale, '#5d3a22');
  }
  // tail with tuft
  quadraticStroke(p, u - 0.115 * scale * f, vBase - 0.17 * scale, u - 0.135 * scale * f, vBase - 0.11 * scale, u - 0.125 * scale * f, vBase - 0.06 * scale, 4.5 * scale, body);
  circle(p, u - 0.125 * scale * f, vBase - 0.055 * scale, 6 * scale, '#5d3a22');
  // harness rope and bell
  quadraticStroke(p, neckBaseU, vBase - 0.19 * scale, neckBaseU + 0.02 * scale * f, vBase - 0.13 * scale, neckBaseU + 0.005 * scale * f, vBase - 0.1 * scale, 3, '#c94f4f');
  circle(p, neckBaseU + 0.008 * scale * f, vBase - 0.095 * scale, 5.5 * scale, '#ffd76a');
}

function drawTent(p, u, vBase, wu, height, stripeA, stripeB, tealStripeAt) {
  const apexU = u + wu / 2;
  const apexV = vBase - height;
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    const su1 = u + (i * wu) / stripes;
    const su2 = u + ((i + 1) * wu) / stripes;
    const color = i === tealStripeAt ? '#1fb6a6' : (i % 2 ? stripeB : stripeA);
    polygon(p, [[su1, vBase], [su2, vBase], [apexU, apexV]], color);
  }
  // entrance flap with warm light inside
  polygon(p, [[apexU - wu * 0.16, vBase], [apexU + wu * 0.16, vBase], [apexU, vBase - height * 0.62]], '#3a1e2e');
  polygon(p, [[apexU - wu * 0.1, vBase], [apexU + wu * 0.02, vBase], [apexU - wu * 0.02, vBase - height * 0.5]], '#ffb35c');
  glowDot(p, apexU, vBase - height * 0.25, 44, '#ffb35c', 0.5);
  strokeLine(p, u, vBase, u - 0.035, vBase + 0.035, 2.2, 'rgba(90,50,20,0.7)');
  strokeLine(p, u + wu, vBase, u + wu + 0.035, vBase + 0.035, 2.2, 'rgba(90,50,20,0.7)');
  ellipse(p, apexU, vBase + 0.006, wu * 0.55, 0.013, 'rgba(90,50,20,0.35)');
}

export function paintOasisCaravan(ctx, x, y, w, h, mutations) {
  const p = makePainter(ctx, x, y, w, h, 5505);
  const m = mutations;
  fillPanel(p, verticalGradient(p, [[0, '#1c1445'], [0.38, '#4a2358'], [0.58, '#a03a54'], [0.72, '#e07a4a'], [1, '#e07a4a']]));
  starField(p, 110, 0.45);
  // crescent moon + its companion star (both can change)
  glowDot(p, 0.88, 0.16, 66, '#ffe9a8', 0.55);
  crescentMoon(p, 0.88, 0.16, 32, '#ffedb3', '#33205a', m.has('oasis-moon') ? 0.18 : 0.48);
  if (!m.has('oasis-star')) {
    glowDot(p, 0.82, 0.13, 20, '#ffe9a8', 0.8);
    drawStarShape(p, 0.82, 0.13, 11, '#fff3d6');
  }
  // night birds
  const birds = [[0.3, 0.16, 0.9], [0.38, 0.24, 0.7], [0.45, 0.2, 1.4], [0.55, 0.13, 0.8]];
  birds.forEach(([bu, bv, bs], i) => {
    if (i === 2 && m.has('oasis-bird')) return;
    quadraticStroke(p, bu - 0.02 * bs, bv, bu - 0.008 * bs, bv - 0.016 * bs, bu, bv, 3 * bs, '#241238');
    quadraticStroke(p, bu, bv, bu + 0.008 * bs, bv - 0.016 * bs, bu + 0.02 * bs, bv, 3 * bs, '#241238');
  });
  // dune layers with crest highlights
  const dunes = [
    { v: 0.52, color: '#8a4a54', amp: 0.05 },
    { v: 0.6, color: '#b45a4a', amp: 0.045 },
    { v: 0.7, color: '#d98a52', amp: 0.04 },
  ];
  for (const dune of dunes) {
    p.ctx.beginPath();
    p.ctx.moveTo(p.X(0), p.Y(dune.v));
    for (let i = 1; i <= 12; i++) {
      const u = i / 12;
      p.ctx.lineTo(p.X(u), p.Y(dune.v + Math.sin(u * 6.5 + dune.v * 9) * dune.amp - u * 0.03));
    }
    p.ctx.lineTo(p.X(1), p.Y(1));
    p.ctx.lineTo(p.X(0), p.Y(1));
    p.ctx.closePath();
    p.ctx.fillStyle = dune.color;
    p.ctx.fill();
    p.ctx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const v = dune.v + Math.sin(u * 6.5 + dune.v * 9) * dune.amp - u * 0.03;
      if (i === 0) p.ctx.moveTo(p.X(u), p.Y(v));
      else p.ctx.lineTo(p.X(u), p.Y(v));
    }
    p.ctx.lineWidth = 3 * p.U;
    p.ctx.strokeStyle = 'rgba(255,214,160,0.55)';
    p.ctx.stroke();
  }
  rect(p, 0, 0.82, 1, 0.18, '#e8a862');
  ellipse(p, 0.5, 0.86, 0.55, 0.09, '#f0b878');
  // dune bushes (one can vanish) and grass tufts
  const bushes = [[0.06, 0.58], [0.24, 0.64], [0.9, 0.6], [0.55, 0.66]];
  bushes.forEach(([bu, bv], i) => {
    if (i === 0 && m.has('oasis-dune-bush')) return;
    for (let s = 0; s < 7; s++) {
      const a = -Math.PI / 2 + (s - 3) * 0.32;
      quadraticStroke(p, bu, bv, bu + Math.cos(a) * 0.02, bv + Math.sin(a) * 0.03, bu + Math.cos(a) * 0.035, bv + Math.sin(a) * 0.045, 3, '#4a7a3a');
    }
    circle(p, bu, bv - 0.02, 5, '#7ab54a');
  });
  for (let i = 0; i < 26; i++) {
    const u = p.rng();
    const v = 0.68 + p.rng() * 0.28;
    strokeLine(p, u, v, u + 0.008, v - 0.025, 2.2, 'rgba(122,140,60,0.8)');
    strokeLine(p, u, v, u - 0.009, v - 0.02, 2.2, 'rgba(90,120,50,0.8)');
  }
  // palms (coconut count difference on the tall one)
  drawPalmTree(p, 0.1, 0.72, 0.42, 0.03, m.has('oasis-coconuts') ? 2 : 5);
  drawPalmTree(p, 0.2, 0.68, 0.3, -0.025, 4);
  drawPalmTree(p, 0.95, 0.7, 0.34, -0.035, 4);
  drawPalmTree(p, 0.52, 0.66, 0.24, 0.02, 3);
  // tents (stripe + flag differences on the big tent)
  drawTent(p, 0.6, 0.72, 0.24, 0.3, '#c94f4f', '#f2e0c0', m.has('oasis-tent-stripe') ? 5 : -1);
  drawTent(p, 0.38, 0.68, 0.15, 0.19, '#2f7a8a', '#f2e0c0', -1);
  // flag on the big tent apex
  strokeLine(p, 0.72, 0.42, 0.72, 0.375, 3, '#4a2c17');
  const flagDir = m.has('oasis-flag') ? -1 : 1;
  polygon(p, [[0.72, 0.375], [0.72 + flagDir * 0.045, 0.39], [0.72, 0.405]], '#ffd76a');
  circle(p, 0.72, 0.372, 4, '#ffd76a');
  // string of lanterns between palms and tent
  stringLights(p, 0.14, 0.42, 0.62, 0.48, 0.06, 8, ['#ffb340', '#ff7eb0', '#3fd9c0', '#ffd76a']);
  // camels: hero with blanket + ear tuft, second with saddle bag
  drawCamel(p, 0.3, 0.78, 1.0, '#c98d54', m.has('oasis-blanket') ? '#2f7a8a' : '#c94f6d', 1, !m.has('oasis-camel-ear'));
  drawCamel(p, 0.68, 0.86, 0.78, '#b57a44', '#5d8a4a', -1, true);
  if (!m.has('oasis-saddle-bag')) {
    roundRect(p, 0.655, 0.695, 0.05, 0.065, 8, '#7a4a9e');
    rect(p, 0.655, 0.695, 0.05, 0.016, '#ffd76a');
    drawStarShape(p, 0.68, 0.735, 9, '#ffe9a8');
  }
  // reflecting pool (reflection color difference)
  ellipse(p, 0.18, 0.885, 0.15, 0.045, '#2f7a9e');
  ellipse(p, 0.18, 0.878, 0.13, 0.036, '#4aa8c4');
  const reflColor = m.has('oasis-reflection') ? '#ff7eb0' : '#ffd76a';
  for (let s = 0; s < 4; s++) {
    strokeLine(p, 0.1 + s * 0.014, 0.862 + s * 0.013, 0.26 - s * 0.014, 0.862 + s * 0.013, 3.4, reflColor);
  }
  for (let s = 0; s < 3; s++) strokeLine(p, 0.06, 0.9 + s * 0.012, 0.3, 0.9 + s * 0.012, 2.4, 'rgba(190,240,250,0.55)');
  ellipse(p, 0.18, 0.925, 0.16, 0.016, 'rgba(120,80,40,0.35)');
  // campfire with logs, stones and kettle (flame color difference)
  glowDot(p, 0.52, 0.8, 80, '#ff9a4d', 0.65);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ellipse(p, 0.52 + Math.cos(a) * 0.045, 0.845 + Math.sin(a) * 0.014, 0.014, 0.01, '#8a7a6a');
  }
  strokeLine(p, 0.485, 0.85, 0.555, 0.825, 8, '#5d3a22');
  strokeLine(p, 0.555, 0.85, 0.485, 0.825, 8, '#6b4222');
  const flameOuter = m.has('oasis-fire') ? '#3f8cff' : '#ff7a2a';
  const flameInner = m.has('oasis-fire') ? '#8fd8ff' : '#ffd76a';
  polygon(p, [[0.52, 0.735], [0.548, 0.81], [0.535, 0.845], [0.505, 0.845], [0.492, 0.81]], flameOuter);
  polygon(p, [[0.52, 0.775], [0.538, 0.82], [0.528, 0.845], [0.512, 0.845], [0.502, 0.82]], flameInner);
  polygon(p, [[0.492, 0.79], [0.505, 0.83], [0.49, 0.845]], flameOuter);
  polygon(p, [[0.548, 0.79], [0.535, 0.83], [0.55, 0.845]], flameOuter);
  for (let i = 0; i < 12; i++) {
    circle(p, 0.49 + p.rng() * 0.06, 0.72 + p.rng() * 0.09, 1.6 + p.rng() * 1.8, '#ffd76a');
  }
  // teapot by the fire (difference: silver)
  const teapot = m.has('oasis-teapot') ? '#c7d2e4' : '#c98d3d';
  ellipse(p, 0.58, 0.885, 0.026, 0.022, teapot);
  polygon(p, [[0.6, 0.878], [0.628, 0.862], [0.63, 0.874], [0.602, 0.89]], teapot);
  quadraticStroke(p, 0.556, 0.875, 0.538, 0.86, 0.55, 0.845, 4, teapot);
  circle(p, 0.58, 0.862, 4.5, '#5d3a22');
  // carpet with diamond pattern (center diamond difference)
  polygon(p, [[0.32, 0.915], [0.48, 0.915], [0.5, 0.972], [0.3, 0.972]], '#8a2f4a');
  polygon(p, [[0.335, 0.923], [0.465, 0.923], [0.48, 0.965], [0.32, 0.965]], '#c94f6d');
  for (let i = 0; i < 3; i++) {
    const cu = 0.36 + i * 0.04;
    const color = i === 1 && m.has('oasis-carpet') ? '#3fd9c0' : '#ffd76a';
    polygon(p, [[cu, 0.926], [cu + 0.017, 0.944], [cu, 0.962], [cu - 0.017, 0.944]], color);
  }
  // jars, crates and the camp lantern (light difference)
  clayJar(p, 0.86, 0.78, 1.3, '#b5563a', m.has('oasis-jar-pattern') ? '#3fd9c0' : '#ffd76a');
  clayJar(p, 0.805, 0.805, 0.95, '#2f7a8a', '#fff3d6');
  clayJar(p, 0.915, 0.815, 0.85, '#c98d3d', '#5d2a3a');
  crateBox(p, 0.06, 0.78, 0.09, 0.08);
  crateBox(p, 0.88, 0.88, 0.1, 0.085, '#7a4c28');
  strokeLine(p, 0.62, 0.78, 0.62, 0.715, 4.5, '#3d2c1c');
  if (m.has('oasis-lantern')) {
    paperLantern(p, 0.62, 0.695, 15, '#4a4368');
  } else {
    paperLantern(p, 0.62, 0.695, 15, '#ffb340');
  }
  paperLantern(p, 0.44, 0.72, 13, '#ff7eb0');
  paperLantern(p, 0.78, 0.74, 12, '#3fd9c0');
  // desert flower on a cactus-like shrub (color difference)
  for (let s = 0; s < 5; s++) {
    const a = -Math.PI / 2 + (s - 2) * 0.4;
    quadraticStroke(p, 0.93, 0.72, 0.93 + Math.cos(a) * 0.025, 0.72 + Math.sin(a) * 0.04, 0.93 + Math.cos(a) * 0.04, 0.72 + Math.sin(a) * 0.06, 4.5, '#2e7a4a');
  }
  const flowerColor = m.has('oasis-flower') ? '#8fd8ff' : '#ff5e7a';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    circle(p, 0.93 + Math.cos(a) * 0.014, 0.655 + Math.sin(a) * 0.014, 7, flowerColor);
  }
  circle(p, 0.93, 0.655, 6, '#ffd76a');
  speckleTexture(p, 120, 0.6, 1, ['#ffe0b0', '#a05a34'], 0.14);
  vignette(p, 0.28);
}
