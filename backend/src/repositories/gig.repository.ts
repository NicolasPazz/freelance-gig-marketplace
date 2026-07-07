import type { Gig } from '../models/Gig';

export interface GigRepository {
  crear(gig: Gig): Promise<Gig>;
  obtenerPorId(id: string): Promise<Gig | null>;
  obtenerTodos(): Promise<Gig[]>;
  buscar(query?: string, idCategoria?: string): Promise<Gig[]>;
}
