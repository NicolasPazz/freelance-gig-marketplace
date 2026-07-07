import { Gig } from '../../models/Gig';
import type { GigRepository } from '../gig.repository';

export class InMemoryGigRepository implements GigRepository {
  private gigs: Gig[] = [];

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
}
