import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import type { CatalogPage } from '../catalog/model';
import { isLiveCatalogPage } from '../catalog/useCatalog';
import { useCart } from './CartProvider';

export function CartInventorySync() {
  const cache = useQueryClient().getQueryCache();
  const { refreshInventory } = useCart();

  useEffect(
    () =>
      cache.subscribe((event) => {
        if (
          event.type !== 'updated' ||
          event.action.type !== 'success' ||
          event.action.manual ||
          !isLiveCatalogPage(event.query.queryKey)
        ) {
          return;
        }

        const page = event.query.state.data as CatalogPage | undefined;
        if (Array.isArray(page?.items)) refreshInventory(page.items);
      }),
    [cache, refreshInventory]
  );

  return null;
}
