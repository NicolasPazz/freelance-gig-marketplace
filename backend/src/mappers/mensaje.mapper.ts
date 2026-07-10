import type { Mensaje } from '../models/Mensaje';
import type { MensajeResponseDto } from '../dtos/mensaje-response.dto';
import { toUsuarioResponse } from './usuario.mapper';

export function toMensajeResponse(mensaje: Mensaje): MensajeResponseDto {
  return {
    id: mensaje.id,
    usuario: toUsuarioResponse(mensaje.usuario),
    mensaje: mensaje.mensaje,
    enviado: mensaje.enviado,
  };
}
