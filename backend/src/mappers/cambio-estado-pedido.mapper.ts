import type { CambioEstadoPedido } from '../models/CambioEstadoPedido';
import type { CambioEstadoPedidoResponseDto } from '../dtos/cambio-estado-pedido-response.dto';
import { toUsuarioResponse } from './usuario.mapper';

export function toCambioEstadoPedidoResponse(
  cambio: CambioEstadoPedido
): CambioEstadoPedidoResponseDto {
  return {
    id: cambio.id,
    estado: cambio.estado,
    quien: toUsuarioResponse(cambio.quien),
    fecha: cambio.fecha,
  };
}
