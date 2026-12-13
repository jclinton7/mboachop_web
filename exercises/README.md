# MboaChop Web — Exercises Guide

This folder (`exercises/`) contains five hands-on **"Try it"** exercises (`ex01` through `ex05`), each paired with its acceptance test. Every exercise is designed to be implemented inside the main `src/` directory of the project and verified with Vitest (`npm test`) and TypeScript (`npm run typecheck`).

## Quick Verification

After completing all exercises in `src/`, run:

```sh
npm run typecheck    # Verify TypeScript types across the project
npm test -- ex0      # Run all five exercise test suites (ex01–ex05)
```

---

## Exercise 1 (`ex01`): Vendor Opening Hours

### What This Exercise Is About
This exercise is about **time-range comparison using `HH:MM` strings** and **TypeScript utility types (`Pick`)**.  
In `src/lib/menu.ts`, a `Vendor` has `opensAt` and `closesAt` fields formatted as 24-hour two-digit strings (e.g., `"06:30"` and `"21:00"`). Because two-digit `"HH:MM"` strings sort lexicographically in chronological order, you can check whether a vendor is open at a given time without parsing dates—while remembering that the opening time is **inclusive** (`opensAt <= time`) and the closing time is **exclusive** (`time < closesAt`).

### Step-by-Step Guide

1. **Create the implementation file** at `src/lib/opening.ts`.
2. **Import the `Vendor` type** from `./menu.ts`.
3. **Define and export `isOpenAt(vendor, time)`**:
   - Type `vendor` as `Pick<Vendor, "opensAt" | "closesAt">` so the function only depends on the two time fields.
   - Type `time` as `string` and return a `boolean`.
   - Return `vendor.opensAt <= time && time < vendor.closesAt`.
4. **Add the acceptance test** at `src/checkpoints/ex01-opening.test.ts` (copied from `exercises/ex01/src/checkpoints/ex01-opening.test.ts`), which tests Chez Maman Suzanne's hours (`06:30–21:00`):
   - Open at `"06:30"`, `"12:00"`, and `"20:59"` (`true`).
   - Closed at `"05:59"`, `"21:00"`, and `"21:30"` (`false`).
5. **Run the test**:
   ```sh
   npm test -- ex01
   ```

---

## Exercise 2 (`ex02`): Event Loop Order with `async`/`await`

### What This Exercise Is About
This exercise is about **the JavaScript event loop**: how **synchronous code**, **microtasks** (`queueMicrotask`, `Promise.then`, `await` continuations), and **macrotasks/timers** (`setTimeout(..., 0)`) are scheduled and executed.  
Specifically, it models a user tapping `"Pay with mobile money"` (`payClicked`) where an `async` function runs synchronously up to its first `await`, yields control back to the caller, and then resumes via the microtask queue before any `setTimeout` callback executes.

### Step-by-Step Guide

1. **Create the lab module** at `src/lab/pay.ts`.
2. **Implement `payClicked(log: (line: string) => void): Promise<void>`**:
   - Log `"tap: pay"` synchronously.
   - Schedule `setTimeout(() => log("timer: show spinner"), 0)` (macrotask queue).
   - Schedule `queueMicrotask(() => log("microtask: disable button"))` (microtask queue).
   - `await Promise.resolve()` — pauses `payClicked` and queues the rest of the function as a microtask, returning a pending `Promise` to the caller.
   - After `await`, log `"after await: request sent"`.
   - Queue `Promise.resolve().then(() => log("then: receipt drafted"))` (another microtask).
   - Log `"handler: end"` synchronously in that resumed microtask.
3. **Trace the execution order** and add the test at `src/checkpoints/ex02-pay.test.ts`:
   1. `"tap: pay"` (synchronous inside `payClicked` before `await`)
   2. `"caller: continues"` (synchronous in the caller right after `payClicked` yields at `await`)
   3. `"microtask: disable button"` (first microtask queued)
   4. `"after await: request sent"` (continuation of `await Promise.resolve()`)
   5. `"handler: end"` (rest of the `async` function body)
   6. `"then: receipt drafted"` (microtask queued after the `await`)
   7. `"timer: show spinner"` (macrotask from `setTimeout(..., 0)` runs after all microtasks drain)
4. **Run the test**:
   ```sh
   npm test -- ex02
   ```

---

## Exercise 3 (`ex03`): Defensive `localStorage` Persistence

