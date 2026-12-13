// One repeatable stream for gameplay; rendering does not draw from this stream.
export function random(seedValue = 91827) {
  let accumulator = seedValue >>> 0;
  return function nextFraction() {
    accumulator += 0x6d2b79f5;
    let scrambled = Math.imul(accumulator ^ accumulator >>> 15, accumulator | 1);
    scrambled ^= scrambled + Math.imul(scrambled ^ scrambled >>> 7, scrambled | 61);
    return ((scrambled ^ scrambled >>> 14) >>> 0) / 0x100000000;
  };
}
export function clamp(value, minimum, maximum) { return Math.min(maximum, Math.max(minimum, value)); }
export function weighted(candidates, score, nextFraction) {
  let threshold = nextFraction() * candidates.reduce((total, candidate) => total + score(candidate), 0);
  for (const candidate of candidates) {
    threshold -= score(candidate);
    if (threshold <= 0) return candidate;
  }
  return candidates.at(-1);
}
