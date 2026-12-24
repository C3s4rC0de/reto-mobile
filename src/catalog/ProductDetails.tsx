import { Image, StyleSheet, Text, View } from 'react-native';
import { getProductUrl, shareProduct } from '../adapters/productSharing';
import { CartStockNotice } from '../cart/CartStockNotice';
import { QuantityControl } from '../cart/QuantityControl';
import { currency } from '../shared/currency';
import { ModalPanel } from '../shared/ModalPanel';
import { theme, ui } from '../shared/theme';
import type { Product } from './model';
import { ProductShareButton } from './ProductShareButton';

export function ProductDetails({ product, onClose }: { product: Product; onClose: () => void }) {
  const { title, sku, picture, price, listPrice, discountPercent, stock, rating, attributes } =
    product;
  const discounted = discountPercent > 0;
  const url = getProductUrl(product.id);

  return (
    <ModalPanel
      title="Detalle del producto"
      onClose={onClose}
      footer={
        <>
          <CartStockNotice productId={product.id} />
          <QuantityControl product={product} />
        </>
      }
    >
      <Image source={{ uri: picture }} resizeMode="contain" style={styles.image} />
      <View style={styles.description}>
        <Text style={ui.muted}>SKU {sku}</Text>
        <Text style={ui.heading} accessibilityRole="header">
          {title}
        </Text>
        <View style={styles.prices}>
          <Text style={ui.label}>{currency.format(price)}</Text>
          {discounted && listPrice !== undefined && listPrice > price && (
            <Text style={styles.previousPrice}>{currency.format(listPrice)}</Text>
          )}
          {discounted && <Text style={styles.discount}>−{discountPercent}%</Text>}
        </View>
        <Text style={ui.muted}>
          {stock > 0 ? `En stock · ${stock} ${stock === 1 ? 'unidad' : 'unidades'}` : 'Agotado'}
        </Text>
        {rating && rating.total > 0 && (
          <Text style={ui.muted}>
            Calificación {rating.global} · {rating.total} valoraciones
          </Text>
        )}
      </View>
      {url && <ProductShareButton url={url} onShare={() => shareProduct(title, url)} />}
      {!!attributes?.length && (
        <View style={styles.specifications}>
          <Text style={ui.label} accessibilityRole="header">
            Especificaciones técnicas
          </Text>
          {attributes.map(({ title: name, value }, index) => (
            <View key={`${name}:${index}`} style={styles.attribute}>
              <Text style={ui.muted}>{name}</Text>
              <Text style={ui.label}>{value}</Text>
            </View>
          ))}
        </View>
      )}
    </ModalPanel>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 176 },
  description: { gap: 8 },
  prices: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
  previousPrice: { color: theme.muted, textDecorationLine: 'line-through' },
  discount: { color: theme.sale, backgroundColor: theme.saleSurface, padding: 4, borderRadius: 5 },
  specifications: { gap: 8 },
  attribute: { paddingTop: 8, gap: 2, borderTopWidth: 1, borderColor: theme.border },
});
