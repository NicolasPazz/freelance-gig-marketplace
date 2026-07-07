import type { Usuario } from './Usuario';

export class Mensaje {
  public readonly enviado: Date = new Date();

  constructor(
    public readonly id: string,
    public readonly usuario: Usuario,
    public mensaje: string,
  ) {}
}
