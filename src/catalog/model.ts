export type ProductAttribute = { title: string; value: string };

export type Product = {
  id: string;
  title: string;
  sku: string;
  price: number;
  stock: number;
  picture: string;
  discountPercent: number;
  listPrice?: number;
  rating?: { global: number; total: number };
  attributes?: ProductAttribute[];
};

export type CatalogPage = {
  items: Product[];
  meta: { page: number; totalPages: number; total: number };
};

export type Simulation = 'slow' | 'empty' | 'error';
export type LoadPage = (request: {
  page: number;
  pageSize: number;
  simulate?: Simulation;
  signal: AbortSignal;
}) => Promise<CatalogPage>;

export class CatalogError extends Error {
  constructor(message: string, readonly retryable: boolean) {
    super(message);
  }
}

export function mergeProducts(pages: (CatalogPage | undefined)[]) {
  const products = new Map<string, Product>();
  for (const page of pages) {
    for (const product of page?.items ?? []) products.set(product.id, product);
  }
  return Array.from(products.values());
}
