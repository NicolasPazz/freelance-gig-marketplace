import type { Gig } from '../models/Gig';

export type OrdenarPor =
  'precio_asc' | 'precio_desc' | 'puntaje_desc' | 'fecha_desc';

export interface GigRepository {
  crear(gig: Gig): Promise<Gig>;
  obtenerPorId(id: string): Promise<Gig | null>;
  obtenerTodos(): Promise<Gig[]>;
  buscar(
    query?: string,
    idCategoria?: string,
    ordenarPor?: OrdenarPor,
    idVendedor?: string
  ): Promise<Gig[]>;
  actualizar(gig: Gig): Promise<Gig>;
}
