import { EstadoPedido } from './EstadoPedido';
import type { Pedido } from './Pedido';
import type { Usuario } from './Usuario';

export class CambioEstadoPedido {
  constructor(
    public readonly id: string,
    public readonly pedido: Pedido,
    public readonly estado: EstadoPedido,
    public readonly quien: Usuario,
  ) {}
}
