// Twin Lanterns — layout, palette and tuning constants for the whole game.
export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANEL_W = 600;
export const PANEL_H = 556;
export const PANEL_Y = 138;
export const PANEL_LEFT_X = 18;
export const PANEL_RIGHT_X = 662;
export const HUD_H = 124;
export const BOTTOM_Y = 706;

export const COLORS = {
  ink: '#1b1430',
  deepPlum: '#241743',
  plum: '#37235f',
  gold: '#ffc94d',
  goldBright: '#ffe08a',
  cream: '#fff3d6',
  coral: '#ff6b5e',
  teal: '#2fd4c4',
  mint: '#7fe8a8',
  rose: '#ff8fb2',
  sky: '#8fd8ff',
};

export const FONT_DISPLAY = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
export const FONT_BODY = '"Segoe UI", "Trebuchet MS", Verdana, sans-serif';

export const SCORE_PER_FIND = 100;
export const TIME_BONUS_PER_FIND = 2;
export const WRONG_CLICK_PENALTY_SECONDS = 5;
export const HINTS_PER_SCENE = 3;
export const HINT_SCORE_COST = 150;
export const LOW_TIME_SECONDS = 15;

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m + ':' + String(r).padStart(2, '0');
}

export function panelRect(side) {
  return { x: side === 0 ? PANEL_LEFT_X : PANEL_RIGHT_X, y: PANEL_Y, w: PANEL_W, h: PANEL_H };
}
