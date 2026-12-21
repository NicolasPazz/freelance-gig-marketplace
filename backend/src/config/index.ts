/** Puerto del servidor Express */
export const PORT = Number(process.env.PORT) || 3000;

/** Origen permitido para CORS (varios separados por comas) */
const corsOrigins = (process.env.CORS_ORIGIN || '*')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
export const CORS_ORIGIN = corsOrigins.length > 1 ? corsOrigins : (corsOrigins[0] ?? '*');

/** Implementación de repositorio activa: 'in-memory' | (futuro: 'postgres') */
export const REPOSITORY_IMPL = process.env.REPOSITORY_IMPL || 'in-memory';

function parseBooleanEnv(value: string | undefined, defaultValue: boolean): boolean {
  if (value == null) {
    return defaultValue;
  }

  const normalized = value.trim().toLowerCase();
  if (['1', 'true', 'yes', 'on'].includes(normalized)) {
    return true;
  }

  if (['0', 'false', 'no', 'off'].includes(normalized)) {
    return false;
  }

  return defaultValue;
}

/** Habilita la carga inicial de datos en memoria al arrancar el backend. */
export const IN_MEMORY_SEEDING_ENABLED = parseBooleanEnv(
  process.env.IN_MEMORY_SEEDING_ENABLED,
  true
);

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
