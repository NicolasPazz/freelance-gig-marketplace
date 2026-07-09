import type { Usuario } from '../models/Usuario';

export interface UsuarioRepository {
  crear(usuario: Usuario): Promise<Usuario>;
  obtenerPorId(id: string): Promise<Usuario | null>;
  obtenerTodos(): Promise<Usuario[]>;
}
