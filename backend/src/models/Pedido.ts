import { EstadoPedido } from './EstadoPedido';
import { CambioEstadoPedido } from './CambioEstadoPedido';
import { ESTADOS_FINALES } from '../config/estado-maquina';
import { AppError } from '../errors/app-error';
import type { Gig } from './Gig';
import type { Mensaje } from './Mensaje';
import type { Opinion } from './Opinion';
import type { Paquete } from './Paquete';
import type { Usuario } from './Usuario';

/**
 * Raíz de agregado Pedido. Gestiona el ciclo de vida de una orden
 * a través de una máquina de estados (PENDIENTE → CONFIRMADO → EN_REVISION → ENTREGADO / CANCELADO).
 * Valida transiciones y mantiene un historial completo de cambios de estado.
 */
export class Pedido {
  /** Fecha y hora de creación del pedido */
  public readonly fechaCreacion: Date = new Date();
  /** Requerimientos o descripción del trabajo solicitado por el cliente */
  public requerimientos: string = '';
  /** Registro cronológico de cada cambio de estado del pedido */
  public readonly historialEstados: CambioEstadoPedido[] = [];
  /** Mensajes intercambiados entre cliente y vendedor */
  public readonly mensajes: Mensaje[] = [];
  /** Opinión dejada por el cliente tras la entrega (opcional) */
  public opinion?: Opinion;

  /**
   * @param id - Identificador único del pedido
   * @param cliente - Usuario que realizó el pedido
   * @param gig - Gig contratado
   * @param paquete - Paquete (tier) seleccionado
   * @param total - Monto total a pagar
   * @param _estado - Estado inicial (por defecto PENDIENTE)
   */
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

  /** Estado actual del pedido */
  get estado(): EstadoPedido {
    return this._estado;
  }

  /** `true` si el pedido está en un estado terminal (ENTREGADO o CANCELADO) */
  get esEstadoFinal(): boolean {
    return ESTADOS_FINALES.includes(this._estado);
  }

  /**
   * Transiciona el pedido a un nuevo estado. Lanza error si ya está en estado final.
   * @param nuevoEstado - Estado destino de la transición
   * @param quien - Usuario que provoca el cambio
   */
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

  /** Agrega un mensaje al historial de conversación del pedido. */
  agregarMensaje(mensaje: Mensaje): void {
    this.mensajes.push(mensaje);
  }
}
