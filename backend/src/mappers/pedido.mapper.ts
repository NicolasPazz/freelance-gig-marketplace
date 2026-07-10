import type { Pedido } from '../models/Pedido';
import type { PedidoResponseDto } from '../dtos/pedido-response.dto';
import { toUsuarioResponse } from './usuario.mapper';
import { toGigResponse } from './gig.mapper';
import { toPaqueteResponse } from './paquete.mapper';
import { toCambioEstadoPedidoResponse } from './cambio-estado-pedido.mapper';
import { toMensajeResponse } from './mensaje.mapper';
import { toOpinionResponse } from './opinion.mapper';

/**
 * Convierte un objeto de dominio {@link Pedido} a su DTO de respuesta plano
 * para enviar al frontend. Mapea recursivamente todas las entidades anidadas
 * (cliente, gig, paquete, historial de estados, mensajes, opinión) usando
 * sus respectivos mappers.
 *
 * @param pedido - Instancia del modelo de dominio.
 * @returns DTO plano listo para serializar a JSON.
 */
export function toPedidoResponse(pedido: Pedido): PedidoResponseDto {
  return {
    id: pedido.id,
    cliente: toUsuarioResponse(pedido.cliente),
    gig: toGigResponse(pedido.gig),
    paquete: toPaqueteResponse(pedido.paquete),
    total: pedido.total,
    estado: pedido.estado,
    requerimientos: pedido.requerimientos,
    historialEstados: pedido.historialEstados.map(toCambioEstadoPedidoResponse),
    mensajes: pedido.mensajes.map(toMensajeResponse),
    opinion: pedido.opinion ? toOpinionResponse(pedido.opinion) : undefined,
    fechaCreacion: pedido.fechaCreacion,
  };
}
