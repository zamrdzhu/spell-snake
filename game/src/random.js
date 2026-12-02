// Spell Snake: a tiny seeded random source, so a screenshot scene (or a replay) can be
// reproduced exactly from its seed while a real game still feels random.
export function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A whole number in [0, max), from the seeded source. */
export function nextInt(random, max) {
  return Math.floor(random() * max);
}

/** A copy of `list` shuffled by the seeded source (Fisher-Yates). */
export function shuffled(random, list) {
  const copy = [...list];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = nextInt(random, index + 1);
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

/** One item picked from `list` by the seeded source. */
export function pick(random, list) {
  return list[nextInt(random, list.length)];
}

/** One item picked from `list`, skipping anything in `exclude` (a Set of values). */
export function pickExcluding(random, list, exclude) {
  const allowed = list.filter((item) => !exclude.has(item));
  return allowed.length > 0 ? pick(random, allowed) : null;
}