### What This Exercise Is About
This exercise is about **browser `localStorage` persistence with graceful error handling**.  
In real browsers, `localStorage` can throw `SecurityError` (when cookies/storage are blocked) or `QuotaExceededError` (when storage is full). Your helper functions must remember the last vendor ID Clarisse opened under the key `"mboachop:last-vendor"`, while never crashing the application if storage is unavailable or throws.

### Step-by-Step Guide

1. **Create the module** at `src/lib/last-vendor.ts`.
2. **Define the storage key constant**:
   ```ts
   const KEY = "mboachop:last-vendor";
   ```
3. **Implement `rememberVendor(id: string, storage = localStorage): void`**:
   - Accept an optional `storage` parameter defaulting to `localStorage` (this makes it easy to unit-test with a mock `Storage` object).
   - Wrap `storage.setItem(KEY, id)` in a `try { ... } catch { ... }` block so storage errors are silently ignored.
4. **Implement `lastVendor(storage = localStorage): string | undefined`**:
   - Wrap `storage.getItem(KEY) ?? undefined` in a `try { ... } catch { return undefined; }` block so `null` or thrown errors both result in `undefined`.
5. **Add the acceptance test** at `src/checkpoints/ex03-last-vendor.test.ts`, verifying:
   - Returns `undefined` when nothing is stored yet.
   - Persists and retrieves the vendor ID across calls.
   - Never throws when `getItem`/`setItem` throw `SecurityError` or `QuotaExceededError`.
6. **Run the test**:
   ```sh
   npm test -- ex03
   ```

---

## Exercise 4 (`ex04`): HTTP Cache Revalidation with `ETag`

### What This Exercise Is About
This exercise is about **HTTP conditional requests and cache revalidation** using `ETag` and `If-None-Match`.  
Instead of re-downloading an entire JSON menu when the client already has a cached copy, the client sends the cached `ETag` in the `If-None-Match` request header. If the server's resource has not changed, it responds with **`304 Not Modified`** (with no body); if it has changed, it responds with **`200 OK`** and the new body.

### Step-by-Step Guide

1. **Create the module** at `src/lib/revalidate.ts`.
2. **Implement `isStillFresh(url: string, etag: string, fetchFn: typeof fetch = fetch): Promise<boolean>`**:
   - Call `await fetchFn(url, { headers: { "If-None-Match": etag } })`.
   - Return `response.status === 304`.
3. **Add the acceptance test** at `src/checkpoints/ex04-revalidate.test.ts`:
   - Starts the Vite dev server (`startDevServer()`).
   - Fetches `MENU_URL` once to read its `etag` response header, then asserts `isStillFresh(origin + MENU_URL, etag)` returns `true` (`304`).
   - Sends a stale ETag (`W/"0-0"`) and asserts `isStillFresh` returns `false` (`200`).
4. **Run the test**:
   ```sh
   npm test -- ex04
   ```

---

## Exercise 5 (`ex05`): Minimal HTTP SSR Server

### What This Exercise Is About
This exercise is about **Server-Side Rendering (SSR) over HTTP** using Node's built-in `node:http` module.  
You build a small HTTP server (`menuServer`) that renders the vendor menu HTML page at request time for `GET /menu` using `renderMenuPage(menu)` from `src/menu/render-html.ts`, and returns a structured JSON `404` error (`{ "detail": "Not Found" }`) for any other route or method.

### Step-by-Step Guide

1. **Create the server module** at `src/server/menu-server.ts`.
2. **Import dependencies**:
   - `createServer`, `type Server` from `"node:http"`
   - `type VendorMenu` from `"../lib/menu.ts"`
   - `renderMenuPage` from `"../menu/render-html.ts"`
3. **Implement `menuServer(menu: VendorMenu): Server`**:
   - Use `createServer((request, response) => { ... })`.
   - If `request.method === "GET" && request.url === "/menu"`:
     - Write status `200` with header `"Content-Type": "text/html; charset=utf-8"`.
     - End the response with `renderMenuPage(menu)` and `return`.
   - For all other requests:
     - Write status `404` with header `"Content-Type": "application/json"`.
     - End the response with `JSON.stringify({ detail: "Not Found" })`.
4. **Add the acceptance test** at `src/checkpoints/ex05-menu-server.test.ts`:
   - Starts the server on an ephemeral port (`server.listen(0, ...)`).
   - Verifies `GET /menu` returns `200`, `text/html; charset=utf-8`, and contains `<h1>Chez Maman Suzanne</h1>`.
   - Verifies any other path (e.g., `/menu/old`) returns `404` with JSON `{ detail: "Not Found" }`.
5. **Run the test**:
   ```sh
   npm test -- ex05
   ```
