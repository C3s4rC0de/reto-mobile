import { FlatList, StyleSheet, View, useWindowDimensions } from 'react-native';
import type { ReactElement } from 'react';
import type { Product } from './model';
import { ProductCard } from './ProductCard';
import { ui } from '../shared/theme';

type GridProps = {
  items: Product[];
  loadMore: () => void;
  footer: ReactElement;
  onOpenProduct: (product: Product) => void;
};

function useGridLayout() {
  const { width, fontScale } = useWindowDimensions();
  const available = Math.min(width, ui.page.maxWidth) / Math.max(1, fontScale);
  const columns = available >= 900 ? 4 : available >= 600 ? 3 : available >= 350 ? 2 : 1;
  const cardWidth =
    (Math.min(width, ui.page.maxWidth) -
      ui.page.paddingHorizontal * 2 -
      (columns - 1) * styles.columns.gap) /
    columns;

  return { columns, cardWidth };
}

export function ProductGrid({ items, loadMore, footer, onOpenProduct }: GridProps) {
  const { columns, cardWidth } = useGridLayout();
  return (
    <FlatList
      key={columns}
      data={items}
      keyboardShouldPersistTaps="handled"
      numColumns={columns}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={{ width: cardWidth }}>
          <ProductCard item={item} onOpen={() => onOpenProduct(item)} />
        </View>
      )}
      columnWrapperStyle={columns > 1 ? styles.columns : undefined}
      contentContainerStyle={styles.content}
      onEndReached={loadMore}
      onEndReachedThreshold={0.4}
      ListFooterComponent={footer}
    />
  );
}
const styles = StyleSheet.create({
  columns: { gap: 12 },
  content: { gap: 12, paddingBottom: 20 },
});
