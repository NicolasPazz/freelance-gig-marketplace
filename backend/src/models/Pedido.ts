import { EstadoPedido } from './EstadoPedido';
import type { Gig } from './Gig';
import type { Mensaje } from './Mensaje';
import type { Paquete } from './Paquete';
import type { Usuario } from './Usuario';

export class Pedido {
  private _estado: EstadoPedido = EstadoPedido.PENDIENTE;
  public puntuacion: number = 0;
  public mensajes: Mensaje[] = [];

  constructor(
    public readonly id: string,
    public readonly cliente: Usuario,
    public readonly gig: Gig,
    public readonly paquete: Paquete,
    public total: number,
  ) {}

  get estado(): EstadoPedido {
    return this._estado;
  }

  actualizarEstado(nuevoEstado: EstadoPedido): void {
    if (
      this._estado === EstadoPedido.CANCELADO ||
      this._estado === EstadoPedido.ENTREGADO
    ) {
      throw new Error(
        'No se puede cambiar el estado de un pedido finalizado'
      );
    }
    this._estado = nuevoEstado;
  }
}
