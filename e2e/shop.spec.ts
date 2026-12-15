import { expect, test, type Page } from "@playwright/test";

const productCount = (page: Page) => page.getByRole("listitem").filter({ has: page.getByRole("heading", { level: 2 }) });

test("landing page leads to the shop", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Everyday groceries, delivered in minutes");
  await page.getByRole("link", { name: "Shop now" }).click();
  await expect(page).toHaveURL(/\/products$/);
  await expect(page.getByRole("heading", { name: "All products" })).toBeVisible();
  await expect(productCount(page)).toHaveCount(24);
});

test("filters by category and searches without accents", async ({ page }) => {
  await page.goto("/products");
  await page.getByRole("navigation", { name: "Categories" }).getByRole("link", { name: "Bakery" }).click();
  await expect(page).toHaveURL(/category=bakery/);
  await expect(page.getByRole("heading", { name: "Bakery", level: 1 })).toBeVisible();
  await expect(productCount(page)).toHaveCount(4);

  await page.getByRole("searchbox", { name: "Search products" }).fill("CRÓISSANT");
  await expect(page).toHaveURL(/category=bakery&q=CR%C3%93ISSANT/);
  await expect(productCount(page)).toHaveCount(1);

  await page.getByRole("searchbox", { name: "Search products" }).fill("zzz");
  await expect(page.getByText("No products match your search.")).toBeVisible();
  await page.getByRole("link", { name: "See all products" }).click();
  await expect(productCount(page)).toHaveCount(24);
});

test("a very long search is capped and does not break the layout", async ({ page }) => {
  await page.goto("/products");
  const search = page.getByRole("searchbox", { name: "Search products" });
  await search.fill("w".repeat(500));
  await expect(search).toHaveValue("w".repeat(80));
  await expect(page.getByText("No products match your search.")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("full order: product page, stock cap, minimum order, demo checkout", async ({ page }) => {
  await page.goto("/products?category=dairy");
  await page.getByRole("link", { name: "Aged cheddar" }).click();
  await expect(page.getByRole("heading", { name: "Aged cheddar" })).toBeVisible();
  await expect(page.getByText("Only 3 left")).toBeVisible();

  await page.getByRole("button", { name: "Add to cart: Aged cheddar" }).click();
  const plus = page.getByRole("button", { name: "Add one Aged cheddar" });
  await plus.click();
  await plus.click();
  await expect(plus).toBeDisabled();
  await expect(page.getByText("Max 3")).toBeVisible();
  await expect(page.getByRole("link", { name: "Cart, 3 items" })).toBeVisible();

  await page.getByRole("link", { name: "Cart, 3 items" }).click();
  // 3 × €3.89 = €11.67, under the €30 free-delivery threshold.
  await expect(page.getByText("Add €18.33 more for free delivery.")).toBeVisible();
  await expect(page.locator(".totals")).toContainText("€14.66");

  await page.getByRole("button", { name: "Remove one Aged cheddar" }).click();
  await page.getByRole("button", { name: "Remove one Aged cheddar" }).click();
  await expect(page.getByText("Add €6.11 more to reach the €10.00 minimum order.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Place order (demo)" })).toBeDisabled();

  await page.getByRole("button", { name: "Add one Aged cheddar" }).click();
  await page.getByRole("button", { name: "Add one Aged cheddar" }).click();
  await page.getByRole("button", { name: "Place order (demo)" }).click();
  await expect(page.getByRole("heading", { name: "Order placed" })).toBeFocused();
  await expect(page.getByRole("link", { name: "Cart, 0 items" })).toBeVisible();
});

test("the cart survives a reload and can be emptied", async ({ page }) => {
  await page.goto("/products?q=spaghetti");
  await page.getByRole("button", { name: "Add to cart: Spaghetti" }).click();
  await page.reload();
  await expect(page.getByRole("link", { name: "Cart, 1 item" })).toBeVisible();
  await page.getByRole("link", { name: "Cart, 1 item" }).click();
  await page.getByRole("button", { name: "Remove Spaghetti from cart" }).click();
  await expect(page.getByText("Your cart is empty.")).toBeVisible();
});

test("out-of-stock products cannot be added", async ({ page }) => {
  await page.goto("/products?q=spinach");
  await expect(page.getByText("Out of stock")).toBeVisible();
  await expect(page.getByRole("button", { name: /Add to cart: Baby spinach/ })).toHaveCount(0);
});

test("a network error shows a retry that works", async ({ page }) => {
  await page.route("**/catalog.json", (route) => route.abort());
  await page.goto("/products");
  await expect(page.getByRole("alert")).toContainText("We couldn't load the products.");
  await page.unroute("**/catalog.json");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(productCount(page)).toHaveCount(24);
});

test("unknown product and unknown page", async ({ page }) => {
  await page.goto("/products/does-not-exist");
  await expect(page.getByText("This product doesn't exist.")).toBeVisible();
  await page.goto("/nope");
  await expect(page.getByText("Page not found.")).toBeVisible();
});

test("the main flow works with the keyboard only", async ({ page }) => {
  await page.goto("/products?q=bananas");
  const add = page.getByRole("button", { name: "Add to cart: Ripe bananas" });
  for (let i = 0; i < 20 && !(await add.evaluate((el) => el === document.activeElement)); i += 1) {
    await page.keyboard.press("Tab");
  }
  await expect(add).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("link", { name: "Cart, 1 item" })).toBeVisible();
});

test("an edited saved cart cannot exceed the stock", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() =>
    localStorage.setItem(
      "corner-basket:cart",
      JSON.stringify({
        version: 1,
        lines: [
          { productId: "aged-cheddar", quantity: 3 },
          { productId: "aged-cheddar", quantity: 3 },
        ],
      })
    )
  );
  await page.goto("/cart");
  await expect(page.locator(".cart-line")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Cart, 3 items" })).toBeVisible();
  await expect(page.locator(".totals")).toContainText("€14.66");
});

