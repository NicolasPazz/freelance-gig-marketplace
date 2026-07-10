import type { CategoriaResponseDto } from './categoria-response.dto';
import type { PaqueteResponseDto } from './paquete-response.dto';
import type { UsuarioResponseDto } from './usuario-response.dto';
import type { OpinionResponseDto } from './opinion-response.dto';

export interface GigResponseDto {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: CategoriaResponseDto;
  paquetes: PaqueteResponseDto[];
  vendedor: UsuarioResponseDto;
  multimedia: string[];
  opiniones: OpinionResponseDto[];
  fechaPublicacion: Date;
  puntaje: number;
}
