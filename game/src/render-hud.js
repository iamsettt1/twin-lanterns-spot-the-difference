// Hunt HUD: huge remaining counter, draining timer bar, streak flame,
// found pips, toast label and the hint / loupe / pause buttons.
// Everything key is large enough to read at thumbnail size.
import {
  VIEW_W, COLORS, FONT_DISPLAY, FONT_BODY, formatClock, LOW_TIME_SECONDS,
} from './config.js';
import { remainingCount } from './game-state.js';
import { roundRectPath } from './drawing-helpers.js';

export function drawButton(ctx, buttons, id, x, y, w, h, label, options = {}) {
  const { fill = '#37235f', stroke = COLORS.gold, text = '#fff3d6', fontSize = 21, disabled = false, active = false } = options;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = disabled ? '#2c2745' : (active ? '#8a5a1c' : fill);
  ctx.fill();
  ctx.restore();
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.lineWidth = active ? 3.6 : 2.6;
  ctx.strokeStyle = disabled ? '#554e78' : stroke;
  ctx.stroke();
  ctx.fillStyle = disabled ? '#8a84ad' : text;
  ctx.font = '900 ' + fontSize + 'px ' + FONT_DISPLAY;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  if (!disabled) buttons.push({ id, x, y, w, h });
  return { x, y, w, h };
}

function drawFlame(ctx, x, y, scale, now) {
  const flicker = 1 + Math.sin(now / 130) * 0.08;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * flicker, scale);
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.bezierCurveTo(11, -6, 13, 4, 8, 13);
  ctx.bezierCurveTo(4, 20, -4, 20, -8, 13);
  ctx.bezierCurveTo(-13, 4, -9, -7, 0, -20);
  ctx.fillStyle = '#ff7a2a';
  ctx.shadowColor = '#ff9a4d';
  ctx.shadowBlur = 14;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -7);
  ctx.bezierCurveTo(6, 1, 7, 8, 4, 13);
  ctx.bezierCurveTo(1, 17, -3, 16, -5, 12);
  ctx.bezierCurveTo(-7, 6, -4, -1, 0, -7);
  ctx.fillStyle = '#ffd76a';
  ctx.fill();
  ctx.restore();
}

export function drawHuntHud(ctx, hunt, ui, buttons, now) {
  const left = remainingCount(hunt);
  const total = hunt.differences.length;
  const found = total - left;
  // top bar backdrop
  const barGrad = ctx.createLinearGradient(0, 0, 0, 124);
  barGrad.addColorStop(0, '#2c1a56');
  barGrad.addColorStop(1, '#1e123f');
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, 0, VIEW_W, 124);
  ctx.fillStyle = hunt.scene.accent;
  ctx.fillRect(0, 121, VIEW_W, 3);
  // scene name + difficulty + found count (left)
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#fff3d6';
  let titleSize = 34;
  ctx.font = '900 ' + titleSize + 'px ' + FONT_DISPLAY;
  while (ctx.measureText(hunt.scene.name.toUpperCase()).width > 452 && titleSize > 22) {
    titleSize -= 2;
    ctx.font = '900 ' + titleSize + 'px ' + FONT_DISPLAY;
  }
  ctx.fillText(hunt.scene.name.toUpperCase(), 26, 48);
  ctx.font = '800 21px ' + FONT_BODY;
  ctx.fillStyle = hunt.scene.accent;
  const modeText = (hunt.remix ? 'REMIX · ' : '') + hunt.scene.difficulty.toUpperCase();
  ctx.fillText(modeText, 28, 80);
  ctx.fillStyle = '#cfc4ee';
  ctx.fillText('Found ' + found + ' / ' + total, 28 + ctx.measureText(modeText).width + 26, 80);
  // center: HUGE remaining counter pill
  const counterText = left + ' LEFT';
  ctx.font = '900 58px ' + FONT_DISPLAY;
  const counterW = ctx.measureText(counterText).width + 74;
  const counterX = VIEW_W / 2 - counterW / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(255,201,77,0.65)';
  ctx.shadowBlur = 24;
  roundRectPath(ctx, counterX, 16, counterW, 76, 38);
  const pillGrad = ctx.createLinearGradient(0, 16, 0, 92);
  pillGrad.addColorStop(0, '#ffd76a');
  pillGrad.addColorStop(1, '#ff9a3d');
  ctx.fillStyle = pillGrad;
  ctx.fill();
  ctx.restore();
  roundRectPath(ctx, counterX, 16, counterW, 76, 38);
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = '#fff3d6';
  ctx.stroke();
  ctx.fillStyle = '#3a1e08';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(counterText, VIEW_W / 2, 56);
  // right: timer, score, streak
  const lowTime = hunt.timeLeft <= LOW_TIME_SECONDS && hunt.status === 'hunting';
  ctx.textAlign = 'right';
  ctx.fillStyle = lowTime ? '#ff6b5e' : '#ffffff';
  ctx.font = '900 50px ' + FONT_DISPLAY;
  ctx.fillText(formatClock(hunt.timeLeft), VIEW_W - 26, 52);
  ctx.font = '800 22px ' + FONT_BODY;
  ctx.fillStyle = '#ffe08a';
  ctx.fillText('SCORE ' + hunt.score.toLocaleString('en-US'), VIEW_W - 26, 84);
  if (hunt.streak >= 2) {
    const streakText = 'x' + hunt.streak + ' STREAK';
    ctx.font = '900 24px ' + FONT_DISPLAY;
    const streakW = ctx.measureText(streakText).width;
    drawFlame(ctx, VIEW_W - 42 - streakW - 210, 66, 1.05, now);
    ctx.fillStyle = '#ffb35c';
    ctx.textAlign = 'left';
    ctx.fillText(streakText, VIEW_W - 26 - streakW - 196, 76);
  }
  drawTimerBar(ctx, hunt, now);
  drawBottomBar(ctx, hunt, ui, buttons, now);
  drawToast(ctx, hunt, now);
  if (lowTime) drawLowTimeVignette(ctx, now);
}

