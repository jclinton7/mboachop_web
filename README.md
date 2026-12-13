# Step-by-Step Exercise Solutions

This section explains **why** each exercise solution works. It is more detailed than the exercise table above and is intended for learning or revision.

## How to verify a solution

1. Open the implementation file named in the exercise.
2. Compare it with the matching acceptance test.
3. Run the targeted test:

   ```sh
   npm test -- ex01
   ```

4. Fix one failing exercise at a time, then run the full project checks:

   ```sh
   npm run typecheck
   npm test
   npm run seed
   npm run build
   ```

The tests in `src/checkpoints/unit1/`, `src/checkpoints/unit2/`, and `src/checkpoints/unit3/` are the acceptance criteria. Passing all 167 tests means that the implementation meets the expected behavior.

## Unit 1 — Web Platform and RIA Architecture

### U1 ex01 — Vendor opening hours

**Problem:** Determine whether a vendor is open at a `"HH:MM"` time.

**Solution file:** `src/lib/opening.ts`

**Reasoning:**

1. `Pick<Vendor, "opensAt" | "closesAt">` creates a small object type containing only the fields needed by the function.
2. Times are always zero-padded strings such as `"06:30"` and `"21:00"`.
3. Strings with the same format can be compared lexicographically in chronological order.
4. Opening is inclusive, so the function uses `opensAt <= time`.
5. Closing is exclusive, so the function uses `time < closesAt`.

```ts
return vendor.opensAt <= time && time < vendor.closesAt;
```

This makes `"21:00"` closed even though the vendor closes at that exact time.

**Try this boundary:** test `"06:30"`, `"20:59"`, `"21:00"`, and `"21:30"`.

### U1 ex02 — Event loop order

**Problem:** Predict the order in which synchronous code, microtasks, and a timer run.

**Solution file:** `src/lab/pay.ts`

**Reasoning:**

1. `payClicked()` begins immediately and logs `"tap: pay"`.
2. `setTimeout(..., 0)` queues a macrotask for a later event-loop turn.
3. `queueMicrotask(...)` queues the disable-button action in the microtask queue.
4. `await Promise.resolve()` pauses `payClicked()` and returns control to the caller.
5. The caller logs `"caller: continues"` while the async function is paused.
6. After synchronous JavaScript finishes, the microtask queue resumes `payClicked()`.
7. The function logs `"after await: request sent"` and `"handler: end"`, then schedules the `.then()` microtask.
8. The timer runs only after the microtask queue is empty.

Expected order:

```text
tap: pay
caller: continues
microtask: disable button
after await: request sent
handler: end
then: receipt drafted
timer: show spinner
```

**Key idea:** `await` yields, but microtasks do not wait for the next macrotask.

### U1 ex03 — Defensive storage

**Problem:** Remember the last vendor without crashing when browser storage is unavailable.

**Solution file:** `src/lib/last-vendor.ts`

**Reasoning:**

1. The key is a small constant: `"mboachop:last-vendor"`.
2. `storage` is an optional parameter and defaults to `localStorage`, making the function easy to test with mock objects.
3. `rememberVendor()` wraps `storage.setItem()` in `try/catch`.
4. `lastVendor()` wraps `storage.getItem()` in `try/catch`.
5. `getItem()` returns `null` when nothing is stored, so `?? undefined` converts it to the exercise's return type.
6. If storage throws for security or quota reasons, the function returns `undefined` or silently skips writing.

The application stays usable when storage is blocked or full.

### U1 ex04 — HTTP cache revalidation

**Problem:** Ask the server whether a cached menu is still valid using an ETag.

**Solution file:** `src/lib/revalidate.ts`

**Reasoning:**

1. Read the cached copy's ETag from the previous response.
2. Send it using the `"If-None-Match"` request header.
3. If the server resource has not changed, it returns `304 Not Modified`.
4. If it has changed, it returns `200 OK`.

