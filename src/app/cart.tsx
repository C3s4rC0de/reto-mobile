import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { FlatList, Pressable, Text, View } from 'react-native';
import { CartItem } from '../cart/CartItem';
import { CartSummary } from '../cart/CartSummary';
import { useCart } from '../cart/CartProvider';
import { getSubtotal } from '../cart/model';
import { theme, ui } from '../shared/theme';

function EmptyCart() {
  return (
    <View style={ui.center}>
      <Feather name="shopping-cart" size={36} color={theme.primary} aria-hidden />
      <Text style={ui.label}>Tu carrito está vacío</Text>
    </View>
  );
}

function BackToCatalog() {
  return (
    <Pressable
      onPress={() => router.dismissTo('/')}
      accessibilityRole="button"
      style={({ pressed }) => [
        ui.row,
        { alignSelf: 'flex-start', minHeight: 44 },
        pressed && ui.pressed,
      ]}
    >
      <Feather name="arrow-left" color={theme.primary} aria-hidden size={20} />
      <Text style={ui.label}>Catálogo</Text>
    </Pressable>
  );
}

export default function CartRoute() {
  const { lines, saveFailed } = useCart();
  return (
    <View style={[ui.page, { maxWidth: 680, paddingVertical: 16, gap: 16 }]}>
      <BackToCatalog />
      <Text style={ui.heading} accessibilityRole="header">
        Carrito
      </Text>
      {saveFailed && (
        <Text style={{ color: theme.danger }} accessibilityRole="alert">
          No se pudo guardar el carrito en este dispositivo.
        </Text>
      )}
      <FlatList
        data={lines}
        keyExtractor={(line) => line.product.id}
        contentContainerStyle={{ gap: 12 }}
        ListEmptyComponent={EmptyCart}
        renderItem={({ item }) => <CartItem product={item.product} />}
      />
      <CartSummary subtotal={getSubtotal(lines)} />
    </View>
  );
}
