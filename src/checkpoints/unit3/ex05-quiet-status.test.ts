import { screen } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { connectQuietStatus } from "../../widget/quiet-status.ts";
import { plain } from "../helpers.ts";
import { clarisse, mountPage } from "./page.ts";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test("five quick clicks: one announcement, 500 ms after the last", async () => {
  mountPage(clarisse);
  const quiet = document.createElement("p");
  quiet.setAttribute("role", "status");
  document.querySelector("main")!.append(quiet);
  connectQuietStatus(document.body, quiet);
  const changes: string[] = [];
  new MutationObserver(() => changes.push(plain(quiet.textContent))).observe(
    quiet,
    { childList: true },
  );
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  const more = screen.getByRole("button", { name: "One more Ndolè plantain" });
  for (let i = 0; i < 5; i++) await user.click(more);
  await vi.advanceTimersByTimeAsync(499);
  expect(changes).toEqual([]); // still waiting
  await vi.advanceTimersByTimeAsync(1);
  expect(changes).toEqual(["Ndolè plantain now 7, total 13 500 FCFA"]);
});
