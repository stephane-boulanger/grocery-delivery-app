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
