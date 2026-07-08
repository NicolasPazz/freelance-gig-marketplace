import type { EstadoPedido } from './estado-pedido';
import type { Usuario } from './usuario';

export interface CambioEstadoPedido {
  id: string;
  estado: EstadoPedido;
  quien: Usuario;
  fecha: string;
}
