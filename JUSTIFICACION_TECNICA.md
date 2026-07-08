# Justificación Técnica

## Arquitectura Elegida

### Backend: Capas con Inversión de Dependencias

```
Routes → Controllers → Services → Repositories (interfaces)
                                        ↓
                              Implementaciones (InMemory)
```

**Por qué esta arquitectura:**

1. **Separación de responsabilidades (SRP):**
   - `Controllers`: Solo validan input HTTP y llaman al servicio. No contienen lógica de negocio
   - `Services`: Orquestan reglas de negocio y usan repositorios. Son reutilizables independientemente del canal (HTTP, CLI, tests)
   - `Models`: Encapsulan el comportamiento del dominio (ej: `Pedido.actualizarEstado()` valida la máquina de estados, `Gig.puntaje` es un getter que promedia opiniones)
   - `Repositories`: Abstraen la persistencia. Las implementaciones concretas (`InMemoryPedidoRepository`) son intercambiables

2. **Inversión de Dependencias (DIP):**
   - Los `Services` dependen de interfaces (`PedidoRepository`), no de implementaciones concretas
   - `app.ts` funciona como "composition root" que instancia todo y lo conecta:
     ```typescript
     const pedidoService = new PedidoService(pedidoRepo, gigRepo, usuarioRepo);
     const pedidoController = new PedidoController(pedidoService);
     app.use('/api/pedidos', crearPedidoRouter(pedidoController));
     ```
   - Esto permite cambiar a una base de datos real (ej: PostgreSQL con Prisma) sin modificar ni una línea de los servicios o controladores

3. **Máquina de estados en el modelo de dominio:**
   - `Pedido` encapsula las reglas de transición:
     - Estados finales: `ENTREGADO` y `CANCELADO` (no se puede modificar)
     - `get esEstadoFinal()` centraliza la lógica
     - `actualizarEstado()` lanza error si se intenta transitar desde un estado final
   - El servicio `cambiarEstadoPedido()` delega en el modelo y solo agrega autorización (el usuario debe ser parte del pedido)

### Frontend: Arquitectura limpia con React Native + Expo Router

1. **Sistema de tema unificado:** `src/theme/` con colores, espaciados y tipografía declarativos. Todos los componentes UI (`Button`, `CustomText`, `ScreenWrapper`) consumen los mismos tokens de diseño, garantizando consistencia visual

2. **Capa de API tipada:** `src/api/client.ts` wrappers para GET/POST/PATCH con manejo de errores centralizado. Los `api/gig.ts` y `api/pedido.ts` exponen funciones con tipos fuertes del dominio compartido (`src/types/`)

3. **Tipos compartidos:** `src/types/index.ts` define `Gig`, `Pedido`, `Mensaje`, `Opinion`, etc. con interfaces que replican los modelos del backend, eliminando la duplicación que existía en cada screen

4. **Autenticación mock con cambio de rol:** `AuthContext` permite switchear entre Cliente y Freelancer mediante un pill flotante. Esto no solo sirve para desarrollo sino que también demuestra la defensa en profundidad: cada endpoint verifica permisos por `usuarioId`

---

## Dificultades Técnicas Resueltas

### 1. Serialización de campos privados

**Problema:** TypeScript `private _estado` en `Pedido` se serializa como `_estado` en JSON (porque `JSON.stringify` incluye propiedades propias del objeto, no getters). El frontend leía `_estado` en lugar de `estado`.

**Solución:** Alinear el tipo del frontend para reflejar la serialización real:
```typescript
// types/index.ts
export interface Pedido {
  _estado: string;  // coincide con la serialización del backend
}
```
Mientras que en el backend, el getter `get estado()` se usa internamente para lógica de negocio, y la serialización expone `_estado`.

### 2. Navegación condicional por rol

**Problema:** Las tabs debían mostrarse según el rol (freelancer ve "Mis Gigs", cliente ve "Explorar"), pero Expo Router espera que las rutas sean estáticas.

**Solución:** Renderizado condicional directo en `NativeTabs.Trigger`:
```tsx
{esFreelancer && <NativeTabs.Trigger name="index">...</NativeTabs.Trigger>}
{esCliente && <NativeTabs.Trigger name="explore">...</NativeTabs.Trigger>}
```
Esto evita errores de ruteo y mantiene la estructura declarativa.

### 3. Transiciones de estado con doble validación

**Problema:** La cancelación de un pedido ENTREGADO debía ser rechazada con un mensaje específico.

**Solución:** Validación en dos capas:
- **Modelo:** `Pedido.actualizarEstado()` rechaza cualquier cambio desde estado final
- **Servicio:** `PedidoService.cambiarEstadoPedido()` agrega el guard específico de cancelación con mensaje personalizado

Esto garantiza que incluso si alguien llama a `actualizarEstado()` directamente (ej: desde un test), la regla de no-modificar-finales se aplica siempre.

---

## Consistencia de Datos en Estados del Pedido

1. **Cada transición queda registrada en `historialEstados[]`** con `CambioEstadoPedido(id, estado, quien, fecha)`. Esto provee trazabilidad completa: quién hizo qué cambio y cuándo

2. **La evaluación (Opinion) se persiste en dos lugares** para mantener la consistencia:
   - `pedido.opinion` → la opinión asociada al pedido específico
   - `pedido.gig.opiniones.push(opinion)` → para recalcular el promedio del Gig
   - Ambos se persisten en transacciones separadas (`pedidoRepo.actualizar()` + `gigRepo.actualizar()`)

3. **Estados finales son inmutables:** Una vez que un pedido llega a `ENTREGADO` o `CANCELADO`, no puede cambiar. Esto se verifica tanto en el modelo como en el servicio

---

## Rol de la IA en el Desarrollo

La IA se utilizó como copiloto en:

1. **Generación de estructura inicial:** Los archivos base y la arquitectura de capas fueron sugeridos por la IA, luego refinados manualmente
2. **Refactorización de código:** Identificación de code smells (strings mágicos, tipos duplicados) y propuesta de mejoras SOLID
3. **Validación de esquemas de tipos:** Asegurar que los tipos del frontend coincidieran con las respuestas del backend
4. **Documentación y guion de defensa:** El presente documento fue asistido por IA en su redacción

**Limitaciones encontradas:**
- La IA tiende a generar código verbose con comentarios excesivos
- Las soluciones propuestas a veces ignoraban el contexto específico del proyecto (ej: proponía librerías no instaladas)
- Fue necesario revisar y corregir manualmente la serialización de la máquina de estados

**Conclusión:** La IA aceleró el desarrollo aproximadamente 2x-3x en tareas repetitivas (generación de CRUD, mocks), pero el diseño arquitectónico y las decisiones de dominio fueron 100% humanas.
