import { Pressable, Text, View } from 'react-native';
import { ui } from '../shared/theme';
import { CatalogStatus } from './CatalogStatus';
import { ProductDetails } from './ProductDetails';
import type { LoadPage } from './model';
import { useCatalog } from './useCatalog';

type LinkedProductProps = {
  id: string;
  loadPage: LoadPage;
  onClose: () => void;
};

export function LinkedProduct({ id, loadPage, onClose }: LinkedProductProps) {
  const { target, loading, paused, retry } = useCatalog(loadPage, { targetId: id });

  if (target) return <ProductDetails product={target} onClose={onClose} />;

  return (
    <View style={[ui.page, ui.center]}>
      <CatalogStatus
        loading={loading}
        paused={paused}
        retry={retry}
        loadingLabel="Buscando producto"
        emptyMessage="Producto no encontrado"
      />
      <Pressable accessibilityRole="button" onPress={onClose} style={ui.button}>
        <Text style={ui.white}>Volver al catálogo</Text>
      </Pressable>
    </View>
  );
}
