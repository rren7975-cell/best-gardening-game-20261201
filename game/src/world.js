// The garden's rules: planting, watering, growth, weeds, aphids, and what
// happens when a day ends. Pure logic over the state object; the renderer
// only reads it.
import { CROPS, CROP_BY_ID, DAYS_PER_SEASON, SEASONS, WEATHER, SHOP } from './config.js';
import { advanceCalendar, seasonOf } from './state.js';
import { makeRng, chance, pick } from './random.js';

// Growth stage shown on screen: 0 seed, 1 sprout, 2 growing, 3 ripe.
export function stageOf(plot) {
  if (!plot.crop) return -1;
  if (plot.growth >= 1) return 3;
  if (plot.growth >= 0.66) return 2;
  if (plot.growth >= 0.33) return 1;
  return 0;
}

// Is this crop in season right now? Out-of-season crops grow half as fast
// and yield one less piece.
export function inSeason(crop, seasonId) {
  return crop.seasons.includes(seasonId);
}

export function plantSeed(G, bed, plotIndex) {
  const plot = G.beds[bed].plots[plotIndex];
  const crop = CROP_BY_ID[G.selectedCrop];
  if (!crop || plot.crop || plot.weed) return 'blocked';
  if ((G.seeds[crop.id] ?? 0) <= 0) return 'noseed';
  G.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.growth = 0;
  plot.moisture = Math.max(plot.moisture, 40);
  plot.fed = false;
  plot.wilt = 0;
  G.stats.planted += 1;
  return 'planted';
}

export function waterPlot(G, bed, plotIndex) {
  const plot = G.beds[bed].plots[plotIndex];
  const amount = G.upgrades.can2 ? 100 : 60;
  plot.moisture = Math.min(100, plot.moisture + amount);
  if (plot.wilt > 0) plot.wilt = 0;
  G.stats.watered += 1;
  return 'watered';
}

export function hoePlot(G, bed, plotIndex) {
  const plot = G.beds[bed].plots[plotIndex];
  if (!plot.weed) return 'noweed';
  plot.weed = false;
  G.stats.weeds += 1;
  return 'hoed';
}

export function feedPlot(G, bed, plotIndex) {
  const plot = G.beds[bed].plots[plotIndex];
  if (!plot.crop || plot.growth >= 1) return 'blocked';
  if (G.feed <= 0) return 'nofeed';
  G.feed -= 1;
  plot.growth = Math.min(1, plot.growth + 1 / CROP_BY_ID[plot.crop].growDays);
  plot.fed = true;
  plot.moisture = Math.min(100, plot.moisture + 20);
  return 'fed';
}

export function netPlot(G, bed, plotIndex) {
  const plot = G.beds[bed].plots[plotIndex];
  if (!plot.aphids) return 'noaphids';
  plot.aphids = false;
  G.stats.aphids += 1;
  return 'netted';
}

export function harvestPlot(G, bed, plotIndex) {
  const plot = G.beds[bed].plots[plotIndex];
  if (!plot.crop || plot.growth < 1) return 'notripe';
  const crop = CROP_BY_ID[plot.crop];
  let count = crop.yield;
  if (!inSeason(crop, seasonOf(G).id)) count = Math.max(1, count - 1);
  if (plot.fed) count += 1;
  G.basket[crop.id] = (G.basket[crop.id] ?? 0) + count;
  G.stats.harvested += count;
  G.beds[bed].plots[plotIndex] = { crop: null, growth: 0, moisture: 55, weed: false, aphids: false, wilt: 0, fed: false };
  return { harvested: count, crop: crop.id };
}

// Sell the whole basket at today's market prices.
export function sellBasket(G) {
  let total = 0;
  let sold = 0;
  for (const id of Object.keys(G.basket)) {
    const n = G.basket[id];
    if (n <= 0) continue;
    const price = marketPrice(G, CROP_BY_ID[id]);
    total += n * price;
    sold += n;
    G.basket[id] = 0;
  }
  if (sold === 0) return { total: 0, sold: 0 };
  G.coins += total;
  G.earned += total;
  G.score = G.earned + G.questsDone * 25;
  return { total, sold };
}

// Prices wobble a little with the day so selling is a small decision.
export function marketPrice(G, crop) {
  const rng = makeRng(G.seed * 1000 + G.day * 17 + crop.id.length * 31);
  const wobble = 0.9 + rng() * 0.25;
  return Math.max(1, Math.round(crop.sell * wobble));
}

export function buySeed(G, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (!crop || G.coins < crop.seed) return 'poor';
  G.coins -= crop.seed;
  G.seeds[cropId] = (G.seeds[cropId] ?? 0) + 1;
  return 'bought';
}

