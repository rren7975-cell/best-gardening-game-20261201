// Game state: one plain object, saved to localStorage after every change
// that matters. Nothing here touches the canvas.
import { BEDS, PLOTS_PER_BED, START_COINS, START_SEEDS, SAVE_KEY, SEASONS, DAYS_PER_SEASON } from './config.js';

export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 50, weed: false, aphids: false, wilt: 0, fed: false };
}

export function newGame() {
  const beds = [];
  for (let b = 0; b < BEDS; b += 1) {
    const plots = [];
    for (let p = 0; p < PLOTS_PER_BED; p += 1) plots.push(emptyPlot());
    beds.push({ unlocked: b < 2, plots });
  }
  return {
    screen: 'title',
    coins: START_COINS,
    earned: 0,
    day: 1,
    seasonIndex: 0,
    year: 1,
    weather: 'sunny',
    seeds: { ...START_SEEDS },
    basket: {},
    feed: 1,
    tool: 'seed',
    selectedCrop: 'radish',
    upgrades: {},
    quests: [],
    questsDone: 0,
    beds,
    score: 0,
    best: 0,
    muted: false,
    help: false,
    shopOpen: false,
    toast: '',
    toastUntil: 0,
    dayLog: [],
    stats: { planted: 0, watered: 0, harvested: 0, weeds: 0, aphids: 0 },
    seed: 7,
  };
}

export function seasonOf(G) {
  return SEASONS[G.seasonIndex];
}

export function totalPlots(G) {
  return G.beds.filter((b) => b.unlocked).reduce((n, b) => n + b.plots.length, 0);
}

export function plantedCount(G) {
  let n = 0;
  for (const bed of G.beds) for (const plot of bed.plots) if (plot.crop) n += 1;
  return n;
}

export function ripeCount(G) {
  let n = 0;
  for (const bed of G.beds) for (const plot of bed.plots) if (plot.crop && plot.growth >= 1) n += 1;
  return n;
}

export function saveGame(G) {
  try {
    const copy = { ...G, toast: '', help: false, shopOpen: false };
    localStorage.setItem(SAVE_KEY, JSON.stringify(copy));
  } catch {
    // Storage full or blocked: the game still plays this session.
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const G = JSON.parse(raw);
    if (!G || !Array.isArray(G.beds)) return null;
    return G;
  } catch {
    return null;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore
  }
}

export function advanceCalendar(G) {
  G.day += 1;
  if (G.day > DAYS_PER_SEASON) {
    G.day = 1;
    G.seasonIndex += 1;
    if (G.seasonIndex >= SEASONS.length) {
      G.seasonIndex = 0;
      G.year += 1;
    }
  }
}
