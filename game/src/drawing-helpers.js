// Shared illustration toolkit: every scene painter draws in panel-normalized
// coordinates (0..1 across, 0..1 down) through these helpers, so the same
// painter renders a full panel or a small map preview unchanged.
import { makeSeededRandom, randomRange } from './random.js';

export function makePainter(ctx, x, y, w, h, seed) {
  const p = {
    ctx, x, y, w, h,
    rng: makeSeededRandom(seed),
    X: (u) => x + u * w,
    Y: (v) => y + v * h,
    W: (u) => u * w,
    H: (v) => v * h,
    // one "unit" for line widths / radii, scaled to the panel
    U: Math.min(w, h) / 560,
  };
  return p;
}

export function verticalGradient(p, stops) {
  const g = p.ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function fillPanel(p, fill) {
  p.ctx.fillStyle = fill;
  p.ctx.fillRect(p.x, p.y, p.w, p.h);
}

export function circle(p, u, v, r, fill) {
  const c = p.ctx;
  c.beginPath();
  c.arc(p.X(u), p.Y(v), r * p.U, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

export function ellipse(p, u, v, ru, rv, fill, rotation = 0) {
  const c = p.ctx;
  c.beginPath();
  c.ellipse(p.X(u), p.Y(v), Math.abs(p.W(ru)), Math.abs(p.H(rv)), rotation, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

export function rect(p, u, v, wu, hv, fill) {
  p.ctx.fillStyle = fill;
  p.ctx.fillRect(p.X(u), p.Y(v), p.W(wu), p.H(hv));
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

export function roundRect(p, u, v, wu, hv, r, fill) {
  roundRectPath(p.ctx, p.X(u), p.Y(v), p.W(wu), p.H(hv), r * p.U);
  p.ctx.fillStyle = fill;
  p.ctx.fill();
}

export function polygon(p, points, fill) {
  const c = p.ctx;
  c.beginPath();
  points.forEach(([u, v], i) => {
    if (i === 0) c.moveTo(p.X(u), p.Y(v));
    else c.lineTo(p.X(u), p.Y(v));
  });
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

export function strokeLine(p, u1, v1, u2, v2, width, color, cap = 'round') {
  const c = p.ctx;
  c.beginPath();
  c.moveTo(p.X(u1), p.Y(v1));
  c.lineTo(p.X(u2), p.Y(v2));
  c.lineWidth = width * p.U;
  c.strokeStyle = color;
  c.lineCap = cap;
  c.stroke();
}

export function quadraticStroke(p, u1, v1, cu, cv, u2, v2, width, color) {
  const c = p.ctx;
  c.beginPath();
  c.moveTo(p.X(u1), p.Y(v1));
  c.quadraticCurveTo(p.X(cu), p.Y(cv), p.X(u2), p.Y(v2));
  c.lineWidth = width * p.U;
  c.strokeStyle = color;
  c.lineCap = 'round';
  c.stroke();
}

export function glowDot(p, u, v, r, color, alpha = 0.55) {
  const c = p.ctx;
  const x = p.X(u), y = p.Y(v), rad = r * p.U;
  const g = c.createRadialGradient(x, y, 0, x, y, rad);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, rad, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

export function starField(p, count, maxV, colors = ['#ffffff', '#ffe9b0', '#bfe3ff']) {
  for (let i = 0; i < count; i++) {
    const u = p.rng();
    const v = p.rng() * maxV;
    const r = randomRange(p.rng, 0.8, 2.4);
    p.ctx.save();
    p.ctx.globalAlpha = randomRange(p.rng, 0.35, 1);
    circle(p, u, v, r, colors[i % colors.length]);
    p.ctx.restore();
    if (r > 2.1) {
      strokeLine(p, u - 0.008, v, u + 0.008, v, 1, 'rgba(255,255,255,0.7)');
      strokeLine(p, u, v - 0.01, u, v + 0.01, 1, 'rgba(255,255,255,0.7)');
    }
  }
}

export function paperLantern(p, u, v, r, body, rib = 'rgba(90,30,20,0.35)') {
  const c = p.ctx;
  glowDot(p, u, v, r * 2.6, body, 0.4);
  ellipse(p, u, v, r * 0.00165, r * 0.00135, body);
  // ribs
  c.save();
  c.strokeStyle = rib;
  c.lineWidth = 1.4 * p.U;
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    c.beginPath();
    c.ellipse(p.X(u), p.Y(v), Math.abs(p.W(r * 0.0016)) * Math.sqrt(1 - f * f) + 1, p.H(r * 0.00135), 0, 0, Math.PI * 2);
    c.globalAlpha = 0.5;
    c.stroke();
  }
  c.restore();
  rect(p, u - r * 0.00045, v - r * 0.00155, r * 0.0009, r * 0.00035, '#5a2d1a');
  rect(p, u - r * 0.00045, v + r * 0.00125, r * 0.0009, r * 0.00035, '#5a2d1a');
  strokeLine(p, u, v + r * 0.0016, u, v + r * 0.0026, 2, '#ffd76a');
  circle(p, u, v + r * 0.0028, r * 0.12, '#ffd76a');
}

export function stringLights(p, u1, v1, u2, v2, sag, count, palette, skipIndex = -1, dimIndex = -1) {
  const c = p.ctx;
  c.beginPath();
  c.moveTo(p.X(u1), p.Y(v1));
  c.quadraticCurveTo(p.X((u1 + u2) / 2), p.Y(Math.max(v1, v2) + sag), p.X(u2), p.Y(v2));
  c.lineWidth = 2 * p.U;
  c.strokeStyle = 'rgba(20,14,40,0.85)';
  c.stroke();
  for (let i = 0; i < count; i++) {
    if (i === skipIndex) continue;
    const t = count === 1 ? 0.5 : i / (count - 1);
    const mt = 1 - t;
    const u = mt * mt * u1 + 2 * mt * t * ((u1 + u2) / 2) + t * t * u2;
    const v = mt * mt * v1 + 2 * mt * t * (Math.max(v1, v2) + sag) + t * t * v2;
    const color = i === dimIndex ? '#4a4368' : palette[i % palette.length];
    strokeLine(p, u, v, u, v + 0.018, 1.6, 'rgba(20,14,40,0.9)');
    if (i !== dimIndex) glowDot(p, u, v + 0.032, 15, color, 0.5);
    circle(p, u, v + 0.034, 5.2, color);
    circle(p, u - 0.003, v + 0.028, 1.8, 'rgba(255,255,255,0.85)');
  }
}

export function litWindow(p, u, v, wu, hv, lit, frame = '#2a1c44') {
  rect(p, u - 0.004, v - 0.005, wu + 0.008, hv + 0.01, frame);
  rect(p, u, v, wu, hv, lit ? '#ffd76a' : '#241a3e');
  if (lit) {
    rect(p, u, v, wu, hv * 0.45, '#ffe9a8');
    glowDot(p, u + wu / 2, v + hv / 2, 20, '#ffca55', 0.35);
  }
  strokeLine(p, u + wu / 2, v, u + wu / 2, v + hv, 1.6, frame);
  strokeLine(p, u, v + hv / 2, u + wu, v + hv / 2, 1.6, frame);
}

export function windowGrid(p, u0, v0, cols, rows, dx, dy, wu, hv, litChance, darkAt = null) {
  for (let r = 0; r < rows; r++) {
    for (let cix = 0; cix < cols; cix++) {
      const lit = p.rng() < litChance;
      const isDark = darkAt && darkAt[0] === cix && darkAt[1] === r;
      litWindow(p, u0 + cix * dx, v0 + r * dy, wu, hv, lit && !isDark);
    }
  }
}

export function pineTree(p, u, vBase, height, trunk = '#4a2c1c', greens = ['#14532d', '#1b6b3a', '#23854a']) {
  rect(p, u - 0.006, vBase - height * 0.16, 0.012, height * 0.16, trunk);
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const halfW = 0.055 * (1 - t * 0.62) * (height / 0.34);
    const yTop = vBase - height * (0.18 + t * 0.82);
    const yBot = vBase - height * (0.05 + t * 0.62);
    polygon(p, [[u - halfW, yBot], [u + halfW, yBot], [u, yTop]], greens[i % greens.length]);
  }
}

export function snowPineTree(p, u, vBase, height) {
  pineTree(p, u, vBase, height, '#3d2417', ['#123c33', '#17503f', '#1e6350']);
  for (let i = 0; i < 4; i++) {
    const t = i / 4;
    const halfW = 0.04 * (1 - t * 0.6) * (height / 0.34);
    const y = vBase - height * (0.28 + t * 0.6);
    quadraticStroke(p, u - halfW, y, u, y - 0.018, u + halfW, y, 3.2, 'rgba(240,248,255,0.9)');
  }
}

export function silhouettePerson(p, u, vBase, height, color, hatColor = null) {
  const headR = height * 0.11;
  circle(p, u, vBase - height + headR / p.h * 560 * 0.0018, headR * 560 / p.h * 1.4, color);
  polygon(p, [
    [u - height * 0.16, vBase],
    [u - height * 0.1, vBase - height * 0.72],
    [u + height * 0.1, vBase - height * 0.72],
    [u + height * 0.16, vBase],
  ], color);
  if (hatColor) {
    ellipse(p, u, vBase - height * 0.93, height * 0.17, height * 0.035, hatColor);
    rect(p, u - height * 0.09, vBase - height * 1.02, height * 0.18, height * 0.1, hatColor);
  }
}

export function catSilhouette(p, u, v, scale, color = '#17102a', eye = '#ffd76a') {
  // sitting cat: haunch, chest, head, ears, curled tail
  ellipse(p, u, v, 0.032 * scale, 0.045 * scale, color);
  ellipse(p, u + 0.012 * scale, v - 0.052 * scale, 0.024 * scale, 0.034 * scale, color);
  circle(p, u + 0.016 * scale, v - 0.098 * scale, 15 * scale, color);
  polygon(p, [[u + 0.002 * scale, v - 0.115 * scale], [u + 0.008 * scale, v - 0.145 * scale], [u + 0.02 * scale, v - 0.12 * scale]], color);
  polygon(p, [[u + 0.022 * scale, v - 0.12 * scale], [u + 0.032 * scale, v - 0.145 * scale], [u + 0.034 * scale, v - 0.112 * scale]], color);
  quadraticStroke(p, u - 0.03 * scale, v + 0.04 * scale, u - 0.07 * scale, v + 0.05 * scale, u - 0.062 * scale, v - 0.01 * scale, 6 * scale, color);
  circle(p, u + 0.01 * scale, v - 0.1 * scale, 2.2 * scale, eye);
  circle(p, u + 0.024 * scale, v - 0.1 * scale, 2.2 * scale, eye);
}

export function crateBox(p, u, v, wu, hv, wood = '#8a5a33', edge = '#5f3c20') {
  rect(p, u, v, wu, hv, wood);
  rect(p, u, v, wu, hv * 0.14, edge);
  rect(p, u, v + hv * 0.86, wu, hv * 0.14, edge);
  strokeLine(p, u, v, u + wu, v + hv, 3, 'rgba(70,42,20,0.55)');
  strokeLine(p, u + wu, v, u, v + hv, 3, 'rgba(70,42,20,0.55)');
  p.ctx.strokeStyle = edge;
  p.ctx.lineWidth = 2.4 * p.U;
  p.ctx.strokeRect(p.X(u), p.Y(v), p.W(wu), p.H(hv));
}

export function barrel(p, u, v, wu, hv, body = '#7a4a2a') {
  ellipse(p, u + wu / 2, v + hv / 2, wu * 0.56, hv / 2, body);
  rect(p, u, v + hv * 0.08, wu, hv * 0.84, body);
  ellipse(p, u + wu / 2, v + hv * 0.08, wu / 2, hv * 0.09, '#9a6538');
  for (const f of [0.3, 0.62]) rect(p, u - 0.002, v + hv * f, wu + 0.004, hv * 0.07, '#3c2a1c');
}

export function clayJar(p, u, v, scale, body, band) {
  ellipse(p, u, v, 0.026 * scale, 0.042 * scale, body);
  rect(p, u - 0.013 * scale, v - 0.058 * scale, 0.026 * scale, 0.022 * scale, body);
  ellipse(p, u, v - 0.058 * scale, 0.016 * scale, 0.008 * scale, band);
  quadraticStroke(p, u - 0.024 * scale, v - 0.008 * scale, u, v + 0.008 * scale, u + 0.024 * scale, v - 0.008 * scale, 4 * scale, band);
  quadraticStroke(p, u - 0.02 * scale, v + 0.018 * scale, u, v + 0.03 * scale, u + 0.02 * scale, v + 0.018 * scale, 3 * scale, band);
}

export function steamCurl(p, u, v, scale, alpha = 0.75) {
  const c = p.ctx;
  c.save();
  c.globalAlpha = alpha;
  c.strokeStyle = '#ffffff';
  c.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    c.lineWidth = (3.4 - i * 0.7) * scale * p.U;
    c.beginPath();
    const x = p.X(u + (i - 1) * 0.02 * scale);
    c.moveTo(x, p.Y(v));
    c.bezierCurveTo(x - p.W(0.02 * scale), p.Y(v - 0.035 * scale), x + p.W(0.022 * scale), p.Y(v - 0.06 * scale), x - p.W(0.004 * scale), p.Y(v - 0.1 * scale));
    c.stroke();
  }
  c.restore();
}

export function smokePuffs(p, u, v, count, drift = 0.03) {
  for (let i = 0; i < count; i++) {
    const t = i / Math.max(1, count - 1);
    p.ctx.save();
    p.ctx.globalAlpha = 0.55 - t * 0.3;
    circle(p, u + drift * t + Math.sin(i * 1.7) * 0.006, v - t * 0.11, 7 + t * 13, '#e8ecf5');
    p.ctx.restore();
  }
}

export function birdGlyph(p, u, v, scale, color) {
  quadraticStroke(p, u - 0.02 * scale, v, u - 0.008 * scale, v - 0.016 * scale, u, v, 3 * scale, color);
  quadraticStroke(p, u, v, u + 0.008 * scale, v - 0.016 * scale, u + 0.02 * scale, v, 3 * scale, color);
}

export function drawStarShape(p, u, v, r, fill, rotation = -Math.PI / 2) {
  const c = p.ctx;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = (i % 2 === 0 ? r : r * 0.45) * p.U;
    const a = rotation + (i / 10) * Math.PI * 2;
    const x = p.X(u) + Math.cos(a) * rad;
    const y = p.Y(v) + Math.sin(a) * rad;
    if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
  }
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

export function crescentMoon(p, u, v, r, color, biteColor, biteOffset = 0.42) {
  void biteColor; // the bite is cut out with an even-odd path, not painted
  const c = p.ctx;
  c.beginPath();
  c.arc(p.X(u), p.Y(v), r * p.U, 0, Math.PI * 2);
  c.arc(p.X(u) + r * biteOffset * p.U, p.Y(v) - r * 0.18 * p.U, r * 0.86 * p.U, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill('evenodd');
}

export function speckleTexture(p, count, vMin, vMax, colors, alpha = 0.16) {
  for (let i = 0; i < count; i++) {
    p.ctx.save();
    p.ctx.globalAlpha = alpha * (0.4 + p.rng());
    circle(p, p.rng(), vMin + p.rng() * (vMax - vMin), randomRange(p.rng, 1, 3), colors[i % colors.length]);
    p.ctx.restore();
  }
}

export function vignette(p, strength = 0.34) {
  const c = p.ctx;
  const g = c.createRadialGradient(p.X(0.5), p.Y(0.46), p.w * 0.34, p.X(0.5), p.Y(0.5), p.w * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(8,4,24,' + strength + ')');
  c.fillStyle = g;
  c.fillRect(p.x, p.y, p.w, p.h);
}

export function buntingFlags(p, u1, v1, u2, v2, sag, count, palette, flipIndex = -1) {
  const c = p.ctx;
  c.beginPath();
  c.moveTo(p.X(u1), p.Y(v1));
  c.quadraticCurveTo(p.X((u1 + u2) / 2), p.Y(Math.max(v1, v2) + sag), p.X(u2), p.Y(v2));
  c.lineWidth = 2 * p.U;
  c.strokeStyle = 'rgba(24,16,44,0.9)';
  c.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const mt = 1 - t;
    const u = mt * mt * u1 + 2 * mt * t * ((u1 + u2) / 2) + t * t * u2;
    const v = mt * mt * v1 + 2 * mt * t * (Math.max(v1, v2) + sag) + t * t * v2;
    const wHalf = 0.02;
    const drop = i === flipIndex ? -0.045 : 0.05;
    polygon(p, [[u - wHalf, v], [u + wHalf, v], [u, v + drop]], palette[i % palette.length]);
  }
}
