// Hint region glow and the mirrored 2x loupe: hold Shift or toggle M
// and the lens follows on one panel while its twin mirrors the exact
// same spot on the other, so detail can be compared directly.
import { COLORS, PANEL_W, PANEL_H, panelRect } from './config.js';
import { drawDashedRing } from './markers-and-particles.js';

// Stage 1: a soft glowing quadrant around the hinted difference.
export function drawHintRegion(ctx, hunt, now) {
  if (!hunt.hintTargetId || hunt.hintStage < 1) return;
  const target = hunt.differences.find((d) => d.id === hunt.hintTargetId);
  if (!target || hunt.foundIds.has(target.id)) return;
  for (const side of [0, 1]) {
    const rect = panelRect(side);
    const cx = rect.x + target.x * PANEL_W;
    const cy = rect.y + target.y * PANEL_H;
    const regionW = PANEL_W * 0.42;
    const regionH = PANEL_H * 0.42;
    const rx = Math.max(rect.x + 6, Math.min(rect.x + PANEL_W - regionW - 6, cx - regionW / 2));
    const ry = Math.max(rect.y + 6, Math.min(rect.y + PANEL_H - regionH - 6, cy - regionH / 2));
    const pulse = 0.16 + Math.sin(now / 340) * 0.06;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rx, ry, regionW, regionH, 22);
    ctx.fillStyle = 'rgba(47,212,196,' + pulse + ')';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.setLineDash([16, 10]);
    ctx.lineDashOffset = -now / 36;
    ctx.strokeStyle = 'rgba(127,240,228,0.95)';
    ctx.shadowColor = COLORS.teal;
    ctx.shadowBlur = 16;
    ctx.stroke();
    ctx.restore();
    if (hunt.hintStage >= 2) {
      drawDashedRing(ctx, cx, cy, target.r + 16, now, COLORS.teal);
    }
  }
}

export const LOUPE_RADIUS = 92;
export const LOUPE_ZOOM = 2.1;

// Draw the lens on both panels. panelCanvases are the cached base
// renders of each panel (without markers), so the lens magnifies the
// artwork itself; found rings stay visible outside the lens rim.
export function drawMirroredLoupe(ctx, pointer, panelCanvases) {
  if (!pointer || !pointer.inside) return;
  for (const side of [0, 1]) {
    const rect = panelRect(side);
    const cx = rect.x + pointer.u * PANEL_W;
    const cy = rect.y + pointer.v * PANEL_H;
    const source = panelCanvases[side];
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, LOUPE_RADIUS, 0, Math.PI * 2);
    ctx.clip();
    if (source) {
      const srcHalfW = LOUPE_RADIUS / LOUPE_ZOOM;
      const srcHalfH = LOUPE_RADIUS / LOUPE_ZOOM;
      ctx.drawImage(
        source,
        pointer.u * PANEL_W - srcHalfW, pointer.v * PANEL_H - srcHalfH,
        srcHalfW * 2, srcHalfH * 2,
        cx - LOUPE_RADIUS, cy - LOUPE_RADIUS,
        LOUPE_RADIUS * 2, LOUPE_RADIUS * 2,
      );
    }
    // glass sheen
    const sheen = ctx.createRadialGradient(cx - 34, cy - 40, 6, cx, cy, LOUPE_RADIUS);
    sheen.addColorStop(0, 'rgba(255,255,255,0.28)');
    sheen.addColorStop(0.45, 'rgba(255,255,255,0.05)');
    sheen.addColorStop(1, 'rgba(10,20,50,0.18)');
    ctx.fillStyle = sheen;
    ctx.fillRect(cx - LOUPE_RADIUS, cy - LOUPE_RADIUS, LOUPE_RADIUS * 2, LOUPE_RADIUS * 2);
    ctx.restore();
    // brass rim + handle nub + center crosshair
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, LOUPE_RADIUS, 0, Math.PI * 2);
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#c98d3d';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, LOUPE_RADIUS - 5, 0, Math.PI * 2);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#ffe08a';
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy);
    ctx.lineTo(cx + 13, cy);
    ctx.moveTo(cx, cy - 13);
    ctx.lineTo(cx, cy + 13);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.coral;
    ctx.fill();
    ctx.restore();
  }
}

// Soft mirrored reticle rings that follow the pointer on both panels.
export function drawMirroredReticle(ctx, pointer, now) {
  if (!pointer || !pointer.inside) return;
  for (const side of [0, 1]) {
    const rect = panelRect(side);
    const cx = rect.x + pointer.u * PANEL_W;
    const cy = rect.y + pointer.v * PANEL_H;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 21 + Math.sin(now / 300) * 2, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = side === pointer.side ? 'rgba(255,255,255,0.95)' : 'rgba(255,224,138,0.8)';
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
  }
}
