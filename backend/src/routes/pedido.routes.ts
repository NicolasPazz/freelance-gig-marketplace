import { Router } from 'express';
import type { PedidoController } from '../controllers/pedido.controller';

export function crearPedidoRouter(
  pedidoController: PedidoController
): Router {
  const router = Router();

  router.post('/', pedidoController.crearPedido);
  router.get('/', pedidoController.listarPedidosPorCliente);

  return router;
}
