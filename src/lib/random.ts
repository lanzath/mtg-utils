/**
 * Uniform integer in [min, max]. Uses the crypto RNG with rejection sampling so
 * that a d20 is not skewed by the modulo bias of `Math.random() * 20 | 0`.
 */
export function randomInt(min: number, max: number): number {
  const range = max - min + 1;
  if (range <= 0) return min;

  const cryptoApi = typeof crypto !== 'undefined' ? crypto : undefined;
  if (!cryptoApi?.getRandomValues) {
    return min + Math.floor(Math.random() * range);
  }

  const limit = Math.floor(0xffffffff / range) * range;
  const buffer = new Uint32Array(1);

  for (let attempt = 0; attempt < 64; attempt += 1) {
    cryptoApi.getRandomValues(buffer);
    if (buffer[0] < limit) return min + (buffer[0] % range);
  }

  return min + (buffer[0] % range);
}

export function pickOne<T>(items: readonly T[]): T {
  return items[randomInt(0, items.length - 1)];
}
