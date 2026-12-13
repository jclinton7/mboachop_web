// @vitest-environment node
import { readFileSync } from "node:fs";

interface PackageJson {
  type: string;
  scripts: Record<string, string>;
  devDependencies: Record<string, string>;
}
const pkg = JSON.parse(readFileSync("package.json", "utf8")) as PackageJson;

test("the project is an ES module package", () => {
  expect(pkg.type).toBe("module");
});

test("the everyday scripts exist", () => {
  const names = Object.keys(pkg.scripts);
  expect(names).toEqual(expect.arrayContaining(["dev", "build", "test"]));
});

test("every tool version is pinned exactly", () => {
  for (const [name, version] of Object.entries(pkg.devDependencies)) {
    expect(version, name).toMatch(/^\d+\.\d+\.\d+$/);
  }
});
