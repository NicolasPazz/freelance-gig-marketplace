import type { UsuarioResponseDto } from './usuario-response.dto';
import type { GigResponseDto } from './gig-response.dto';
import type { PaqueteResponseDto } from './paquete-response.dto';
import type { CambioEstadoPedidoResponseDto } from './cambio-estado-pedido-response.dto';
import type { MensajeResponseDto } from './mensaje-response.dto';
import type { OpinionResponseDto } from './opinion-response.dto';
import type { EstadoPedido } from '../models/EstadoPedido';

/** DTO de respuesta con los datos de un pedido serializado para el frontend. */
export interface PedidoResponseDto {
  /** Identificador único del pedido */
  id: string;
  /** Datos del cliente que realizó el pedido */
  cliente: UsuarioResponseDto;
  /** Gig contratado */
  gig: GigResponseDto;
  /** Paquete (tier) seleccionado dentro del gig */
  paquete: PaqueteResponseDto;
  /** Monto total a pagar */
  total: number;
  /** Estado actual dentro de la máquina de estados */
  estado: EstadoPedido;
  /** Descripción de los requerimientos del cliente */
  requerimientos: string;
  /** Cambios de estado ocurridos desde la creación */
  historialEstados: CambioEstadoPedidoResponseDto[];
  /** Mensajes intercambiados entre cliente y vendedor */
  mensajes: MensajeResponseDto[];
  /** Opinión dejada por el cliente, solo presente si el pedido está entregado */
  opinion?: OpinionResponseDto;
  /** Fecha y hora de creación del pedido */
  fechaCreacion: Date;
}
