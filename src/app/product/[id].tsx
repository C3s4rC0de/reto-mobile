import { router, useLocalSearchParams } from 'expo-router';
import { fetchCatalogPage } from '../../adapters/catalogApi';
import { LinkedProduct } from '../../catalog/LinkedProduct';

export default function ProductRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <LinkedProduct
      key={id}
      id={id}
      loadPage={fetchCatalogPage}
      onClose={() => router.dismissTo('/')}
    />
  );
}
