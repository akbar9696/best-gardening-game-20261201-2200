// Sunpatch Garden — a tiny seeded random generator so a screenshot scene
// and a day's weather are the same every time they are built from one seed.
// Gameplay randomness comes from here too, never from Math.random, so the
// ?shot= scenes render identically on every machine.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A stable day seed: day 1 always rolls the same weather and prices.
export function daySeed(seed, day) {
  return (seed * 2654435761 + day * 40503) >>> 0;
}

export function pickWeighted(rng, entries) {
  let total = 0;
  for (const [, weight] of entries) total += weight;
  let roll = rng() * total;
  for (const [value, weight] of entries) {
    roll -= weight;
    if (roll <= 0) return value;
  }
  return entries[entries.length - 1][0];
}
