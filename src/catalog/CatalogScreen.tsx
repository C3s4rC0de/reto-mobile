import { useState } from 'react';
import { Keyboard, Text, View } from 'react-native';
import { ui } from '../shared/theme';
import { CatalogFilters } from './CatalogFilters';
import { CatalogHeader } from './CatalogHeader';
import { CatalogSearch } from './CatalogSearch';
import { CatalogStatus } from './CatalogStatus';
import { ProductDetails } from './ProductDetails';
import { ProductGrid } from './ProductGrid';
import { filterProducts, getTechnicalFacets } from './productSearch';
import type { TechnicalFilters } from './productSearch';
import { useCatalog } from './useCatalog';
import type { LoadPage, Product, Simulation } from './model';

type CatalogProps = { loadPage: LoadPage; simulate?: Simulation };

export function CatalogScreen({ loadPage, simulate }: CatalogProps) {
  const [search, setSearch] = useState('');
  const [inStock, setInStock] = useState(false);
  const [filters, setFilters] = useState<TechnicalFilters>({});
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [productId, setProductId] = useState<string>();
  const filterCount = Object.keys(filters).length + Number(inStock);
  const hasCriteria = !!search.trim() || filterCount > 0;
  const { items, total, loading, paused, retry, loadMore } = useCatalog(loadPage, {
    simulate,
    searchAll: hasCriteria || filtersOpen,
  });

  const results = hasCriteria ? filterProducts(items, search, inStock, filters) : items;
  const product = items.find(({ id }) => id === productId);
  const count = hasCriteria ? results.length : total;
  const partialError = results.length > 0 && retry && !paused;
  const emptyMessage =
    results.length === 0
      ? hasCriteria
        ? 'Sin resultados'
        : 'Sin productos disponibles'
      : undefined;

  function selectFilter(key: string, value?: string) {
    setFilters((current) => {
      const next = { ...current };
      if (value === undefined) delete next[key];
      else next[key] = value;
      return next;
    });
  }

  function reset() {
    setSearch('');
    setFilters({});
    setInStock(false);
  }

  function openProduct(item: Product) {
    Keyboard.dismiss();
    setProductId(item.id);
  }

  return (
    <View style={ui.fill}>
      <CatalogHeader />
      <View style={ui.page}>
        <View style={[ui.row, { marginVertical: 18 }]}>
          <Text style={ui.heading} accessibilityRole="header">
            Catálogo
          </Text>
          {count !== undefined && (
            <Text style={ui.muted} accessibilityLiveRegion="polite">
              {hasCriteria && loading && !retry && !paused
                ? 'Buscando…'
                : `${count} ${count === 1 ? 'producto' : 'productos'}`}
            </Text>
          )}
        </View>
        <CatalogSearch
          value={search}
          filterCount={filterCount}
          onChange={setSearch}
          onOpenFilters={() => {
            Keyboard.dismiss();
            setFiltersOpen(true);
          }}
        />
        {partialError && (
          <View style={[ui.row, { marginBottom: 12, flexWrap: 'wrap' }]}>
            <CatalogStatus
              loading={false}
              paused={false}
              retry={retry}
              errorMessage="Resultados parciales. No se pudo cargar una parte del catálogo."
            />
          </View>
        )}
        <ProductGrid
          key={JSON.stringify([search, inStock, filters])}
          items={results}
          loadMore={loadMore}
          onOpenProduct={openProduct}
          footer={
            <View style={ui.center}>
              <CatalogStatus
                loading={loading && !partialError}
                paused={paused}
                retry={partialError ? undefined : retry}
                emptyMessage={emptyMessage}
              />
            </View>
          }
        />
      </View>
      {filtersOpen && (
        <CatalogFilters
          facets={getTechnicalFacets(items)}
          filters={filters}
          inStock={inStock}
          loading={loading}
          paused={paused}
          retry={retry}
          onSelect={selectFilter}
          onToggleStock={() => setInStock((value) => !value)}
          onReset={reset}
          onClose={() => setFiltersOpen(false)}
        />
      )}
      {product && <ProductDetails product={product} onClose={() => setProductId(undefined)} />}
    </View>
  );
}
