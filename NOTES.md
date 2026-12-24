# Notas de entrega de Volt

## Alcance y decisiones

La primera duda fue si «app móvil» implicaba un binario de Android o iOS. El usuario definió el entregable como una URL de Vercel con la aplicación de Expo y React Native Web, diseñada para móvil. Confirmó TanStack Query, pidió búsqueda por especificaciones, filtros y un detalle en modal con acceso al carrito, y dio luz verde al enlace individual de producto como P1. El trabajo se organizó con especificación breve y pruebas en pareja. El replanteamiento de entrega dejó el APK fuera del alcance de esta revisión.

## Arquitectura y alternativas

Expo Router organiza las pantallas y resuelve enlaces directos. La exportación web es una SPA y `vercel.json` dirige sus rutas a la app. La ruta anterior `/carrito` redirige a `/cart`. El catálogo consulta la API pública en páginas de 20 con TanStack Query. El listado, la búsqueda y los filtros comparten la caché. La API disponible expone paginación, así que la búsqueda global descarga las páginas faltantes en grupos de hasta tres y compara localmente el título, el SKU y las especificaciones. La P1 reutiliza esa caché para localizar un ID.

El carrito usa Context y reglas de dominio separadas. Guarda cantidades y productos en `localStorage` en web y usa el adaptador de SQLite en el código nativo. Los importes se calculan en centavos y se muestran en MXN. El proveedor aplica el inventario confirmado por respuestas exitosas del catálogo. Entre pestañas, cada edición lee el último carrito guardado, publica el cambio por el evento de almacenamiento y serializa escrituras en navegadores con Web Locks. [Web Locks](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API)

## Delegación y correcciones

| Trabajo delegado | Resultado |
| --- | --- |
| Preparación de Expo | Un subagente instaló y verificó la skill oficial `expo-overview` con el instalador de Codex tras agotarse el tiempo de `agents:setup`. |
| Revisión visual | Un subagente aplicó UI UX Pro Max al catálogo y al carrito. Unificó la paleta, los controles táctiles y la jerarquía del subtotal. |
| Revisión independiente de SPEC.md | En solo lectura, el revisor identificó stock obsoleto, diálogos sin nombre accesible, reintento oculto al pie del listado y riesgo de sobrescritura entre pestañas. |
| Corrección de C5 | Un subagente aplicó la reconciliación y la verificó con pruebas de regresión y Chrome a 360 px. Con stock controlado 2 → 1 → 0, el subtotal pasó de $500 a $300 y $100, se conservó la otra línea y apareció un aviso, incluido el detalle abierto. |

El agente principal nombró los diálogos a partir de su encabezado, llevó el aviso de resultados parciales y el reintento arriba del listado, corrigió «1 productos» y sincronizó la persistencia entre pestañas. La prueba web final comprobó escritura concurrente, reintento de una sola página y el nombre accesible de ambos diálogos.

## Evidencia de aceptación

| Criterio | Estado | Evidencia |
| --- | --- | --- |
| C1 | Confirmado en web local | **Usuario:** capturas del listado a 360 px. **Agente:** Chrome registró la página 2 y mostró `SLEG-860-2000GCS`. Jest comprobó el final de la paginación y la deduplicación. |
| C2 | Confirmado en web local | **Usuario:** capturas de carga lenta, vacío y error con nuevas solicitudes. **Agente:** conservó resultados durante un fallo posterior y el reintento recuperó solo la página fallida. |
| C3 | Confirmado en web local | **Usuario:** búsqueda por SKU de la página 2. **Agente:** búsqueda técnica con y sin marcas, indicador de progreso, resultados parciales y estado sin coincidencias tras completar la consulta. |
| C4 | Confirmado en web local | **Usuario:** tras quitar un Patriot y recargar, quedaron dos Patriot de $5,799 y un Streamax de $4,139, con subtotal de $15,737. **Agente:** verificó altas, bajas, recarga, consulta con API bloqueada y cambios conservados en dos pestañas. |
| C5 | Confirmado en web local | **Subagente:** caída controlada 2 → 1 → 0, persistencia y aviso. **Agente:** regresiones de límite de stock, pulsación con stock obsoleto y respuestas simuladas, fallidas o sin el producto. |
| C6 | Parcial | **Usuario:** flujos a 360 px con emulación móvil. **Agente:** comprobó apertura y recarga de `/` y `/carrito` en la exportación local. En Vercel se verificaron ambas rutas. Queda pendiente validar el teclado en pantalla y las áreas seguras en un teléfono físico. |
| C7 | Confirmado en web local | **Agente:** registró una sola solicitud para una página compartida por listado y búsqueda, reutilizó páginas vigentes y observó solicitudes al recuperar conexión y foco tras vencer la caché. |
| C8 | Confirmado en web local | **Usuario:** combinó el SKU con **En stock** y **Capacidad 2TB**. **Agente:** probó la selección y retirada de filtros, el estado sin coincidencias y el restablecimiento. |
| C9 | Confirmado en web local | **Usuario:** el detalle del Patriot muestra imagen, precios, stock, especificaciones y desplazamiento a 360 px. **Agente:** verificó nombre accesible, Enter, Escape, devolución de foco y posición, y conservación de búsqueda y filtros. Jest comprobó valoraciones con datos controlados. |
| C10 | Confirmado en web local | **Usuario:** capturas de los controles de cantidad del Patriot en el modal. **Agente:** agregó desde el modal, verificó el límite de inventario y la sincronización con tarjeta, contador y carrito. |
| P1 | Confirmado en web local y Vercel | **Usuario:** menú de compartir de macOS, enlace válido en incógnito y mensaje para ID inexistente. **Agente:** verificó copia, recarga, búsqueda de un producto de otra página y regreso al catálogo. |

## Verificación y URL

- `npm test -- --runInBand` pasó con 31 pruebas en 10 suites. TypeScript, ESLint y la exportación web de Expo pasaron. Las pruebas de navegador usaron localhost y una exportación servida localmente con reescritura SPA.
- **URL pública final:** [reto-mobile.vercel.app](https://reto-mobile.vercel.app). El agente verificó en Chrome el catálogo, `/carrito`, un producto válido y un ID inexistente, con sus accesos directos y recargas.
- La concurrencia de escrituras entre pestañas se verificó en Chrome con Web Locks. Sin Web Locks se conserva la sincronización y la lectura antes de editar. La escritura simultánea en esos navegadores queda pendiente.
