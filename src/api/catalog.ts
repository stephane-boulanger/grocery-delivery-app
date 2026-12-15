import type { Catalog, Category, Product, ProductFilter } from "../types";

export class CatalogError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CatalogError";
  }
}

export interface CatalogApi {
  listCategories(): Promise<Category[]>;
  listProducts(filter?: ProductFilter): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  /**
   * Calls `listener` with the products once the catalogue is loaded: straight away
   * if it already is, otherwise on the first successful load (after any failures).
   */
  onLoaded(listener: (products: Product[]) => void): () => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  if (typeof value !== "string" || value.length === 0) {
    throw new CatalogError(`Invalid catalog: "${key}" must be a non-empty string`);
  }
  return value;
}

function readCount(record: Record<string, unknown>, key: string): number {
  const value = record[key];
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    throw new CatalogError(`Invalid catalog: "${key}" must be a non-negative integer`);
  }
  return value;
}

/** Validates untrusted JSON and returns a typed catalog, or throws CatalogError. */
export function parseCatalog(raw: unknown): Catalog {
  if (!isRecord(raw) || raw.version !== 1) {
    throw new CatalogError("Invalid catalog: unsupported version");
  }
  const { categories, products } = raw;
  if (!Array.isArray(categories) || !Array.isArray(products)) {
    throw new CatalogError("Invalid catalog: categories and products must be arrays");
  }
  const parsedCategories = categories.map((item: unknown): Category => {
    if (!isRecord(item)) throw new CatalogError("Invalid catalog: category");
    return { id: readString(item, "id"), name: readString(item, "name") };
  });
  const categoryIds = new Set(parsedCategories.map((category) => category.id));
  const parsedProducts = products.map((item: unknown): Product => {
    if (!isRecord(item)) throw new CatalogError("Invalid catalog: product");
    const product: Product = {
      id: readString(item, "id"),
      name: readString(item, "name"),
      categoryId: readString(item, "categoryId"),
      unit: readString(item, "unit"),
      priceCents: readCount(item, "priceCents"),
      stock: readCount(item, "stock"),
      description: readString(item, "description"),
    };
    if (!categoryIds.has(product.categoryId)) {
      throw new CatalogError(`Invalid catalog: unknown category "${product.categoryId}"`);
    }
    return product;
  });
  return { categories: parsedCategories, products: parsedProducts };
}

/** Lower-cases and strips accents so "creme" matches "Crème". */
export function normalizeText(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

/** Pure filter: category first, then a search on product and category names. */
export function filterProducts(
  catalog: Catalog,
  { categoryId, query }: ProductFilter = {}
): Product[] {
  const needle = normalizeText(query ?? "");
  const categoryNames = new Map(
    catalog.categories.map((category) => [category.id, normalizeText(category.name)])
  );
  return catalog.products.filter((product) => {
    if (categoryId && product.categoryId !== categoryId) return false;
    if (!needle) return true;
    return (
      normalizeText(product.name).includes(needle) ||
      (categoryNames.get(product.categoryId) ?? "").includes(needle)
    );
  });
}

/**
 * Builds the catalog API around any loader. The catalog is loaded once and
 * shared; a failed load is forgotten so the next call tries again.
 */
export function createCatalogApi(load: () => Promise<unknown>): CatalogApi {
  let pending: Promise<Catalog> | null = null;
  let loaded: Catalog | null = null;
  const listeners = new Set<(products: Product[]) => void>();

  function getCatalog(): Promise<Catalog> {
    if (!pending) {
      pending = load()
        .then(parseCatalog)
        .then((catalog) => {
          loaded = catalog;
          listeners.forEach((listener) => listener(catalog.products));
          return catalog;
        })
        .catch((error: unknown) => {
          pending = null;
          throw error instanceof CatalogError
            ? error
            : new CatalogError("The catalog could not be loaded");
        });
    }
    return pending;
  }

  return {
    async listCategories() {
      return (await getCatalog()).categories;
    },
    async listProducts(filter) {
      return filterProducts(await getCatalog(), filter);
    },
    async getProduct(id) {
      return (await getCatalog()).products.find((product) => product.id === id);
    },
    onLoaded(listener) {
      if (loaded) listener(loaded.products);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

async function fetchCatalogJson(): Promise<unknown> {
  const response = await fetch(`${import.meta.env.BASE_URL}catalog.json`);
  if (!response.ok) throw new CatalogError(`HTTP ${response.status}`);
  return response.json();
}

export const catalogApi = createCatalogApi(fetchCatalogJson);
