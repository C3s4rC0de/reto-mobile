# Volt · Notas del reto

[Aplicación publicada en Vercel](https://reto-mobile.vercel.app)

[Repositorio en GitHub](https://github.com/C3s4rC0de/reto-mobile)

## Cómo trabajé con la IA

Usé Codex con acceso al proyecto y a la terminal. Le delegué buena parte de la implementación, la escritura de pruebas, las verificaciones en navegador y el despliegue. Yo definí el alcance, revisé las propuestas, decidí qué cambiar y probé los flujos manualmente. También usé Codex para redactar estas notas a partir de la conversación, los archivos del proyecto y mis capturas.

Mi primera instrucción terminó con «Todavía no implementes». Le pasé el enunciado, la API con sus modos de simulación, la plantilla y el límite de 120 minutos, incluida la publicación. Le pedí hasta tres preguntas con recomendaciones y que declarara los supuestos menores. Quería resolver pronto una ambigüedad importante. La experiencia tenía que ser móvil y el entregable tenía que abrirse desde una URL. Elegí React Native con Expo y TypeScript, con React Native Web para publicarlo en Vercel.

Trabajé con especificaciones breves. Le pedí a Codex que separara los criterios de aceptación en `SPEC.md`, la arquitectura y las prioridades en `PLAN.md` y el avance en `TASKS.md`. Antes de implementar le pedí una tabla que cruzara los requisitos con la especificación. Cuando decidí usar React Query, le pedí que actualizara el diseño primero. Repetí ese proceso al incorporar búsqueda, filtros y detalle.

## Cómo fui tomando decisiones

- **Exploración.** Mantuve dos pantallas principales, catálogo y carrito. Elegí un modal para consultar la ficha completa, cambiar cantidades y volver al mismo punto de la lista. Pedí que el carrito se pudiera modificar desde la tarjeta, el detalle y el propio carrito.
- **Datos.** Pedí ver un ejemplo del JSON para decidir qué campos aprovechar. Me interesaba encontrar un SSD por SKU o por características como capacidad e interfaz. También pregunté qué hacía la función de normalización y si NFD era propio. La búsqueda usa la normalización Unicode de JavaScript para comparar texto sin distinguir mayúsculas ni acentos.
- **Rendimiento.** La API ofrece paginación. Buscar solo entre los artículos ya visibles habría dejado fuera resultados válidos. Elegí TanStack Query para compartir la caché entre listado, búsqueda y enlaces directos. La lista virtualizada carga páginas de 20. Para buscar en los 247 productos se completan las páginas faltantes en grupos de hasta tres. El costo es descargar más datos en la primera búsqueda. Si el catálogo creciera, llevaría la búsqueda y los filtros al servidor.
- **Código.** Pedí componentes pequeños, nombres de archivos y funciones en inglés y textos visibles en español. Para aplicar inversión de dependencias, el catálogo recibe una función de carga y el carrito recibe un adaptador de almacenamiento. Eso permitió probar cambios de inventario con datos controlados. El carrito usa Context, calcula el subtotal en centavos y persiste en `localStorage` en web.
- **Extra.** Elegí compartir un producto porque podía comprobar el flujo completo abriendo el enlace en otra sesión. Dejé fuera la transición animada de la imagen para dedicar ese tiempo a pruebas y publicación.

## Qué delegué y dónde falló la primera versión

Usé subagentes para avanzar en paralelo. Uno preparó la guía de Expo y otro aplicó UI UX Pro Max para revisar colores, controles táctiles y jerarquía visual. Mientras yo probaba la app, pedí una revisión independiente con una instrucción concreta, «Que busque fallos funcionales, estado, accesibilidad y riesgos web, con archivo/línea, gravedad y evidencia. No debe editar ni desplegar».

También hubo un error en una respuesta de la IA. Al pedirle el JSON, Codex presentó un ejemplo como si fuera la respuesta exacta e invirtió los valores de lectura y escritura. Es una diferencia importante al comparar discos. En mis pruebas quedó registrada la ficha del Patriot P220 con 500 MB/s de escritura y 550 MB/s de lectura. Para documentar el resultado usé la captura del producto.

El fallo más importante apareció en el carrito. La primera implementación impedía superar las existencias conocidas al pulsar el botón de agregar, pero podía conservar una cantidad inválida si después bajaba el inventario. El revisor lo detectó al contrastar el código con el criterio C5. Encargué a otro subagente corregirlo y demostrarlo.

El subagente simuló una caída de 2 a 1 y luego a 0 unidades. Con otro producto en el carrito, el subtotal pasó de $500 a $300 y finalmente a $100. La app ajustó la cantidad, retiró la línea agotada, conservó la otra y mostró un aviso. Esa prueba me pareció especialmente útil porque una captura del botón deshabilitado habría cubierto solo una parte del requisito.

El revisor también encontró diálogos sin nombre accesible, un reintento difícil de encontrar cuando fallaba una página intermedia y posibles sobrescrituras entre pestañas. Pedí al agente principal integrar los hallazgos. Se usaron los encabezados para nombrar los diálogos, se movió el aviso de resultados parciales arriba del listado y se sincronizaron las escrituras del carrito con Web Locks cuando están disponibles.

## Cómo comprobé que funcionaba

Agrupé las pruebas manuales en seis tandas. Codex me daba los pasos y el resultado esperado. Yo los ejecutaba en Chrome, con una vista móvil de 360 × 576 px para los flujos principales, y le enviaba capturas para revisarlas juntos.

1. Revisé el catálogo, el desplazamiento y los controles de cantidad.
2. Probé `simulate=slow`, `empty` y `error`. En DevTools comprobé las solicitudes al reintentar.
3. Busqué `SLEG-860-2000GCS` y combiné **En stock** con **Capacidad 2TB**. El agente comprobó que el producto venía de la segunda página. Mi captura mostró un defecto de texto, «1 productos», que se corrigió a «1 producto».
4. Abrí el detalle del Patriot P220, revisé el precio con descuento, las especificaciones y las existencias, y cambié la cantidad desde el modal.
5. En el carrito tenía tres Patriot de $5,799 y un Streamax de $4,139. Al quitar un Patriot y recargar, quedaron dos Patriot y un Streamax. Comprobé la cuenta con los precios visibles. El subtotal bajó de $21,536 a $15,737 MXN.
6. Al compartir se abrió el menú de macOS. Copié el enlace y lo abrí en incógnito para comprobar que llegaba al mismo Patriot sin depender de mi sesión. También abrí `/product/no-existe` y vi el mensaje «Producto no encontrado» con la opción de volver al catálogo.

Por separado, Codex comprobó la recuperación de una página fallida, la reutilización de consultas, la navegación por teclado y la escritura concurrente en Chrome. Pasaron 31 pruebas de Jest en 10 suites, la comprobación de tipos, ESLint y la exportación web de Expo.

## Entrega y límites

Cuando terminé las pruebas autoricé el despliegue. Codex verificó en Vercel el catálogo, la redirección de `/carrito` a `/cart`, un enlace válido y uno inexistente, incluidas las recargas directas. Al final pedí organizar los cambios en commits por tema para facilitar la revisión. El historial se agrupó después de implementar.

La validación fue web. Quedaron pendientes el teclado en pantalla y las áreas seguras en un teléfono físico, además de las escrituras simultáneas en navegadores sin Web Locks. Con más tiempo empezaría por probar en un teléfono real la búsqueda con el teclado abierto y el acceso a los controles del modal.

Lo que más valoro del proceso fue combinar mis pruebas con una revisión independiente. Mi captura permitió detectar un error visible con un único resultado. El revisor encontró un problema de inventario que requería cambiar los datos mientras el carrito ya tenía productos. Para cerrar cada caso pedí evidencia distinta.
