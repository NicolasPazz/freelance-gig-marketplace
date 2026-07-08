import { randomUUID } from 'node:crypto';
import { Pedido } from '../models/Pedido';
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
      throw new AppError(
        'El paquete especificado no existe en este Gig',
        404
      );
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
      if (
        p.estado === 'PENDIENTE' ||
        p.estado === 'CONFIRMADO'
      ) {
        const gigId = p.gig.id;
        if (!agrupado[gigId]) {
          agrupado[gigId] = { gigId, pendientes: 0 };
        }
        agrupado[gigId].pendientes++;
      }
    }

    return Object.values(agrupado);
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

    pedido.actualizarEstado(nuevoEstado, usuario);
    return this.pedidoRepo.actualizar(pedido);
  }
}
