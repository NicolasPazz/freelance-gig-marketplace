import type { UsuarioResponseDto } from './usuario-response.dto';

export interface OpinionResponseDto {
  id: string;
  cliente: UsuarioResponseDto;
  detalle: string;
  puntuacion: number;
  fecha: Date;
}
