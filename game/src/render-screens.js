// Campaign map with a winding lantern trail, scene intro cards, and
// the pause / win / time-up overlays.
import { VIEW_W, VIEW_H, COLORS, FONT_DISPLAY, FONT_BODY, formatClock } from './config.js';
import { SCENES } from './differences.js';
import { isSceneUnlocked, totalStars } from './campaign-progress.js';
import { scenePreviewCanvas } from './render-panels.js';
import { drawButton } from './render-hud.js';
import { roundRectPath } from './drawing-helpers.js';
import { makeSeededRandom } from './random.js';

export function drawBackdrop(ctx, now) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#171138');
  grad.addColorStop(0.55, '#2c1a56');
  grad.addColorStop(1, '#3d1e4f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const rng = makeSeededRandom(777);
  for (let i = 0; i < 130; i++) {
    const x = rng() * VIEW_W;
    const y = rng() * VIEW_H * 0.85;
    const r = 0.8 + rng() * 1.9;
    ctx.save();
    ctx.globalAlpha = 0.3 + rng() * 0.7;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = i % 4 === 0 ? '#ffe9b0' : '#ffffff';
    ctx.fill();
    ctx.restore();
  }
  // hanging lanterns along the top edge
  const colors = ['#ff5e4d', '#ffb340', '#ff7eb0', '#3fd9c0', '#ffd76a'];
  for (let i = 0; i < 9; i++) {
    const x = 70 + i * 142;
    const sway = Math.sin(now / 1100 + i * 1.3) * 4;
    const y = 34 + (i % 2) * 16;
    ctx.strokeStyle = 'rgba(16,10,36,0.9)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + sway, y - 18);
    ctx.stroke();
    const glow = ctx.createRadialGradient(x + sway, y, 2, x + sway, y, 40);
    glow.addColorStop(0, colors[i % colors.length]);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x + sway, y, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(x + sway, y, 15, 18, 0, 0, Math.PI * 2);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();
    ctx.fillStyle = '#5a2d1a';
    ctx.fillRect(x + sway - 5, y - 21, 10, 5);
    ctx.fillRect(x + sway - 5, y + 16, 10, 5);
  }
}

function drawStarIcon(ctx, x, y, r, filled) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.46;
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (filled) {
    ctx.save();
    ctx.shadowColor = COLORS.gold;
    ctx.shadowBlur = 12;
    ctx.fillStyle = COLORS.gold;
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,224,138,0.55)';
    ctx.stroke();
  }
}

