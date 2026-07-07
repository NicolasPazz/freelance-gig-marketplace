import type { Gig } from './Gig';

export class Usuario {
  public favoritos: Gig[] = [];

  constructor(
    public readonly id: string,
    public nombre: string,
    public apellido: string,
  ) {}
}
