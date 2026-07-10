import { ApiError } from '@/api/client';

/**
 * Extrae un mensaje de error legible para el usuario a partir de cualquier error capturado.
 *
 * - **ApiError**: mapea el statusCode a un mensaje contextual (401 → sesión, 403 → permisos, etc.).
 * - **Error genérico**: retorna su `.message`.
 * - **Fallback**: retorna un mensaje genérico.
 */
export function getApiErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    return mapStatusCode(err.statusCode);
  }
  if (err instanceof Error) {
    return err.message;
  }
  return 'Ocurrió un error inesperado.';
}

function mapStatusCode(status: number): string {
  switch (status) {
    case 0:
      return 'No se pudo conectar con el servidor. Verificá tu conexión a internet.';
    case 400:
      return 'Los datos enviados son inválidos.';
    case 401:
      return 'Tu sesión expiró. Iniciá sesión nuevamente.';
    case 403:
      return 'No tenés permisos para realizar esta acción.';
    case 404:
      return 'El recurso solicitado no fue encontrado.';
    case 409:
      return 'Existe un conflicto con la operación solicitada.';
    case 422:
      return 'Los datos no cumplen con los requisitos.';
    default:
      if (status >= 500) return 'Error del servidor. Intentá nuevamente más tarde.';
      return 'Ocurrió un error inesperado.';
  }
}
