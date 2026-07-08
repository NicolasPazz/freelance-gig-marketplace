import type { Categoria } from './categoria';
import type { Paquete } from './paquete';
import type { Usuario } from './usuario';
import type { Opinion } from './opinion';

export interface Gig {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: Categoria;
  paquetes: Paquete[];
  vendedor: Usuario;
  puntaje: number;
  opiniones: Opinion[];
  fechaPublicacion: string;
  multimedia: string[];
}
