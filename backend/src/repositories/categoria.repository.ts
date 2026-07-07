import type { Categoria } from '../models/Categoria';

export interface CategoriaRepository {
  obtenerPorId(id: string): Promise<Categoria | null>;
  obtenerTodas(): Promise<Categoria[]>;
}
