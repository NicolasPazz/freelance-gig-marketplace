import type { Gig } from '../models/Gig';
import type { GigResponseDto } from '../dtos/gig-response.dto';
import { toCategoriaResponse } from './categoria.mapper';
import { toPaqueteResponse } from './paquete.mapper';
import { toUsuarioResponse } from './usuario.mapper';
import { toOpinionResponse } from './opinion.mapper';

export function toGigResponse(gig: Gig): GigResponseDto {
  return {
    id: gig.id,
    nombre: gig.nombre,
    descripcion: gig.descripcion,
    categoria: toCategoriaResponse(gig.categoria),
    paquetes: gig.paquetes.map(toPaqueteResponse),
    vendedor: toUsuarioResponse(gig.vendedor),
    multimedia: gig.multimedia,
    opiniones: gig.opiniones.map(toOpinionResponse),
    fechaPublicacion: gig.fechaPublicacion,
    puntaje: gig.puntaje,
  };
}
