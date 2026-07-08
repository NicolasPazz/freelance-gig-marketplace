import type { Pedido } from '@/types';
import { EstadoPedido } from '@/types';
import { apiGet, apiPost, apiPatch } from './client';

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

export async function listarPedidosCliente(
  clienteId: string
): Promise<Pedido[]> {
  return apiGet<Pedido[]>(`/api/pedidos/cliente/${clienteId}`);
}

export async function listarPedidosVendedor(
  vendedorId: string
): Promise<Pedido[]> {
  return apiGet<Pedido[]>(`/api/pedidos/vendedor/${vendedorId}`);
}

export async function obtenerPedidosGig(gigId: string): Promise<Pedido[]> {
  return apiGet<Pedido[]>(`/api/pedidos/gig/${gigId}`);
}

export async function obtenerPedido(pedidoId: string): Promise<Pedido> {
  const err = new Error('Pedido no encontrado');
  try {
    return await apiGet<Pedido>(`/api/pedidos/cliente/${pedidoId}`);
  } catch {
    try {
      return await apiGet<Pedido>(`/api/pedidos/vendedor/${pedidoId}`);
    } catch {
      throw err;
    }
  }
}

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

export async function contarPendientesVendedor(
  vendedorId: string
): Promise<{ gigId: string; pendientes: number }[]> {
  return apiGet(`/api/pedidos/pendientes/vendedor/${vendedorId}`);
}
