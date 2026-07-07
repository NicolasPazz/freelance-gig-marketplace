import { Categoria } from '../../models/Categoria';
import type { CategoriaRepository } from '../categoria.repository';
import { CATEGORIAS_MOCK } from '../../mocks/categorias.mock';

export class InMemoryCategoriaRepository implements CategoriaRepository {
  private categorias = [...CATEGORIAS_MOCK];

  async obtenerPorId(id: string): Promise<Categoria | null> {
    return this.categorias.find((c) => c.id === id) ?? null;
  }

  async obtenerTodas(): Promise<Categoria[]> {
    return [...this.categorias];
  }
}
