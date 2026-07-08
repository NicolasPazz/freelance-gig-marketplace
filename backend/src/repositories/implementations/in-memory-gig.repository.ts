import { Gig } from '../../models/Gig';
import type { GigRepository, OrdenarPor } from '../gig.repository';
import { GIGS_MOCK } from '../../mocks/gigs.mock';

export class InMemoryGigRepository implements GigRepository {
  private gigs: Gig[] = [...GIGS_MOCK];

  async crear(gig: Gig): Promise<Gig> {
    this.gigs.push(gig);
    return gig;
  }

  async obtenerPorId(id: string): Promise<Gig | null> {
    return this.gigs.find((g) => g.id === id) ?? null;
  }

  async obtenerTodos(): Promise<Gig[]> {
    return [...this.gigs];
  }

  async buscar(
    query?: string,
    idCategoria?: string,
    ordenarPor?: OrdenarPor,
    idVendedor?: string
  ): Promise<Gig[]> {
    let resultados = [...this.gigs];

    if (idVendedor) {
      resultados = resultados.filter((g) => g.vendedor.id === idVendedor);
    }

    if (idCategoria) {
      resultados = resultados.filter((g) => g.categoria.id === idCategoria);
    }

    if (query) {
      const lower = query.toLowerCase();
      resultados = resultados.filter(
        (g) =>
          g.nombre.toLowerCase().includes(lower) ||
          g.descripcion.toLowerCase().includes(lower)
      );
    }

    if (ordenarPor) {
      resultados.sort((a, b) => {
        switch (ordenarPor) {
          case 'precio_asc': {
            const precioA = Math.min(...a.paquetes.map((p) => p.precio));
            const precioB = Math.min(...b.paquetes.map((p) => p.precio));
            return precioA - precioB;
          }
          case 'precio_desc': {
            const precioA = Math.min(...a.paquetes.map((p) => p.precio));
            const precioB = Math.min(...b.paquetes.map((p) => p.precio));
            return precioB - precioA;
          }
          case 'puntaje_desc':
            return b.puntaje - a.puntaje;
          case 'fecha_desc':
            return b.fechaPublicacion.getTime() - a.fechaPublicacion.getTime();
          default:
            return 0;
        }
      });
    }

    return resultados;
  }

  async actualizar(gig: Gig): Promise<Gig> {
    const index = this.gigs.findIndex((g) => g.id === gig.id);
    if (index === -1) {
      throw new Error('Gig no encontrado');
    }
    this.gigs[index] = gig;
    return gig;
  }
}
