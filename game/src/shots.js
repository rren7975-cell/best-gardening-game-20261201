// Screenshot scenes: each ?shot= name builds one fixed, readable scene
// from the game's own rules, then pauses the loop after a single frame,
// so a headless capture is stable. These are the game's own code rendering
// its own world — never a composite.

function setPlot(G, bed, plot, cropId, growth, moisture, extra) {
  const p = G.beds[bed].plots[plot];
  p.crop = cropId;
  p.growth = growth;
  p.moisture = moisture;
  Object.assign(p, extra || {});
}

function stockSeeds(G, counts) {
  for (const [id, n] of Object.entries(counts)) G.seeds[id] = n;
}

export const SHOTS = {
  '1-cover': { name: '1-cover.jpg', query: '?shot=cover&seed=7' },
  '2-summer': { name: '2-summer.jpg', query: '?shot=summer&seed=7' },
  '3-autumn': { name: '3-autumn.jpg', query: '?shot=autumn&seed=7' },
  '4-winter': { name: '4-winter.jpg', query: '?shot=winter&seed=7' },
};

export function stageShot(G, shot) {
  G.time = 12000; // fixed clock so sway and clouds never move between captures
  G.dayLog = [];
  G.toast = '';
  G.screen = 'playing';
  G.help = false;
  G.shopOpen = false;

  if (shot === 'cover') {
    // Spring Day 3: every growth stage on show, watering can in hand,
    // seed pouch stocked, a little harvest already in the basket.
    G.seasonIndex = 0;
    G.day = 3;
    G.year = 1;
    G.weather = 'sunny';
    G.coins = 86;
    G.earned = 46;
    G.score = 46;
    G.tool = 'can';
    G.selectedCrop = 'carrot';
    stockSeeds(G, { radish: 3, lettuce: 2, carrot: 4, strawberry: 2, sunflower: 1, tomato: 1, pumpkin: 0, moonbloom: 0 });
    G.basket = { radish: 2, lettuce: 1 };
    setPlot(G, 0, 0, 'radish', 0.1, 80);
    setPlot(G, 0, 1, 'lettuce', 0.45, 70);
    setPlot(G, 0, 2, 'carrot', 1, 60);
    setPlot(G, 0, 3, 'radish', 0.7, 55);
    setPlot(G, 0, 4, 'strawberry', 0.35, 75);
    setPlot(G, 0, 5, 'carrot', 0.85, 65);
    setPlot(G, 1, 0, 'tomato', 0.5, 70);
    setPlot(G, 1, 1, 'sunflower', 1, 50);
    setPlot(G, 1, 2, 'lettuce', 1, 45);
    setPlot(G, 1, 3, 'tomato', 0.25, 80);
    setPlot(G, 1, 4, 'strawberry', 0.9, 60);
    setPlot(G, 1, 5, null, 0, 40, { weed: true });
    G.quests = [
      { id: 'q-carrot', text: 'A rabbit farmer wants 4 Carrot', crop: 'carrot', need: 4, reward: 60 },
      { id: 'q-strawberry', text: 'The jam stall wants 5 Strawberry', crop: 'strawberry', need: 5, reward: 90 },
    ];
    G.hoverShot = { bed: 0, plot: 2 };
    return;
  }
  if (shot === 'summer') {
    // Summer Day 5: the garden at its lushest, baskets full, a delivery
    // ready on the market board.
    G.seasonIndex = 1;
    G.day = 5;
    G.year = 1;
    G.weather = 'sunny';
    G.coins = 243;
    G.earned = 203;
    G.score = 228;
    G.tool = 'hand';
    G.selectedCrop = 'tomato';
    stockSeeds(G, { radish: 2, lettuce: 2, carrot: 3, strawberry: 3, sunflower: 2, tomato: 4, pumpkin: 0, moonbloom: 0 });
    G.basket = { tomato: 5, sunflower: 2, strawberry: 3, carrot: 4 };
    G.beds[2].unlocked = true;
    setPlot(G, 0, 0, 'tomato', 1, 55);
    setPlot(G, 0, 1, 'tomato', 1, 50);
    setPlot(G, 0, 2, 'sunflower', 1, 45);
    setPlot(G, 0, 3, 'strawberry', 0.8, 70);
    setPlot(G, 0, 4, 'carrot', 1, 40);
    setPlot(G, 0, 5, 'lettuce', 0.6, 75);
    setPlot(G, 1, 0, 'sunflower', 1, 50);
    setPlot(G, 1, 1, 'tomato', 0.9, 65);
    setPlot(G, 1, 2, 'strawberry', 1, 55);
    setPlot(G, 1, 3, 'tomato', 0.7, 70);
    setPlot(G, 1, 4, 'carrot', 0.55, 60);
    setPlot(G, 1, 5, 'lettuce', 1, 45);
    setPlot(G, 2, 0, 'sunflower', 0.4, 80);
    setPlot(G, 2, 1, 'tomato', 0.3, 85);
    setPlot(G, 2, 2, null, 0, 50);
    setPlot(G, 2, 3, 'carrot', 0.2, 90);
    setPlot(G, 2, 4, null, 0, 45, { weed: true });
    setPlot(G, 2, 5, 'strawberry', 0.5, 70);
    G.quests = [
      { id: 'q-tomato', text: 'The trattoria needs 5 Tomato', crop: 'tomato', need: 5, reward: 120 },
      { id: 'q-sunflower', text: 'The florist wants 3 Sunflower', crop: 'sunflower', need: 3, reward: 75 },
    ];
    G.questsDone = 1;
    G.hoverShot = { bed: 0, plot: 0 };
    return;
  }
  if (shot === 'autumn') {
    // Autumn Day 6 in the rain: pumpkins swelling, moonbloom glowing,
    // a weed to hoe and aphids to net — the garden needs tending.
    G.seasonIndex = 2;
    G.day = 6;
    G.year = 1;
    G.weather = 'rain';
    G.coins = 178;
    G.earned = 320;
    G.score = 370;
    G.tool = 'net';
    G.selectedCrop = 'pumpkin';
    stockSeeds(G, { radish: 4, lettuce: 2, carrot: 2, strawberry: 0, sunflower: 0, tomato: 0, pumpkin: 3, moonbloom: 2 });
    G.basket = { pumpkin: 1, moonbloom: 1, carrot: 2 };
    G.beds[2].unlocked = true;
    G.upgrades = { bed3: true, scarecrow: true };
    setPlot(G, 0, 0, 'pumpkin', 0.8, 100);
    setPlot(G, 0, 1, 'pumpkin', 1, 100);
    setPlot(G, 0, 2, 'moonbloom', 1, 100);
    setPlot(G, 0, 3, 'radish', 0.6, 100);
    setPlot(G, 0, 4, 'carrot', 1, 100, { aphids: true });
    setPlot(G, 0, 5, 'lettuce', 0.4, 100);
    setPlot(G, 1, 0, 'pumpkin', 0.55, 100);
    setPlot(G, 1, 1, 'moonbloom', 0.7, 100);
    setPlot(G, 1, 2, null, 0, 90, { weed: true });
    setPlot(G, 1, 3, 'radish', 1, 100);
    setPlot(G, 1, 4, 'carrot', 0.75, 100);
    setPlot(G, 1, 5, 'lettuce', 1, 100);
    setPlot(G, 2, 0, 'pumpkin', 0.35, 100);
    setPlot(G, 2, 1, 'moonbloom', 0.45, 100);
    setPlot(G, 2, 2, 'radish', 0.3, 100);
    setPlot(G, 2, 3, null, 0, 95);
    setPlot(G, 2, 4, 'carrot', 0.5, 100);
    setPlot(G, 2, 5, 'lettuce', 0.65, 100);
    G.quests = [
      { id: 'q-pumpkin', text: 'The autumn fair wants 2 Pumpkin', crop: 'pumpkin', need: 2, reward: 110 },
      { id: 'q-moonbloom', text: 'The night market wants 2 Moonbloom', crop: 'moonbloom', need: 2, reward: 150 },
    ];
    G.questsDone = 2;
    G.hoverShot = { bed: 0, plot: 4 };
    return;
  }
  // Winter Day 2: snow on the beds, moonbloom glowing in the cold,
  // the calendar on Winter, the shop's fourth bed still to buy.
  G.seasonIndex = 3;
  G.day = 2;
  G.year = 1;
  G.weather = 'cloudy';
  G.coins = 312;
  G.earned = 480;
  G.score = 530;
  G.tool = 'seed';
  G.selectedCrop = 'moonbloom';
  stockSeeds(G, { radish: 2, lettuce: 0, carrot: 2, strawberry: 0, sunflower: 0, tomato: 0, pumpkin: 1, moonbloom: 4 });
  G.basket = { moonbloom: 2, radish: 3 };
  G.beds[2].unlocked = true;
  G.upgrades = { bed3: true, can2: true, sprinkler: true };
  setPlot(G, 0, 0, 'moonbloom', 1, 60);
  setPlot(G, 0, 1, 'moonbloom', 0.7, 55);
  setPlot(G, 0, 2, 'radish', 0.5, 50);
  setPlot(G, 0, 3, null, 0, 40);
  setPlot(G, 0, 4, 'moonbloom', 0.3, 65);
  setPlot(G, 0, 5, 'radish', 1, 45);
  setPlot(G, 1, 0, 'moonbloom', 0.85, 60);
  setPlot(G, 1, 1, null, 0, 35, { weed: true });
  setPlot(G, 1, 2, 'radish', 0.65, 55);
  setPlot(G, 1, 3, 'moonbloom', 0.55, 60);
  setPlot(G, 1, 4, null, 0, 40);
  setPlot(G, 1, 5, 'radish', 0.2, 50);
  setPlot(G, 2, 0, 'moonbloom', 0.4, 70);
  setPlot(G, 2, 1, 'radish', 0.9, 45);
  setPlot(G, 2, 2, null, 0, 40);
  setPlot(G, 2, 3, 'moonbloom', 0.15, 75);
  setPlot(G, 2, 4, 'radish', 0.45, 50);
  setPlot(G, 2, 5, null, 0, 35);
  G.quests = [
    { id: 'q-moonbloom', text: 'The night market wants 2 Moonbloom', crop: 'moonbloom', need: 2, reward: 150 },
  ];
  G.questsDone = 2;
  G.hoverShot = { bed: 0, plot: 0 };
}
