import type { Categoria } from '../models/Categoria';

export interface CategoriaRepository {
  crear(categoria: Categoria): Promise<Categoria>;
  obtenerPorId(id: string): Promise<Categoria | null>;
  obtenerTodas(): Promise<Categoria[]>;
}
