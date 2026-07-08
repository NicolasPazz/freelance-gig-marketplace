import type { Usuario } from './Usuario';

/**
 * Mensaje individual dentro del chat de un pedido.
 * Solo el cliente y el vendedor del pedido pueden enviar mensajes.
 */
export class Mensaje {
  public readonly enviado: Date = new Date();

  constructor(
    public readonly id: string,
    public readonly usuario: Usuario,
    public mensaje: string
  ) {}
}
