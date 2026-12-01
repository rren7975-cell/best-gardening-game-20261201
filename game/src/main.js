// Sproutwood Garden — entry point: the loop, clicks, keys, and the
// ?shot= path that stages one fixed frame for screenshots.
import { VIEW, CROPS, CROP_BY_ID, TOOLS, SHOP } from './config.js';
import { newGame, saveGame, loadGame, clearSave, seasonOf } from './state.js';
import { plantSeed, waterPlot, hoePlot, feedPlot, netPlot, harvestPlot, sellBasket, buySeed, buyShopItem, deliverQuest, endDay } from './world.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';
import { plotAt, plotRect, seedRowRect, toolRect, inRect, END_DAY_RECT, SELL_RECT, SHOP_RECT, SOUND_RECT, HELP_RECT } from './input.js';
import { sfx, setMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let G = loadGame();
if (!G) G = newGame();
if (shot) {
  G = newGame();
  stageShot(G, shot);
}
G.best = Math.max(G.best || 0, G.score || 0);
G.dayStartedAt = performance.now();
setMuted(!!G.muted);

const fx = [];
let hover = G.hoverShot || null;
let lastSave = 0;

function toast(msg, ms) {
  G.toast = msg;
  G.toastUntil = performance.now() + (ms || 2600);
}

function addFx(x, y, text, color, kind) {
  fx.push({ x, y, text, color: color || '#fff', life: 1, kind: kind || '' });
}

function maybeSave() {
  const now = Date.now();
  if (now - lastSave > 2000) {
    saveGame(G);
    lastSave = now;
  }
}

function setTool(id) {
  G.tool = id;
  sfx.click();
}

function applyToolToPlot(bed, plotIndex) {
  const plot = G.beds[bed].plots[plotIndex];
  if (!G.beds[bed].unlocked) {
    toast('That bed is locked — buy it in the Shop (B).');
    sfx.error();
    return;
  }
  const r = plotRect(bed, plotIndex);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  if (G.tool === 'seed') {
    const res = plantSeed(G, bed, plotIndex);
    if (res === 'planted') {
      const crop = CROP_BY_ID[G.selectedCrop];
      addFx(cx, cy - 10, `Planted ${crop.name}!`, '#e8f2d8');
      sfx.plant();
    } else if (res === 'noseed') {
      toast(`No ${CROP_BY_ID[G.selectedCrop].name} seeds — click "buy" in the Seed Pouch.`);
      sfx.error();
    } else {
      toast('Something is already growing there.');
      sfx.error();
    }
  } else if (G.tool === 'can') {
    waterPlot(G, bed, plotIndex);
    addFx(cx, cy - 10, 'Watered', '#9fd4f2', 'water');
    sfx.water();
  } else if (G.tool === 'hoe') {
    if (hoePlot(G, bed, plotIndex) === 'hoed') {
      addFx(cx, cy - 10, 'Weeds cleared!', '#d8e8b0');
      sfx.hoe();
    } else {
      toast('No weeds here.');
      sfx.error();
    }
  } else if (G.tool === 'feed') {
    const res = feedPlot(G, bed, plotIndex);
    if (res === 'fed') {
      addFx(cx, cy - 10, 'Fed +growth', '#ffe9a8');
      sfx.plant();
    } else if (res === 'nofeed') {
      toast('Out of fertiliser — buy a bag in the Shop.');
      sfx.error();
    } else {
      toast('Fertiliser only helps growing crops.');
      sfx.error();
    }
  } else if (G.tool === 'net') {
    if (netPlot(G, bed, plotIndex) === 'netted') {
      addFx(cx, cy - 10, 'Aphids chased off!', '#ffd2d2');
      sfx.hoe();
    } else {
      toast('No aphids on this crop.');
      sfx.error();
    }
  } else if (G.tool === 'hand') {
    const res = harvestPlot(G, bed, plotIndex);
    if (typeof res === 'object') {
      addFx(cx, cy - 10, `+${res.harvested} ${CROP_BY_ID[res.crop].name}`, '#ffe9a8');
      sfx.harvest();
    } else {
      toast('Nothing ripe here yet — watch the growth pips.');
      sfx.error();
    }
  }
  maybeSave();
}

function doEndDay() {
  const log = endDay(G);
  G.dayStartedAt = performance.now();
  const season = seasonOf(G);
  toast(`${season.name} Day ${G.day} — ${G.weather}. ${log[0] || 'A quiet morning.'}`, 4200);
  sfx.day();
  if (G.weather === 'rain') sfx.rain();
  if (G.score > (G.best || 0)) G.best = G.score;
  maybeSave();
}

function doSell() {
  const res = sellBasket(G);
  if (res.sold === 0) {
    toast('Your basket is empty — harvest something ripe first.');
    sfx.error();
    return;
  }
  toast(`Sold ${res.sold} pieces for ${res.total} coins!`);
  sfx.coin();
  maybeSave();
}

function clickShopItem(x, y) {
  for (let i = 0; i < SHOP.length; i += 1) {
    const iy = 180 + i * 56;
    if (x >= 360 && x < 920 && y >= iy && y < iy + 48) {
      const item = SHOP[i];
      if (item.once && G.upgrades[item.id]) {
        toast('You already own that.');
        return true;
      }
      const res = buyShopItem(G, item.id);
      if (res === 'bought') {
        toast(`Bought: ${item.name}!`);
        sfx.quest();
        maybeSave();
      } else {
        toast(`Not enough coins — ${item.name} costs ${item.cost}.`);
        sfx.error();
      }
      return true;
    }
  }
  return false;
}

function handleClick(x, y) {
  if (G.screen === 'title') {
    if (x >= 490 && x < 790 && y >= 410 && y < 464) {
      G.screen = 'playing';
      sfx.day();
      maybeSave();
    }
    return;
  }
  if (G.help) {
    G.help = false;
    return;
  }
  if (G.shopOpen) {
    if (!clickShopItem(x, y)) G.shopOpen = false;
    return;
  }
  if (inRect(x, y, SOUND_RECT)) {
    G.muted = !G.muted;
    setMuted(G.muted);
    maybeSave();
    return;
  }
  if (inRect(x, y, HELP_RECT)) {
    G.help = true;
    sfx.click();
    return;
  }
  // Seed pouch rows: left side selects, right side buys one seed.
  for (let i = 0; i < CROPS.length; i += 1) {
    const r = seedRowRect(i);
    if (inRect(x, y, r)) {
      const crop = CROPS[i];
      if (x > r.x + r.w - 70) {
        const res = buySeed(G, crop.id);
        if (res === 'bought') {
          toast(`Bought 1 ${crop.name} seed for ${crop.seed} coins.`);
          sfx.coin();
        } else {
          toast(`Not enough coins — ${crop.name} seeds cost ${crop.seed}.`);
          sfx.error();
        }
      } else {
        G.selectedCrop = crop.id;
        G.tool = 'seed';
        sfx.click();
      }
      maybeSave();
      return;
    }
  }
  // Market board deliveries.
  for (let i = 0; i < Math.min(3, G.quests.length); i += 1) {
    const qy = 378 + i * 58;
    if (x >= 996 && x < 1248 && y >= qy && y < qy + 50) {
      const q = G.quests[i];
      const res = deliverQuest(G, q.id);
      if (res === 'done') {
        toast(`Delivered! +${q.reward} coins.`);
        sfx.quest();
      } else {
        toast(`You need ${q.need} ${CROP_BY_ID[q.crop].name} in your basket.`);
        sfx.error();
      }
      maybeSave();
      return;
    }
  }
  if (inRect(x, y, SELL_RECT)) {
    doSell();
    return;
  }
  if (inRect(x, y, SHOP_RECT)) {
    G.shopOpen = true;
    sfx.click();
    return;
  }
  if (inRect(x, y, END_DAY_RECT)) {
    doEndDay();
    return;
  }
  for (let i = 0; i < TOOLS.length; i += 1) {
    if (inRect(x, y, toolRect(i))) {
      setTool(TOOLS[i].id);
      return;
    }
  }
  const hit = plotAt(x, y);
  if (hit) {
    applyToolToPlot(hit.bed, hit.plot);
  }
}

function canvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((e.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

canvas.addEventListener('mousemove', (e) => {
  const p = canvasPos(e);
  hover = plotAt(p.x, p.y);
});
canvas.addEventListener('mouseleave', () => {
  hover = null;
});
canvas.addEventListener('click', (e) => {
  const p = canvasPos(e);
  handleClick(p.x, p.y);
});

document.addEventListener('keydown', (e) => {
  if (shot) return;
  if (e.key >= '1' && e.key <= '6') setTool(TOOLS[Number(e.key) - 1].id);
  else if (e.key === ' ') {
    e.preventDefault();
    if (G.screen === 'playing' && !G.help && !G.shopOpen) doEndDay();
  } else if (e.key === 's' || e.key === 'S') doSell();
  else if (e.key === 'b' || e.key === 'B') G.shopOpen = !G.shopOpen;
  else if (e.key === 'm' || e.key === 'M') {
    G.muted = !G.muted;
    setMuted(G.muted);
  } else if (e.key === 'h' || e.key === 'H') G.help = !G.help;
  else if (e.key === 'Escape') {
    G.help = false;
    G.shopOpen = false;
  } else if (e.key === 'n' || e.key === 'N') {
    if (confirm('Start a brand new garden? Your save will be cleared.')) {
      clearSave();
      G = newGame();
      G.screen = 'playing';
    }
  }
  maybeSave();
});

function frame(now) {
  for (let i = fx.length - 1; i >= 0; i -= 1) {
    fx[i].life -= 0.012;
    if (fx[i].life <= 0) fx.splice(i, 1);
  }
  drawGame(ctx, G, fx, hover, now);
  requestAnimationFrame(frame);
}

if (shot) {
  // One fixed frame for the screenshot, then stop: no loop, no clock,
  // no localStorage best. The shot is staged, so the frame is complete.
  drawGame(ctx, G, fx, G.hoverShot || null, G.time || 12000);
  window.__shotReady = true;
  document.title = `Sproutwood Garden — shot ${shot}`;
} else {
  document.title = 'Sproutwood Garden';
  requestAnimationFrame(frame);
}
