/**
 * Estados posibles de un pedido a lo largo de su ciclo de vida.
 * - PENDIENTE: creado por el cliente, esperando confirmación del vendedor.
 * - CONFIRMADO: vendedor aceptó el trabajo.
 * - EN_REVISION: vendedor entregó y el cliente está revisando.
 * - ENTREGADO: cliente aceptó la entrega (estado final).
 * - CANCELADO: anulado por cliente o vendedor (estado final).
 */
export enum EstadoPedido {
  PENDIENTE = 'PENDIENTE',
  CONFIRMADO = 'CONFIRMADO',
  EN_REVISION = 'EN_REVISION',
  ENTREGADO = 'ENTREGADO',
  CANCELADO = 'CANCELADO',
}
