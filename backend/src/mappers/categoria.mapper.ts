import type { Categoria } from '../models/Categoria';
import type { CategoriaResponseDto } from '../dtos/categoria-response.dto';

export function toCategoriaResponse(categoria: Categoria): CategoriaResponseDto {
  return {
    id: categoria.id,
    nombre: categoria.nombre,
    descripcion: categoria.descripcion,
  };
}
