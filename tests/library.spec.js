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

test("main app opens the library and can get a theme-specific idea", async ({ page }) => {
  await page.goto(pathToFileURL(resolve("index.html")).href);

  await expect(page.getByRole("link", { name: "Open full idea library" })).toHaveAttribute("href", "idea-library.html");
  await page.getByRole("link", { name: "Open full idea library" }).click();
  await expect(page.getByRole("heading", { name: "Idea Library" })).toBeVisible();

  await page.goto(pathToFileURL(resolve("index.html")).href);
  await expect(page.locator("#theme-select option[value='Hidden Worlds']")).toHaveCount(1);
  await page.getByLabel("Choose a project theme").selectOption("Counterfactuals");
  await page.getByRole("button", { name: "Get an idea" }).click();
  await expect(page.locator(".idea-item")).toBeVisible();
  await expect(page.locator(".idea-category")).toHaveText("Counterfactuals");
  await expect(page.getByRole("button", { name: "Copy idea" })).toBeEnabled();

  await page.getByRole("button", { name: "Get an idea" }).click();
  await expect(page.locator(".idea-item")).toBeVisible();

  await page.getByLabel("Choose a project theme").selectOption("Food");
  await page.getByRole("button", { name: "Get an idea" }).click();
  await expect(page.locator(".idea-category")).toHaveText("Food");
  await expect(page.locator(".idea-description")).not.toContainText("can use this");

  await page.getByLabel("Choose a project theme").selectOption("Outdoors");
  await page.getByRole("button", { name: "Get an idea" }).click();
  await expect(page.locator(".idea-category")).toHaveText("Outdoors");
  await expect(page.locator(".idea-description")).not.toContainText("is a outdoors project");
});

test("main app keeps its idea action visible at a laptop viewport", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto(pathToFileURL(resolve("index.html")).href);
  await expect(page.getByRole("button", { name: "Get an idea" })).toBeInViewport({ ratio: 0.95 });
});

test("every topic has a starter idea", async ({ page }) => {
  await page.goto(pathToFileURL(resolve("index.html")).href);
  const topicPicker = page.getByLabel("Choose a project theme");
  const topics = await topicPicker.locator("option").evaluateAll(options =>
    options.map(option => option.value).filter(value => value !== "all")
  );

  for (const topic of topics) {
    await topicPicker.selectOption(topic);
    await page.getByRole("button", { name: "Get an idea" }).click();
    await expect(page.locator(".idea-category")).toHaveText(topic);
  }
});

test("saved ideas persist across reloads and can be removed", async ({ page }) => {
  await page.goto(pathToFileURL(resolve("index.html")).href);
  await page.getByLabel("Choose a project theme").selectOption("Counterfactuals");
  await page.getByRole("button", { name: "Get an idea" }).click();
  const title = await page.locator(".idea-title").innerText();

  await page.getByRole("button", { name: "Save idea" }).click();
  await expect(page.getByRole("button", { name: "Saved", exact: true })).toBeDisabled();
  await expect(page.locator(".saved-item")).toHaveCount(1);
  await expect(page.locator(".saved-item")).toContainText(title);

  await page.reload();
  await expect(page.locator(".saved-item")).toHaveCount(1);
  await expect(page.locator(".saved-item")).toContainText(title);

  await page.getByRole("button", { name: `Remove ${title}` }).click();
  await expect(page.locator(".saved-item")).toHaveCount(0);
  await expect(page.getByRole("status")).toHaveText("Idea removed from your saved list.");
});

test("custom ideas can be added, persist, and be removed", async ({ page }) => {
  await page.goto(pathToFileURL(resolve("index.html")).href);
  await page.getByLabel("Idea name").fill("Neighborhood seed swap");
  await page.getByLabel("Topic").fill("Gardening");
  await page.getByLabel("Description").fill("Help neighbors share extra seeds.");
  await page.getByLabel("First step").fill("Invite three neighbors to list seeds.");
  await page.getByRole("button", { name: "Add to saved ideas" }).click();

  const savedIdea = page.locator(".saved-item").filter({ hasText: "Neighborhood seed swap" });
  await expect(savedIdea).toContainText("Gardening");
  await expect(savedIdea).toContainText("Help neighbors share extra seeds.");
  await expect(savedIdea).toContainText("Invite three neighbors to list seeds.");
  await expect(page.getByRole("status")).toHaveText("Your idea was added to the saved list.");

  await page.reload();
  await expect(page.locator(".saved-item")).toHaveCount(1);
  await expect(page.locator(".saved-item")).toContainText("Neighborhood seed swap");

  await page.getByRole("button", { name: "Remove Neighborhood seed swap" }).click();
  await expect(page.locator(".saved-item")).toHaveCount(0);
});

test("blank custom idea fields are flagged, then accepted once filled", async ({ page }) => {
  await page.goto(pathToFileURL(resolve("index.html")).href);
  const fields = ["Idea name", "Topic", "Description", "First step"].map(label => page.getByLabel(label));

  for (const field of fields) {
    await field.fill("   ");
    expect(await field.evaluate(element => element.validity.customError)).toBe(true);
    expect(await field.evaluate(element => element.validationMessage)).toBe("Please fill out this field.");
  }

  await page.getByRole("button", { name: "Add to saved ideas" }).click();
  await expect(page.locator(".saved-item")).toHaveCount(0);
  await expect(fields[0]).toBeFocused();

  const values = ["Neighborhood seed swap", "Gardening", "Help neighbors share extra seeds.", "Invite three neighbors to list seeds."];
  for (const [index, field] of fields.entries()) {
    await field.fill(values[index]);
    expect(await field.evaluate(element => element.validity.customError)).toBe(false);
  }

  await page.getByRole("button", { name: "Add to saved ideas" }).click();
  await expect(page.locator(".saved-item")).toHaveCount(1);
  await expect(page.locator(".saved-item")).toContainText("Neighborhood seed swap");
  await expect(page.getByRole("status")).toHaveText("Your idea was added to the saved list.");
});

test("main app and standalone library fit a mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const file of ["index.html", "idea-library.html"]) {
    await page.goto(pathToFileURL(resolve(file)).href);
    await expect(page.locator('link[href*="family=Varela+Round"]')).toHaveCount(1);
    await expect(page.locator("html")).toHaveCSS("background-color", "rgb(255, 250, 240)");
    const fontFamily = await page.locator("html").evaluate(element => getComputedStyle(element).fontFamily);
    expect(fontFamily).toContain("Varela Round");
    const squareCorners = file === "index.html"
      ? [page.locator(".spin-button"), page.locator(".result-card")]
      : [page.locator(".search"), page.locator(".card").first()];
    for (const element of squareCorners) {
      await expect(element).toHaveCSS("border-radius", "0px");
    }
    const fitsViewport = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth
    );
    expect(fitsViewport, `${file} should not overflow horizontally`).toBe(true);
  }
});
