// Scene 6 — Coral Reef Observatory (Master, 15 differences).
// Turtle, diver, treasure chest, fish schools and a sunken wreck.
import {
  makePainter, verticalGradient, fillPanel, circle, ellipse, rect, roundRect,
  polygon, strokeLine, quadraticStroke, glowDot, litWindow, drawStarShape,
  speckleTexture, vignette,
} from './drawing-helpers.js';

export const coralReefDifferences = [
  { id: 'reef-fish-color', x: 0.3, y: 0.3, r: 40, kind: 'color', label: 'One fish in the school turned pink!' },
  { id: 'reef-turtle-spot', x: 0.52, y: 0.48, r: 42, kind: 'pattern', label: "The turtle's shell spot changed!" },
  { id: 'reef-chest-gem', x: 0.78, y: 0.82, r: 40, kind: 'missing', label: 'The big ruby is missing!' },
  { id: 'reef-diver-lamp', x: 0.885, y: 0.225, r: 40, kind: 'light', label: "The diver's lamp went out!" },
  { id: 'reef-bubbles', x: 0.68, y: 0.36, r: 38, kind: 'count', label: 'A bubble trail vanished!' },
  { id: 'reef-starfish', x: 0.14, y: 0.88, r: 38, kind: 'color', label: 'The starfish turned purple!' },
  { id: 'reef-anemone', x: 0.36, y: 0.8, r: 40, kind: 'color', label: 'The anemone changed color!' },
  { id: 'reef-jellyfish', x: 0.16, y: 0.22, r: 40, kind: 'missing', label: 'A jellyfish drifted away!' },
  { id: 'reef-coral-branch', x: 0.6, y: 0.84, r: 40, kind: 'color', label: 'A coral branch turned gold!' },
  { id: 'reef-wreck-window', x: 0.1, y: 0.52, r: 38, kind: 'light', label: 'The wreck window went dark!' },
  { id: 'reef-clam-pearl', x: 0.47, y: 0.9, r: 40, kind: 'missing', label: 'The clam closed on its pearl!' },
  { id: 'reef-seahorse', x: 0.9, y: 0.58, r: 38, kind: 'color', label: 'The seahorse changed color!' },
  { id: 'reef-ray-stripe', x: 0.38, y: 0.62, r: 42, kind: 'pattern', label: "The ray's stripe vanished!" },
  { id: 'reef-anchor', x: 0.24, y: 0.68, r: 38, kind: 'missing', label: 'The old anchor is gone!' },
  { id: 'reef-crab', x: 0.66, y: 0.92, r: 38, kind: 'missing', label: 'The crab scuttled off!' },
  { id: 'reef-octopus', x: 0.93, y: 0.86, r: 38, kind: 'color', label: 'The octopus changed color!' },
  { id: 'reef-shell', x: 0.55, y: 0.72, r: 36, kind: 'color', label: 'A shell changed its stripes!' },
  { id: 'reef-urchin', x: 0.05, y: 0.72, r: 36, kind: 'count', label: 'A sea urchin rolled away!' },
  { id: 'reef-fish-count', x: 0.79, y: 0.49, r: 38, kind: 'count', label: 'One small fish left the school!' },
];

function drawFish(p, u, v, scale, body, fin, facing = 1) {
  const f = facing;
  ellipse(p, u, v, 0.026 * scale, 0.014 * scale, body, f * 0.08);
  polygon(p, [[u - 0.024 * scale * f, v], [u - 0.042 * scale * f, v - 0.016 * scale], [u - 0.042 * scale * f, v + 0.016 * scale]], fin);
  polygon(p, [[u - 0.004 * scale, v - 0.012 * scale], [u + 0.01 * scale, v - 0.024 * scale], [u + 0.014 * scale, v - 0.01 * scale]], fin);
  circle(p, u + 0.016 * scale * f, v - 0.003 * scale, 2.6 * scale, '#10233a');
  quadraticStroke(p, u + 0.008 * scale * f, v - 0.01 * scale, u + 0.002 * scale * f, v, u + 0.008 * scale * f, v + 0.01 * scale, 2.2, 'rgba(16,35,58,0.45)');
}

