// Modern JavaScript, applied to the seed. One feature per function.
export interface Priced {
  readonly name: string;
  readonly priceFcfa: number;
}
const byPrice = (a: Priced, b: Priced): number => a.priceFcfa - b.priceFcfa;

// arrow function, destructuring in the parameter, template literal
export const label = ({ name, priceFcfa }: Priced): string =>
  `${name} (${priceFcfa})`;

// spread to copy (sort() changes the array it sorts), rest element
export function cheapestFirst(items: readonly Priced[]): [Priced, Priced[]] {
  const [cheapest, ...others] = [...items].sort(byPrice);
  if (cheapest === undefined) throw new RangeError("no items");
  return [cheapest, others];
}

// object spread: a changed copy, the original stays as it was
export const withPrice = (item: Priced, priceFcfa: number): Priced =>
  ({ ...item, priceFcfa });

// a class with a private field; for...of and [...list] use its iterator
export class PriceList implements Iterable<Priced> {
  #items: Priced[] = [];
  add(item: Priced): this {
    this.#items = [...this.#items, item];
    return this;
  }
  *[Symbol.iterator](): Iterator<Priced> {
    yield* [...this.#items].sort(byPrice);
  }
}

export function totalOf(items: Iterable<Priced>): number {
  let total = 0; // let: it is reassigned; everything else is const
  for (const { priceFcfa } of items) total += priceFcfa;
  return total;
}
