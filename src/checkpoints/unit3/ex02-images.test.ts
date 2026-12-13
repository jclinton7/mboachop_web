import { imageFindings } from "../../a11y/images.ts";

test("an image without alt is reported, alt='' is fine", () => {
  document.body.innerHTML = `
    <img src="/img/ndole.jpg" alt="Ndolè plantain in a bowl">
    <img src="/img/leaf.svg" alt="">
    <img src="/img/poulet-dg.jpg">`;
  expect(imageFindings(document)).toEqual([
    { rule: "alt", message: '<img src="/img/poulet-dg.jpg"> has no alt' },
  ]);
});

test("the basket page has no image to fix", () => {
  document.body.innerHTML = "<main><h1>Basket</h1></main>";
  expect(imageFindings(document)).toEqual([]);
});
