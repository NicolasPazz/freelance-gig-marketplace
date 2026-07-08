import { EstadoPedido } from './EstadoPedido';
import { CambioEstadoPedido } from './CambioEstadoPedido';
import { ESTADOS_FINALES } from '../config/estado-maquina';
import { AppError } from '../errors/app-error';
import type { Gig } from './Gig';
import type { Mensaje } from './Mensaje';
import type { Opinion } from './Opinion';
import type { Paquete } from './Paquete';
import type { Usuario } from './Usuario';

export class Pedido {
  public readonly fechaCreacion: Date = new Date();
  public requerimientos: string = '';
  public readonly historialEstados: CambioEstadoPedido[] = [];
  public readonly mensajes: Mensaje[] = [];
  public opinion?: Opinion;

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

  get esEstadoFinal(): boolean {
    return ESTADOS_FINALES.includes(this._estado);
  }

  actualizarEstado(nuevoEstado: EstadoPedido, quien: Usuario): void {
    if (this.esEstadoFinal) {
      throw new AppError(
        `No se puede cambiar el estado de un pedido en estado ${this._estado}`,
        400
      );
    }
    this._estado = nuevoEstado;
    this.historialEstados.push(new CambioEstadoPedido(nuevoEstado, quien));
  }

  agregarMensaje(mensaje: Mensaje): void {
    this.mensajes.push(mensaje);
  }
}
