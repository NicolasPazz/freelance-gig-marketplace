import type { Gig } from '@/types';
import { apiGet, apiPost } from './client';

/** Obtiene un Gig por su ID. */
export async function obtenerGig(id: string): Promise<Gig> {
  return apiGet<Gig>(`/api/gigs/${id}`);
}

/**
 * Lista Gigs con filtros opcionales.
 * @param params.query - Búsqueda por texto en nombre/descripción
 * @param params.categoria - Filtro por ID de categoría
 * @param params.ordenar - Criterio de ordenamiento
 * @param params.vendedor - Filtro por ID de vendedor
 */
export async function listarGigs(params?: {
  query?: string;
  categoria?: string;
  ordenar?: string;
  vendedor?: string;
}): Promise<Gig[]> {
  const searchParams = new URLSearchParams();
  if (params?.query) searchParams.set('query', params.query);
  if (params?.categoria) searchParams.set('categoria', params.categoria);
  if (params?.ordenar) searchParams.set('ordenar', params.ordenar);
  if (params?.vendedor) searchParams.set('vendedor', params.vendedor);
  const qs = searchParams.toString();
  return apiGet<Gig[]>(`/api/gigs${qs ? `?${qs}` : ''}`);
}

/** Crea un nuevo Gig. */
export async function crearGig(dto: {
  nombre: string;
  descripcion: string;
  idCategoria: string;
  idVendedor: string;
  paquetes: {
    nombre: string;
    descripcion: string;
    precio: number;
    diasEntrega: number;
  }[];
}): Promise<Gig> {
  return apiPost<Gig>('/api/gigs', dto);
}
