import { Router } from 'express';
import type { PedidoController } from '../controllers/pedido.controller';

export function crearPedidoRouter(pedidoController: PedidoController): Router {
  const router = Router();

  router.post('/', pedidoController.crearPedido);
  router.get('/', pedidoController.listarPedidosPorCliente);
  router.get(
    '/cliente/:clienteId',
    pedidoController.listarPedidosPorClienteParams
  );
  router.get('/gig/:gigId', pedidoController.obtenerPedidosPorGig);
  router.get(
    '/pendientes/vendedor/:vendedorId',
    pedidoController.contarPendientesVendedor
  );
  router.get(
    '/vendedor/:vendedorId',
    pedidoController.obtenerPedidosPorVendedor
  );
  router.post('/:id/mensajes', pedidoController.enviarMensaje);
  router.post('/:id/evaluar', pedidoController.evaluarPedido);
  router.patch('/:id/estado', pedidoController.cambiarEstadoPedido);

  return router;
}
