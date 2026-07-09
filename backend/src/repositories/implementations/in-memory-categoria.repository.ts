import { Categoria } from '../../models/Categoria';
import type { CategoriaRepository } from '../categoria.repository';

export class InMemoryCategoriaRepository implements CategoriaRepository {
  private categorias: Categoria[] = [];

  async crear(categoria: Categoria): Promise<Categoria> {
    this.categorias.push(categoria);
    return categoria;
  }

  async obtenerPorId(id: string): Promise<Categoria | null> {
    return this.categorias.find((c) => c.id === id) ?? null;
  }

  async obtenerTodas(): Promise<Categoria[]> {
    return [...this.categorias];
  }
}
