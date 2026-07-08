# Guion Técnico para Video Demo (5-10 min)

## Flujo Ganador: Ciclo Completo de un Pedido Freelance

**Rol inicial:** Carlos García (Cliente) → luego cambiar a Ana López (Freelancer)

---

### 1. Explorar y contratar un Gig (0:00-1:30)

> Pantalla: Explorar (Cliente)

1. Mostrar la pantalla "Explorar Gigs" con la barra de búsqueda
2. Escribir "diseño" en el buscador → se filtran los resultados
3. Seleccionar categoría "Diseño Gráfico" → se refina la búsqueda
4. Ordenar por "Mejor Puntaje" → se reordenan los resultados
5. Tocar el Gig "Diseño de Logo Profesional"
6. **Explicar:** Se ve el detalle del Gig con nombre, descripción, categoría, paquetes y opiniones
7. Seleccionar paquete "Estándar" ($12.000)
8. Escribir requerimiento: "Necesito un logo moderno para mi tienda online de ropa"
9. Tocar "Realizar Pedido"
10. **Explicar:** Se envió un POST `/api/pedidos` que crea un Pedido con estado PENDIENTE, vinculando al Cliente con el Gig y el Paquete seleccionado

---

### 2. Ver el pedido creado en Mis Pedidos (1:30-2:00)

> Pantalla: Mis Pedidos (Cliente)

1. Ir a la pestaña "Mis Pedidos"
2. **Explicar:** Aparece el pedido con estado "Pendiente", mostrando el nombre del Gig, el vendedor, el paquete y precio
3. Mostrar el botón "Cancelar Pedido" disponible
4. **Explicar:** GET `/api/pedidos/cliente/{id}` trae todos los pedidos del cliente. El frontend mapea el estado a una badge de color

---

### 3. Cambiar a Freelancer y confirmar el pedido (2:00-3:00)

> Botón flotante: cambiar rol a Ana López (Freelancer)

1. Tocar el pill flotante "Carlos García · Cliente" → cambia a "Ana López · Freelancer"
2. Ir a "Mis Gigs"
3. **Explicar:** Se ve el Gig "Diseño de Logo Profesional" con un badge naranja indicando "1 pedido pendiente"
4. Tocar el Gig → va a "Pedidos del Gig"
5. **Explicar:** Se listan los pedidos asociados a ese Gig. GET `/api/pedidos/gig/{gigId}`
6. Tocar "Confirmar Pedido" → el estado cambia a CONFIRMADO
7. **Explicar:** PATCH `/api/pedidos/{id}/estado` con `nuevoEstado: "CONFIRMADO"`. El modelo `Pedido.actualizarEstado()` registra el cambio en `historialEstados[]` con timestamp

---

### 4. Chat bidireccional (3:00-4:00)

> Pantalla: Mensajes → Chat del pedido

1. Ir a "Mensajes"
2. **Explicar:** Se muestran todos los pedidos ordenados por último mensaje. GET `/api/pedidos/vendedor/{id}`
3. Tocar el pedido → abre el chat
4. **Explicar:** El chat carga los mensajes del pedido. El usuario puede ver su rol (cliente o vendedor) y la contraparte
5. Escribir "Hola Carlos, recibí tu pedido. ¿Alguna referencia de estilo?" y enviar
6. **Explicar:** POST `/api/pedidos/{id}/mensajes`. Solo el cliente o el vendedor pueden enviar (guard 403). El mensaje se persiste en `pedido.mensajes[]`
7. Cambiar a Cliente (Carlos), ir al chat y responder "Me gusta el estilo minimalista, algo como Apple"
8. **Explicar:** La mensajería es bidireccional y en tiempo real (re-fetch al enviar)

---

### 5. Entregar y revisar (4:00-5:30)

> Freelancer (Ana)

1. En el chat, tocar "Entregar Trabajo" (visible solo para freelancer cuando estado es CONFIRMADO)
2. **Explicar:** PATCH `/api/pedidos/{id}/estado` con `ENTREGADO`. Es un estado final: no se puede cancelar ni modificar desde ENTREGADO
3. Cambiar a Cliente (Carlos)
4. En el chat, aparecen los botones "Solicitar Revisión" y "Evaluar Trabajo"
5. Tocar "Solicitar Revisión" → estado pasa a EN_REVISION
6. **Explicar:** El cliente puede pedir cambios. El freelancer puede volver a entregar desde EN_REVISION
7. Cambiar a Freelancer → "Entregar Trabajo" de nuevo → estado ENTREGADO

---

### 6. Evaluación y rating (5:30-7:00)

> Cliente (Carlos) - Pedido ENTREGADO

1. Tocar "Evaluar Trabajo" → se abre modal de evaluación
2. Seleccionar 4 estrellas (de 5)
3. Escribir comentario: "Muy buen trabajo, cumplió con los plazos y el diseño fue excelente"
4. Enviar evaluación
5. **Explicar:** POST `/api/pedidos/{id}/evaluar`. Validaciones: solo el cliente, solo ENTREGADO, solo una vez, puntuación 1-5 entero, detalle no vacío
6. La opinión se guarda en `pedido.opinion` y en `gig.opiniones[]`
7. El `puntaje` del Gig se recalcula automáticamente (getter que promedia todas las opiniones)
8. Ir a Explorar → buscar el Gig → ver el puntaje actualizado y la opinión visible

---

### 7. Verificación final (7:00-8:00)

> Opcional si hay tiempo

1. Mostrar el `historialEstados` del pedido (pasa por PENDIENTE → CONFIRMADO → ENTREGADO → EN_REVISION → ENTREGADO)
2. **Explicar:** Cada transición de estado queda registrada con `CambioEstadoPedido` (quién, cuándo, estado). Esto garantiza trazabilidad completa
3. Mostrar que CANCELADO y ENTREGADO son estados finales → no se puede modificar
4. **Explicar:** El modelo `Pedido` tiene `get esEstadoFinal()` que previene cambios. El servicio `cambiarEstadoPedido` agrega el guard específico de cancelación sobre ENTREGADO
