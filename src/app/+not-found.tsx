import { Link, Redirect, usePathname } from 'expo-router';
import { Text, View } from 'react-native';
import { ui } from '../shared/theme';

export default function NotFoundRoute() {
  const path = usePathname();
  if (path === '/carrito' || path === '/carrito/') return <Redirect href="/cart" />;

  return (
    <View style={[ui.fill, ui.center]}>
      <Text style={ui.label}>Página no encontrada</Text>
      <Link href="/" style={ui.label}>Volver al catálogo</Link>
    </View>
  );
}
