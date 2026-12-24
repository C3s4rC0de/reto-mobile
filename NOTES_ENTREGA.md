# Notas de entrega · Volt

## Enfoque

Organicé el reto con SDD ligero y pruebas manuales en colaboración, teniendo en cuenta las dos horas para implementar, publicar y documentar. Primero revisé la plantilla y el catálogo, acordé criterios verificables y prioricé dos pantallas, catálogo y carrito.

Al precisar el alcance, definí que el entregable sería una URL de Vercel con Expo y React Native Web, diseñada para móvil. Elegí React Query para gestionar las peticiones y pedí incorporar búsqueda por especificaciones técnicas, filtros y un detalle en modal desde el que se pudiera agregar al carrito. Como extra, elegí compartir un enlace de producto.

## Decisiones técnicas

Usé Expo Router para la navegación y una exportación web SPA. Configuré `vercel.json` para servir `dist` y resolver rutas directas. El catálogo consulta la API pública en páginas de 20. La búsqueda y los filtros reutilizan la caché de TanStack Query y completan las páginas faltantes para abarcar todo el catálogo.

Separé componentes, reglas de negocio y adaptadores para que la API y el almacenamiento pudieran sustituirse. El carrito se conserva en el navegador, calcula el subtotal en centavos y aplica el último stock recibido. Cuando la disponibilidad baja, ajusta o retira la línea y muestra un aviso. También sincroniza cambios entre pestañas y usa Web Locks cuando el navegador los soporta.

## Colaboración y revisión

Delegué la preparación de la skill de Expo y una revisión visual con UI UX Pro Max. También pedí a un subagente una revisión independiente de solo lectura contra los criterios de aceptación. Encontró cuatro problemas, stock obsoleto en el carrito, diálogos sin nombre accesible, un reintento de búsqueda parcial poco visible y riesgo de sobrescritura entre pestañas. Delegué la corrección del inventario y el agente principal corrigió los otros hallazgos. Durante las pruebas también corregimos el texto «1 productos».

## Pruebas

Hicimos pruebas en pareja en Chrome con un viewport de 360 px. Por ejemplo, busqué el SKU `SLEG-860-2000GCS`, que está en la página 2, y confirmé que seguía apareciendo al combinar **En stock** y **Capacidad 2TB**. En otra tanda quité una unidad del carrito y, tras recargar, verifiqué el subtotal de $15,737 con dos Patriot de $5,799 y un Streamax de $4,139.

Mis capturas documentan los estados de carga, vacío y error, la búsqueda y los filtros, el detalle, la persistencia del carrito y la apertura de enlaces válidos e inexistentes en incógnito. Los agentes complementaron esa evidencia con respuestas controladas, incluidas una caída de stock 2 → 1 → 0, recuperación de una página fallida, navegación con teclado y cambios concurrentes en dos pestañas.

La última verificación automatizada pasó con 31 pruebas en 10 suites. También pasaron TypeScript, ESLint y la exportación web de Expo.

## Publicación y pendientes

La aplicación está desplegada en [reto-mobile.vercel.app](https://reto-mobile.vercel.app). El agente comprobó en Chrome el catálogo, `/carrito`, un producto válido y un ID inexistente, incluidos sus accesos directos y recargas. Queda pendiente verificar el teclado en pantalla y las áreas seguras en un dispositivo móvil físico, así como escrituras simultáneas entre pestañas en navegadores sin Web Locks.
