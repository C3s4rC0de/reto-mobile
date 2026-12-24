import Feather from '@expo/vector-icons/Feather';
import { Pressable, Text, View } from 'react-native';
import { theme, ui } from '../shared/theme';
import type { Product } from '../catalog/model';
import { useCart } from './CartProvider';
import { getQuantity } from './model';

export function QuantityControl({ product }: { product: Product }) {
  const { lines, change } = useCart();
  const quantity = getQuantity(lines, product.id);
  return (
    <QuantityStepper
      product={product}
      quantity={quantity}
      onChange={(delta) => change({ product, delta })}
    />
  );
}

type StepperProps = {
  product: Product;
  quantity: number;
  onChange: (delta: 1 | -1) => void;
};

export function QuantityStepper({ product, quantity, onChange }: StepperProps) {
  const capped = quantity >= product.stock;
  if (!product.stock) {
    return (
      <View style={[ui.button, ui.disabled]}>
        <Text style={ui.muted}>Agotado</Text>
      </View>
    );
  }

  return (
    <View style={ui.stepper}>
      {quantity > 0 && (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={'Disminuir cantidad de ' + product.sku}
            accessibilityHint={quantity === 1 ? 'Quitar del carrito' : undefined}
            style={({ pressed }) => [ui.control, pressed && ui.pressed]}
            onPress={() => onChange(-1)}
          >
            <Feather
              name={quantity === 1 ? 'trash-2' : 'minus'}
              size={18}
              color={quantity === 1 ? theme.danger : theme.primary}
            />
          </Pressable>
          <Text style={ui.label} accessibilityLiveRegion="polite">
            {quantity}
          </Text>
        </>
      )}
      <Pressable
        accessibilityRole="button"
        disabled={capped}
        accessibilityLabel={
          quantity ? 'Aumentar cantidad de ' + product.sku : 'Agregar ' + product.title
        }
        accessibilityState={{ disabled: capped }}
        onPress={() => onChange(1)}
        style={({ pressed }) => [
          ui.button,
          !quantity && ui.fill,
          pressed && ui.buttonPressed,
          capped && ui.disabled,
        ]}
      >
        <Feather name="plus" size={18} color={capped ? theme.muted : theme.surface} />
        {!quantity && <Text style={ui.white}>Agregar</Text>}
      </Pressable>
    </View>
  );
}