export function drawCampaignMap(ctx, progress, ui, buttons, now) {
  drawBackdrop(ctx, now);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.save();
  ctx.shadowColor = 'rgba(255,183,64,0.7)';
  ctx.shadowBlur = 26;
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '900 64px ' + FONT_DISPLAY;
  ctx.fillText('TWIN LANTERNS', VIEW_W / 2, 104);
  ctx.restore();
  ctx.fillStyle = '#e8defc';
  ctx.font = '800 25px ' + FONT_BODY;
  ctx.fillText('Spot the difference · six places, two lantern-lit views each', VIEW_W / 2, 138);
  // winding lantern trail behind the cards
  const cardW = 388;
  const cardH = 226;
  const gapX = 24;
  const startX = (VIEW_W - (cardW * 3 + gapX * 2)) / 2;
  const rowsY = [162, 406];
  const centers = SCENES.map((scene, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const orderCol = col;
    return {
      x: startX + orderCol * (cardW + gapX) + cardW / 2,
      y: rowsY[row] + cardH / 2,
      cardX: startX + orderCol * (cardW + gapX),
      cardY: rowsY[row],
    };
  });
  ctx.save();
  ctx.strokeStyle = 'rgba(255,201,77,0.55)';
  ctx.lineWidth = 4;
  ctx.setLineDash([2, 14]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  centers.forEach((c, i) => {
    if (i === 0) ctx.moveTo(c.x, c.y);
    else {
      const prev = centers[i - 1];
      ctx.quadraticCurveTo((prev.x + c.x) / 2, (prev.y + c.y) / 2 + (i % 2 ? 60 : -60), c.x, c.y);
    }
  });
  ctx.stroke();
  ctx.restore();
  SCENES.forEach((scene, i) => {
    const { cardX, cardY } = centers[i];
    const unlocked = isSceneUnlocked(progress, i);
    const cleared = progress.cleared[i];
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 7;
    roundRectPath(ctx, cardX, cardY, cardW, cardH, 20);
    ctx.fillStyle = '#241743';
    ctx.fill();
    ctx.restore();
    roundRectPath(ctx, cardX, cardY, cardW, cardH, 20);
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = unlocked ? scene.accent : '#4a4368';
    ctx.stroke();
    // mini preview painted by the scene's own painter
    ctx.save();
    roundRectPath(ctx, cardX + 10, cardY + 10, cardW - 20, 126, 14);
    ctx.clip();
    ctx.drawImage(scenePreviewCanvas(scene, cardW - 20, 126), cardX + 10, cardY + 10);
    if (!unlocked) {
      ctx.fillStyle = 'rgba(18,12,40,0.62)';
      ctx.fillRect(cardX + 10, cardY + 10, cardW - 20, 126);
    }
    ctx.restore();
    // scene number medallion
    ctx.beginPath();
    ctx.arc(cardX + 36, cardY + 36, 21, 0, Math.PI * 2);
    ctx.fillStyle = unlocked ? scene.accent : '#4a4368';
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#fff3d6';
    ctx.stroke();
    ctx.fillStyle = '#241743';
    ctx.font = '900 24px ' + FONT_DISPLAY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), cardX + 36, cardY + 37);
    if (!unlocked) {
      // padlock
      const lx = cardX + cardW / 2;
      const ly = cardY + 72;
      ctx.strokeStyle = '#ffe08a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(lx, ly - 8, 15, Math.PI, 0);
      ctx.stroke();
      roundRectPath(ctx, lx - 21, ly - 8, 42, 34, 8);
      ctx.fillStyle = '#ffc94d';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(lx, ly + 7, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#241743';
      ctx.fill();
      ctx.fillRect(lx - 2.4, ly + 7, 4.8, 10);
    }
    // name, stats, stars
    ctx.textAlign = 'left';
    ctx.fillStyle = unlocked ? '#fff3d6' : '#9a8fc4';
    ctx.font = '900 25px ' + FONT_DISPLAY;
    ctx.fillText(scene.name, cardX + 18, cardY + 166);
    ctx.font = '800 20px ' + FONT_BODY;
    ctx.fillStyle = unlocked ? scene.accent : '#6f6796';
    ctx.fillText(
      scene.differenceCount + ' diffs · ' + formatClock(scene.timeLimit) + ' · ' + scene.difficulty,
      cardX + 18, cardY + 196,
    );
    for (let s = 0; s < 3; s++) {
      drawStarIcon(ctx, cardX + cardW - 88 + s * 30, cardY + 188, 12.5, progress.stars[i] > s);
    }
    if (cleared) {
      ctx.font = '900 16px ' + FONT_DISPLAY;
      const chipW = ctx.measureText('REMIX READY').width + 24;
      roundRectPath(ctx, cardX + cardW - chipW - 16, cardY + 16, chipW, 30, 15);
      ctx.fillStyle = 'rgba(20,82,74,0.92)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = COLORS.teal;
      ctx.stroke();
      ctx.fillStyle = '#a8f5ec';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('REMIX READY', cardX + cardW - chipW / 2 - 16, cardY + 32);
      ctx.textBaseline = 'alphabetic';
    }
    if (unlocked) buttons.push({ id: 'scene-' + i, x: cardX, y: cardY, w: cardW, h: cardH });
  });
  // bottom banner: total stars, remix note, sound
  const bannerY = 656;
  roundRectPath(ctx, 40, bannerY, VIEW_W - 80, 104, 22);
  ctx.fillStyle = 'rgba(27,20,48,0.88)';
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();
  drawStarIcon(ctx, 92, bannerY + 38, 20, true);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '900 34px ' + FONT_DISPLAY;
  ctx.fillText(totalStars(progress) + ' / 18 STARS', 126, bannerY + 50);
  ctx.fillStyle = '#e8defc';
  ctx.font = '800 22px ' + FONT_BODY;
  ctx.fillText('Clear a scene to unlock REMIX — same place, a fresh set of differences every run.', 64, bannerY + 86);
  drawButton(ctx, buttons, 'sound', VIEW_W - 252, bannerY + 24, 176, 56, ui.muted ? 'SOUND OFF' : 'SOUND ON', { fontSize: 21 });
}

function dimBackground(ctx) {
  ctx.fillStyle = 'rgba(14,9,34,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function overlayCard(ctx, x, y, w, h, accent) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 12;
  roundRectPath(ctx, x, y, w, h, 26);
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#37235f');
  grad.addColorStop(1, '#241743');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
  roundRectPath(ctx, x, y, w, h, 26);
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = accent;
  ctx.stroke();
}