test("a product removed from the catalogue leaves the cart and the header count", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() =>
    localStorage.setItem("corner-basket:cart", JSON.stringify({ version: 1, lines: [{ productId: "sourdough-loaf", quantity: 1 }] }))
  );
  await page.route("**/catalog.json", async (route) => {
    const response = await route.fetch();
    const catalog = (await response.json()) as { products: { id: string }[] };
    catalog.products = catalog.products.filter((product) => product.id !== "sourdough-loaf");
    await route.fulfill({ json: catalog });
  });
  await page.goto("/cart");
  await expect(page.getByText("Your cart is empty.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Cart, 0 items" })).toBeVisible();
});

test("coming back online, Try again also restores the categories", async ({ page, context }) => {
  await page.goto("/");
  await context.setOffline(true);
  await page.getByRole("link", { name: "Shop now" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await context.setOffline(false);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(productCount(page)).toHaveCount(24);
  await expect(page.getByRole("navigation", { name: "Categories" }).getByRole("link")).toHaveCount(7);
});

test("a search pasted in the URL is capped", async ({ page }) => {
  await page.goto(`/products?q=${"a".repeat(250)}`);
  await expect(page.getByRole("searchbox", { name: "Search products" })).toHaveValue("a".repeat(80));
});

for (const { id, saved, name, max } of [
  { id: "aged-cheddar", saved: 3, name: "Aged cheddar", max: 3 },
  { id: "sourdough-loaf", saved: 13, name: "Sourdough loaf", max: 10 },
]) {
  test(`after an outage on another page, an edited cart of ${name} is capped to ${max}`, async ({ page }) => {
    await page.goto("/");
    await page.evaluate(
      ([productId, quantity]) =>
        localStorage.setItem(
          "corner-basket:cart",
          JSON.stringify({ version: 1, lines: [{ productId, quantity }, { productId, quantity }] })
        ),
      [id, saved] as const
    );
    let blocked = true;
    await page.route("**/catalog.json", (route) => (blocked ? route.abort() : route.continue()));
    await page.goto("/cart");
    await expect(page.getByText("We couldn't load your cart.")).toBeVisible();
    await page.getByRole("navigation", { name: "Categories" }).getByRole("link", { name: "All products" }).click();
    await expect(page.getByText("We couldn't load the products.")).toBeVisible();
    blocked = false;
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByRole("link", { name: `Cart, ${max} items` })).toBeVisible();
    await page.getByRole("link", { name, exact: true }).click();
    await expect(page.locator(".stepper output")).toHaveText(String(max));
  });
}

test("product images load from the app and fall back to initials if one fails", async ({ page }) => {
  await page.goto("/products?category=bakery");
  const image = page.locator(".product-card img.product-image").first();
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBeGreaterThan(0);

  await page.route("**/images/products/**", (route) => route.abort());
  await page.goto("/products?category=dairy");
  await expect(page.locator(".product-card svg.product-image")).toHaveCount(4);
});
