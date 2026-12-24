# Plan de entrega

El límite total sigue en 120 minutos, incluida la entrega. Del tiempo restante, reservar 30 minutos para publicar en Vercel, hacer pruebas en colaboración y anotar resultados. Validar localmente la exportación antes de publicar. Si se acorta el tiempo, recortar P1 y el pulido visual.

| Orden | Salida |
| --- | --- |
| 1. Base móvil | Expo Router, proveedores y arranque web con datos reales. |
| 2. Catálogo y búsqueda | TanStack Query, lista virtualizada, paginación, estados de red y búsqueda completa. |
| 3. Carrito | Subtotal, edición, persistencia local y reconciliación de inventario. |
| 4. Entrega | URL en Vercel, pruebas compartidas en navegador móvil y notas. |

## Arquitectura y dependencias

- **Navegación.** Expo Router define `src/app/_layout.tsx`, `src/app/index.tsx` y `src/app/cart.tsx`. La ruta anterior `/carrito` redirige a `/cart`. El layout monta un `QueryClientProvider` y el proveedor del carrito. La interfaz usa controles nativos, una `FlatList` para el catálogo y componentes de tarjeta, búsqueda, estado de red, línea de carrito y resumen.
- **Datos remotos.** `@tanstack/react-query` es la fuente de estado del catálogo. Usar `useQueries` con una clave por modo, tamaño y número de página. Un cliente tipado usa `fetch` con el `AbortSignal` de la consulta y convierte errores HTTP en errores de consulta. Las páginas se solicitan al avanzar o, durante la búsqueda, en lotes de hasta tres páginas faltantes. Listado y búsqueda comparten caché y peticiones. Configurar un minuto de vigencia y hasta un reintento automático para errores transitorios en modo normal. Los escenarios de prueba se seleccionan por parámetro de ruta en desarrollo y se aíslan por clave. [TanStack Query en React Native](https://tanstack.com/query/latest/docs/framework/react/react-native)
- **Ciclo de vida.** En web usar los eventos de TanStack Query. En nativo conectar `AppState` con `focusManager` y `expo-network` con `onlineManager` para poder actualizar consultas activas vencidas al volver a la app o recuperar conexión. Conservar los datos visibles si falla una actualización. [TanStack Query en React Native](https://tanstack.com/query/latest/docs/framework/react/react-native)
- **Carrito.** Contexto y reducer aplican cada cambio sobre el estado más reciente. Guardar ID, datos de presentación, cantidad, precio en MXN y último stock conocido. Leer al montar y guardar cada edición de forma síncrona con `localStorage` por origen en web y el adaptador `expo-sqlite/localStorage/install` en nativo. Derivar el subtotal y reconciliar solo productos que aparezcan en respuestas normales de la API. [Expo SQLite, SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/#key-value-storage)
- **Entrega.** Instalar dependencias con `@expo/agent-cli` y ejecutar `status` y `skills:sync`. Exportar con `expo export -p web`. Vercel sirve `dist` como SPA con la reescritura de `vercel.json`. Publicar con `vercel --prod` durante la fase de entrega.
