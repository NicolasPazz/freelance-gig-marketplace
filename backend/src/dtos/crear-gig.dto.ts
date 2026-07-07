import type { CrearPaqueteDto } from './crear-paquete.dto';

export interface CrearGigDto {
  nombre: string;
  descripcion: string;
  idCategoria: string;
  idVendedor: string;
  multimedia?: string[];
  paquetes: CrearPaqueteDto[];
}
