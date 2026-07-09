import type { ColorKey } from '@/theme';

/** Etiqueta legible para cada estado del pedido. */
export const MAP_ESTADO: Record<string, string> = {
  PENDIENTE: 'Pendiente',
  CONFIRMADO: 'Confirmado',
  EN_REVISION: 'En revisión',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
};

/** Color del badge para cada estado del pedido. */
export const MAP_ESTADO_COLOR: Record<string, ColorKey> = {
  PENDIENTE: 'warning',
  CONFIRMADO: 'primary',
  EN_REVISION: 'primaryLight',
  ENTREGADO: 'success',
  CANCELADO: 'error',
};

/** Estados desde los cuales NO se puede hacer nada. */
export const ESTADOS_FINALES = ['CANCELADO'] as const;

/** Estados desde los que el cliente puede cancelar. */
export const ESTADOS_CANCELABLES_CLIENTE = ['PENDIENTE', 'CONFIRMADO'] as const;

/** Estados desde los que el freelancer puede cancelar (cualquier activo). */
export const ESTADOS_CANCELABLES_FREELANCER = [
  'PENDIENTE',
  'CONFIRMADO',
  'EN_REVISION',
] as const;

/** Estados visibles como "activos" en el badge de pendientes de Mis Gigs. */
export const ESTADOS_ACTIVOS = [
  'PENDIENTE',
  'CONFIRMADO',
  'EN_REVISION',
] as const;
