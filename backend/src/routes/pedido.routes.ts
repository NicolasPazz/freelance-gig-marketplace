import { Router } from 'express';
import type { PedidoController } from '../controllers/pedido.controller';

/**
 * Crea el router del recurso /api/pedidos.
 *
 * Convenciones de diseño:
 *  - Path params para identificar al dueño de la colección (/cliente/:clienteId, etc.).
 *  - Query params solo para filtros opcionales (?estado=).
 *  - Un handler por ruta para que cada una tenga su propio middleware de auth futuro.
 *
 * @param pedidoController - Instancia de {@link PedidoController} con los handlers.
 * @returns Router de Express con las rutas de pedidos.
 */
export function crearPedidoRouter(pedidoController: PedidoController): Router {
  const router = Router();

  // ─── Lectura por propietario ─────────────────────────────────────────────

  /** GET /api/pedidos/cliente/:clienteId — Pedidos de un cliente */
  router.get('/cliente/:clienteId', pedidoController.listarPedidosPorCliente);

  /** GET /api/pedidos/vendedor/:vendedorId — Pedidos de un vendedor */
  router.get('/vendedor/:vendedorId', pedidoController.listarPedidosPorVendedor);

  /** GET /api/pedidos/gig/:gigId — Pedidos de un gig */
  router.get('/gig/:gigId', pedidoController.listarPedidosPorGig);

  /** GET /api/pedidos/count/:vendedorId — Contar pedidos de un vendedor agrupados por gig (?estado= opcional) */
  router.get('/count/:vendedorId', pedidoController.contarPedidos);

  // ─── Escritura ───────────────────────────────────────────────────────────

  /** POST /api/pedidos — Crear un nuevo pedido */
  router.post('/', pedidoController.crearPedido);

  /** POST /api/pedidos/:id/mensajes — Enviar un mensaje en un pedido */
  router.post('/:id/mensajes', pedidoController.enviarMensaje);

  /** POST /api/pedidos/:id/evaluar — Evaluar un pedido completado */
  router.post('/:id/evaluar', pedidoController.evaluarPedido);

  // ─── Cambios de estado ───────────────────────────────────────────────────

  /** PATCH /api/pedidos/:id/estado — Cambiar el estado de un pedido */
  router.patch('/:id/estado', pedidoController.cambiarEstadoPedido);

  return router;
}