export function drawSceneIntro(ctx, hunt, progress, buttons, now) {
  dimBackground(ctx);
  const scene = hunt.scene;
  const x = 290;
  const y = 128;
  const w = 700;
  const h = 544;
  overlayCard(ctx, x, y, w, h, scene.accent);
  ctx.save();
  roundRectPath(ctx, x + 24, y + 24, w - 48, 212, 16);
  ctx.clip();
  ctx.drawImage(scenePreviewCanvas(scene, w - 48, 212), x + 24, y + 24);
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = '900 44px ' + FONT_DISPLAY;
  ctx.fillText(scene.name.toUpperCase(), VIEW_W / 2, y + 292);
  ctx.fillStyle = '#cfc4ee';
  ctx.font = '700 23px ' + FONT_BODY;
  ctx.fillText(scene.blurb, VIEW_W / 2, y + 330);
  // stat chips
  const chips = [
    scene.differenceCount + ' DIFFERENCES',
    formatClock(scene.timeLimit) + ' ON THE CLOCK',
    scene.difficulty.toUpperCase(),
    hunt.remix ? 'REMIX SET' : '3 HINTS',
  ];
  ctx.font = '900 19px ' + FONT_DISPLAY;
  const chipWidths = chips.map((c) => ctx.measureText(c).width + 28);
  const totalW = chipWidths.reduce((a, b) => a + b, 0) + (chips.length - 1) * 10;
  let chipX = VIEW_W / 2 - totalW / 2;
  chips.forEach((chip, i) => {
    roundRectPath(ctx, chipX, y + 354, chipWidths[i], 46, 23);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = scene.accent;
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.textBaseline = 'middle';
    ctx.fillText(chip, chipX + chipWidths[i] / 2, y + 378);
    chipX += chipWidths[i] + 10;
  });
  ctx.textBaseline = 'alphabetic';
  const best = progress.stars[hunt.sceneIndex];
  if (best > 0) {
    for (let s = 0; s < 3; s++) drawStarIcon(ctx, VIEW_W / 2 - 40 + s * 40, y + 436, 16, best > s);
    ctx.fillStyle = '#cfc4ee';
    ctx.font = '800 20px ' + FONT_BODY;
    ctx.fillText('Best score ' + progress.bestScore[hunt.sceneIndex].toLocaleString('en-US'), VIEW_W / 2 + 120, y + 444);
  } else {
    ctx.fillStyle = '#cfc4ee';
    ctx.font = '800 21px ' + FONT_BODY;
    ctx.fillText('Click a difference in either picture. Wrong clicks cost 5 seconds!', VIEW_W / 2, y + 442);
  }
  drawButton(ctx, buttons, 'start-hunt', VIEW_W / 2 - 170, y + 466, 340, 62, '▶  START THE HUNT', {
    fill: '#b56a1c', stroke: COLORS.goldBright, fontSize: 27,
  });
  drawButton(ctx, buttons, 'map', x + 28, y + 466, 120, 62, 'MAP', { fontSize: 23 });
  if (progress.cleared[hunt.sceneIndex]) {
    drawButton(ctx, buttons, 'toggle-remix', x + w - 208, y + 466, 180, 62, hunt.remix ? 'CAMPAIGN' : 'REMIX', {
      fontSize: 23, active: hunt.remix,
    });
  }
}

export function drawPauseOverlay(ctx, hunt, ui, buttons) {
  dimBackground(ctx);
  const x = 440;
  const y = 210;
  const w = 400;
  const h = 380;
  overlayCard(ctx, x, y, w, h, hunt.scene.accent);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = '900 48px ' + FONT_DISPLAY;
  ctx.fillText('PAUSED', VIEW_W / 2, y + 76);
  ctx.fillStyle = '#cfc4ee';
  ctx.font = '800 22px ' + FONT_BODY;
  ctx.fillText(hunt.scene.name + ' · ' + formatClock(hunt.timeLeft) + ' left', VIEW_W / 2, y + 114);
  drawButton(ctx, buttons, 'resume', VIEW_W / 2 - 140, y + 142, 280, 58, '▶  RESUME', { fill: '#b56a1c', fontSize: 25 });
  drawButton(ctx, buttons, 'restart', VIEW_W / 2 - 140, y + 216, 280, 58, 'RESTART SCENE', { fontSize: 23 });
  drawButton(ctx, buttons, 'sound', VIEW_W / 2 - 140, y + 290, 132, 58, ui.muted ? 'MUTED' : 'SOUND', { fontSize: 21 });
  drawButton(ctx, buttons, 'map', VIEW_W / 2 + 8, y + 290, 132, 58, 'MAP', { fontSize: 23 });
}

