import { useLocalSearchParams } from 'expo-router';
import { fetchCatalogPage } from '../adapters/catalogApi';
import { CatalogScreen } from '../catalog/CatalogScreen';

export default function CatalogRoute() {
  const { simulate } = useLocalSearchParams<{ simulate?: string }>();
  const mode =
    __DEV__ && (simulate === 'slow' || simulate === 'empty' || simulate === 'error')
      ? simulate
      : undefined;
  return <CatalogScreen key={mode} loadPage={fetchCatalogPage} simulate={mode} />;
}