function drawBranchCoral(p, u, vBase, height, color, tipColor) {
  const branches = [
    [0, 0, 0, -1], [-0.3, -0.35, -0.55, -0.8], [0.3, -0.4, 0.55, -0.85],
    [-0.15, -0.6, -0.35, -0.95], [0.18, -0.62, 0.3, -1],
  ];
  for (const [x1, y1, x2, y2] of branches) {
    quadraticStroke(p, u + x1 * height * 0.3, vBase + y1 * height, u + ((x1 + x2) / 2) * height * 0.3, vBase + ((y1 + y2) / 2) * height, u + x2 * height * 0.3, vBase + y2 * height, 7, color);
    circle(p, u + x2 * height * 0.3, vBase + y2 * height, 6, tipColor);
  }
  ellipse(p, u, vBase, height * 0.16, 0.014, 'rgba(20,40,70,0.4)');
}

function drawAnemone(p, u, v, scale, color, tip) {
  ellipse(p, u, v + 0.02 * scale, 0.035 * scale, 0.02 * scale, color);
  for (let i = 0; i < 14; i++) {
    const a = Math.PI + (i / 13) * Math.PI;
    const tu = u + Math.cos(a) * 0.04 * scale;
    const tv = v + Math.sin(a) * 0.045 * scale;
    quadraticStroke(p, u, v + 0.01 * scale, (u + tu) / 2, (v + tv) / 2 - 0.012 * scale, tu, tv, 4.2 * scale, color);
    circle(p, tu, tv, 4 * scale, tip);
  }
}

function drawSeaweed(p, u, vBase, height, color) {
  for (let i = 0; i < 4; i++) {
    const off = (i - 1.5) * 0.014;
    const c = p.ctx;
    c.beginPath();
    c.moveTo(p.X(u + off), p.Y(vBase));
    c.bezierCurveTo(
      p.X(u + off + 0.03), p.Y(vBase - height * 0.35),
      p.X(u + off - 0.03), p.Y(vBase - height * 0.65),
      p.X(u + off + 0.015), p.Y(vBase - height),
    );
    c.lineWidth = 6 * p.U;
    c.strokeStyle = color;
    c.lineCap = 'round';
    c.stroke();
    ellipse(p, u + off + 0.012, vBase - height * 0.55, 0.01, 0.02, color, 0.6);
  }
}

