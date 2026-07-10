import type { Pedido } from '@/types';
import { EstadoPedido } from '@/types';
import { apiGet, apiPost, apiPatch } from './client';

// ─── Lectura ─────────────────────────────────────────────────────────────

/** GET /api/pedidos/cliente/:clienteId — Todos los pedidos de un cliente. */
export async function listarPedidosCliente(clienteId: string): Promise<Pedido[]> {
  return apiGet<Pedido[]>(`/api/pedidos/cliente/${encodeURIComponent(clienteId)}`);
}

/** GET /api/pedidos/vendedor/:vendedorId — Todos los pedidos de un vendedor. */
export async function listarPedidosVendedor(vendedorId: string): Promise<Pedido[]> {
  return apiGet<Pedido[]>(`/api/pedidos/vendedor/${encodeURIComponent(vendedorId)}`);
}

/** GET /api/pedidos/gig/:gigId — Todos los pedidos asociados a un gig. */
export async function obtenerPedidosGig(gigId: string): Promise<Pedido[]> {
  return apiGet<Pedido[]>(`/api/pedidos/gig/${encodeURIComponent(gigId)}`);
}

/** GET /api/pedidos/count/:vendedorId — Conteo de pedidos activos agrupados por gig. */
export async function contarPendientesVendedor(
  vendedorId: string
): Promise<{ gigId: string; pendientes: number }[]> {
  return apiGet(`/api/pedidos/count/${encodeURIComponent(vendedorId)}`);
}

// ─── Escritura ───────────────────────────────────────────────────────────

/** POST /api/pedidos — Crear un nuevo pedido (estado inicial: PENDIENTE). */
export async function crearPedido(
  clienteId: string,
  gigId: string,
  paqueteId: string,
  requerimientos?: string
): Promise<Pedido> {
  return apiPost<Pedido>('/api/pedidos', {
    clienteId,
    gigId,
    paqueteId,
    requerimientos,
  });
}

/** POST /api/pedidos/:id/mensajes — Enviar un mensaje en el chat del pedido. */
export async function enviarMensaje(
  pedidoId: string,
  usuarioId: string,
  texto: string
): Promise<Pedido> {
  return apiPost<Pedido>(`/api/pedidos/${pedidoId}/mensajes`, {
    usuarioId,
    texto,
  });
}

/** POST /api/pedidos/:id/evaluar — Evaluar un pedido entregado (solo cliente, una vez). */
export async function evaluarPedido(
  pedidoId: string,
  usuarioId: string,
  puntuacion: number,
  detalle: string
): Promise<Pedido> {
  return apiPost<Pedido>(`/api/pedidos/${pedidoId}/evaluar`, {
    usuarioId,
    puntuacion,
    detalle,
  });
}

// ─── Cambios de estado ───────────────────────────────────────────────────

/** PATCH /api/pedidos/:id/estado — Transicionar el estado del pedido según la máquina de estados. */
export async function cambiarEstado(
  pedidoId: string,
  nuevoEstado: EstadoPedido,
  usuarioId: string
): Promise<Pedido> {
  return apiPatch<Pedido>(`/api/pedidos/${pedidoId}/estado`, {
    nuevoEstado,
    usuarioId,
  });
}
