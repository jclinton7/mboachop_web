import { lastVendor, rememberVendor } from "../../lib/last-vendor.ts";
import { readMenu } from "../helpers.ts";

const { vendor } = readMenu();
beforeEach(() => localStorage.clear());

test("nothing remembered yet", () => {
  expect(lastVendor()).toBeUndefined();
});

test("remembers the vendor id across calls", () => {
  rememberVendor(vendor.id);
  expect(lastVendor()).toBe("7c737e75-653f-5210-b357-ab642d777bf6");
});

test("a storage that throws never breaks the page", () => {
  const broken = {
    getItem: () => { throw new Error("SecurityError"); },
    setItem: () => { throw new Error("QuotaExceededError"); },
  } as unknown as Storage;
  expect(() => rememberVendor(vendor.id, broken)).not.toThrow();
  expect(lastVendor(broken)).toBeUndefined();
});
