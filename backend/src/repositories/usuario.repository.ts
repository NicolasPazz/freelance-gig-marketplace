import type { Usuario } from '../models/Usuario';

export interface UsuarioRepository {
  obtenerPorId(id: string): Promise<Usuario | null>;
  obtenerTodos(): Promise<Usuario[]>;
}
