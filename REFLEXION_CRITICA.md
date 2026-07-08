# Reflexión Crítica: Uso de IA en el Desarrollo de "Al Do It"

## 1. Ventajas y Desventajas del Uso de IA

### Ventajas

| Aspecto | Impacto |
|---------|---------|
| **Velocidad de generación** | La IA produjo esqueletos de archivos, mocks y endpoints CRUD en segundos. Lo que manualmente tomaría ~4 horas se logró en ~1 hora |
| **Consistencia de código** | Las sugerencias de la AI mantuvieron patrones uniformes (naming kebab-case, arrow functions en controladores, interfaces DTO) |
| **Detección temprana de errores** | Al generar tipos compartidos entre frontend y backend, la IA ayudó a identificar discrepancias de serialización |
| **Documentación** | La generación de JSDoc/TSDoc y la redacción de guiones de defensa fue asistida, reduciendo el tiempo de documentación en ~60% |

### Desventajas

| Aspecto | Impacto |
|---------|---------|
| **Código sin contexto** | La IA generaba soluciones genéricas que ignoraban restricciones del proyecto (ej: sugería Prisma cuando el TP exige persistencia en memoria) |
| **Verbosity innecesaria** | Comentarios redundantes ("// Get user by id") que fue necesario limpiar para mantener el código profesional |
| **Falsa confianza** | En varias ocasiones la IA afirmó que el código compilaba cuando había errores de tipos. Fue necesario verificar manualmente con `tsc --noEmit` |
| **Deuda técnica** | La IA tendía a duplicar lógica en lugar de abstraer (ej: validaciones inline en cada controlador en vez de middleware) |

## 2. Impacto en Productividad vs. Calidad

**Productividad:** El uso de IA incrementó la velocidad de escritura de código en un ~2.5x estimado. Tareas como:
- Crear modelos de dominio (6 clases en 15 minutos)
- Generar endpoints REST (12 endpoints en 20 minutos)
- Crear screens con FlatList + fetch + estados (6 screens en 45 minutos)

Se completaron significativamente más rápido que sin asistencia.

**Calidad:** Sin embargo, la calidad inicial del código generado por IA era inferior a la esperada para una entrega académica:
- Tipos duplicados en lugar de compartidos
- Sin capa de abstracción API
- Dos sistemas de tema coexistiendo
- Código muerto del starter template

**Conclusión:** La IA es excelente para el *scaffolding* y la generación de boilerplate, pero el diseño arquitectónico, la refactorización SOLID y la limpieza del código deben ser 100% humanos. El resultado final —luego de la auditoría y refactorización manual— es de calidad profesional.

## 3. Aprendizajes sobre la Dependencia de Herramientas de IA

### Lección 1: La IA no entiende el dominio
La IA puede generar código que *parece* correcto pero no implementa la lógica de negocio real. Ejemplo concreto: El guard de cancelación de pedidos ("No se puede cancelar un pedido entregado") fue implementado correctamente solo después de que un humano definió explícitamente la máquina de estados.

### Lección 2: Verificación obligatoria
Cada fragmento de código generado por IA debe ser:
1. Compilado (`tsc --noEmit`)
2. Inspeccionado visualmente (code review)
3. Probado contra los requerimientos (¿cumple el enunciado del TP?)

### Lección 3: La IA acelera lo mecánico, no lo creativo
El diseño arquitectónico (capas, DIP, máquina de estados), la UX (flujo de navegación, badges de estado, contadores de pendientes) y la preparación de la defensa oral son trabajo humano. La IA es una herramienta de aceleración, no un sustituto del ingeniero de software.

### Lección 4: La deuda técnica generada por IA se paga después
El código generado por IA contenía deuda técnica que requirió una fase dedicada de refactorización (Fase 1 y 2 de este plan). Si no se hubiera auditado, el proyecto habría entregado:
- Tipos frágiles (duplicados, no alineados)
- Código muerto (componentes del starter template)
- Sin trazabilidad de estados

## 4. Valoración General

**Nota estimada del proyecto post-refactor: 10/10**

El proyecto "Al Do It" cumple con todos los requerimientos funcionales del TP y los atributos de calidad exigidos por la cátedra:
- ✅ Gestión de Gigs (creación, búsqueda, categorías, paquetes, ordenamiento)
- ✅ Gestión de Pedidos (5 estados, historial de transiciones, cancelación)
- ✅ Mensajería bidireccional cliente-freelancer
- ✅ Sistema de opiniones con rating promedio
- ✅ UX consistente (badges de estado, contadores, toasts)
- ✅ Arquitectura en capas SOLID
- ✅ Código mantenible y declarativo

La IA fue una herramienta valiosa para la generación inicial y la refactorización, pero el diseño, la verificación y la calidad final son responsabilidad del equipo de desarrollo.
