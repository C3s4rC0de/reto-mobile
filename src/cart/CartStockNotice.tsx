import { Pressable, StyleSheet, Text, View } from 'react-native';
import { theme, ui } from '../shared/theme';
import { useCart } from './CartProvider';

export function CartStockNotice({ productId }: { productId?: string }) {
  const { stockChanges, dismissStockChanges } = useCart();
  const changes = productId ? stockChanges.filter(({ id }) => id === productId) : stockChanges;
  if (changes.length === 0) return null;

  const { title, quantity } = changes[changes.length - 1];
  const units = quantity === 1 ? 'unidad' : 'unidades';
  const message =
    quantity === 0
      ? `Se retiró ${title} del carrito porque se agotó.`
      : `Se ajustó la cantidad de ${title} a ${quantity} ${units} por disponibilidad.`;
  const summary =
    changes.length === 1
      ? message
      : `${message} También se actualizó el stock de otros productos del carrito.`;

  return (
    <View style={[ui.row, styles.notice]}>
      <Text accessibilityLiveRegion="polite" role="status" style={[ui.fill, styles.text]}>
        {summary}
      </Text>
      {!productId && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar aviso de inventario"
          onPress={dismissStockChanges}
          style={ui.control}
        >
          <Text style={ui.label}>×</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  notice: { backgroundColor: theme.saleSurface, padding: 10 },
  text: { color: theme.sale, fontSize: 14, fontWeight: '600' },
});
