// Panel rendering: each scene's base art is painted once into an
// offscreen canvas per variant (left = original, right = mutated),
// then composited with frames, found rings and the center spine.
import { PANEL_W, PANEL_H, PANEL_Y, COLORS, panelRect } from './config.js';
import { mutationSetFor } from './differences.js';
import { drawFoundRing, drawDashedRing } from './markers-and-particles.js';
import { roundRectPath } from './drawing-helpers.js';

const panelCache = new Map();

export function clearPanelCache() {
  panelCache.clear();
}

function renderBasePanel(scene, mutations, cacheKey) {
  const cached = panelCache.get(cacheKey);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = PANEL_W;
  canvas.height = PANEL_H;
  const ctx = canvas.getContext('2d');
  scene.paint(ctx, 0, 0, PANEL_W, PANEL_H, mutations);
  panelCache.set(cacheKey, canvas);
  return canvas;
}

// Returns [leftCanvas, rightCanvas] for the current hunt so the loupe
// can magnify the same base art.
export function basePanelCanvases(hunt) {
  const keyBase = hunt.scene.id + '|' + hunt.differences.map((d) => d.id).join(',');
  return [
    renderBasePanel(hunt.scene, new Set(), keyBase + '|left'),
    renderBasePanel(hunt.scene, mutationSetFor(hunt.differences), keyBase + '|right'),
  ];
}

// Small scene preview for map cards and the intro, painted by the
// same scene painter at card size (cached per scene).
export function scenePreviewCanvas(scene, w, h) {
  const key = 'preview|' + scene.id + '|' + w + 'x' + h;
  const cached = panelCache.get(key);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  // paint at panel aspect and center-crop, so previews keep the
  // scene's proportions instead of squashing it into the card
  const paintH = Math.round(w * PANEL_H / PANEL_W);
  scene.paint(ctx, 0, Math.round((h - paintH) / 2), w, paintH, new Set());
  panelCache.set(key, canvas);
  return canvas;
}

function drawPanelFrame(ctx, rect, label, accent) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  roundRectPath(ctx, rect.x - 5, rect.y - 5, rect.w + 10, rect.h + 10, 20);
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#1b1430';
  ctx.stroke();
  ctx.restore();
  roundRectPath(ctx, rect.x - 5, rect.y - 5, rect.w + 10, rect.h + 10, 20);
  ctx.lineWidth = 3;
  ctx.strokeStyle = accent;
  ctx.stroke();
  // corner label chip: ORIGINAL / TWIN
  ctx.save();
  ctx.font = '900 17px "Trebuchet MS", Verdana, sans-serif';
  const labelW = ctx.measureText(label).width + 30;
  roundRectPath(ctx, rect.x + 12, rect.y + 12, labelW, 32, 16);
  ctx.fillStyle = 'rgba(27,20,48,0.82)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = accent;
  ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + 12 + labelW / 2, rect.y + 29);
  ctx.restore();
}

export function drawTwinPanels(ctx, hunt, effects, now, revealRemaining) {
  const canvases = basePanelCanvases(hunt);
  const labels = ['ORIGINAL', 'TWIN'];
  for (const side of [0, 1]) {
    const rect = panelRect(side);
    ctx.save();
    roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 16);
    ctx.clip();
    ctx.drawImage(canvases[side], rect.x, rect.y);
    ctx.restore();
    drawPanelFrame(ctx, rect, labels[side], hunt.scene.accent);
  }
  // found rings on BOTH panels, in find order
  for (const id of hunt.foundOrder) {
    const d = hunt.differences.find((item) => item.id === id);
    if (!d) continue;
    for (const side of [0, 1]) {
      const rect = panelRect(side);
      drawFoundRing(
        ctx,
        rect.x + d.x * PANEL_W,
        rect.y + d.y * PANEL_H,
        Math.max(30, d.r - 2),
        now,
        effects.foundPops.get(id),
      );
    }
  }
  // time-up reveal: dashed coral rings on what was missed
  if (revealRemaining) {
    for (const d of hunt.differences) {
      if (hunt.foundIds.has(d.id)) continue;
      for (const side of [0, 1]) {
        const rect = panelRect(side);
        drawDashedRing(ctx, rect.x + d.x * PANEL_W, rect.y + d.y * PANEL_H, d.r + 8, now, COLORS.coral);
      }
    }
  }
  drawCenterSpine(ctx, hunt, now);
  return canvases;
}

// The narrow spine between panels carries two hanging lanterns —
// the twin lanterns that light the two views.
function drawCenterSpine(ctx, hunt, now) {
  const cx = 640;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,224,138,0.5)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([3, 9]);
  ctx.beginPath();
  ctx.moveTo(cx, PANEL_Y + 14);
  ctx.lineTo(cx, PANEL_Y + PANEL_H - 14);
  ctx.stroke();
  ctx.setLineDash([]);
  const sway = Math.sin(now / 900) * 3;
  for (const [ly, color] of [[PANEL_Y + 120, '#ffb340'], [PANEL_Y + PANEL_H - 120, '#ff7eb0']]) {
    ctx.beginPath();
    ctx.moveTo(cx, ly - 62);
    ctx.lineTo(cx + sway, ly - 26);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = 'rgba(20,14,40,0.9)';
    ctx.stroke();
    const glow = ctx.createRadialGradient(cx + sway, ly, 2, cx + sway, ly, 44);
    glow.addColorStop(0, color);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx + sway, ly, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.ellipse(cx + sway, ly, 17, 21, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = 'rgba(90,30,20,0.45)';
    for (const f of [-0.5, 0, 0.5]) {
      ctx.beginPath();
      ctx.ellipse(cx + sway, ly, 17 * Math.sqrt(1 - f * f), 21, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#5a2d1a';
    ctx.fillRect(cx + sway - 6, ly - 26, 12, 6);
    ctx.fillRect(cx + sway - 6, ly + 20, 12, 6);
  }
  // VS medallion in the middle
  ctx.beginPath();
  ctx.arc(cx, PANEL_Y + PANEL_H / 2, 27, 0, Math.PI * 2);
  ctx.fillStyle = '#241743';
  ctx.fill();
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = hunt.scene.accent;
  ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.font = '900 21px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VS', cx, PANEL_Y + PANEL_H / 2 + 1);
  ctx.restore();
}
