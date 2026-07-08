import { API_BASE_URL } from './config';

/**
 * Error con statusCode HTTP, lanzado por los helpers apiGet/apiPost/apiPatch
 * cuando el backend responde con un código de error.
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** GET tipado hacia la API. Lanza ApiError si la respuesta no es ok. */
export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new ApiError(body.error ?? 'Error de conexión', res.status);
  }
  return res.json();
}

/** POST tipado hacia la API. body se serializa como JSON automáticamente. */
export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new ApiError(body.error ?? 'Error de conexión', res.status);
  }
  return res.json();
}

/** PATCH tipado hacia la API. body se serializa como JSON automáticamente. */
export async function apiPatch<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new ApiError(body.error ?? 'Error de conexión', res.status);
  }
  return res.json();
}
