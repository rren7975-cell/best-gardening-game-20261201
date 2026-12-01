// Mouse and keyboard input. Hit regions are computed in one place
// (layout.js's twin, regions.js) so clicks and drawing always agree.
import { GARDEN_X, GARDEN_Y, PLOT_W, PLOT_H, BED_GAP_Y, PLOTS_PER_BED } from './config.js';

export function plotAt(x, y) {
  for (let b = 0; b < 4; b += 1) {
    for (let p = 0; p < PLOTS_PER_BED; p += 1) {
      const r = plotRect(b, p);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return { bed: b, plot: p };
    }
  }
  return null;
}

// Plot rectangles, shared by the renderer and the click handler.
export function plotRect(bed, plot) {
  const col = plot % 3;
  const row = Math.floor(plot / 3);
  return {
    x: GARDEN_X + col * (PLOT_W + 12),
    y: GARDEN_Y + bed * (PLOT_H * 2 + BED_GAP_Y) + row * (PLOT_H + 6),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function gardenHeight() {
  return 4 * (PLOT_H * 2 + BED_GAP_Y);
}

// The seed panel on the left: one row per crop.
export function seedRowRect(i) {
  return { x: 16, y: 118 + i * 52, w: 252, h: 48 };
}

// The toolbelt along the bottom.
export function toolRect(i) {
  return { x: 300 + i * 118, y: 660, w: 110, h: 48 };
}

export const END_DAY_RECT = { x: 1080, y: 652, w: 184, h: 56 };
export const SELL_RECT = { x: 1016, y: 292, w: 248, h: 40 };
export const SHOP_RECT = { x: 1062, y: 552, w: 120, h: 36 };
export const SOUND_RECT = { x: 1224, y: 16, w: 40, h: 40 };
export const HELP_RECT = { x: 1176, y: 16, w: 40, h: 40 };

export function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}
