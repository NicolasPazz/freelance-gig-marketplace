import { EstadoPedido } from './EstadoPedido';
import { CambioEstadoPedido } from './CambioEstadoPedido';
import type { Gig } from './Gig';
import type { Paquete } from './Paquete';
import type { Usuario } from './Usuario';

export class Pedido {
  public readonly fechaCreacion: Date = new Date();
  public requerimientos: string = '';
  public readonly historialEstados: CambioEstadoPedido[] = [];

  constructor(
    public readonly id: string,
    public readonly cliente: Usuario,
    public readonly gig: Gig,
    public readonly paquete: Paquete,
    public total: number,
    private _estado: EstadoPedido = EstadoPedido.PENDIENTE
  ) {
    this.historialEstados.push(
      new CambioEstadoPedido(this._estado, this.cliente, this.fechaCreacion)
    );
  }

  get estado(): EstadoPedido {
    return this._estado;
  }

  actualizarEstado(nuevoEstado: EstadoPedido, quien: Usuario): void {
    if (
      this._estado === EstadoPedido.CANCELADO ||
      this._estado === EstadoPedido.ENTREGADO
    ) {
      throw new Error('No se puede cambiar el estado de un pedido finalizado');
    }
    this._estado = nuevoEstado;
    this.historialEstados.push(new CambioEstadoPedido(nuevoEstado, quien));
  }
}
