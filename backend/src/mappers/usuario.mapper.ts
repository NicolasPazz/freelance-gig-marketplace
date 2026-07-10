import type { Usuario } from '../models/Usuario';
import type { UsuarioResponseDto } from '../dtos/usuario-response.dto';

export function toUsuarioResponse(usuario: Usuario): UsuarioResponseDto {
  return {
    id: usuario.id,
    nombre: usuario.nombre,
    apellido: usuario.apellido,
  };
}
