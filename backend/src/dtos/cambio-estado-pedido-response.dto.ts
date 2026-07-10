import type { UsuarioResponseDto } from './usuario-response.dto';
import type { EstadoPedido } from '../models/EstadoPedido';

export interface CambioEstadoPedidoResponseDto {
  id: string;
  estado: EstadoPedido;
  quien: UsuarioResponseDto;
  fecha: Date;
}
