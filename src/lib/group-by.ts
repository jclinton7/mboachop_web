/**
 * @module group-by
 * @unit Unit 2 — TypeScript for the Browser (RIA 305)
 * @exercise Exercise 4 (ex04): A Generic `groupBy`
 *
 * Demonstrates TypeScript generics (`<T, K>`) and `Iterable<T>` to group any
 * sequence of items by a caller-supplied key selector into a `Map<K, T[]>`.
 */

/**
 * Groups items from any `Iterable<T>` by the key returned from `keyOf`.
 *
 * Step 1: Allocate a `Map<K, T[]>` so keys can be any type (strings, numbers, etc.).
 * Step 2: Iterate `items`, compute `key = keyOf(item)`, and append `item` to
 *         the existing bucket or create a new `[item]` bucket.
 *
 * @typeParam T - Element type in the input iterable.
 * @typeParam K - Key type produced by `keyOf`.
 * @param items - Any iterable collection (array, Set, generator, etc.).
 * @param keyOf - Pure function mapping each item to its group key.
 * @returns A `Map` from each key `K` to the array of matching `T` items.
 */
export function groupBy<T, K>(
  items: Iterable<T>,
  keyOf: (item: T) => K,
): Map<K, T[]> {
  const groups = new Map<K, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  return groups;
}
