import Feather from '@expo/vector-icons/Feather';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useCart } from '../cart/CartProvider';
import { getItemCount } from '../cart/model';
import { theme, ui } from '../shared/theme';

export function CatalogHeader() {
  const { lines } = useCart();
  const count = getItemCount(lines);
  return (
    <View style={styles.masthead}>
      <View style={[ui.row, styles.header]}>
        <View style={ui.row}>
          <Feather name="zap" color={theme.accent} size={27} aria-hidden />
          <Text style={styles.brand}>Volt</Text>
        </View>
        <Link href="/cart" asChild>
          <Pressable style={styles.cart}>
            <Feather name="shopping-cart" size={18} color={theme.ink} aria-hidden />
            <Text style={ui.label}>Carrito ({count})</Text>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  masthead: { backgroundColor: theme.ink },
  header: {
    width: '100%',
    maxWidth: 1080,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  brand: { color: theme.surface, fontWeight: '800', fontSize: 27, letterSpacing: -1 },
  cart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.soft,
    paddingHorizontal: 14,
    minHeight: 44,
    borderRadius: 12,
  },
});
