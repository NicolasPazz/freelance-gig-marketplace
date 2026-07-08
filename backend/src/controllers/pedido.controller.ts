import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/app-error';
import { EstadoPedido } from '../models/EstadoPedido';
import type { PedidoService } from '../services/pedido.service';

/**
 * Handlers HTTP para el recurso /api/pedidos.
 * Valida parámetros de entrada y delega la lógica a PedidoService.
 */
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

      const pedidos =
        await this.pedidoService.listarPedidosPorCliente(clienteId);
      res.json(pedidos);
    } catch (error) {
      next(error);
    }
  };

  listarPedidosPorClienteParams = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const clienteId = req.params.clienteId as string | undefined;

      if (!clienteId) {
        throw new AppError('El ID del cliente es obligatorio', 400);
      }

      const pedidos =
        await this.pedidoService.listarPedidosPorCliente(clienteId);
      res.json(pedidos);
    } catch (error) {
      next(error);
    }
  };

  contarPendientesVendedor = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const vendedorId = req.params.vendedorId as string;

      if (!vendedorId) {
        throw new AppError('El ID del vendedor es obligatorio', 400);
      }

      const conteo =
        await this.pedidoService.contarPendientesDeVendedor(vendedorId);
      res.json(conteo);
    } catch (error) {
      next(error);
    }
  };

  obtenerPedidosPorGig = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const gigId = req.params.gigId as string;

      if (!gigId) {
        throw new AppError('El ID del Gig es obligatorio', 400);
      }

      const pedidos = await this.pedidoService.obtenerPedidosDeGig(gigId);
      res.json(pedidos);
    } catch (error) {
      next(error);
    }
  };

  obtenerPedidosPorVendedor = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const vendedorId = req.params.vendedorId as string;

      if (!vendedorId) {
        throw new AppError('El ID del vendedor es obligatorio', 400);
      }

      const pedidos =
        await this.pedidoService.obtenerPedidosDeVendedor(vendedorId);
      res.json(pedidos);
    } catch (error) {
      next(error);
    }
  };

  enviarMensaje = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const pedidoId = req.params.id as string;
      const { usuarioId, texto } = req.body;

      if (!pedidoId) {
        throw new AppError('El ID del pedido es obligatorio', 400);
      }
      if (!usuarioId || typeof usuarioId !== 'string') {
        throw new AppError('El ID del usuario es obligatorio', 400);
      }
      if (!texto || typeof texto !== 'string') {
        throw new AppError('El texto del mensaje es obligatorio', 400);
      }

      const pedido = await this.pedidoService.enviarMensaje(
        pedidoId,
        usuarioId,
        texto
      );
      res.status(201).json(pedido);
    } catch (error) {
      next(error);
    }
  };

  evaluarPedido = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = req.params.id as string;
      const { usuarioId, puntuacion, detalle } = req.body;

      if (!id) {
        throw new AppError('El ID del pedido es obligatorio', 400);
      }
      if (!usuarioId || typeof usuarioId !== 'string') {
        throw new AppError('El ID del usuario es obligatorio', 400);
      }
      if (typeof puntuacion !== 'number') {
        throw new AppError(
          'La puntuación es obligatoria y debe ser un número',
          400
        );
      }
      if (!detalle || typeof detalle !== 'string') {
        throw new AppError('El detalle de la opinión es obligatorio', 400);
      }

      const pedido = await this.pedidoService.evaluarPedido(
        id,
        usuarioId,
        puntuacion,
        detalle
      );

      res.json(pedido);
    } catch (error) {
      next(error);
    }
  };

  cambiarEstadoPedido = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = req.params.id as string;
      const { nuevoEstado, usuarioId } = req.body;

      if (!id) {
        throw new AppError('El ID del pedido es obligatorio', 400);
      }

      if (!Object.values(EstadoPedido).includes(nuevoEstado)) {
        throw new AppError('El estado especificado no es válido', 400);
      }

      if (!usuarioId || typeof usuarioId !== 'string') {
        throw new AppError('El ID del usuario es obligatorio', 400);
      }

      const pedido = await this.pedidoService.cambiarEstadoPedido(
        id,
        nuevoEstado as EstadoPedido,
        usuarioId
      );

      res.json(pedido);
    } catch (error) {
      next(error);
    }
  };
}
