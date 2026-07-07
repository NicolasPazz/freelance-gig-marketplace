import { Usuario } from '../../models/Usuario';
import type { UsuarioRepository } from '../usuario.repository';
import { USUARIOS_MOCK } from '../../mocks/usuarios.mock';

export class InMemoryUsuarioRepository implements UsuarioRepository {
  private usuarios = [...USUARIOS_MOCK];

  async obtenerPorId(id: string): Promise<Usuario | null> {
    return this.usuarios.find((u) => u.id === id) ?? null;
  }

  async obtenerTodos(): Promise<Usuario[]> {
    return [...this.usuarios];
  }
}