export function paintCoralReef(ctx, x, y, w, h, mutations) {
  const p = makePainter(ctx, x, y, w, h, 6606);
  const m = mutations;
  fillPanel(p, verticalGradient(p, [[0, '#1a6a9e'], [0.35, '#14507e'], [0.7, '#0e3a63'], [1, '#0a2c4e']]));
  // god rays from the surface
  for (let i = 0; i < 6; i++) {
    const ru = 0.05 + i * 0.17;
    p.ctx.save();
    p.ctx.globalAlpha = 0.13 + (i % 3) * 0.04;
    polygon(p, [[ru, 0], [ru + 0.07, 0], [ru + 0.2, 0.75], [ru + 0.06, 0.75]], '#bfeaff');
    p.ctx.restore();
  }
  // surface shimmer
  for (let i = 0; i < 30; i++) {
    const u = p.rng();
    strokeLine(p, u, 0.012 + p.rng() * 0.03, u + 0.03 + p.rng() * 0.04, 0.012 + p.rng() * 0.03, 2.6, 'rgba(220,245,255,0.7)');
  }
  // distant rock arches and silhouettes
  polygon(p, [[0, 0.78], [0.06, 0.45], [0.16, 0.4], [0.22, 0.78]], 'rgba(16,58,92,0.85)');
  polygon(p, [[0.78, 0.8], [0.86, 0.42], [0.95, 0.46], [1, 0.8]], 'rgba(16,58,92,0.85)');
  polygon(p, [[0.3, 0.85], [0.42, 0.62], [0.55, 0.66], [0.6, 0.85]], 'rgba(20,70,110,0.6)');
  // sunken wreck on the left with a lit porthole (difference)
  p.ctx.save();
  p.ctx.translate(p.X(0.1), p.Y(0.56));
  p.ctx.rotate(-0.16);
  p.ctx.translate(-p.X(0.1), -p.Y(0.56));
  polygon(p, [[0.0, 0.5], [0.2, 0.5], [0.17, 0.62], [0.03, 0.62]], '#4a3626');
  rect(p, 0.0, 0.485, 0.2, 0.02, '#5d4630');
  for (let i = 0; i < 5; i++) strokeLine(p, 0.02 + i * 0.04, 0.51, 0.03 + i * 0.04, 0.61, 3, 'rgba(0,0,0,0.4)');
  strokeLine(p, 0.07, 0.49, 0.07, 0.34, 5, '#3d2c1c');
  polygon(p, [[0.07, 0.35], [0.07, 0.47], [0.13, 0.47]], 'rgba(232,220,200,0.75)');
  strokeLine(p, 0.15, 0.49, 0.16, 0.4, 4, '#3d2c1c');
  p.ctx.restore();
  circle(p, 0.1, 0.52, 13, '#2c1e14');
  circle(p, 0.1, 0.52, 9, m.has('reef-wreck-window') ? '#123a52' : '#ffd76a');
  if (!m.has('reef-wreck-window')) glowDot(p, 0.1, 0.52, 30, '#ffd76a', 0.7);
  circle(p, 0.155, 0.545, 9, '#2c1e14');
  circle(p, 0.155, 0.545, 6, '#ffd76a');
  // jellyfish (one can drift away)
  const jellies = [[0.16, 0.22, 1, '#ff9ecb'], [0.42, 0.14, 0.75, '#c9a0ff'], [0.62, 0.2, 0.6, '#8fd8ff']];
  jellies.forEach(([ju, jv, js, jc], i) => {
    if (i === 0 && m.has('reef-jellyfish')) return;
    glowDot(p, ju, jv, 44 * js, jc, 0.45);
    p.ctx.beginPath();
    p.ctx.arc(p.X(ju), p.Y(jv), 24 * js * p.U, Math.PI, 0);
    p.ctx.closePath();
    p.ctx.fillStyle = jc;
    p.ctx.globalAlpha = 0.85;
    p.ctx.fill();
    p.ctx.globalAlpha = 1;
    ellipse(p, ju - 0.012 * js, jv - 0.02 * js, 0.014 * js, 0.01 * js, 'rgba(255,255,255,0.6)', -0.4);
    for (let t = 0; t < 6; t++) {
      const tu = ju - 0.03 * js + t * 0.012 * js;
      quadraticStroke(p, tu, jv + 0.005, tu + 0.012 * js, jv + 0.05 * js, tu - 0.006 * js, jv + 0.1 * js, 3 * js, jc);
    }
  });
  // main fish school sweeping across (hero fish color difference)
  const schoolColors = [['#ffb340', '#ff7a2a'], ['#3fd9c0', '#1f9e8a'], ['#ffd76a', '#e0a83d']];
  for (let i = 0; i < 22; i++) {
    const t = i / 21;
    const u = 0.12 + t * 0.5 + Math.sin(i * 2.3) * 0.025;
    const v = 0.25 + Math.sin(t * 4.2) * 0.065 + (p.rng() - 0.5) * 0.13;
    if (Math.abs(u - 0.3) < 0.05 && Math.abs(v - 0.3) < 0.055) continue;
    const [body, fin] = schoolColors[i % 3];
    drawFish(p, u, v, 0.62 + p.rng() * 0.36, body, fin, 1);
  }
  drawFish(p, 0.3, 0.3, 1.25, m.has('reef-fish-color') ? '#ff5e9e' : '#ffb340', m.has('reef-fish-color') ? '#d13a7a' : '#ff7a2a', 1);
  // small silver school on the right (one fish can leave)
  for (let i = 0; i < 10; i++) {
    if (i === 4 && m.has('reef-fish-count')) continue;
    const u = 0.66 + (i % 5) * 0.032;
    const v = 0.49 + Math.floor(i / 5) * 0.055 + Math.sin(i * 1.8) * 0.012;
    drawFish(p, u, v, 0.62, '#cfe8f5', '#8fb8d4', -1);
  }
  // turtle center stage (shell spot difference)
  const tx = 0.52, ty = 0.48;
  ellipse(p, tx, ty + 0.09, 0.13, 0.02, 'rgba(8,30,55,0.45)');
  // flippers
  ellipse(p, tx - 0.1, ty + 0.045, 0.045, 0.02, '#3a8a6b', 0.7);
  ellipse(p, tx + 0.09, ty + 0.055, 0.05, 0.021, '#3a8a6b', -0.6);
  ellipse(p, tx - 0.085, ty - 0.04, 0.038, 0.017, '#2e7a5c', -0.5);
  // shell dome with scute pattern
  ellipse(p, tx, ty, 0.115, 0.075, '#2e7a5c');
  ellipse(p, tx, ty - 0.012, 0.1, 0.062, '#3a9e74');
  const scutes = [[-0.06, -0.02], [-0.02, -0.038], [0.025, -0.035], [0.065, -0.015], [-0.04, 0.015], [0.005, 0.005], [0.05, 0.02], [-0.005, 0.038]];
  scutes.forEach(([su, sv], i) => {
    const isSpot = i === 5;
    const fill = isSpot && m.has('reef-turtle-spot') ? '#ffd76a' : (i % 2 ? '#2e7a5c' : '#45b083');
    ellipse(p, tx + su, ty + sv, 0.024, 0.018, fill);
    p.ctx.beginPath();
    p.ctx.ellipse(p.X(tx + su), p.Y(ty + sv), p.W(0.024), p.H(0.018), 0, 0, Math.PI * 2);
    p.ctx.lineWidth = 2 * p.U;
    p.ctx.strokeStyle = 'rgba(16,60,44,0.7)';
    p.ctx.stroke();
  });
  ellipse(p, tx - 0.04, ty - 0.045, 0.045, 0.02, 'rgba(255,255,255,0.35)', -0.4);
  // head and tail
  circle(p, tx + 0.135, ty - 0.015, 17, '#45b083');
  circle(p, tx + 0.142, ty - 0.022, 3.4, '#10233a');
  quadraticStroke(p, tx + 0.145, ty - 0.002, tx + 0.155, ty + 0.004, tx + 0.148, ty + 0.01, 2.4, '#1e5a44');
  circle(p, tx + 0.125, ty - 0.032, 4, '#2e7a5c');
  polygon(p, [[tx - 0.115, ty + 0.01], [tx - 0.15, ty + 0.03], [tx - 0.11, ty + 0.04]], '#3a8a6b');
  // manta ray gliding below the turtle (stripe difference)
  const rx = 0.38, ry = 0.62;
  polygon(p, [[rx - 0.14, ry], [rx - 0.04, ry - 0.045], [rx + 0.05, ry - 0.04], [rx + 0.15, ry + 0.01], [rx + 0.05, ry + 0.045], [rx - 0.05, ry + 0.04]], '#5a7fb5');
  ellipse(p, rx, ry, 0.07, 0.038, '#6f93c4');
  ellipse(p, rx - 0.02, ry - 0.012, 0.04, 0.018, 'rgba(255,255,255,0.35)', -0.2);
  if (!m.has('reef-ray-stripe')) {
    quadraticStroke(p, rx - 0.12, ry - 0.005, rx, ry - 0.03, rx + 0.13, ry + 0.002, 6, '#bfe3ff');
  }
  circle(p, rx + 0.085, ry - 0.012, 3.4, '#10233a');
  quadraticStroke(p, rx - 0.14, ry, rx - 0.22, ry + 0.05, rx - 0.27, ry + 0.11, 3.4, '#3a5a8a');
  ellipse(p, rx, ry + 0.07, 0.11, 0.016, 'rgba(8,30,55,0.4)');
  // diver top right with lamp beam and bubble trail
  const dx = 0.8, dy = 0.2;
  // body angled, tank, fins, mask — teal wetsuit with coral stripes
  quadraticStroke(p, dx - 0.07, dy + 0.05, dx - 0.02, dy + 0.01, dx + 0.035, dy - 0.015, 18, '#14666b');
  quadraticStroke(p, dx - 0.045, dy + 0.035, dx - 0.01, dy + 0.005, dx + 0.02, dy - 0.012, 7, '#ff7a5e');
  quadraticStroke(p, dx - 0.055, dy + 0.028, dx - 0.01, dy - 0.008, dx + 0.03, dy - 0.032, 11, '#e8eef5');
  rect(p, dx - 0.012, dy - 0.026, 0.014, 0.02, '#8a93a8');
  polygon(p, [[dx - 0.07, dy + 0.05], [dx - 0.135, dy + 0.03], [dx - 0.13, dy + 0.075]], '#ffd76a');
  polygon(p, [[dx - 0.065, dy + 0.065], [dx - 0.125, dy + 0.098], [dx - 0.1, dy + 0.118]], '#ffb340');
  circle(p, dx + 0.052, dy - 0.02, 14.5, '#e8b48f');
  ellipse(p, dx + 0.045, dy - 0.034, 0.02, 0.012, '#3a2a1c', -0.3);
  rect(p, dx + 0.04, dy - 0.032, 0.032, 0.021, '#14666b');
  rect(p, dx + 0.047, dy - 0.028, 0.021, 0.014, '#bfeaff');
  quadraticStroke(p, dx + 0.02, dy + 0.005, dx + 0.055, dy + 0.032, dx + 0.075, dy + 0.025, 9.5, '#14666b');
  circle(p, dx + 0.077, dy + 0.025, 5.5, '#e8b48f');
  // lamp in hand (difference: beam out)
  circle(p, dx + 0.08, dy + 0.025, 6.5, '#2c3a55');
  if (!m.has('reef-diver-lamp')) {
    p.ctx.save();
    p.ctx.globalAlpha = 0.32;
    polygon(p, [[dx + 0.085, dy + 0.025], [dx + 0.24, dy + 0.1], [dx + 0.22, dy + 0.19]], '#ffe9a8');
    p.ctx.restore();
    glowDot(p, dx + 0.085, dy + 0.025, 26, '#ffd76a', 0.85);
    circle(p, dx + 0.085, dy + 0.025, 4, '#ffe9a8');
  }
  // bubble trails (one trail can vanish)
  const bubbleTrails = [[0.86, 0.16], [0.68, 0.36], [0.3, 0.55]];
  bubbleTrails.forEach(([bu, bv], ti) => {
    if (ti === 1 && m.has('reef-bubbles')) return;
    for (let i = 0; i < 6; i++) {
      const byy = bv - i * 0.045;
      const bxx = bu + Math.sin(i * 1.6 + ti) * 0.012;
      p.ctx.beginPath();
      p.ctx.arc(p.X(bxx), p.Y(byy), (3.5 + i * 1.1) * p.U, 0, Math.PI * 2);
      p.ctx.lineWidth = 1.8 * p.U;
      p.ctx.strokeStyle = 'rgba(220,245,255,0.85)';
      p.ctx.stroke();
      circle(p, bxx - 0.004, byy - 0.005, 1.6, 'rgba(255,255,255,0.9)');
    }
  });
  // sandy floor with ripples
  polygon(p, [[0, 0.84], [0.25, 0.8], [0.55, 0.85], [0.8, 0.81], [1, 0.85], [1, 1], [0, 1]], '#d9c49a');
  polygon(p, [[0, 0.92], [0.4, 0.88], [0.75, 0.93], [1, 0.9], [1, 1], [0, 1]], '#c9ae7e');
  for (let i = 0; i < 22; i++) {
    const u = p.rng();
    const v = 0.86 + p.rng() * 0.12;
    quadraticStroke(p, u, v, u + 0.03, v - 0.008, u + 0.06, v, 2.2, 'rgba(150,120,80,0.55)');
  }
  // coral gardens left, center and right
  drawBranchCoral(p, 0.08, 0.86, 0.2, '#ff7a5e', '#ffb3a0');
  drawBranchCoral(p, 0.2, 0.9, 0.16, '#c94f8a', '#ff9ecb');
  drawBranchCoral(p, 0.6, 0.88, 0.18, m.has('reef-coral-branch') ? '#e0a83d' : '#ff5e7a', '#ffd0dd');
  drawBranchCoral(p, 0.7, 0.92, 0.13, '#7a5fd0', '#c9a0ff');
  drawBranchCoral(p, 0.95, 0.9, 0.17, '#ff8a3d', '#ffd0a0');
  // brain corals and tube sponges
  for (const [cu, cv, cr, cc] of [[0.3, 0.88, 26, '#e07b9e'], [0.52, 0.86, 20, '#7ab54a'], [0.84, 0.92, 24, '#5aa8c4']]) {
    circle(p, cu, cv, cr, cc);
    for (let i = 0; i < 4; i++) {
      p.ctx.beginPath();
      p.ctx.arc(p.X(cu), p.Y(cv), (cr - i * 6) * p.U, Math.PI * 1.05, Math.PI * 1.95);
      p.ctx.lineWidth = 2.6 * p.U;
      p.ctx.strokeStyle = 'rgba(20,50,80,0.45)';
      p.ctx.stroke();
    }
  }
  for (const [su, sv] of [[0.44, 0.84], [0.47, 0.855], [0.9, 0.8]]) {
    rect(p, su - 0.012, sv - 0.07, 0.024, 0.07, '#e0a83d');
    ellipse(p, su, sv - 0.07, 0.013, 0.008, '#8a5a1c');
    ellipse(p, su, sv - 0.07, 0.008, 0.005, '#3a2a10');
  }
  drawSeaweed(p, 0.04, 0.92, 0.3, '#1e7a5c');
  drawSeaweed(p, 0.97, 0.94, 0.34, '#175e4a');
  drawSeaweed(p, 0.63, 0.9, 0.2, '#2e9e74');
  // anemone (color difference) and clownfish
  drawAnemone(p, 0.36, 0.8, 1.1, m.has('reef-anemone') ? '#3fd9c0' : '#ff7eb0', '#fff3d6');
  drawAnemone(p, 0.14, 0.78, 0.8, '#c9a0ff', '#ffe9ff');
  drawFish(p, 0.39, 0.76, 0.7, '#ff8a2a', '#ffffff', 1);
  drawFish(p, 0.33, 0.735, 0.55, '#ff8a2a', '#ffffff', -1);
  // treasure chest spilling coins (ruby difference)
  const cx = 0.78, cy = 0.86;
  ellipse(p, cx, cy + 0.055, 0.085, 0.016, 'rgba(90,70,40,0.45)');
  rect(p, cx - 0.065, cy - 0.02, 0.13, 0.075, '#6b4222');
  for (let i = 0; i < 3; i++) rect(p, cx - 0.065, cy - 0.005 + i * 0.024, 0.13, 0.006, 'rgba(0,0,0,0.35)');
  rect(p, cx - 0.008, cy - 0.02, 0.016, 0.075, '#3d2c1c');
  // open lid angled back
  polygon(p, [[cx - 0.065, cy - 0.02], [cx + 0.065, cy - 0.02], [cx + 0.045, cy - 0.085], [cx - 0.045, cy - 0.085]], '#7a4c28');
  polygon(p, [[cx - 0.05, cy - 0.028], [cx + 0.05, cy - 0.028], [cx + 0.038, cy - 0.075], [cx - 0.038, cy - 0.075]], '#5d3a1e');
  // gold pile
  ellipse(p, cx, cy - 0.022, 0.055, 0.02, '#ffd76a');
  for (let i = 0; i < 14; i++) {
    circle(p, cx - 0.045 + p.rng() * 0.09, cy - 0.035 + p.rng() * 0.025, 4.5, i % 2 ? '#ffe08a' : '#e0a83d');
  }
  if (!m.has('reef-chest-gem')) {
    polygon(p, [[cx, cy - 0.075], [cx + 0.016, cy - 0.052], [cx, cy - 0.032], [cx - 0.016, cy - 0.052]], '#e83e6b');
    polygon(p, [[cx, cy - 0.075], [cx + 0.008, cy - 0.052], [cx, cy - 0.04], [cx - 0.008, cy - 0.052]], '#ff8fb2');
    glowDot(p, cx, cy - 0.055, 24, '#ff5e8a', 0.7);
  }
  circle(p, cx, cy + 0.012, 8, '#ffd76a');
  rect(p, cx - 0.003, cy + 0.01, 0.006, 0.012, '#5d3a1e');
  for (let i = 0; i < 8; i++) circle(p, cx - 0.09 + p.rng() * 0.18, cy + 0.05 + p.rng() * 0.02, 4, '#ffd76a');
  // starfish (color difference), shells, urchins
  drawStarShape(p, 0.14, 0.88, 20, m.has('reef-starfish') ? '#8a4fd0' : '#ff8a3d');
  drawStarShape(p, 0.14, 0.88, 11, m.has('reef-starfish') ? '#b58ae8' : '#ffb37a');
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
    circle(p, 0.14 + Math.cos(a) * 0.02, 0.88 + Math.sin(a) * 0.022, 2.4, '#fff3d6');
  }
  drawStarShape(p, 0.58, 0.95, 14, '#d06a8a');
  // spiral shell (stripe difference)
  circle(p, 0.55, 0.72, 14, '#f2d8c9');
  for (let i = 0; i < 3; i++) {
    p.ctx.beginPath();
    p.ctx.arc(p.X(0.55), p.Y(0.72), (11 - i * 3.5) * p.U, 0.4, Math.PI * 1.7);
    p.ctx.lineWidth = 3 * p.U;
    p.ctx.strokeStyle = m.has('reef-shell') ? '#2fb6a6' : '#d08a6a';
    p.ctx.stroke();
  }
  polygon(p, [[0.562, 0.73], [0.585, 0.745], [0.558, 0.748]], '#e8c4ae');
  // sea urchins (one can roll away)
  const urchins = [[0.05, 0.72], [0.28, 0.94], [0.75, 0.96]];
  urchins.forEach(([uu, uv], i) => {
    if (i === 0 && m.has('reef-urchin')) return;
    for (let s = 0; s < 12; s++) {
      const a = (s / 12) * Math.PI * 2;
      strokeLine(p, uu, uv, uu + Math.cos(a) * 0.024, uv + Math.sin(a) * 0.026, 2.4, '#241238');
    }
    circle(p, uu, uv, 9, '#33204d');
  });
  // anchor half-buried (difference: gone)
  if (!m.has('reef-anchor')) {
    strokeLine(p, 0.24, 0.615, 0.24, 0.73, 7, '#2c3a4a');
    circle(p, 0.24, 0.605, 8, '#2c3a4a');
    strokeLine(p, 0.205, 0.64, 0.275, 0.64, 6, '#2c3a4a');
    quadraticStroke(p, 0.2, 0.69, 0.205, 0.755, 0.24, 0.76, 7, '#2c3a4a');
    quadraticStroke(p, 0.28, 0.69, 0.275, 0.755, 0.24, 0.76, 7, '#2c3a4a');
    polygon(p, [[0.2, 0.69], [0.185, 0.72], [0.218, 0.715]], '#2c3a4a');
    polygon(p, [[0.28, 0.69], [0.295, 0.72], [0.262, 0.715]], '#2c3a4a');
    ellipse(p, 0.24, 0.765, 0.055, 0.012, 'rgba(150,120,80,0.6)');
  }
  // giant clam with pearl (difference: closed)
  ellipse(p, 0.47, 0.925, 0.055, 0.02, '#8a6ab5');
  if (m.has('reef-clam-pearl')) {
    ellipse(p, 0.47, 0.905, 0.052, 0.026, '#a884cc');
    for (let i = 0; i < 5; i++) quadraticStroke(p, 0.47, 0.925, 0.43 + i * 0.02, 0.9, 0.425 + i * 0.022, 0.888, 2.6, 'rgba(70,45,110,0.6)');
  } else {
    polygon(p, [[0.42, 0.92], [0.52, 0.92], [0.5, 0.865], [0.44, 0.865]], '#a884cc');
    ellipse(p, 0.47, 0.918, 0.045, 0.018, '#e8c4e0');
    glowDot(p, 0.47, 0.9, 30, '#ffffff', 0.8);
    circle(p, 0.47, 0.9, 10, '#ffffff');
    circle(p, 0.466, 0.895, 3.4, '#ffe9f5');
  }
  // seahorse (color difference)
  const shColor = m.has('reef-seahorse') ? '#3fd9c0' : '#ffb340';
  quadraticStroke(p, 0.9, 0.52, 0.925, 0.56, 0.905, 0.6, 11, shColor);
  quadraticStroke(p, 0.905, 0.6, 0.885, 0.635, 0.905, 0.655, 8, shColor);
  quadraticStroke(p, 0.905, 0.655, 0.93, 0.66, 0.925, 0.635, 6, shColor);
  circle(p, 0.9, 0.515, 10, shColor);
  polygon(p, [[0.9, 0.51], [0.935, 0.522], [0.9, 0.532]], shColor);
  circle(p, 0.898, 0.51, 2.6, '#10233a');
  for (let i = 0; i < 4; i++) polygon(p, [[0.885, 0.535 + i * 0.028], [0.868, 0.548 + i * 0.028], [0.888, 0.558 + i * 0.028]], shColor);
  ellipse(p, 0.918, 0.565, 0.016, 0.026, 'rgba(255,240,200,0.65)', 0.5);
  // crab (difference: gone)
  if (!m.has('reef-crab')) {
    ellipse(p, 0.66, 0.92, 0.032, 0.02, '#e85a3d');
    circle(p, 0.65, 0.9, 3.4, '#10233a');
    circle(p, 0.67, 0.9, 3.4, '#10233a');
    strokeLine(p, 0.65, 0.905, 0.65, 0.915, 2.6, '#c94f2e');
    strokeLine(p, 0.67, 0.905, 0.67, 0.915, 2.6, '#c94f2e');
    circle(p, 0.618, 0.905, 10, '#ff7a52');
    circle(p, 0.702, 0.905, 10, '#ff7a52');
    polygon(p, [[0.618, 0.898], [0.6, 0.885], [0.608, 0.91]], '#ffb3a0');
    polygon(p, [[0.702, 0.898], [0.72, 0.885], [0.712, 0.91]], '#ffb3a0');
    for (let i = 0; i < 3; i++) {
      strokeLine(p, 0.635, 0.93, 0.61 - i * 0.006, 0.95 + i * 0.006, 3.4, '#c94f2e');
      strokeLine(p, 0.685, 0.93, 0.71 + i * 0.006, 0.95 + i * 0.006, 3.4, '#c94f2e');
    }
  }
  // octopus in its grotto (color difference)
  const octo = m.has('reef-octopus') ? '#3f8cff' : '#b5568a';
  ellipse(p, 0.93, 0.845, 0.04, 0.045, octo);
  circle(p, 0.918, 0.838, 4, '#10233a');
  circle(p, 0.942, 0.838, 4, '#10233a');
  circle(p, 0.919, 0.836, 1.5, '#ffffff');
  circle(p, 0.943, 0.836, 1.5, '#ffffff');
  quadraticStroke(p, 0.924, 0.858, 0.93, 0.864, 0.936, 0.858, 2.6, '#5d2a44');
  for (let i = 0; i < 5; i++) {
    const tu = 0.9 + i * 0.016;
    quadraticStroke(p, tu, 0.885, tu - 0.014, 0.915, tu + 0.008, 0.935, 8, octo);
    circle(p, tu + 0.008, 0.935, 4.5, octo);
  }
  circle(p, 0.915, 0.815, 5, 'rgba(255,255,255,0.4)');
  circle(p, 0.94, 0.808, 4, 'rgba(255,255,255,0.35)');
  // drifting plankton sparkle
  for (let i = 0; i < 90; i++) {
    p.ctx.save();
    p.ctx.globalAlpha = 0.2 + p.rng() * 0.55;
    circle(p, p.rng(), p.rng() * 0.85, 0.9 + p.rng() * 1.8, '#d8f4ff');
    p.ctx.restore();
  }
  speckleTexture(p, 60, 0.82, 1, ['#fff0d0', '#8a6a44'], 0.12);
  vignette(p, 0.3);
}