function drawTimerBar(ctx, hunt, now) {
  const x = 18;
  const y = 127;
  const w = VIEW_W - 36;
  const h = 8;
  const frac = Math.max(0, Math.min(1, hunt.timeLeft / hunt.timeLimit));
  roundRectPath(ctx, x, y, w, h, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  let color = '#2ecc71';
  if (frac < 0.42) color = '#ffb340';
  if (frac < 0.2) color = '#ff4757';
  const pulse = hunt.timeLeft <= LOW_TIME_SECONDS ? 0.75 + Math.sin(now / 140) * 0.25 : 1;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  roundRectPath(ctx, x, y, Math.max(h, w * frac), h, 6);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawBottomBar(ctx, hunt, ui, buttons, now) {
  const y = 712;
  ctx.fillStyle = 'rgba(30,18,63,0.92)';
  ctx.fillRect(0, 704, VIEW_W, 96);
  ctx.fillStyle = hunt.scene.accent;
  ctx.fillRect(0, 704, VIEW_W, 3);
  // found pips
  const total = hunt.differences.length;
  const found = hunt.foundIds.size;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '900 20px ' + FONT_DISPLAY;
  ctx.fillStyle = '#cfc4ee';
  ctx.fillText('FOUND', 26, y + 18);
  for (let i = 0; i < total; i++) {
    const px = 30 + i * 27;
    const py = y + 48;
    ctx.beginPath();
    ctx.arc(px, py, 10.5, 0, Math.PI * 2);
    if (i < found) {
      ctx.fillStyle = '#2ecc71';
      ctx.shadowColor = '#2ecc71';
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.moveTo(px - 4.5, py);
      ctx.lineTo(px - 1.2, py + 3.6);
      ctx.lineTo(px + 5, py - 4);
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = 'rgba(255,224,138,0.65)';
      ctx.stroke();
    }
  }
  // controls reminder under the pips when the scene is small
  ctx.font = '700 17px ' + FONT_BODY;
  ctx.fillStyle = '#9a8fc4';
  ctx.fillText('Click either picture · H hint · M loupe · P pause', 26, y + 76);
  // action buttons (right)
  const bh = 54;
  const by = y + 14;
  let bx = VIEW_W - 26;
  const specs = [
    { id: 'sound', label: ui.muted ? 'SOUND OFF' : 'SOUND ON', w: 148 },
    { id: 'map', label: 'MAP', w: 92 },
    { id: 'pause', label: '❚❚ PAUSE', w: 128 },
    { id: 'loupe', label: 'LOUPE', w: 116, active: ui.loupeOn },
    {
      id: 'hint',
      label: 'HINT ×' + hunt.hintsLeft,
      w: 138,
      disabled: hunt.hintsLeft <= 0,
      fill: '#14524a',
      stroke: COLORS.teal,
    },
  ];
  for (const spec of specs) {
    bx -= spec.w;
    drawButton(ctx, buttons, spec.id, bx, by, spec.w, bh, spec.label, spec);
    bx -= 12;
  }
}

function drawToast(ctx, hunt, now) {
  if (!hunt.toast || now > hunt.toastUntil) return;
  const remaining = hunt.toastUntil - now;
  const alpha = remaining < 350 ? remaining / 350 : 1;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '900 29px ' + FONT_DISPLAY;
  const textW = ctx.measureText(hunt.toast).width;
  const w = textW + 64;
  const x = VIEW_W / 2 - w / 2;
  const y = 648;
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  roundRectPath(ctx, x, y, w, 52, 26);
  ctx.fillStyle = 'rgba(27,20,48,0.92)';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(hunt.toast, VIEW_W / 2, y + 27);
  ctx.restore();
}

function drawLowTimeVignette(ctx, now) {
  const strength = 0.32 + Math.sin(now / 180) * 0.14;
  const grad = ctx.createRadialGradient(VIEW_W / 2, 420, 380, VIEW_W / 2, 420, 820);
  grad.addColorStop(0, 'rgba(255,40,40,0)');
  grad.addColorStop(1, 'rgba(255,40,40,' + strength + ')');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, 800);
}
