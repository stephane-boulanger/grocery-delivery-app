export interface Category {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  unit: string;
  /** Price in euro cents, always an integer. */
  priceCents: number;
  stock: number;
  description: string;
}

export interface Catalog {
  categories: Category[];
  products: Product[];
}

export interface ProductFilter {
  categoryId?: string;
  query?: string;
}
