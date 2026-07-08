import { randomUUID } from 'node:crypto';
import { Pedido } from '../models/Pedido';
import { Mensaje } from '../models/Mensaje';
import { Opinion } from '../models/Opinion';
import { EstadoPedido } from '../models/EstadoPedido';
import { AppError } from '../errors/app-error';
import type { PedidoRepository } from '../repositories/pedido.repository';
import type { GigRepository } from '../repositories/gig.repository';
import type { UsuarioRepository } from '../repositories/usuario.repository';

export class PedidoService {
  constructor(
    private readonly pedidoRepo: PedidoRepository,
    private readonly gigRepo: GigRepository,
    private readonly usuarioRepo: UsuarioRepository
  ) {}

  async crearPedido(
    clienteId: string,
    gigId: string,
    paqueteId: string,
    requerimientos?: string
  ): Promise<Pedido> {
    const cliente = await this.usuarioRepo.obtenerPorId(clienteId);
    if (!cliente) {
      throw new AppError('El cliente especificado no existe', 404);
    }

    const gig = await this.gigRepo.obtenerPorId(gigId);
    if (!gig) {
      throw new AppError('El Gig especificado no existe', 404);
    }

    const paquete = gig.paquetes.find((p) => p.id === paqueteId);
    if (!paquete) {
      throw new AppError('El paquete especificado no existe en este Gig', 404);
    }

    const pedido = new Pedido(
      randomUUID(),
      cliente,
      gig,
      paquete,
      paquete.precio,
      EstadoPedido.PENDIENTE
    );

    if (requerimientos) {
      pedido.requerimientos = requerimientos;
    }

    return this.pedidoRepo.crear(pedido);
  }

  async listarPedidosPorCliente(clienteId: string): Promise<Pedido[]> {
    const cliente = await this.usuarioRepo.obtenerPorId(clienteId);
    if (!cliente) {
      throw new AppError('El cliente especificado no existe', 404);
    }
    return this.pedidoRepo.obtenerPorCliente(clienteId);
  }

  async obtenerPedidosDeGig(gigId: string): Promise<Pedido[]> {
    return this.pedidoRepo.obtenerPedidosPorGig(gigId);
  }

  async contarPendientesDeVendedor(
    vendedorId: string
  ): Promise<{ gigId: string; pendientes: number }[]> {
    const pedidos = await this.pedidoRepo.obtenerPedidosPorVendedor(vendedorId);
    const agrupado: Record<string, { gigId: string; pendientes: number }> = {};

    for (const p of pedidos) {
      if (p.estado === 'PENDIENTE' || p.estado === 'CONFIRMADO') {
        const gigId = p.gig.id;
        if (!agrupado[gigId]) {
          agrupado[gigId] = { gigId, pendientes: 0 };
        }
        agrupado[gigId].pendientes++;
      }
    }

    return Object.values(agrupado);
  }

  async obtenerPedidosDeVendedor(vendedorId: string): Promise<Pedido[]> {
    return this.pedidoRepo.obtenerPedidosPorVendedor(vendedorId);
  }

  async enviarMensaje(
    pedidoId: string,
    usuarioId: string,
    texto: string
  ): Promise<Pedido> {
    const pedido = await this.pedidoRepo.obtenerPorId(pedidoId);
    if (!pedido) {
      throw new AppError('El pedido no existe', 404);
    }

    if (!texto || texto.trim().length === 0) {
      throw new AppError('El mensaje no puede estar vacío', 400);
    }

    const usuario = await this.usuarioRepo.obtenerPorId(usuarioId);
    if (!usuario) {
      throw new AppError('El usuario especificado no existe', 404);
    }

    if (
      usuario.id !== pedido.cliente.id &&
      usuario.id !== pedido.gig.vendedor.id
    ) {
      throw new AppError(
        'No tienes permisos para enviar mensajes en este pedido.',
        403
      );
    }

    const mensaje = new Mensaje(randomUUID(), usuario, texto.trim());
    pedido.agregarMensaje(mensaje);
    return this.pedidoRepo.actualizar(pedido);
  }

  async evaluarPedido(
    pedidoId: string,
    usuarioId: string,
    puntuacion: number,
    detalle: string
  ): Promise<Pedido> {
    const pedido = await this.pedidoRepo.obtenerPorId(pedidoId);
    if (!pedido) {
      throw new AppError('El pedido no existe', 404);
    }

    if (pedido.cliente.id !== usuarioId) {
      throw new AppError('Solo el cliente puede evaluar el pedido.', 403);
    }

    if (pedido.estado !== EstadoPedido.ENTREGADO) {
      throw new AppError('Solo se pueden evaluar pedidos entregados.', 400);
    }

    if (pedido.opinion) {
      throw new AppError('Este pedido ya fue evaluado.', 400);
    }

    if (!Number.isInteger(puntuacion) || puntuacion < 1 || puntuacion > 5) {
      throw new AppError(
        'La puntuación debe ser un número entero entre 1 y 5.',
        400
      );
    }

    if (!detalle || detalle.trim().length === 0) {
      throw new AppError('El detalle de la opinión no puede estar vacío.', 400);
    }

    const opinion = new Opinion(
      randomUUID(),
      pedido.cliente,
      pedido.gig,
      detalle.trim(),
      puntuacion
    );

    pedido.opinion = opinion;
    pedido.gig.opiniones.push(opinion);

    await this.pedidoRepo.actualizar(pedido);
    await this.gigRepo.actualizar(pedido.gig);

    return pedido;
  }

  async cambiarEstadoPedido(
    pedidoId: string,
    nuevoEstado: EstadoPedido,
    usuarioId: string
  ): Promise<Pedido> {
    const pedido = await this.pedidoRepo.obtenerPorId(pedidoId);
    if (!pedido) {
      throw new AppError('El pedido no existe', 404);
    }

    const usuario = await this.usuarioRepo.obtenerPorId(usuarioId);
    if (!usuario) {
      throw new AppError('El usuario especificado no existe', 404);
    }

    if (
      usuario.id !== pedido.cliente.id &&
      usuario.id !== pedido.gig.vendedor.id
    ) {
      throw new AppError('No tienes permisos para modificar este pedido.', 403);
    }

    if (nuevoEstado === EstadoPedido.CANCELADO) {
      if (pedido.estado === EstadoPedido.ENTREGADO) {
        throw new AppError(
          'No se puede cancelar un pedido que ya ha sido entregado.',
          400
        );
      }
      if (pedido.estado === EstadoPedido.CANCELADO) {
        throw new AppError('El pedido ya está cancelado.', 400);
      }
    }

    pedido.actualizarEstado(nuevoEstado, usuario);
    return this.pedidoRepo.actualizar(pedido);
  }
}
