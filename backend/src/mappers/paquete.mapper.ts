import type { Paquete } from '../models/Paquete';
import type { PaqueteResponseDto } from '../dtos/paquete-response.dto';

export function toPaqueteResponse(paquete: Paquete): PaqueteResponseDto {
  return {
    id: paquete.id,
    nombre: paquete.nombre,
    descripcion: paquete.descripcion,
    precio: paquete.precio,
    diasEntrega: paquete.diasEntrega,
  };
}
