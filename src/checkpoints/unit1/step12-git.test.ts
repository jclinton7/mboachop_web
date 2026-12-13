// @vitest-environment node
import { readProjectFile } from "../helpers.ts";

const ignored = readProjectFile(".gitignore").split("\n");

test("installed and generated folders stay out of Git", () => {
  expect(ignored).toEqual(expect.arrayContaining(["node_modules", "dist"]));
});

test("the sources, the data and the lock file are not ignored", () => {
  for (const kept of ["src/", "public/", "package-lock.json"]) {
    expect(ignored).not.toContain(kept);
  }
});
