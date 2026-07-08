import type { Usuario } from './usuario';

export interface Mensaje {
  id: string;
  usuario: Usuario;
  mensaje: string;
  enviado: string;
}
