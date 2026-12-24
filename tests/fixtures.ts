import type { CatalogPage, Product } from '../src/catalog/model';

export function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'ssd-1',
    title: 'SSD Óptico',
    sku: 'SSD-1',
    price: 199.99,
    stock: 2,
    picture: 'https://example.com/ssd.png',
    discountPercent: 20,
    listPrice: 249.99,
    rating: { global: 4.8, total: 5 },
    attributes: [
      { title: 'Capacidad', value: '2 TB' },
      { title: 'Interfaz', value: 'SATA' },
    ],
    ...overrides,
  };
}

export function makePage(page: number, totalPages: number, items: Product[] = []): CatalogPage {
  return { items, meta: { page, totalPages, total: totalPages } };
}
