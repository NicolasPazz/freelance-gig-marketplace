import type { Gig } from './Gig';
import type { Usuario } from './Usuario';

/**
 * Opinión que un cliente deja sobre un pedido entregado.
 * Se persiste tanto en el Pedido como en el Gig para el cálculo del promedio.
 */
export class Opinion {
  public readonly fecha: Date = new Date();

  constructor(
    public readonly id: string,
    public readonly cliente: Usuario,
    public readonly gig: Gig,
    public detalle: string,
    public puntuacion: number
  ) {}

  toJSON() {
    return {
      id: this.id,
      cliente: this.cliente,
      detalle: this.detalle,
      puntuacion: this.puntuacion,
      fecha: this.fecha,
    };
  }
}
