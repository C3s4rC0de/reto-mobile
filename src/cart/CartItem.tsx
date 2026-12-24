import { Image, Text, View } from 'react-native';
import type { Product } from '../catalog/model';
import { ui } from '../shared/theme';
import { QuantityControl } from '../cart/QuantityControl';
import { currency } from '../shared/currency';

export function CartItem({ product }: { product: Product }) {
  return (
    <View style={[ui.card, ui.row]}>
      <Image
        source={{ uri: product.picture }}
        style={{ width: 72, height: 72 }}
        resizeMode="contain"
      />
      <View style={{ flex: 1, gap: 12 }}>
        <Text style={ui.label}>{product.title}</Text>
        <Text style={ui.muted}>{currency.format(product.price)} por unidad</Text>
        <View style={{ width: 144 }}>
          <QuantityControl product={product} />
        </View>
      </View>
    </View>
  );
}