```ts
const response = await fetchFn(url, {
  headers: { "If-None-Match": etag },
});
return response.status === 304;
```

The function is injectable with `fetchFn`, so tests do not need to depend on a real network request.

### U1 ex05 — Minimal HTTP server

**Problem:** Serve an SSR menu page and return a JSON 404 for everything else.

**Solution file:** `src/server/menu-server.ts`

**Reasoning:**

1. `createServer()` creates a Node HTTP server.
2. Only `GET /menu` is accepted.
3. That route sets `Content-Type: text/html; charset=utf-8` and returns `renderMenuPage(menu)`.
4. Every other method or path returns `404`.
5. The fallback response uses `Content-Type: application/json` and the platform error body:

   ```json
   { "detail": "Not Found" }
   ```

The server function only creates the server. The test controls when it listens and closes.

## Unit 2 — TypeScript for the Browser

### U2 ex01 — Meals Clarisse can afford

**Problem:** Select available meals using optional spiciness and maximum-price filters.

**Solution file:** `src/model/filters.ts`

**Reasoning:**

1. `isMeal` uses `product.type === "Meal"` as a user-defined type guard.
2. `.filter(isMeal)` narrows `Product[]` to `Meal[]`.
3. The availability check removes sold-out meals.
4. `spicy === undefined || m.spicy === spicy` means no spiciness preference is the default.
5. `maxPrice === undefined || m.priceFcfa <= maxPrice` means no budget limit is the default.

This also demonstrates that runtime filtering and static TypeScript narrowing can work together.

### U2 ex02 — Vendor schema

**Problem:** Validate untrusted vendor records at a runtime boundary.

**Solution file:** `src/model/vendor-schema.ts`

**Reasoning:**

1. `z.strictObject()` rejects unknown fields.
2. `z.uuid()` validates vendor and market IDs.
3. Cameroon phone numbers must match `^6[0-9]{8}$`.
4. A reusable `Time` schema validates `"HH:MM"` with hour `00–23` and minute `00–59`.
5. `.refine()` compares opening and closing strings and attaches an error to `"closesAt"`.
6. `z.infer<typeof VendorSchema>` creates the TypeScript `Vendor` type from the schema.

This keeps runtime validation and static typing from drifting apart.

### U2 ex03 — Optional vendor note

**Problem:** Save a note of at most 140 characters, or remove it completely if the text is blank.

**Solution file:** `src/basket/note.ts`

**Reasoning:**

1. Check whether the product exists in the basket.
2. Trim the note with `.trim()`.
3. If the result has more than 140 characters, return `NOTE_TOO_LONG`.
4. Copy the basket lines instead of mutating the original basket.
5. Remove the existing `note` property using destructuring.
6. Add `note` again only when the trimmed text is not empty.

The result is a discriminated union:

```text
{ ok: true, basket: ... }
or
{ ok: false, error: ... }
```

Empty notes are omitted (`undefined`), never stored as `null` or `""`.

### U2 ex04 — Generic `groupBy`

**Problem:** Group items of any type into a `Map` using a caller-defined key.

**Solution file:** `src/lib/group-by.ts`

**Reasoning:**

1. `<T, K>` describes the item type and key type independently.
2. `Iterable<T>` accepts arrays, sets, generators, and other iterable collections.
3. `keyOf(item)` computes the key.
4. If the key exists in the `Map`, append to its array.
5. Otherwise, create a new array containing the first item.

```ts
const group = groups.get(key);
if (group) group.push(item);
else groups.set(key, [item]);
```

No `any` cast is needed.

### U2 ex05 — Price every seed order

**Problem:** Load products and orders, calculate each order's total, and sort it oldest first.

**Solution file:** `src/lib/price-orders.ts`

**Reasoning:**

1. `loadShop(fetchFn)` loads and validates both JSON resources.
2. If loading failed, the typed `Loaded` failure is returned unchanged.
3. `priceIndex()` converts products into a lookup map for fast price access.
4. Each order's stored items are converted into basket lines.
5. `totals()` calculates items plus the 500 FCFA delivery fee.
6. ISO timestamps ending in `Z` sort correctly with `localeCompare()`.

