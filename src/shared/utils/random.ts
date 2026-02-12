// Simple Linear Congruential Generator for reproducible randomness
class RNG {
  private seed: number;

  constructor(seed: number = Date.now()) {
    this.seed = seed;
  }

  setSeed(seed: number) {
    this.seed = seed;
  }

  // Generate date-based integer for today
  static getDailySeed(): number {
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    return parseInt(today, 10);
  }

  // Returns float between 0 and 1
  next(): number {
    // LCG constants (MINSTD)
    const a = 16807;
    const m = 2147483647;
    this.seed = (a * this.seed) % m;
    return (this.seed - 1) / (m - 1);
  }

  // Helper for range
  range(min: number, max: number): number {
    return this.next() * (max - min) + min;
  }
}

export const rng = new RNG();
