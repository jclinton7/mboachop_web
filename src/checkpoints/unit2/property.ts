// Property-style testing by hand: a seeded random generator and forAll.
// The same seed gives the same cases, so a failure can be replayed.

// #region random
export class Random {
  #state: number;
  constructor(seed: number) {
    this.#state = seed >>> 0;
  }
  next(): number { // mulberry32: a float in [0, 1)
    let t = (this.#state = (this.#state + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(min: number, max: number): number { // both ends included
    return min + Math.floor(this.next() * (max - min + 1));
  }
  pick<T>(items: readonly T[]): T {
    const item = items[this.int(0, items.length - 1)];
    if (item === undefined) throw new RangeError("nothing to pick");
    return item;
  }
}
// #endregion random

// #region forall
export function forAll<T>(
  generate: (random: Random) => T,
  property: (value: T) => void,
  { runs = 200, seed = 2026 } = {},
): void {
  const random = new Random(seed);
  for (let run = 1; run <= runs; run++) {
    const value = generate(random);
    try {
      property(value);
    } catch (error) {
      const where = `run ${run} of ${runs}, seed ${seed}`;
      throw new Error(`property failed (${where}): ${String(error)}`);
    }
  }
}
// #endregion forall
