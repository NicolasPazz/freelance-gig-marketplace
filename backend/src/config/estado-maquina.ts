import { EstadoPedido } from '../models/EstadoPedido';

/**
 * Estados desde los cuales NO se permite ninguna transición.
 */
export const ESTADOS_FINALES: readonly EstadoPedido[] = [
  EstadoPedido.CANCELADO,
];

/**
 * Etiqueta legible para cada estado (uso en UI / logs).
 */
export const ESTADO_DISPLAY: Record<EstadoPedido, string> = {
  [EstadoPedido.PENDIENTE]: 'Pendiente',
  [EstadoPedido.CONFIRMADO]: 'Confirmado',
  [EstadoPedido.EN_REVISION]: 'En revisión',
  [EstadoPedido.ENTREGADO]: 'Entregado',
  [EstadoPedido.CANCELADO]: 'Cancelado',
};

/**
 * Conjunto de estados considerados "activos" para el conteo de pendientes
 * de un vendedor (visible en la pantalla de Mis Gigs).
 */
export const ESTADOS_ACTIVOS: readonly EstadoPedido[] = [
  EstadoPedido.PENDIENTE,
  EstadoPedido.CONFIRMADO,
  EstadoPedido.EN_REVISION,
];
