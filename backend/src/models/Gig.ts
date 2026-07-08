import type { Categoria } from './Categoria';
import type { Paquete } from './Paquete';
import type { Usuario } from './Usuario';

export class Gig {
  public multimedia: string[] = [];
  public puntaje: number = 0;
  public fechaPublicacion: Date = new Date();

  constructor(
    public readonly id: string,
    public nombre: string,
    public descripcion: string,
    public readonly categoria: Categoria,
    public paquetes: Paquete[],
    public readonly vendedor: Usuario
  ) {}

  tuPrecioEstaEntre(min: number, max: number): boolean {
    return this.paquetes.some((p) => p.precio >= min && p.precio <= max);
  }
}
