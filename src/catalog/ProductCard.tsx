import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Product } from './model';
import { theme, ui } from '../shared/theme';
import { QuantityControl } from '../cart/QuantityControl';
import { currency } from '../shared/currency';
export function ProductCard({ item, onOpen }: { item: Product; onOpen: () => void }) {
  return (
    <View style={ui.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Ver detalle de ${item.title}`}
        style={styles.details}
        onPress={onOpen}
      >
        <Image source={{ uri: item.picture }} resizeMode="contain" style={styles.image} />
        {item.discountPercent > 0 && <Text style={styles.discount}>−{item.discountPercent}%</Text>}
        <Text style={ui.muted} numberOfLines={1}>
          {item.sku}
        </Text>
        <Text style={styles.name} accessibilityLabel={item.title} numberOfLines={3}>
          {item.title}
        </Text>
        <Text style={styles.price} adjustsFontSizeToFit numberOfLines={1}>
          {currency.format(item.price)}
        </Text>
      </Pressable>
      <QuantityControl product={item} />
    </View>
  );
}

const styles = StyleSheet.create({
  details: { gap: 10 },
  image: { height: 136, width: '100%' },
  discount: {
    position: 'absolute',
    left: 10,
    top: 10,
    backgroundColor: theme.saleSurface,
    color: theme.sale,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 12,
    borderRadius: 8,
    fontWeight: '700',
  },
  name: { color: theme.ink, fontSize: 14, fontWeight: '600', lineHeight: 19, minHeight: 57 },
  price: {
    color: theme.ink,
    fontWeight: '800',
    fontSize: 20,
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },
});
