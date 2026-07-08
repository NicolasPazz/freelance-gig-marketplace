import { randomUUID } from 'node:crypto';
import { EstadoPedido } from './EstadoPedido';
import type { Usuario } from './Usuario';

/**
 * Registro inmutable de una transición de estado en el historial del pedido.
 * Cada instancia captura el estado destino, quién lo disparó y el timestamp.
 */
export class CambioEstadoPedido {
  public readonly id: string;
  public readonly fecha: Date;

  constructor(
    public readonly estado: EstadoPedido,
    public readonly quien: Usuario,
    fecha?: Date
  ) {
    this.id = randomUUID();
    this.fecha = fecha ?? new Date();
  }
}
