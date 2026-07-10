import type { UsuarioResponseDto } from './usuario-response.dto';

export interface MensajeResponseDto {
  id: string;
  usuario: UsuarioResponseDto;
  mensaje: string;
  enviado: Date;
}
