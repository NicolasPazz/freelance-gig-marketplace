import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/app-error';
import type { PedidoService } from '../services/pedido.service';

export class PedidoController {
  constructor(private readonly pedidoService: PedidoService) {}

  crearPedido = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { clienteId, gigId, paqueteId, requerimientos } = req.body;

      if (!clienteId || typeof clienteId !== 'string') {
        throw new AppError('El ID del cliente es obligatorio', 400);
      }
      if (!gigId || typeof gigId !== 'string') {
        throw new AppError('El ID del Gig es obligatorio', 400);
      }
      if (!paqueteId || typeof paqueteId !== 'string') {
        throw new AppError('El ID del paquete es obligatorio', 400);
      }

      const pedido = await this.pedidoService.crearPedido(
        clienteId,
        gigId,
        paqueteId,
        typeof requerimientos === 'string' ? requerimientos : undefined
      );

      res.status(201).json(pedido);
    } catch (error) {
      next(error);
    }
  };

  listarPedidosPorCliente = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const clienteId =
        typeof req.query.clienteId === 'string'
          ? req.query.clienteId
          : undefined;

      if (!clienteId) {
        throw new AppError('El parámetro clienteId es obligatorio', 400);
      }

      const pedidos = await this.pedidoService.listarPedidosPorCliente(clienteId);
      res.json(pedidos);
    } catch (error) {
      next(error);
    }
  };
}
