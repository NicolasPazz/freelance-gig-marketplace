import type { Gig } from './Gig';
import type { Usuario } from './Usuario';

export class Opinion {
  public readonly fecha: Date = new Date();

  constructor(
    public readonly id: string,
    public readonly cliente: Usuario,
    public readonly gig: Gig,
    public detalle: string,
    public puntuacion: number
  ) {}
}