export function buyShopItem(G, itemId) {
  const item = SHOP.find((s) => s.id === itemId);
  if (!item || G.coins < item.cost) return 'poor';
  if (item.once && G.upgrades[itemId]) return 'owned';
  G.coins -= item.cost;
  if (itemId === 'bed3') G.beds[2].unlocked = true;
  if (itemId === 'bed4') G.beds[3].unlocked = true;
  if (itemId === 'feedbag') G.feed += 5;
  if (itemId === 'ladybug') clearAphids(G);
  G.upgrades[itemId] = true;
  return 'bought';
}

export function clearAphids(G) {
  for (const bed of G.beds) for (const plot of bed.plots) plot.aphids = false;
}

// Deliver a market-board order from the basket.
export function deliverQuest(G, questId) {
  const quest = G.quests.find((q) => q.id === questId);
  if (!quest) return 'gone';
  if ((G.basket[quest.crop] ?? 0) < quest.need) return 'short';
  G.basket[quest.crop] -= quest.need;
  G.coins += quest.reward;
  G.earned += quest.reward;
  G.questsDone += 1;
  G.score = G.earned + G.questsDone * 25;
  G.quests = G.quests.filter((q) => q.id !== questId);
  return 'done';
}

// Roll the next day: weather, growth, moisture, weeds, aphids, new orders.
export function endDay(G) {
  const rng = makeRng(G.seed * 7919 + G.day * 131 + G.seasonIndex * 17);
  const log = [];
  advanceCalendar(G);
  G.weather = pick(rng, WEATHER).id;
  const season = seasonOf(G);
  const rain = G.weather === 'rain';

  for (const bed of G.beds) {
    if (!bed.unlocked) continue;
    for (const plot of bed.plots) {
      if (rain) plot.moisture = 100;
      else if (G.upgrades.sprinkler) plot.moisture = Math.max(plot.moisture, 45);
      if (plot.crop) {
        const crop = CROP_BY_ID[plot.crop];
        const goodSeason = inSeason(crop, season.id);
        const rate = (goodSeason ? 1 : 0.5) * (plot.aphids ? 0.5 : 1) * (plot.weed ? 0.7 : 1);
        if (plot.moisture > 20) {
          plot.growth = Math.min(1, plot.growth + rate / crop.growDays);
          plot.wilt = 0;
        } else {
          plot.wilt += 1;
          if (plot.wilt >= 2 && plot.growth < 1) {
            log.push(`${crop.name} wilted from thirst — water it!`);
            plot.crop = null;
            plot.growth = 0;
            plot.wilt = 0;
          }
        }
        plot.moisture = Math.max(0, plot.moisture - (rain ? 0 : 25));
      } else {
        plot.moisture = Math.max(0, plot.moisture - (rain ? 0 : 15));
        if (!plot.weed && chance(rng, 0.08)) {
          plot.weed = true;
          log.push('Weeds sprouted on an empty plot.');
        }
      }
      // Aphids visit ripe and growing crops.
      if (plot.crop && plot.growth >= 0.33 && !plot.aphids) {
        const p = G.upgrades.scarecrow ? 0.05 : 0.1;
        if (chance(rng, p)) {
          plot.aphids = true;
          log.push(`Aphids on your ${CROP_BY_ID[plot.crop].name}! Chase them with the net.`);
        }
      }
    }
  }

  // Fresh orders each morning; keep at most three on the board.
  if (G.quests.length < 3 && chance(rng, 0.8)) {
    const pool = [
      { id: 'q-radish', text: 'The soup kitchen needs 4 Radish', crop: 'radish', need: 4, reward: 45 },
      { id: 'q-carrot', text: 'A rabbit farmer wants 4 Carrot', crop: 'carrot', need: 4, reward: 60 },
      { id: 'q-strawberry', text: 'The jam stall wants 5 Strawberry', crop: 'strawberry', need: 5, reward: 90 },
      { id: 'q-sunflower', text: 'The florist wants 3 Sunflower', crop: 'sunflower', need: 3, reward: 75 },
      { id: 'q-tomato', text: 'The trattoria needs 5 Tomato', crop: 'tomato', need: 5, reward: 120 },
      { id: 'q-pumpkin', text: 'The autumn fair wants 2 Pumpkin', crop: 'pumpkin', need: 2, reward: 110 },
      { id: 'q-moonbloom', text: 'The night market wants 2 Moonbloom', crop: 'moonbloom', need: 2, reward: 150 },
      { id: 'q-lettuce', text: 'The salad bar wants 5 Lettuce', crop: 'lettuce', need: 5, reward: 55 },
    ];
    const open = pool.filter((q) => !G.quests.some((g) => g.id === q.id));
    if (open.length > 0) G.quests.push(pick(rng, open));
  }

  const ripe = G.beds.flatMap((b) => b.plots).filter((p) => p.crop && p.growth >= 1).length;
  if (ripe > 0) log.unshift(`${ripe} crop${ripe > 1 ? 's' : ''} ready to harvest.`);
  G.dayLog = log.slice(0, 3);
  G.score = G.earned + G.questsDone * 25;
  return log;
}
