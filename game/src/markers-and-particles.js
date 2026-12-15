// Found rings with check badges, wrong-click X marks, particle bursts
// and floating score text — the satisfying feedback layer.
import { COLORS } from './config.js';

export function createEffectsLayer() {
  return {
    particles: [],
    floaters: [],
    wrongMarks: [],
    foundPops: new Map(), // difference id -> pop start time
  };
}

export function spawnFoundBurst(effects, x, y, now) {
  const colors = [COLORS.gold, COLORS.goldBright, COLORS.teal, COLORS.rose, '#ffffff'];
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 60 + Math.random() * 190;
    effects.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 70,
      born: now,
      life: 620 + Math.random() * 420,
      size: 2.4 + Math.random() * 3.6,
      color: colors[i % colors.length],
      star: i % 5 === 0,
    });
  }
}

export function spawnFloater(effects, x, y, text, color, now, size = 26) {
  effects.floaters.push({ x, y, text, color, born: now, life: 1400, size });
}

export function spawnWrongMark(effects, x, y, now) {
  effects.wrongMarks.push({ x, y, born: now, life: 650 });
}

export function updateEffects(effects, now, dtSeconds) {
  for (const particle of effects.particles) {
    particle.x += particle.vx * dtSeconds;
    particle.y += particle.vy * dtSeconds;
    particle.vy += 340 * dtSeconds;
    particle.vx *= 0.985;
  }
  effects.particles = effects.particles.filter((p) => now - p.born < p.life);
  effects.floaters = effects.floaters.filter((f) => now - f.born < f.life);
  effects.wrongMarks = effects.wrongMarks.filter((w) => now - w.born < w.life);
}

function drawMiniStar(ctx, x, y, r, color) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

// Glowing ring + check badge on a found difference. popT 0..1 animates
// the overshoot when the find is fresh; settled rings gently pulse.
export function drawFoundRing(ctx, x, y, radius, now, popStart) {
  const age = popStart ? now - popStart : 9999;
  const pop = age < 380 ? 1 + Math.sin((age / 380) * Math.PI) * 0.45 : 1;
  const pulse = 1 + Math.sin(now / 420 + x * 0.01) * 0.045;
  const r = radius * pop * pulse;
  ctx.save();
  ctx.shadowColor = COLORS.gold;
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = 5.5;
  ctx.strokeStyle = COLORS.goldBright;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.restore();
  // check badge at the ring's upper right
  const bx = x + r * 0.72;
  const by = y - r * 0.72;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.arc(bx, by, 13.5, 0, Math.PI * 2);
  ctx.fillStyle = '#2ecc71';
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(bx - 6, by + 0.5);
  ctx.lineTo(bx - 1.6, by + 5);
  ctx.lineTo(bx + 6.5, by - 5.5);
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
}

// Dashed ring used by the second hint stage and the time-up reveal.
export function drawDashedRing(ctx, x, y, radius, now, color = COLORS.teal) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(x, y, radius * (1 + Math.sin(now / 260) * 0.06), 0, Math.PI * 2);
  ctx.lineWidth = 4.5;
  ctx.setLineDash([13, 9]);
  ctx.lineDashOffset = -now / 28;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.restore();
}

export function drawEffects(ctx, effects, now) {
  for (const particle of effects.particles) {
    const t = (now - particle.born) / particle.life;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - t);
    if (particle.star) drawMiniStar(ctx, particle.x, particle.y, particle.size * 1.7, particle.color);
    else {
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fillStyle = particle.color;
      ctx.fill();
    }
    ctx.restore();
  }
  for (const mark of effects.wrongMarks) {
    const t = (now - mark.born) / mark.life;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - t * t);
    ctx.shadowColor = COLORS.coral;
    ctx.shadowBlur = 12;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.strokeStyle = COLORS.coral;
    const s = 17 * (1 + t * 0.3);
    ctx.beginPath();
    ctx.moveTo(mark.x - s, mark.y - s);
    ctx.lineTo(mark.x + s, mark.y + s);
    ctx.moveTo(mark.x + s, mark.y - s);
    ctx.lineTo(mark.x - s, mark.y + s);
    ctx.stroke();
    ctx.restore();
  }
  for (const floater of effects.floaters) {
    const t = (now - floater.born) / floater.life;
    const y = floater.y - t * 56;
    ctx.save();
    ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    ctx.font = '900 ' + floater.size + 'px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(27,20,48,0.9)';
    ctx.strokeText(floater.text, floater.x, y);
    ctx.fillStyle = floater.color;
    ctx.fillText(floater.text, floater.x, y);
    ctx.restore();
  }
}
