import type { Usuario } from './usuario';
import type { Gig } from './gig';
import type { Paquete } from './paquete';
import type { CambioEstadoPedido } from './cambio-estado-pedido';
import type { Mensaje } from './mensaje';
import type { Opinion } from './opinion';

export interface Pedido {
  id: string;
  cliente: Usuario;
  gig: Gig;
  paquete: Paquete;
  total: number;
  _estado: string;
  requerimientos: string;
  fechaCreacion: string;
  historialEstados: CambioEstadoPedido[];
  mensajes: Mensaje[];
  opinion?: Opinion;
}