The function separates data loading, calculation, sorting, and formatting. A failure in loading never continues into pricing.

**Main output:** a `PricedOrder[]` containing `created`, `status`, and `total`.

## Unit 3 — DOM, Events and Accessibility

### U3 ex01 — Grade a colour pair

**Problem:** Round a contrast ratio and assign a WCAG level.

**Solution file:** `src/a11y/grade.ts`

**Reasoning:**

1. Call `contrast(fg, bg)` to calculate the ratio.
2. Round it to two decimal places with `Math.round(ratio * 100) / 100`.
3. Use descending thresholds:
   - `>= 7`: `"AAA"`
   - `>= 4.5`: `"AA"`
   - `>= 3`: `"AA large text only"`
   - `< 3`: `"fail"`

The checks are ordered from strongest to weakest so the highest valid level wins.

### U3 ex02 — Image alt rule

**Problem:** Report images missing an `alt` attribute.

**Solution file:** `src/a11y/images.ts`

**Reasoning:**

1. Query `"img:not([alt])"` instead of `"img"`.
2. An image with `alt=""` matches `[alt]` and is therefore valid as decorative.
3. An image with no `alt` attribute becomes a finding.
4. Each finding has `rule: "alt"` and an explanatory message containing the image source.

This is an automated accessibility check, not a visual replacement for manual testing.

### U3 ex03 — Escape resets quantity

**Problem:** Pressing Escape inside a quantity input should restore `"1"` and focus the value.

**Solution file:** `src/widget/escape.ts`

**Reasoning:**

1. One listener is attached to the parent `catalogue` element.
2. This is event delegation: the listener responds to input events bubbling from children.
3. The listener ignores every key except `"Escape"`.
4. `event.target instanceof HTMLInputElement` ensures the target is a real input.
5. Set `box.value = "1"`.
6. Call `box.select()` so typing immediately replaces the selected text.

Pressing Escape on a button or link does nothing.

### U3 ex04 — Delete removes a basket line

**Problem:** Pressing Delete on a basket control should remove its line.

**Solution file:** `src/widget/delete-key.ts`

**Reasoning:**

1. Listen for `keydown` on the basket lines container.
2. Ignore every key except `"Delete"`.
3. Cast the target to `Element` and use `.closest("li")` to find the line.
4. Find that line's `[data-action="remove"]` button.
5. Call `.click()` instead of directly deleting the basket line.

Reusing the remove button keeps existing behavior synchronized:

- live status update
- basket redraw
- quantity and total recalculation
- focus repair

### U3 ex05 — Debounced status line

**Problem:** Rapid basket changes should cause only one screen-reader announcement.

**Solution file:** `src/widget/quiet-status.ts`

**Reasoning:**

1. Listen for the custom `basketchange` event on the widget root.
2. Store the pending timer in `timer`.
3. Before scheduling a new timer, clear the previous timer.
4. Wait for `delay` milliseconds, defaulting to 500 ms.
5. Only after that quiet period, write `message(detail)` into the live region.

For five rapid clicks, the timer is reset five times. Only the final timer survives, so the status announces the settled quantity and total.

## Common debugging workflow

When an exercise fails:

1. Read the acceptance test and identify the exact input and expected output.
2. Check the implementation file named in the exercise table.
3. Look for boundary mistakes, such as:
   - closing time being inclusive instead of exclusive
   - an optional field being `null` instead of omitted
   - storage operations not protected with `try/catch`
   - a microtask or timer being placed in the wrong queue
   - an element missing `alt`
   - a debounce timer not being cleared
4. Run the targeted test:

   ```sh
   npm test -- ex03
   ```

5. Run `npm run typecheck` after TypeScript changes.
6. Finish with `npm test` to detect regressions outside the targeted exercise.
