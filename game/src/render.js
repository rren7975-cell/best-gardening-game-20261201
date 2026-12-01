// All drawing lives here: the garden, the panels, the gardener with the
// watering can, the season calendar, and the title / help / shop overlays.
// It only reads state; it never changes it.
import { VIEW, CROPS, CROP_BY_ID, SEASONS, DAYS_PER_SEASON, TOOLS, SHOP, GARDEN_X, GARDEN_Y } from './config.js';
import { stageOf, inSeason } from './world.js';
import { seasonOf, plantedCount, ripeCount } from './state.js';
import { plotRect, seedRowRect, toolRect, END_DAY_RECT, SELL_RECT, SHOP_RECT, SOUND_RECT, HELP_RECT } from './input.js';
import { marketPrice } from './world.js';

const PANEL = '#fbf3dd';
const PANEL_EDGE = '#b98d4f';
const INK = '#3a2a18';
const SOFT = '#7a6248';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function text(ctx, s, x, y, size, color, weight, align) {
  ctx.fillStyle = color || INK;
  ctx.font = `${weight || '600'} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One crop plant, drawn at (x, y) = soil centre, `size` = full height in px.
export function drawCrop(ctx, crop, stage, x, y, size, now) {
  const sway = Math.sin(now / 900 + x * 0.05) * (stage >= 2 ? 1.5 : 0.8);
  ctx.save();
  ctx.translate(x + sway, y);
  if (stage === 0) {
    // Just sown: two tiny seed leaves poking out of the soil.
    leaf(ctx, -3, -2, size * 0.22, -0.5, crop.sprout);
    leaf(ctx, 3, -2, size * 0.22, 0.5, crop.sprout);
    circle(ctx, 0, 0, 2, '#8a6a45');
  } else if (stage === 1) {
    leaf(ctx, -4, -3, size * 0.4, -0.7, crop.sprout);
    leaf(ctx, 4, -3, size * 0.4, 0.7, crop.sprout);
    leaf(ctx, 0, -6, size * 0.42, 0, crop.leaf);
  } else if (stage === 2) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -size * 0.45);
    ctx.stroke();
    leaf(ctx, -5, -size * 0.28, size * 0.42, -0.9, crop.leaf);
    leaf(ctx, 5, -size * 0.28, size * 0.42, 0.9, crop.leaf);
    leaf(ctx, 0, -size * 0.45, size * 0.4, 0, crop.sprout);
  } else {
    drawRipeCrop(ctx, crop, size);
  }
  ctx.restore();
}

function drawRipeCrop(ctx, crop, size) {
  const s = size;
  if (crop.id === 'sunflower') {
    ctx.strokeStyle = '#3f7d32';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -s * 0.75);
    ctx.stroke();
    leaf(ctx, -6, -s * 0.3, s * 0.4, -0.8, crop.leaf);
    leaf(ctx, 6, -s * 0.3, s * 0.4, 0.8, crop.leaf);
    circle(ctx, 0, -s * 0.82, s * 0.26, crop.ripe);
    circle(ctx, 0, -s * 0.82, s * 0.14, '#7a4a12');
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      circle(ctx, Math.cos(a) * s * 0.26, -s * 0.82 + Math.sin(a) * s * 0.26, s * 0.07, crop.ripe);
    }
  } else if (crop.id === 'pumpkin') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-s * 0.2, -s * 0.25, -s * 0.35, -s * 0.2);
    ctx.stroke();
    leaf(ctx, -s * 0.3, -s * 0.2, s * 0.3, -0.6, crop.leaf);
    circle(ctx, -s * 0.08, -s * 0.12, s * 0.3, crop.ripe);
    circle(ctx, s * 0.14, -s * 0.1, s * 0.22, '#e06a12');
    ctx.strokeStyle = '#b85c10';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-s * 0.08, -s * 0.12, s * 0.3, -1.2, 1.2);
    ctx.stroke();
  } else if (crop.id === 'moonbloom') {
    ctx.strokeStyle = '#5a6fc0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -s * 0.6);
    ctx.stroke();
    leaf(ctx, -4, -s * 0.25, s * 0.35, -0.8, crop.leaf);
    leaf(ctx, 4, -s * 0.25, s * 0.35, 0.8, crop.leaf);
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.fillStyle = crop.ripe;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * s * 0.16, -s * 0.68 + Math.sin(a) * s * 0.16, s * 0.11, s * 0.2, a, 0, Math.PI * 2);
      ctx.fill();
    }
    circle(ctx, 0, -s * 0.68, s * 0.1, '#fff7c0');
  } else if (crop.id === 'tomato') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -s * 0.55);
    ctx.stroke();
    leaf(ctx, -6, -s * 0.3, s * 0.4, -0.9, crop.leaf);
    leaf(ctx, 6, -s * 0.3, s * 0.4, 0.9, crop.leaf);
    circle(ctx, -s * 0.16, -s * 0.5, s * 0.15, crop.ripe);
    circle(ctx, s * 0.16, -s * 0.42, s * 0.15, crop.ripe);
    circle(ctx, 0, -s * 0.62, s * 0.14, '#e8563f');
  } else if (crop.id === 'carrot') {
    leaf(ctx, -5, -s * 0.3, s * 0.5, -0.5, crop.leaf);
    leaf(ctx, 0, -s * 0.38, s * 0.55, 0, crop.leaf);
    leaf(ctx, 5, -s * 0.3, s * 0.5, 0.5, crop.leaf);
    ctx.fillStyle = crop.ripe;
    ctx.beginPath();
    ctx.moveTo(-s * 0.14, -s * 0.05);
    ctx.lineTo(s * 0.14, -s * 0.05);
    ctx.lineTo(0, s * 0.22);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'radish') {
    leaf(ctx, -4, -s * 0.3, s * 0.45, -0.5, crop.leaf);
    leaf(ctx, 4, -s * 0.3, s * 0.45, 0.5, crop.leaf);
    circle(ctx, 0, -s * 0.08, s * 0.17, crop.ripe);
    circle(ctx, 0, -s * 0.08, s * 0.09, '#f27d93');
  } else if (crop.id === 'lettuce') {
    for (let i = 0; i < 5; i += 1) {
      const a = -Math.PI / 2 + (i - 2) * 0.45;
      leaf(ctx, Math.cos(a) * s * 0.1, -s * 0.18 + Math.sin(a) * s * 0.1, s * 0.42, a + Math.PI / 2, i % 2 ? crop.leaf : crop.ripe);
    }
    circle(ctx, 0, -s * 0.15, s * 0.16, '#7ed07e');
  } else if (crop.id === 'strawberry') {
    leaf(ctx, -5, -s * 0.25, s * 0.4, -0.8, crop.leaf);
    leaf(ctx, 5, -s * 0.25, s * 0.4, 0.8, crop.leaf);
    leaf(ctx, 0, -s * 0.35, s * 0.4, 0, crop.leaf);
    circle(ctx, -s * 0.14, -s * 0.12, s * 0.11, crop.ripe);
    circle(ctx, s * 0.14, -s * 0.08, s * 0.11, crop.ripe);
    circle(ctx, 0, -s * 0.22, s * 0.1, '#ff6b7a');
  }
}

// The gardener, standing by a plot, watering can in hand when the can is
// the active tool. `facing` is 1 or -1.
function drawGardener(ctx, x, y, tool, now, watering) {
  const bob = Math.sin(now / 500) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(1.3, 1.3);
  // Straw hat.
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(0, -34, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-9, -44, 18, 10);
  // Head and overalls.
  circle(ctx, 0, -28, 9, '#f2c89b');
  ctx.fillStyle = '#4a7ec2';
  roundRect(ctx, -11, -20, 22, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#4a7ec2';
  ctx.fillRect(-11, -2, 7, 12);
  ctx.fillRect(4, -2, 7, 12);
  // Arm + watering can when the can is in hand.
  if (tool === 'can') {
    ctx.strokeStyle = '#8a8f96';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(10, -14);
    ctx.lineTo(22, -8);
    ctx.stroke();
    ctx.fillStyle = '#7d8a99';
    roundRect(ctx, 18, -16, 20, 14, 4);
    ctx.fill();
    ctx.fillStyle = '#5d6a79';
    ctx.fillRect(36, -12, 12, 4);
    ctx.fillRect(46, -13, 4, 6);
    if (watering) {
      ctx.fillStyle = '#6ec6f2';
      for (let i = 0; i < 4; i += 1) {
        const dy = ((now / 12 + i * 9) % 26);
        circle(ctx, 50 + i * 2, -8 + dy, 2.2, '#6ec6f2');
      }
    }
  } else {
    ctx.strokeStyle = '#f2c89b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(10, -14);
    ctx.lineTo(18, -4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPlot(ctx, G, bed, plotIndex, now, hover) {
  const plot = G.beds[bed].plots[plotIndex];
  const r = plotRect(bed, plotIndex);
  const locked = !G.beds[bed].unlocked;
  if (locked) {
    ctx.fillStyle = '#c9b18a';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.fillStyle = '#8a6a45';
    ctx.font = '700 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Locked — buy in the Shop', r.x + r.w / 2, r.y + r.h / 2);
    return;
  }
  // Soil: darker and richer when wet.
  const wet = plot.moisture / 100;
  const soil = wet > 0.5 ? '#5d3f24' : wet > 0.2 ? '#7a5230' : '#9a744a';
  ctx.fillStyle = soil;
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  ctx.strokeStyle = '#4e3319';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + (r.h / 4) * i);
    ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * i);
    ctx.stroke();
  }
  // Moisture bar along the bottom edge.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(r.x + 6, r.y + r.h - 8, r.w - 12, 4);
  ctx.fillStyle = wet > 0.2 ? '#4aa3e8' : '#e8a34a';
  ctx.fillRect(r.x + 6, r.y + r.h - 8, (r.w - 12) * wet, 4);

  const cx = r.x + r.w / 2;
  const cy = r.y + r.h - 14;
  if (plot.weed) {
    ctx.strokeStyle = '#5c8a3c';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i += 1) {
      const wx = r.x + 30 + i * 70;
      ctx.beginPath();
      ctx.moveTo(wx, r.y + r.h - 10);
      ctx.quadraticCurveTo(wx - 6, r.y + 18, wx - 10, r.y + 8);
      ctx.moveTo(wx, r.y + r.h - 10);
      ctx.quadraticCurveTo(wx + 6, r.y + 20, wx + 10, r.y + 10);
      ctx.stroke();
    }
    text(ctx, 'weeds!', r.x + r.w - 8, r.y + 12, 11, '#d8e8b0', '700', 'right');
  }
  if (plot.crop) {
    const crop = CROP_BY_ID[plot.crop];
    const stage = stageOf(plot);
    drawCrop(ctx, crop, stage, cx, cy, 34, now);
    if (stage === 3) {
      ctx.fillStyle = '#ffe9a8';
      ctx.font = '700 11px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('READY', r.x + 8, r.y + 12);
      // A soft glow so ripe crops catch the eye.
      ctx.strokeStyle = 'rgba(255,233,120,0.7)';
      ctx.lineWidth = 2;
      roundRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 8);
      ctx.stroke();
    } else {
      // Growth progress pips.
      for (let i = 0; i < 3; i += 1) {
        circle(ctx, r.x + 12 + i * 12, r.y + 12, 4, i < Math.floor(plot.growth * 3 + 0.001) ? '#8fd35a' : 'rgba(255,255,255,0.35)');
      }
    }
    if (plot.aphids) {
      circle(ctx, r.x + r.w - 16, r.y + 14, 7, '#2b2b2b');
      circle(ctx, r.x + r.w - 24, r.y + 20, 5, '#2b2b2b');
      text(ctx, 'aphids!', r.x + r.w - 34, r.y + 14, 11, '#ffd2d2', '700', 'right');
    }
    if (!inSeason(crop, seasonOf(G).id)) {
      text(ctx, 'out of season', r.x + r.w - 8, r.y + r.h - 16, 10, '#ffd9a0', '600', 'right');
    }
  }
  if (hover && hover.bed === bed && hover.plot === plotIndex) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 10);
    ctx.stroke();
  }
}

function drawTopBar(ctx, G) {
  const season = seasonOf(G);
  ctx.fillStyle = '#5c7a45';
  ctx.fillRect(0, 0, VIEW.width, 60);
  ctx.fillStyle = '#47603a';
  ctx.fillRect(0, 60, VIEW.width, 4);
  text(ctx, 'Sproutwood Garden', 20, 30, 24, '#fff8e6', '800');
  text(ctx, `${season.name}  ·  Day ${G.day}/${DAYS_PER_SEASON}  ·  Year ${G.year}`, 330, 30, 18, '#fff8e6', '700');
  const weatherIcon = G.weather === 'rain' ? 'Rain' : G.weather === 'cloudy' ? 'Cloudy' : 'Sunny';
  text(ctx, weatherIcon, 640, 30, 16, '#e8f2d8', '600');
  text(ctx, `Coins: ${G.coins}`, 860, 30, 18, '#ffe9a8', '800');
  text(ctx, `Score ${G.score}`, 1000, 30, 16, '#e8f2d8', '700');
  // Sound and help buttons.
  ctx.fillStyle = '#47603a';
  roundRect(ctx, HELP_RECT.x, HELP_RECT.y, HELP_RECT.w, HELP_RECT.h, 8);
  ctx.fill();
  text(ctx, '?', HELP_RECT.x + 20, HELP_RECT.y + 21, 20, '#fff', '800', 'center');
  ctx.fillStyle = '#47603a';
  roundRect(ctx, SOUND_RECT.x, SOUND_RECT.y, SOUND_RECT.w, SOUND_RECT.h, 8);
  ctx.fill();
  text(ctx, G.muted ? 'OFF' : 'SFX', SOUND_RECT.x + 20, SOUND_RECT.y + 21, 11, '#fff', '800', 'center');
}

// The season calendar: the current season's 7 days, today filled in,
// with the other seasons named beside it.
function drawCalendar(ctx, G) {
  const x0 = GARDEN_X;
  const y0 = 70;
  const cellW = 56;
  const cellH = 34;
  text(ctx, 'Season calendar', x0, y0 + 8, 13, SOFT, '700');
  for (let d = 1; d <= DAYS_PER_SEASON; d += 1) {
    const x = x0 + 130 + (d - 1) * (cellW + 6);
    const today = d === G.day;
    ctx.fillStyle = today ? seasonOf(G).color : '#ffffff';
    roundRect(ctx, x, y0, cellW, cellH, 7);
    ctx.fill();
    ctx.strokeStyle = today ? '#3a2a18' : '#cbb98f';
    ctx.lineWidth = today ? 2.5 : 1.5;
    ctx.stroke();
    text(ctx, `Day ${d}`, x + cellW / 2, y0 + 17, 12, today ? '#fff' : INK, '700', 'center');
  }
  const sx = x0 + 130 + DAYS_PER_SEASON * (cellW + 6) + 14;
  SEASONS.forEach((s, i) => {
    const active = i === G.seasonIndex;
    circle(ctx, sx + i * 80 + 8, y0 + 17, active ? 9 : 6, s.color);
    if (active) {
      ctx.strokeStyle = '#3a2a18';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx + i * 80 + 8, y0 + 17, 11, 0, Math.PI * 2);
      ctx.stroke();
    }
    text(ctx, s.name, sx + i * 80 + 22, y0 + 17, 12, active ? INK : SOFT, active ? '800' : '600');
  });
}

function drawSeedPanel(ctx, G) {
  panel(ctx, 16, 118, 252, 470);
  text(ctx, 'Seed Pouch', 30, 140, 17, INK, '800');
  text(ctx, 'Click a seed, then a plot', 30, 162, 11, SOFT, '600');
  CROPS.forEach((crop, i) => {
    const r = seedRowRect(i);
    const selected = G.selectedCrop === crop.id;
    const owned = G.seeds[crop.id] ?? 0;
    const good = inSeason(crop, seasonOf(G).id);
    ctx.fillStyle = selected ? '#ffe9a8' : i % 2 ? '#f3e7c8' : '#fbf3dd';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#b98d4f';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    drawCrop(ctx, crop, 3, r.x + 26, r.y + 40, 26, 1200);
    text(ctx, crop.name, r.x + 48, r.y + 14, 14, INK, '700');
    text(ctx, good ? `${crop.growDays}d · sells ${crop.sell}c` : `${crop.growDays}d · out of season`, r.x + 48, r.y + 32, 11, good ? SOFT : '#c05a2e', '600');
    text(ctx, `x${owned}`, r.x + r.w - 44, r.y + 14, 14, INK, '800', 'right');
    text(ctx, `buy ${crop.seed}c`, r.x + r.w - 44, r.y + 32, 11, owned > 0 ? SOFT : '#2e7d32', '700', 'right');
  });
  text(ctx, `Fertiliser scoops: ${G.feed}  (key 4)`, 30, 548, 12, SOFT, '600');
  text(ctx, 'Tip: water every day —', 30, 566, 12, SOFT, '600');
  text(ctx, 'dry crops stop growing.', 30, 582, 12, SOFT, '600');
}

function drawRightPanel(ctx, G) {
  panel(ctx, 980, 118, 284, 470);
  text(ctx, 'Harvest Basket', 996, 140, 17, INK, '800');
  let y = 166;
  let shown = 0;
  let hidden = 0;
  for (const crop of CROPS) {
    const n = G.basket[crop.id] ?? 0;
    if (n <= 0) continue;
    if (shown >= 4) { hidden += 1; continue; }
    shown += 1;
    drawCrop(ctx, crop, 3, 1012, y + 8, 18, 1200);
    text(ctx, `${crop.name} x${n}`, 1030, y + 8, 13, INK, '600');
    text(ctx, `${marketPrice(G, crop)}c each`, 1248, y + 8, 12, SOFT, '600', 'right');
    y += 24;
  }
  if (shown === 0) {
    text(ctx, 'Nothing harvested yet —', 996, 174, 12, SOFT, '600');
    text(ctx, 'ripe crops glow gold.', 996, 192, 12, SOFT, '600');
  } else if (hidden > 0) {
    text(ctx, `+ ${hidden} more kind${hidden > 1 ? 's' : ''} in the basket`, 996, y + 8, 12, SOFT, '600');
  }
  ctx.fillStyle = '#2e7d32';
  roundRect(ctx, SELL_RECT.x, SELL_RECT.y, SELL_RECT.w, SELL_RECT.h, 8);
  ctx.fill();
  text(ctx, 'Sell Basket  (S)', SELL_RECT.x + SELL_RECT.w / 2, SELL_RECT.y + 20, 15, '#fff', '800', 'center');

  text(ctx, 'Market Board', 996, 356, 17, INK, '800');
  if (G.quests.length === 0) {
    text(ctx, 'No orders today. New ones', 996, 384, 12, SOFT, '600');
    text(ctx, 'arrive each morning.', 996, 402, 12, SOFT, '600');
  }
  G.quests.slice(0, 3).forEach((q, i) => {
    const qy = 378 + i * 58;
    const have = G.basket[q.crop] ?? 0;
    const done = have >= q.need;
    ctx.fillStyle = done ? '#e2f2d8' : '#f3e7c8';
    roundRect(ctx, 996, qy, 252, 50, 8);
    ctx.fill();
    text(ctx, q.text, 1006, qy + 13, 12, INK, '700');
    text(ctx, `${have}/${q.need} in basket · +${q.reward}c`, 1006, qy + 33, 11, done ? '#2e7d32' : SOFT, '700');
    if (done) text(ctx, 'DELIVER', 1240, qy + 33, 10, '#2e7d32', '800', 'right');
  });
  ctx.fillStyle = '#8a5a2b';
  roundRect(ctx, SHOP_RECT.x, SHOP_RECT.y, SHOP_RECT.w, SHOP_RECT.h, 8);
  ctx.fill();
  text(ctx, 'Shop  (B)', SHOP_RECT.x + SHOP_RECT.w / 2, SHOP_RECT.y + 18, 14, '#fff', '800', 'center');
  text(ctx, `${plantedCount(G)} planted · ${ripeCount(G)} ripe`, 996, 606, 12, '#fff8e6', '700');
}

function drawToolbelt(ctx, G) {
  TOOLS.forEach((tool, i) => {
    const r = toolRect(i);
    const active = G.tool === tool.id;
    ctx.fillStyle = active ? '#ffe9a8' : PANEL;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = active ? '#8a5a2b' : PANEL_EDGE;
    ctx.lineWidth = active ? 3 : 2;
    ctx.stroke();
    text(ctx, `${tool.key} · ${tool.name}`, r.x + r.w / 2, r.y + 24, 13, INK, '700', 'center');
  });
  const tip = TOOLS.find((t) => t.id === G.tool);
  if (!(G.toast && now < G.toastUntil)) text(ctx, tip ? tip.tip : '', 300, 650, 12, '#fff8e6', '600');
  ctx.fillStyle = '#2e7d32';
  roundRect(ctx, END_DAY_RECT.x, END_DAY_RECT.y, END_DAY_RECT.w, END_DAY_RECT.h, 10);
  ctx.fill();
  text(ctx, 'End Day  (Space)', END_DAY_RECT.x + END_DAY_RECT.w / 2, END_DAY_RECT.y + 28, 16, '#fff', '800', 'center');
}

function drawOverlays(ctx, G, now) {
  if (G.screen === 'title') {
    ctx.fillStyle = 'rgba(30,45,20,0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    panel(ctx, 340, 150, 600, 380);
    text(ctx, 'Sproutwood Garden', 640, 205, 36, INK, '800', 'center');
    text(ctx, 'Grow a garden through four seasons.', 640, 248, 16, SOFT, '600', 'center');
    text(ctx, 'Plant seeds, water every day, chase off aphids,', 640, 290, 15, INK, '600', 'center');
    text(ctx, 'harvest at the right moment and sell at the market.', 640, 314, 15, INK, '600', 'center');
    text(ctx, 'Each crop loves a season — plant what the', 640, 348, 15, INK, '600', 'center');
    text(ctx, 'season rewards, and your coins will grow too.', 640, 372, 15, INK, '600', 'center');
    ctx.fillStyle = '#2e7d32';
    roundRect(ctx, 490, 410, 300, 54, 12);
    ctx.fill();
    text(ctx, 'Start Gardening', 640, 437, 20, '#fff', '800', 'center');
    if (G.best > 0) text(ctx, `Best score so far: ${G.best}`, 640, 490, 14, SOFT, '700', 'center');
    text(ctx, 'Mouse + keyboard  ·  1–6 tools  ·  Space ends the day', 640, 514, 12, SOFT, '600', 'center');
  }
  if (G.help) {
    ctx.fillStyle = 'rgba(30,45,20,0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    panel(ctx, 340, 110, 600, 470);
    text(ctx, 'How to play', 640, 150, 26, INK, '800', 'center');
    const lines = [
      '1 · Pick a seed in the Seed Pouch, click a plot to plant it.',
      '2 · Water with the can (key 2). Crops only grow when damp.',
      '3 · Hoe weeds (key 3), net aphids (key 5), feed crops (key 4).',
      '4 · Harvest ripe crops with the hand (key 6), then Sell.',
      '5 · Deliver Market Board orders for big coin bonuses.',
      '6 · Press Space to end the day. Rain waters everything!',
      '7 · Crops grow half as fast out of season — check the',
      '      calendar and plant what the season loves.',
      '8 · Buy beds, a brass can, a sprinkler and a scarecrow',
      '      in the Shop (B). Your garden saves automatically.',
    ];
    lines.forEach((line, i) => text(ctx, line, 380, 190 + i * 30, 15, INK, '600'));
    text(ctx, 'Click anywhere to close', 640, 548, 13, SOFT, '600', 'center');
  }
  if (G.shopOpen) {
    ctx.fillStyle = 'rgba(30,45,20,0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    panel(ctx, 340, 90, 600, 520);
    text(ctx, 'Garden Shop', 640, 128, 26, INK, '800', 'center');
    text(ctx, `You have ${G.coins} coins`, 640, 156, 14, SOFT, '700', 'center');
    SHOP.forEach((item, i) => {
      const y = 180 + i * 56;
      const owned = item.once && G.upgrades[item.id];
      const afford = G.coins >= item.cost;
      ctx.fillStyle = i % 2 ? '#f3e7c8' : '#fbf3dd';
      roundRect(ctx, 360, y, 560, 48, 8);
      ctx.fill();
      text(ctx, item.name, 374, y + 14, 14, INK, '700');
      text(ctx, item.desc, 374, y + 34, 11, SOFT, '600');
      text(ctx, owned ? 'OWNED' : `${item.cost}c`, 906, y + 24, 14, owned ? SOFT : afford ? '#2e7d32' : '#c05a2e', '800', 'right');
    });
    text(ctx, 'Click an item to buy it  ·  click elsewhere to close', 640, 588, 13, SOFT, '600', 'center');
  }
}

function drawWeather(ctx, G, now) {
  if (G.weather === 'rain') {
    ctx.strokeStyle = 'rgba(120,170,220,0.6)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i += 1) {
      const x = (i * 67 + (now / 8) % 40) % VIEW.width;
      const y = (i * 131 + now / 4) % VIEW.height;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y + 14);
      ctx.stroke();
    }
  }
  if (G.weather === 'sunny') {
    ctx.fillStyle = 'rgba(255,214,90,0.9)';
    circle(ctx, 1252, 92, 18, '#ffd65a');
    ctx.strokeStyle = '#ffd65a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(1252 + Math.cos(a) * 23, 92 + Math.sin(a) * 23);
      ctx.lineTo(1252 + Math.cos(a) * 29, 92 + Math.sin(a) * 29);
      ctx.stroke();
    }
  }
}

// The main draw: sky, grass, beds, panels, toolbelt, overlays.
export function drawGame(ctx, G, fx, hover, now) {
  const season = seasonOf(G);
  // Sky and grass.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const grass = ctx.createLinearGradient(0, 64, 0, VIEW.height);
  grass.addColorStop(0, '#8fbf6a');
  grass.addColorStop(1, '#6da34e');
  ctx.fillStyle = grass;
  ctx.fillRect(0, 64, VIEW.width, VIEW.height - 64);
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((now / 60 + i * 430) % 1500) - 120;
    const cy = 84 + i * 26;
    circle(ctx, cx, cy, 16, 'rgba(255,255,255,0.75)');
    circle(ctx, cx + 18, cy + 4, 12, 'rgba(255,255,255,0.75)');
    circle(ctx, cx - 18, cy + 5, 11, 'rgba(255,255,255,0.75)');
  }

  drawTopBar(ctx, G);
  drawCalendar(ctx, G);
  drawSeedPanel(ctx, G);
  drawRightPanel(ctx, G);

  // Garden beds: wooden frames around each bed's plots.
  for (let b = 0; b < 4; b += 1) {
    const first = plotRect(b, 0);
    const last = plotRect(b, 5);
    const fx0 = first.x - 6;
    const fy = first.y - 6;
    const fw = last.x + last.w - first.x + 12;
    const fh = last.y + last.h - first.y + 12;
    ctx.fillStyle = '#a67c52';
    roundRect(ctx, fx0, fy, fw, fh, 12);
    ctx.fill();
    ctx.strokeStyle = '#7a5230';
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let p = 0; p < 6; p += 1) drawPlot(ctx, G, b, p, now, hover);
  }

  // The gardener stands by the plot under the mouse.
  if (G.screen === 'playing' && hover && hover.bed !== undefined && G.beds[hover.bed].unlocked) {
    const r = plotRect(hover.bed, hover.plot);
    const watering = G.tool === 'can' && fx.some((f) => f.kind === 'water');
    drawGardener(ctx, r.x + r.w - 8, r.y + r.h + 2, G.tool, now, watering);
  }

  drawToolbelt(ctx, G);

  // Floating feedback (+coins, planted!, …).
  for (const f of fx) {
    const age = 1 - f.life;
    ctx.globalAlpha = Math.max(0, f.life);
    text(ctx, f.text, f.x, f.y - age * 30, 16, f.color || '#fff', '800', 'center');
    ctx.globalAlpha = 1;
  }

  // Morning report lines.
  if (G.screen === 'playing' && G.dayLog.length > 0 && !(G.toast && now < G.toastUntil) && now - (G.dayStartedAt || 0) < 6000) {
    ctx.fillStyle = 'rgba(30,45,20,0.8)';
    roundRect(ctx, 300, 636, 660, 20, 6);
    ctx.fill();
    text(ctx, G.dayLog.join('  ·  '), 310, 646, 12, '#ffe9a8', '600');
  }

  // Toast messages.
  if (G.toast && now < G.toastUntil) {
    ctx.fillStyle = 'rgba(30,45,20,0.85)';
    const w = ctx.measureText(G.toast).width + 32;
    roundRect(ctx, (VIEW.width - w) / 2, 640, w, 30, 8);
    ctx.fill();
    text(ctx, G.toast, VIEW.width / 2, 655, 14, '#fff', '700', 'center');
  }

  drawWeather(ctx, G, now);
  drawOverlays(ctx, G, now);
}
