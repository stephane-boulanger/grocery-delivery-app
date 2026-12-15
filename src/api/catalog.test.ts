import { describe, expect, it, vi } from "vitest";
import { CatalogError, createCatalogApi, filterProducts, parseCatalog } from "./catalog";

const raw = {
  version: 1,
  categories: [
    { id: "dairy", name: "Dairy & eggs" },
    { id: "bakery", name: "Bakery" },
  ],
  products: [
    { id: "milk", name: "Whole milk", categoryId: "dairy", unit: "1 l", priceCents: 129, stock: 4, description: "Milk." },
    { id: "brioche", name: "Crème brioche", categoryId: "bakery", unit: "400 g", priceCents: 350, stock: 0, description: "Soft." },
  ],
};

describe("parseCatalog", () => {
  it("returns a typed catalog for valid data", () => {
    const catalog = parseCatalog(raw);
    expect(catalog.products).toHaveLength(2);
    expect(catalog.categories[0]).toEqual({ id: "dairy", name: "Dairy & eggs" });
  });

  it.each([
    ["null", null],
    ["another version", { ...raw, version: 2 }],
    ["a missing array", { version: 1, categories: [] }],
    ["a decimal price", { ...raw, products: [{ ...raw.products[0], priceCents: 1.5 }] }],
    ["a negative stock", { ...raw, products: [{ ...raw.products[0], stock: -1 }] }],
    ["an unknown category", { ...raw, products: [{ ...raw.products[0], categoryId: "toys" }] }],
  ])("rejects %s", (_label, value) => {
    expect(() => parseCatalog(value)).toThrow(CatalogError);
  });
});

describe("filterProducts", () => {
  const catalog = parseCatalog(raw);

  it("returns everything without a filter", () => {
    expect(filterProducts(catalog)).toHaveLength(2);
  });

  it("filters by category", () => {
    expect(filterProducts(catalog, { categoryId: "bakery" }).map((p) => p.id)).toEqual(["brioche"]);
  });

  it("searches without case or accents", () => {
    expect(filterProducts(catalog, { query: "  CREME " }).map((p) => p.id)).toEqual(["brioche"]);
  });

  it("matches the category name", () => {
    expect(filterProducts(catalog, { query: "eggs" }).map((p) => p.id)).toEqual(["milk"]);
  });

  it("combines category and search, and can return nothing", () => {
    expect(filterProducts(catalog, { categoryId: "dairy", query: "brioche" })).toEqual([]);
  });

  it("handles a very long query", () => {
    expect(filterProducts(catalog, { query: "x".repeat(10_000) })).toEqual([]);
  });
});

describe("createCatalogApi", () => {
  it("loads the catalog once for several calls", async () => {
    const load = vi.fn().mockResolvedValue(raw);
    const api = createCatalogApi(load);
    await api.listCategories();
    await api.listProducts({ query: "milk" });
    expect(await api.getProduct("milk")).toMatchObject({ name: "Whole milk" });
    expect(await api.getProduct("missing")).toBeUndefined();
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("reports a network failure, then tries again on the next call", async () => {
    const load = vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValue(raw);
    const api = createCatalogApi(load);
    await expect(api.listProducts()).rejects.toThrow("The catalog could not be loaded");
    await expect(api.listProducts()).resolves.toHaveLength(2);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("notifies onLoaded listeners on the first success after a failure, and late listeners at once", async () => {
    const load = vi.fn().mockRejectedValueOnce(new TypeError("offline")).mockResolvedValue(raw);
    const api = createCatalogApi(load);
    const early = vi.fn();
    const stop = api.onLoaded(early);
    await expect(api.listProducts()).rejects.toThrow();
    expect(early).not.toHaveBeenCalled();
    await api.listCategories();
    expect(early).toHaveBeenCalledTimes(1);
    expect(early.mock.calls[0]?.[0]).toHaveLength(2);
    const late = vi.fn();
    api.onLoaded(late);
    expect(late).toHaveBeenCalledTimes(1);
    stop();
    await api.listProducts();
    expect(early).toHaveBeenCalledTimes(1);
  });

  it("reports invalid data as a catalog error", async () => {
    const api = createCatalogApi(() => Promise.resolve({ version: 1 }));
    await expect(api.listCategories()).rejects.toBeInstanceOf(CatalogError);
  });
});
