import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

test("standalone library searches, filters, and paginates all ideas", async ({ page }) => {
  await page.goto(pathToFileURL(resolve("idea-library.html")).href);

  await expect(page.getByRole("heading", { name: "Idea Library" })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("Showing 36 of 19,990 ideas");
  await expect(page.locator(".card")).toHaveCount(36);

  await page.getByRole("searchbox", { name: "Search project ideas" }).fill("A Lighter Commute");
  await expect(page.getByRole("status")).toHaveText("Showing 1 of 1 ideas");
  await expect(page.getByRole("heading", { name: "A Lighter Commute" })).toBeVisible();

  const search = page.getByRole("searchbox", { name: "Search project ideas" });
  await search.clear();
  await page.getByLabel("Filter by category").selectOption("Climate");
  await expect(page.getByRole("status")).toHaveText("Showing 36 of 1,065 ideas");
  await page.getByRole("button", { name: "Show more ideas" }).click();
  await expect(page.getByRole("status")).toHaveText("Showing 72 of 1,065 ideas");
  await expect(page.locator(".card")).toHaveCount(72);
  await expect(page.locator(".card").nth(36)).toBeInViewport({ ratio: 0.95 });

  await search.fill("no matching idea");
  await expect(page.getByRole("status")).toHaveText("Showing 0 of 0 ideas");
  await expect(page.getByText("No ideas found. Try another search or category.")).toBeVisible();

  await search.clear();
  await page.getByLabel("Filter by category").selectOption("Counterfactuals");
  await expect(page.getByRole("status")).toHaveText("Showing 5 of 5 ideas");
  await expect(page.getByRole("heading", { name: "Museum of Almosts" })).toBeVisible();
  await expect(page.locator(".card")).toHaveCount(5);
  await page.getByLabel("Filter by category").selectOption("Hidden Worlds");
  await expect(page.getByRole("status")).toHaveText("Showing 5 of 5 ideas");
  await expect(page.getByRole("heading", { name: "One-Square-Meter Almanac" })).toBeVisible();
});

test("main app opens the full library and can spin for an idea", async ({ page }) => {
  await page.goto(pathToFileURL(resolve("index.html")).href);

  await expect(page.getByRole("link", { name: "Open full idea library" })).toHaveAttribute("href", "idea-library.html");
  await page.getByRole("link", { name: "Open full idea library" }).click();
  await expect(page.getByRole("heading", { name: "Idea Library" })).toBeVisible();

  await page.goto(pathToFileURL(resolve("index.html")).href);
  await expect(page.locator("#theme-select option[value='Hidden Worlds']")).toHaveCount(1);
  await page.getByLabel("Choose a project theme").selectOption("Counterfactuals");
  await page.getByRole("button", { name: /Spin for an idea/ }).click();
  await expect(page.locator(".idea-item")).toBeVisible();
  await expect(page.locator(".idea-category")).toHaveText("COUNTERFACTUALS IDEA");
  await expect(page.getByRole("button", { name: "Copy idea" })).toBeEnabled();

  await page.getByRole("button", { name: "Browse idea library" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("Showing 36 of 19,990 ideas");
  await page.getByRole("button", { name: "Show more ideas" }).click();
  await expect(page.getByRole("status")).toHaveText("Showing 72 of 19,990 ideas");
  await expect(page.locator(".library-card")).toHaveCount(72);
  await expect(page.locator(".library-card").nth(36)).toBeInViewport({ ratio: 0.95 });
});

test("main app keeps its spin action visible at a laptop viewport", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto(pathToFileURL(resolve("index.html")).href);
  await expect(page.getByRole("button", { name: /Spin for an idea/ })).toBeInViewport({ ratio: 0.95 });
});

test("main app and standalone library fit a mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const file of ["index.html", "idea-library.html"]) {
    await page.goto(pathToFileURL(resolve(file)).href);
    const fitsViewport = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth
    );
    expect(fitsViewport, `${file} should not overflow horizontally`).toBe(true);
  }
});
