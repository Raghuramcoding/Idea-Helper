import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

test("a full saved list can recover without losing the new draft", async ({ page }) => {
  await page.route(/^https?:\/\//, route => route.abort());
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "idea-helper:saved-ideas" && JSON.parse(value).length > 1) {
        throw new DOMException("Test storage capacity reached", "QuotaExceededError");
      }
      return original.call(this, key, value);
    };
  });

  await page.goto(pathToFileURL(resolve("index.html")).href);
  const title = page.getByLabel("Idea name");
  const save = page.getByRole("button", { name: "Add to saved ideas" });
  async function fill(name) {
    await title.fill(name);
    await page.getByLabel("Topic").fill("Gardening");
    await page.getByLabel("Description").fill("Share seeds with neighbors.");
    await page.getByLabel("First step").fill("Plan a meetup.");
  }

  await fill("Older idea");
  await save.click();
  await fill("New unfinished draft");
  await save.click();

  await expect(page.getByRole("status")).toContainText("Changes couldn't be saved");
  await expect(title).toHaveValue("New unfinished draft");
  await page.getByRole("button", { name: "Remove Older idea" }).click();
  await expect(page.getByRole("heading", { name: "Older idea", exact: true })).toHaveCount(0, { timeout: 1500 });
  await save.click();
  await page.reload();
  await expect(page.getByRole("heading", { name: "New unfinished draft", exact: true })).toBeVisible();
});

test("denied storage is still reported and never appears to save", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = function () {
      throw new DOMException("Test blocked writes", "SecurityError");
    };
  });

  await page.goto(pathToFileURL(resolve("index.html")).href);
  await page.getByRole("button", { name: "Get an idea" }).click();
  const save = page.getByRole("button", { name: "Save idea", exact: true });
  await save.click();

  await expect(page.getByRole("status")).toContainText("browser storage settings");
  await expect(save).toBeDisabled();
  await expect(page.getByRole("button", { name: "Add to saved ideas" })).toBeDisabled();
  await expect(page.locator(".saved-item")).toHaveCount(0);
});
