import type { Opinion } from '../models/Opinion';
import type { OpinionResponseDto } from '../dtos/opinion-response.dto';
import { toUsuarioResponse } from './usuario.mapper';

export function toOpinionResponse(opinion: Opinion): OpinionResponseDto {
  return {
    id: opinion.id,
    cliente: toUsuarioResponse(opinion.cliente),
    detalle: opinion.detalle,
    puntuacion: opinion.puntuacion,
    fecha: opinion.fecha,
  };
}
