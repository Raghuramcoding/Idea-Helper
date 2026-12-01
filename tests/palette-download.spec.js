import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

test("download keeps all three colors even after another palette is generated", async ({ page }) => {
  await page.addInitScript(() => {
    const selections = [0, 0.25];
    Math.random = () => selections.shift() ?? 0;
  });
  const example = resolve("Examples/art-and-design/album-cover-lab/index.html");
  await page.goto(pathToFileURL(example).href);

  const generate = page.getByRole("button", { name: "Make a palette" });
  const save = page.getByRole("link", { name: "Download palette (.txt)" });
  await expect(save).toBeHidden();
  const saved = [];
  for (let i = 0; i < 2; i++) {
    await generate.click();
    const colors = await page.locator("#palette button").allTextContents();
    expect(colors).toHaveLength(3);
    await expect(save).toBeVisible();
    const received = page.waitForEvent("download");
    await save.click();
    const download = await received;
    expect(download.suggestedFilename()).toBe("palette.txt");
    saved.push({ colors, path: await download.path() });
  }

  expect(saved[0].colors).not.toEqual(saved[1].colors);
  for (const { colors, path } of saved) {
    expect((await readFile(path, "utf8")).trimEnd().split(/\r?\n/)).toEqual(colors);
  }
});
