import type { Categoria } from './Categoria';
import type { Opinion } from './Opinion';
import type { Paquete } from './Paquete';
import type { Usuario } from './Usuario';

export class Gig {
  public multimedia: string[] = [];
  public opiniones: Opinion[] = [];
  public fechaPublicacion: Date = new Date();

  constructor(
    public readonly id: string,
    public nombre: string,
    public descripcion: string,
    public readonly categoria: Categoria,
    public paquetes: Paquete[],
    public readonly vendedor: Usuario
  ) {}

  get puntaje(): number {
    if (this.opiniones.length === 0) return 0;
    const suma = this.opiniones.reduce((acc, o) => acc + o.puntuacion, 0);
    return suma / this.opiniones.length;
  }

  tuPrecioEstaEntre(min: number, max: number): boolean {
    return this.paquetes.some((p) => p.precio >= min && p.precio <= max);
  }

  toJSON() {
    return {
      id: this.id,
      nombre: this.nombre,
      descripcion: this.descripcion,
      categoria: this.categoria,
      paquetes: this.paquetes,
      vendedor: this.vendedor,
      multimedia: this.multimedia,
      opiniones: this.opiniones,
      fechaPublicacion: this.fechaPublicacion,
      puntaje: this.puntaje,
    };
  }
}
