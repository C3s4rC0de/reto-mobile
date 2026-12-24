import type { Product } from './model';

export type TechnicalFilters = Record<string, string>;

function normalize(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase();
}

export function filterProducts(
  products: Product[],
  search: string,
  inStock: boolean,
  filters: TechnicalFilters
) {
  const terms = normalize(search).split(/\s+/).filter(Boolean);
  const selections = Object.entries(filters);

  return products.filter((product) => {
    if (inStock && product.stock <= 0) return false;

    const attributes = product.attributes ?? [];
    const matchesFilters = selections.every(([title, value]) =>
      attributes.some(
        (attribute) =>
          normalize(attribute.title) === title && normalize(attribute.value) === normalize(value)
      )
    );
    if (!matchesFilters) return false;
    if (!terms.length) return true;

    const fields = [product.title, product.sku];
    for (const { title, value } of attributes) fields.push(title, value);
    const searchableText = normalize(fields.join(' '));
    return terms.every((term) => searchableText.includes(term));
  });
}

export function getTechnicalFacets(products: Product[]) {
  const facets = new Map<string, { title: string; values: Map<string, string> }>();
  for (const product of products) {
    for (const { title, value } of product.attributes ?? []) {
      const key = normalize(title);
      const option = normalize(value);
      if (!key || !option) continue;

      const facet = facets.get(key) ?? { title, values: new Map<string, string>() };
      facet.values.set(option, value);
      facets.set(key, facet);
    }
  }

  const byLabel = (a: string, b: string) => a.localeCompare(b, 'es', { numeric: true });
  return Array.from(facets, ([key, { title, values }]) => ({
    key,
    title,
    values: Array.from(values.values()).sort(byLabel),
  })).sort((a, b) => byLabel(a.title, b.title));
}
