import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cartStorage } from '../adapters/cartStorage';
import { useQueryLifecycle } from '../adapters/useQueryLifecycle';
import { CartInventorySync } from '../cart/CartInventorySync';
import { CartProvider } from '../cart/CartProvider';
import { CartStockNotice } from '../cart/CartStockNotice';
import { theme } from '../shared/theme';

export default function Layout() {
  const [client] = useState(() => new QueryClient());
  useQueryLifecycle();
  return (
    <QueryClientProvider client={client}>
      <CartProvider storage={cartStorage}>
        <CartInventorySync />
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
          <CartStockNotice />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: theme.background },
            }}
          >
            <Stack.Screen name="index" options={{ title: 'Catálogo' }} />
            <Stack.Screen name="cart" options={{ title: 'Carrito' }} />
          </Stack>
        </SafeAreaView>
      </CartProvider>
    </QueryClientProvider>
  );
}
