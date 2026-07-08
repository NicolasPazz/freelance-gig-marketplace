/** Puerto del servidor Express */
export const PORT = Number(process.env.PORT) || 3000;

/** Origen permitido para CORS */
export const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

/** Implementación de repositorio activa: 'in-memory' | (futuro: 'postgres') */
export const REPOSITORY_IMPL = process.env.REPOSITORY_IMPL || 'in-memory';

// ─── Reglas de negocio ───────────────────────────────────────────────────────

/** Puntuación mínima permitida en una evaluación */
export const PUNTUACION_MIN = 1;
/** Puntuación máxima permitida en una evaluación */
export const PUNTUACION_MAX = 5;

/** Precio mínimo que puede tener un paquete */
export const PRECIO_PAQUETE_MIN = 1;
/** Días de entrega mínimos que puede tener un paquete */
export const DIAS_ENTREGA_PAQUETE_MIN = 1;

/** Largo mínimo del texto de un mensaje en el chat */
export const MENSAJE_TEXTO_MIN_LENGTH = 1;

/** Largo mínimo del detalle de una opinión */
export const OPINION_DETALLE_MIN_LENGTH = 1;
