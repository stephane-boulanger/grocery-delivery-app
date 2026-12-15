import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const pages: { name: string; path: string; prepare?: (page: Page) => Promise<void> }[] = [
  { name: "landing", path: "/" },
  { name: "all products", path: "/products" },
  { name: "filtered products", path: "/products?category=dairy&q=milk" },
  { name: "empty search", path: "/products?q=zzz" },
  { name: "product page", path: "/products/aged-cheddar" },
  { name: "unknown product", path: "/products/does-not-exist" },
  { name: "empty cart", path: "/cart" },
  {
    name: "cart with items",
    path: "/products?q=olive",
    prepare: async (page) => {
      await page.getByRole("button", { name: "Add to cart: Extra virgin olive oil" }).click();
      await page.getByRole("link", { name: /^Cart/ }).click();
      await page.getByRole("heading", { name: "Your cart" }).waitFor();
    },
  },
  {
    name: "load error",
    path: "/products",
    prepare: async (page) => {
      await page.getByRole("alert").waitFor();
    },
  },
  { name: "404", path: "/nope" },
];

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    for (const { name, path, prepare } of pages) {
      test(`${name} has no axe violations`, async ({ page }) => {
        if (name === "load error") await page.route("**/catalog.json", (route) => route.abort());
        await page.goto(path);
        await page.locator("main h1, main .status-title").first().waitFor();
        if (prepare) await prepare(page);
        const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      });
    }
  });
}

test("reduced motion stops the loading animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  let release: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/catalog.json", async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto("/products");
  const spinner = page.locator(".spinner");
  await expect(spinner).toBeVisible();
  expect(await spinner.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
  release();
  await expect(page.getByRole("heading", { name: "All products" })).toBeVisible();
});

test("skip link moves focus to the main content", async ({ page }) => {
  await page.goto("/products");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main#main")).toBeFocused();
});

test("focus follows the control that replaces or disables the activated button", async ({ page }) => {
  await page.goto("/products/aged-cheddar");
  await page.getByRole("button", { name: "Add to cart: Aged cheddar" }).focus();
  await page.keyboard.press("Enter");
  const plus = page.getByRole("button", { name: "Add one Aged cheddar" });
  const minus = page.getByRole("button", { name: "Remove one Aged cheddar" });
  await expect(plus).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await expect(plus).toBeDisabled();
  await expect(minus).toBeFocused();
  for (let i = 0; i < 3; i += 1) await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Add to cart: Aged cheddar" })).toBeFocused();
});

test("removing cart lines keeps focus on a usable control", async ({ page }) => {
  await page.goto("/products?category=pantry");
  await page.getByRole("button", { name: "Add to cart: Spaghetti" }).click();
  await page.getByRole("button", { name: "Add to cart: Basmati rice" }).click();
  await page.getByRole("link", { name: /^Cart/ }).click();
  const firstRemove = page.getByRole("button", { name: / from cart$/ }).first();
  const firstName = await firstRemove.getAttribute("aria-label");
  await firstRemove.focus();
  await page.keyboard.press("Enter");
  const lastRemove = page.getByRole("button", { name: / from cart$/ });
  await expect(lastRemove).toHaveCount(1);
  expect(await lastRemove.getAttribute("aria-label")).not.toBe(firstName);
  await expect(lastRemove).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("link", { name: "Browse products" })).toBeFocused();
});

test("on a small screen the header tab order matches its layout", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/products");
  const logo = await page.getByRole("link", { name: "Corner Basket home" }).boundingBox();
  const search = await page.getByRole("searchbox", { name: "Search products" }).boundingBox();
  const cart = await page.getByRole("link", { name: /^Cart/ }).boundingBox();
  if (!logo || !search || !cart) throw new Error("header controls not rendered");
  // Same row, left to right: logo, search, cart (the DOM and tab order).
  expect(Math.abs(search.y + search.height / 2 - (cart.y + cart.height / 2))).toBeLessThan(8);
  expect(logo.x + logo.width).toBeLessThanOrEqual(search.x);
  expect(search.x + search.width).toBeLessThanOrEqual(cart.x);
  expect(cart.x + cart.width).toBeLessThanOrEqual(375);
});