export function drawWinOverlay(ctx, hunt, result, buttons, now, overlaySince) {
  dimBackground(ctx);
  const x = 340;
  const y = 150;
  const w = 600;
  const h = 500;
  overlayCard(ctx, x, y, w, h, COLORS.gold);
  ctx.textAlign = 'center';
  ctx.save();
  ctx.shadowColor = 'rgba(255,201,77,0.8)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '900 54px ' + FONT_DISPLAY;
  ctx.fillText('ALL FOUND!', VIEW_W / 2, y + 78);
  ctx.restore();
  ctx.fillStyle = '#e8defc';
  ctx.font = '800 24px ' + FONT_BODY;
  ctx.fillText(hunt.scene.name + (hunt.remix ? ' · Remix' : '') + ' complete', VIEW_W / 2, y + 116);
  // stars animate in one by one
  for (let s = 0; s < 3; s++) {
    const appearAt = overlaySince + 350 + s * 380;
    const t = Math.max(0, Math.min(1, (now - appearAt) / 320));
    const scale = t <= 0 ? 0.01 : 0.6 + Math.sin(t * Math.PI * 0.5) * 0.55;
    drawStarIcon(ctx, VIEW_W / 2 - 92 + s * 92, y + 196, 42 * scale, result.stars > s && t > 0);
  }
  const stats = [
    ['SCORE', result.score.toLocaleString('en-US')],
    ['TIME LEFT', formatClock(result.timeLeft)],
    ['ACCURACY', Math.round(result.accuracy * 100) + '%'],
    ['BEST STREAK', 'x' + result.bestStreak],
  ];
  stats.forEach(([label, value], i) => {
    const sx = x + 60 + (i % 2) * 260;
    const sy = y + 262 + Math.floor(i / 2) * 84;
    roundRectPath(ctx, sx, sy, 220, 68, 16);
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.fill();
    ctx.fillStyle = '#9a8fc4';
    ctx.font = '900 17px ' + FONT_DISPLAY;
    ctx.fillText(label, sx + 110, sy + 24);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '900 32px ' + FONT_DISPLAY;
    ctx.fillText(value, sx + 110, sy + 56);
  });
  const hasNext = hunt.sceneIndex < SCENES.length - 1;
  if (hasNext) {
    drawButton(ctx, buttons, 'next-scene', x + 40, y + 432, 240, 58, 'NEXT SCENE ▶', { fill: '#b56a1c', fontSize: 24 });
    drawButton(ctx, buttons, 'replay-remix', x + 300, y + 432, 170, 58, 'REMIX', { fontSize: 23 });
    drawButton(ctx, buttons, 'map', x + 486, y + 432, 104, 58, 'MAP', { fontSize: 23 });
  } else {
    drawButton(ctx, buttons, 'replay-remix', x + 60, y + 432, 220, 58, 'REMIX AGAIN', { fill: '#b56a1c', fontSize: 24 });
    drawButton(ctx, buttons, 'map', x + 320, y + 432, 220, 58, 'CAMPAIGN MAP', { fontSize: 23 });
  }
}

export function drawTimeUpOverlay(ctx, hunt, result, buttons) {
  dimBackground(ctx);
  const x = 360;
  const y = 190;
  const w = 560;
  const h = 420;
  overlayCard(ctx, x, y, w, h, COLORS.coral);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb3a0';
  ctx.font = '900 54px ' + FONT_DISPLAY;
  ctx.fillText("TIME'S UP!", VIEW_W / 2, y + 80);
  ctx.fillStyle = '#e8defc';
  ctx.font = '800 26px ' + FONT_BODY;
  ctx.fillText(
    'You found ' + result.found + ' of ' + result.total + ' in ' + hunt.scene.name + '.',
    VIEW_W / 2, y + 128,
  );
  ctx.fillStyle = '#cfc4ee';
  ctx.font = '700 22px ' + FONT_BODY;
  ctx.fillText('The dashed rings show what was hiding.', VIEW_W / 2, y + 166);
  ctx.fillText('Score ' + result.score.toLocaleString('en-US') + ' · Accuracy ' + Math.round(result.accuracy * 100) + '%', VIEW_W / 2, y + 204);
  drawButton(ctx, buttons, 'retry', x + 50, y + 250, 220, 60, 'TRY AGAIN', { fill: '#b56a1c', fontSize: 25 });
  drawButton(ctx, buttons, 'map', x + 290, y + 250, 220, 60, 'CAMPAIGN MAP', { fontSize: 23 });
  ctx.fillStyle = '#9a8fc4';
  ctx.font = '700 19px ' + FONT_BODY;
  ctx.fillText('Tip: hold Shift for the mirrored loupe, H for a hint.', VIEW_W / 2, y + 360);
}
