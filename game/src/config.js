// Sunpatch Garden — tuning data: every crop, season and tool in one place.
// The numbers are the game's economy: what each crop costs, how long it takes,
// what it sells for, and which season rewards it. Nothing here is copied from
// another game; the crop list and the payoff curve are this game's own design.

export const GAME_TITLE = 'Sunpatch Garden';

export const SEASON_LENGTH = 10; // days per season
export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', bonus: 'Radish & lettuce thrive', sky: '#bfe8ff' },
  { id: 'summer', name: 'Summer', color: '#f2b705', bonus: 'Strawberry & tomato thrive', sky: '#ffe9a8' },
  { id: 'autumn', name: 'Autumn', color: '#e07b39', bonus: 'Carrot & pumpkin thrive', sky: '#ffd9b0' },
  { id: 'winter', name: 'Winter', color: '#7fb2d9', bonus: 'Only hardy carrot grows well', sky: '#dceefb' },
];

// One crop: its schedule (days to harvest), its price, its season, and the
// palette its plant is drawn in. Payoff grows with schedule so the player
// must choose between fast coins now and bigger coins later.
export const CROPS = [
  {
    id: 'radish', name: 'Radish', days: 2, seedCost: 3, sellBase: 8,
    season: 'spring', leaf: '#3f9e4d', fruit: '#d94f5c',
    blurb: 'Fast and cheap. Spring favourite.',
  },
  {
    id: 'lettuce', name: 'Lettuce', days: 2, seedCost: 4, sellBase: 9,
    season: 'spring', leaf: '#69b455', fruit: '#8ed081',
    blurb: 'Leafy, quick, reliable.',
  },
  {
    id: 'strawberry', name: 'Strawberry', days: 3, seedCost: 6, sellBase: 16,
    season: 'summer', leaf: '#2f8f3e', fruit: '#e83e6b',
    blurb: 'Sweet summer berries.',
  },
  {
    id: 'tomato', name: 'Tomato', days: 4, seedCost: 8, sellBase: 24,
    season: 'summer', leaf: '#357c2e', fruit: '#e23b2e',
    blurb: 'Slow vine, big payoff.',
  },
  {
    id: 'carrot', name: 'Carrot', days: 3, seedCost: 5, sellBase: 14,
    season: 'autumn', leaf: '#4c9a45', fruit: '#ef8f2e',
    blurb: 'Hardy — grows even in winter.',
  },
  {
    id: 'pumpkin', name: 'Pumpkin', days: 6, seedCost: 12, sellBase: 40,
    season: 'autumn', leaf: '#3d7a33', fruit: '#f08c1e',
    blurb: 'Six days for the biggest prize.',
  },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// Growth stages: 0 seed, 1 sprout, 2 young, 3 grown, 4 ready to pick.
export const STAGE_NAMES = ['Seed', 'Sprout', 'Young', 'Grown', 'Ready!'];
export const STAGE_COUNT = 5;

export const TOOLS = [
  { id: 'plant', name: 'Plant', key: '1', hint: 'Click a bed to plant the selected seed' },
  { id: 'water', name: 'Water', key: '2', hint: 'Click a bed to water it (+70 moisture)' },
  { id: 'harvest', name: 'Harvest', key: '3', hint: 'Click a ready crop to pick it' },
  { id: 'compost', name: 'Compost', key: '4', hint: 'Click a bed to feed its soil (+45, costs 4 coins)' },
];

export const TUNING = {
  beds: 4, // rows of beds
  plotsPerBed: 4, // plots in each bed
  startCoins: 40,
  startSeeds: { radish: 3, lettuce: 2, carrot: 1 },
  moistureStart: 50,
  moistureWater: 70, // watering adds this much
  moistureDryPerDay: 30, // moisture lost overnight
  moistureNeed: 25, // below this a crop does not grow
  moistureRain: 80, // rain adds this much to every plot
  fertilityStart: 100,
  fertilityPerHarvest: 12, // soil spent by one harvest
  fertilityCompost: 45,
  compostCost: 4,
  growthInSeason: 1.0,
  growthOutSeason: 0.5,
  growthWinter: 0.5, // winter slows everything except hardy carrot
  growthFertilityFloor: 0.6, // poor soil still grows, just slower
  sellInSeason: 1.25, // the season's crops pay a premium
  sellOutSeason: 0.8,
  goalCoins: 500, // earn this much before autumn ends
  goalDay: 30, // end of autumn, day 30
  weatherSun: 0.65, // daily weather odds, rolled from the day seed
  weatherCloud: 0.2,
};

export function seasonOfDay(day) {
  const index = Math.floor((day - 1) / SEASON_LENGTH) % SEASONS.length;
  return SEASONS[index];
}

export function dayInSeason(day) {
  return ((day - 1) % SEASON_LENGTH) + 1;
}

export function seasonDayCount(day) {
  return SEASON_LENGTH;
}
