# Tareas priorizadas

## P0. Base móvil y arranque web

- [x] Configurar Expo Router, TanStack Query, almacenamiento y proveedores compartidos.
- [x] Comprobar en Chrome a 360 px navegación entre catálogo y carrito, exportación web y recarga directa de /carrito con la regla SPA local.

## P0. Catálogo, búsqueda y filtros

- [x] Implementar cliente tipado, caché por página, cancelación, reintentos, lista virtualizada y estados de desarrollo. (C1–C2)
- [x] Ampliar el modelo del catálogo con las especificaciones, el precio anterior y las valoraciones que devuelve la API. (C3, C8–C9)
- [x] Implementar búsqueda global por título, SKU y nombre o valor de especificaciones. Normalizar mayúsculas y acentos, reutilizar páginas y mostrar progreso, reintento y estado sin coincidencias. (C3, C7)
- [x] Agregar filtros de disponibilidad y especificaciones derivadas del catálogo. Combinarlos con la búsqueda y permitir quitar filtros o restablecer el listado. (C8)
- [x] Verificar fallo y recuperación de una página posterior, reconexión y reactivación de consultas vencidas. (C2, C7)

## P0. Carrito

- [x] Agregar, cambiar cantidades, quitar, calcular subtotal y guardar el carrito. Limitar cantidades y marcar agotados. (C4–C5)
- [x] Reconciliar cambios de inventario y avisar al usuario. Probar una caída de stock controlada. (C5)

## P0. Detalle de producto

- [x] Abrir el modal desde la tarjeta con el producto del catálogo. Mostrar sus datos completos y mantener montado el listado durante el modal. (C9)
- [x] Reutilizar los controles y el estado del carrito dentro del modal. (C4–C5, C10)

## P0. Verificación, publicación y notas

- [x] Corregir el aviso de resultados parciales, el contador singular, el nombre accesible de los diálogos y la persistencia entre pestañas. (C2–C4, C9)
- [x] Ejecutar typecheck, lint, pruebas y exportación web. Consolidar las seis tandas y la evidencia por criterio en NOTES.md. (C1–C10, P1)
- [x] Validar la experiencia móvil en un teléfono físico. El usuario confirmó que los flujos funcionaron igual que en web. (C6)
- [x] Publicar con Vercel. Verificar enlaces directos y recarga. Registrar URL, resultados y pendientes en NOTES.md.

## P1. Enlace de producto

- [x] Compartir desde el modal mediante una URL directa. Abrir el enlace en una sesión nueva, recargarlo y verificar un producto de una página posterior y un ID inexistente.
