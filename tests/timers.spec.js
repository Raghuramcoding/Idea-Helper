import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const example = path => pathToFileURL(resolve("Examples", path, "index.html")).href;
const arcade = example("video-games/card-battle-arcade-survival-for-casual-players");
const music = example("music/accessible-concert-guide");

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-01T10:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T10:00:01Z"));
});

test("an arcade round expires after ten elapsed seconds even with delayed callbacks", async ({ page }) => {
  await page.goto(arcade);
  await page.getByRole("button", { name: "Start 10-second round" }).click();
  await page.getByRole("button", { name: "Tap!" }).click();
  await page.clock.fastForward(11000);
  await expect(page.locator("#time-left")).toHaveText("0");
  await expect(page.getByRole("button", { name: "Tap!" })).toBeDisabled();
  await expect(page.locator("#game-result")).toContainText("scored 1");
});

test("starting the next arcade round clears the last result", async ({ page }) => {
  await page.goto(arcade);
  const start = page.getByRole("button", { name: "Start 10-second round" });
  await start.click();
  await page.getByRole("button", { name: "Tap!" }).click();
  await page.clock.runFor(10000);
  await expect(page.locator("#game-result")).toContainText("scored 1");
  await start.click();
  await expect(page.locator("#game-result")).toBeEmpty();
  await expect(page.locator("#game-score")).toHaveText("0");
  await expect(page.locator("#time-left")).toHaveText("10");
});

test("practice counts elapsed time and excludes paused time", async ({ page }) => {
  await page.goto(music);
  const display = page.locator("#practice-time");
  await page.getByRole("button", { name: "Start practice" }).click();
  await page.clock.fastForward(60500);
  await expect(display).toHaveText("01:00");
  await page.getByRole("button", { name: "Pause practice" }).click();
  await page.clock.fastForward(90000);
  await expect(display).toHaveText("01:00");
  await page.getByRole("button", { name: "Resume practice" }).click();
  await page.clock.fastForward(1500);
  await page.getByRole("button", { name: "Pause practice" }).click();
  await expect(display).toHaveText("01:02");
});
