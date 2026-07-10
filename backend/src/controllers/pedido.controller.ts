import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/app-error';
import { EstadoPedido } from '../models/EstadoPedido';
import type { PedidoService } from '../services/pedido.service';
import { toPedidoResponse } from '../mappers/pedido.mapper';

/**
 * Handlers HTTP para el recurso /api/pedidos.
 * Valida parámetros de entrada y delega la lógica a PedidoService.
 */
export class PedidoController {
  constructor(private readonly pedidoService: PedidoService) {}

  // ─── Lectura por propietario ─────────────────────────────────────────────

  /**
   * GET /api/pedidos/cliente/:clienteId — Listar pedidos de un cliente.
   *
   * @param {string} clienteId - ID del cliente (path).
   * @returns 200 con la lista de pedidos (PedidoResponseDto[]).
   */
  listarPedidosPorCliente = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const clienteId = req.params.clienteId as string;
      const pedidos = await this.pedidoService.listarPedidosPorCliente(clienteId);
      res.json(pedidos.map(toPedidoResponse));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/pedidos/vendedor/:vendedorId — Listar pedidos de un vendedor.
   *
   * @param {string} vendedorId - ID del vendedor (path).
   * @returns 200 con la lista de pedidos (PedidoResponseDto[]).
   */
  listarPedidosPorVendedor = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const vendedorId = req.params.vendedorId as string;
      const pedidos = await this.pedidoService.obtenerPedidosDeVendedor(vendedorId);
      res.json(pedidos.map(toPedidoResponse));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/pedidos/gig/:gigId — Listar pedidos de un gig.
   *
   * @param {string} gigId - ID del gig (path).
   * @returns 200 con la lista de pedidos (PedidoResponseDto[]).
   */
  listarPedidosPorGig = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const gigId = req.params.gigId as string;
      const pedidos = await this.pedidoService.obtenerPedidosDeGig(gigId);
      res.json(pedidos.map(toPedidoResponse));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/pedidos/count/:vendedorId — Contar pedidos de un vendedor agrupados por gig.
   *
   * - Sin filtro de estado: cuenta pedidos activos (PENDIENTE + CONFIRMADO + EN_REVISION).
   * - Con ?estado=X: cuenta solo pedidos en ese estado exacto.
   *
   * @param {string} vendedorId - ID del vendedor (path).
   * @query {string} [estado]   - Estado de pedido a filtrar.
   * @returns 200 con array de { gigId, pendientes }.
   */
  contarPedidos = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const vendedorId = req.params.vendedorId as string;
      const estadoParam = typeof req.query.estado === 'string' ? req.query.estado : undefined;

      let estado: EstadoPedido | undefined;

      if (estadoParam) {
        if (!Object.values(EstadoPedido).includes(estadoParam as EstadoPedido)) {
          throw new AppError('El estado especificado no es válido', 400);
        }
        estado = estadoParam as EstadoPedido;
      }

      const conteo = await this.pedidoService.contarPedidosPorVendedor(vendedorId, estado);
      res.json(conteo);
    } catch (error) {
      next(error);
    }
  };

  // ─── Escritura ───────────────────────────────────────────────────────────

  /**
   * POST /api/pedidos — Crear un nuevo pedido.
   *
   * @body {string} clienteId - ID del cliente que realiza el pedido.
   * @body {string} gigId     - ID del gig asociado.
   * @body {string} paqueteId - ID del paquete elegido.
   * @body {string} [requerimientos] - Descripción opcional de lo que el cliente necesita.
   * @returns 201 con el pedido creado (PedidoResponseDto).
   */
  crearPedido = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

      res.status(201).json(toPedidoResponse(pedido));
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/pedidos/:id/mensajes — Enviar un mensaje en un pedido.
   *
   * @param {string} id - ID del pedido (path).
   * @body  {string} usuarioId - ID del usuario que envía el mensaje.
   * @body  {string} texto     - Contenido del mensaje.
   * @returns 201 con el pedido actualizado (PedidoResponseDto).
   */
  enviarMensaje = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const pedidoId = req.params.id as string;
      const { usuarioId, texto } = req.body;

      if (!usuarioId || typeof usuarioId !== 'string') {
        throw new AppError('El ID del usuario es obligatorio', 400);
      }
      if (!texto || typeof texto !== 'string') {
        throw new AppError('El texto del mensaje es obligatorio', 400);
      }

      const pedido = await this.pedidoService.enviarMensaje(pedidoId, usuarioId, texto);
      res.status(201).json(toPedidoResponse(pedido));
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/pedidos/:id/evaluar — Evaluar un pedido completado.
   *
   * @param {string} id - ID del pedido (path).
   * @body  {string} usuarioId   - ID del cliente que evalúa.
   * @body  {number} puntuacion  - Puntuación del 1 al 5.
   * @body  {string} detalle     - Descripción de la experiencia.
   * @returns 200 con el pedido actualizado (PedidoResponseDto).
   */
  evaluarPedido = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const { usuarioId, puntuacion, detalle } = req.body;

      if (!usuarioId || typeof usuarioId !== 'string') {
        throw new AppError('El ID del usuario es obligatorio', 400);
      }
      if (typeof puntuacion !== 'number') {
        throw new AppError('La puntuación es obligatoria y debe ser un número', 400);
      }
      if (!detalle || typeof detalle !== 'string') {
        throw new AppError('El detalle de la opinión es obligatorio', 400);
      }

      const pedido = await this.pedidoService.evaluarPedido(id, usuarioId, puntuacion, detalle);

      res.json(toPedidoResponse(pedido));
    } catch (error) {
      next(error);
    }
  };

  // ─── Cambios de estado ───────────────────────────────────────────────────

  /**
   * PATCH /api/pedidos/:id/estado — Cambiar el estado de un pedido.
   *
   * @param {string} id - ID del pedido (path).
   * @body  {string} nuevoEstado - Nuevo estado (debe ser un valor válido de EstadoPedido).
   * @body  {string} usuarioId   - ID del usuario que realiza el cambio.
   * @returns 200 con el pedido actualizado (PedidoResponseDto).
   */
  cambiarEstadoPedido = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const { nuevoEstado, usuarioId } = req.body;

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

      res.json(toPedidoResponse(pedido));
    } catch (error) {
      next(error);
    }
  };
}
