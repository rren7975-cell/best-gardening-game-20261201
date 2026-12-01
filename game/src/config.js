// Sproutwood Garden — tuning and content tables.
// Every crop, season, tool and shop item lives here so the rest of the
// game reads data, never magic numbers.
export const VIEW = { width: 1280, height: 720 };

// The garden: 4 beds, 6 plots each. Beds 3 and 4 start locked and are
// bought in the shop, so the garden visibly grows as you earn.
export const BEDS = 4;
export const PLOTS_PER_BED = 6;
export const PLOT_W = 210;
export const PLOT_H = 56;
export const BED_GAP_X = 36;
export const BED_GAP_Y = 16;
export const GARDEN_X = 300;
export const GARDEN_Y = 118;

// A season lasts 7 days; the year cycles Spring -> Summer -> Autumn -> Winter.
export const DAYS_PER_SEASON = 7;
export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#8fce7a', sky: '#bfe6f2', soil: '#7a5230' },
  { id: 'summer', name: 'Summer', color: '#f2c14e', sky: '#a8dcf0', soil: '#6e4a28' },
  { id: 'autumn', name: 'Autumn', color: '#e08a4e', sky: '#f2d3a0', soil: '#5f4126' },
  { id: 'winter', name: 'Winter', color: '#9fc4e8', sky: '#dfe9f2', soil: '#4e3a28' },
];

// Crops. growDays is days from seed to harvest at full water in a good
// season. yield is how many pieces one plot gives. A crop planted outside
// its seasons grows at half speed and yields one less (never below 1).
export const CROPS = [
  { id: 'radish', name: 'Radish', seed: 4, sell: 9, growDays: 2, yield: 2, seasons: ['spring', 'autumn'], sprout: '#7ac74f', ripe: '#e14b6a', leaf: '#3f9e4d' },
  { id: 'lettuce', name: 'Lettuce', seed: 5, sell: 10, growDays: 2, yield: 2, seasons: ['spring', 'autumn'], sprout: '#8fd35a', ripe: '#5cb85c', leaf: '#4da34d' },
  { id: 'carrot', name: 'Carrot', seed: 7, sell: 14, growDays: 3, yield: 2, seasons: ['spring', 'summer', 'autumn'], sprout: '#6fbf4a', ripe: '#f07f2e', leaf: '#3f9e4d' },
  { id: 'strawberry', name: 'Strawberry', seed: 10, sell: 18, growDays: 3, yield: 3, seasons: ['spring', 'summer'], sprout: '#6fbf4a', ripe: '#e63946', leaf: '#2f8f3a' },
  { id: 'sunflower', name: 'Sunflower', seed: 12, sell: 22, growDays: 3, yield: 1, seasons: ['summer'], sprout: '#7ac74f', ripe: '#f7c948', leaf: '#3f9e4d' },
  { id: 'tomato', name: 'Tomato', seed: 14, sell: 26, growDays: 4, yield: 3, seasons: ['summer'], sprout: '#6fbf4a', ripe: '#d62828', leaf: '#2f7d32' },
  { id: 'pumpkin', name: 'Pumpkin', seed: 18, sell: 38, growDays: 5, yield: 2, seasons: ['autumn'], sprout: '#6fbf4a', ripe: '#ef7d1a', leaf: '#2f7d32' },
  { id: 'moonbloom', name: 'Moonbloom', seed: 25, sell: 55, growDays: 4, yield: 1, seasons: ['autumn', 'winter'], sprout: '#8fa8e8', ripe: '#b7a6f2', leaf: '#5a6fc0' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// Tools on the bottom toolbelt. Keys 1-6 select them.
export const TOOLS = [
  { id: 'seed', name: 'Seeds', key: '1', tip: 'Click a plot to plant the selected seed' },
  { id: 'can', name: 'Watering Can', key: '2', tip: 'Click a plot to water it (+60 moisture)' },
  { id: 'hoe', name: 'Hoe', key: '3', tip: 'Click a plot to clear weeds' },
  { id: 'feed', name: 'Fertiliser', key: '4', tip: 'Click a growing crop: +1 growth, richer soil' },
  { id: 'net', name: 'Bug Net', key: '5', tip: 'Click a crop to chase the aphids away' },
  { id: 'hand', name: 'Harvest Hand', key: '6', tip: 'Click a ripe crop to harvest it' },
];

// Shop: seeds are bought per packet in the seed panel; these are the
// permanent upgrades and one-off goods.
export const SHOP = [
  { id: 'bed3', name: 'Third Bed (6 plots)', cost: 60, desc: 'Unlocks the third garden bed.', once: true },
  { id: 'bed4', name: 'Fourth Bed (6 plots)', cost: 120, desc: 'Unlocks the fourth garden bed.', once: true },
  { id: 'can2', name: 'Brass Watering Can', cost: 80, desc: 'Waters a plot fully (+100 moisture).', once: true },
  { id: 'sprinkler', name: 'Sprinkler', cost: 150, desc: 'Rain or shine, every plot starts each day damp.', once: true },
  { id: 'scarecrow', name: 'Scarecrow', cost: 70, desc: 'Aphids visit half as often.', once: true },
  { id: 'feedbag', name: 'Fertiliser Bag x5', cost: 25, desc: 'Five scoops of fertiliser for your crops.', once: false },
  { id: 'ladybug', name: 'Ladybird Box', cost: 40, desc: 'Ladybirds eat every aphid in the garden now.', once: false },
];

// Market board orders: deliver the harvest, earn coins + a bonus.
export const QUEST_POOL = [
  { id: 'q-radish', text: 'The soup kitchen needs 4 Radish', crop: 'radish', need: 4, reward: 45 },
  { id: 'q-carrot', text: 'A rabbit farmer wants 4 Carrot', crop: 'carrot', need: 4, reward: 60 },
  { id: 'q-strawberry', text: 'The jam stall wants 5 Strawberry', crop: 'strawberry', need: 5, reward: 90 },
  { id: 'q-sunflower', text: 'The florist wants 3 Sunflower', crop: 'sunflower', need: 3, reward: 75 },
  { id: 'q-tomato', text: 'The trattoria needs 5 Tomato', crop: 'tomato', need: 5, reward: 120 },
  { id: 'q-pumpkin', text: 'The autumn fair wants 2 Pumpkin', crop: 'pumpkin', need: 2, reward: 110 },
  { id: 'q-moonbloom', text: 'The night market wants 2 Moonbloom', crop: 'moonbloom', need: 2, reward: 150 },
  { id: 'q-lettuce', text: 'The salad bar wants 5 Lettuce', crop: 'lettuce', need: 5, reward: 55 },
];

export const WEATHER = [
  { id: 'sunny', name: 'Sunny', rain: false },
  { id: 'cloudy', name: 'Cloudy', rain: false },
  { id: 'rain', name: 'Rain', rain: true },
];

// Starting purse and seed stock: enough to plant the first bed at once.
export const START_COINS = 40;
export const START_SEEDS = { radish: 4, lettuce: 3, carrot: 3, strawberry: 2, sunflower: 0, tomato: 0, pumpkin: 0, moonbloom: 0 };

export const SAVE_KEY = 'sproutwood-garden-save-v1';
