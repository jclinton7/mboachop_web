// Remember which vendor Clarisse opened last, if the browser lets us.
const KEY = "mboachop:last-vendor";

export function rememberVendor(id: string, storage = localStorage): void {
  try {
    storage.setItem(KEY, id);
  } catch {
    // storage full, blocked or disabled: the app still works, it forgets
  }
}

export function lastVendor(storage = localStorage): string | undefined {
  try {
    return storage.getItem(KEY) ?? undefined;
  } catch {
    return undefined;
  }
}
