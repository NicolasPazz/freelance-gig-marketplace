import { Usuario } from '../../models/Usuario';
import type { UsuarioRepository } from '../usuario.repository';

export class InMemoryUsuarioRepository implements UsuarioRepository {
  private usuarios: Usuario[] = [];

  async crear(usuario: Usuario): Promise<Usuario> {
    this.usuarios.push(usuario);
    return usuario;
  }

  async obtenerPorId(id: string): Promise<Usuario | null> {
    return this.usuarios.find((u) => u.id === id) ?? null;
  }

  async obtenerTodos(): Promise<Usuario[]> {
    return [...this.usuarios];
  }
}
