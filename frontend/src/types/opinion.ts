import type { Usuario } from './usuario';

export interface Opinion {
  id: string;
  cliente: Usuario;
  gig: { id: string };
  detalle: string;
  puntuacion: number;
  fecha: string;
}
