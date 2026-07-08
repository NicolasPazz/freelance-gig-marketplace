import { randomUUID } from 'node:crypto';
import { Pedido } from '../models/Pedido';
import { Mensaje } from '../models/Mensaje';
import { Opinion } from '../models/Opinion';
import { EstadoPedido } from '../models/EstadoPedido';
import { AppError } from '../errors/app-error';
import {
  PUNTUACION_MIN,
  PUNTUACION_MAX,
  MENSAJE_TEXTO_MIN_LENGTH,
  OPINION_DETALLE_MIN_LENGTH,
} from '../config';
import { ESTADOS_ACTIVOS } from '../config/estado-maquina';
import type { PedidoRepository } from '../repositories/pedido.repository';
import type { GigRepository } from '../repositories/gig.repository';
import type { UsuarioRepository } from '../repositories/usuario.repository';

export class PedidoService {
  constructor(
    private readonly pedidoRepo: PedidoRepository,
    private readonly gigRepo: GigRepository,
    private readonly usuarioRepo: UsuarioRepository
  ) {}

  /**
   * Crea un nuevo pedido validando que cliente, gig y paquete existan.
   */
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

  /**
   * Agrupa pedidos activos (PENDIENTE + CONFIRMADO) de un vendedor por Gig,
   * para mostrar contadores en la pantalla de "Mis Gigs".
   */
  async contarPendientesDeVendedor(
    vendedorId: string
  ): Promise<{ gigId: string; pendientes: number }[]> {
    const pedidos = await this.pedidoRepo.obtenerPedidosPorVendedor(vendedorId);
    const agrupado = new Map<string, number>();

    for (const p of pedidos) {
      const esActivo = ESTADOS_ACTIVOS.includes(p.estado);
      if (esActivo) {
        agrupado.set(p.gig.id, (agrupado.get(p.gig.id) ?? 0) + 1);
      }
    }

    return Array.from(agrupado, ([gigId, pendientes]) => ({
      gigId,
      pendientes,
    }));
  }

  async obtenerPedidosDeVendedor(vendedorId: string): Promise<Pedido[]> {
    return this.pedidoRepo.obtenerPedidosPorVendedor(vendedorId);
  }

  /**
   * Agrega un mensaje a un pedido. Solo el cliente o el vendedor pueden
   * enviar mensajes en ese hilo.
   */
  async enviarMensaje(
    pedidoId: string,
    usuarioId: string,
    texto: string
  ): Promise<Pedido> {
    const pedido = await this.pedidoRepo.obtenerPorId(pedidoId);
    if (!pedido) {
      throw new AppError('El pedido no existe', 404);
    }

    if (!texto || texto.trim().length < MENSAJE_TEXTO_MIN_LENGTH) {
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

  /**
   * Evalúa un pedido entregado. Solo el cliente puede hacerlo, una única vez
   * por pedido. La opinión se persiste tanto en el pedido como en el gig
   * (para calcular el promedio de puntaje).
   */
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

    if (
      !Number.isInteger(puntuacion) ||
      puntuacion < PUNTUACION_MIN ||
      puntuacion > PUNTUACION_MAX
    ) {
      throw new AppError(
        `La puntuación debe ser un número entero entre ${PUNTUACION_MIN} y ${PUNTUACION_MAX}.`,
        400
      );
    }

    if (!detalle || detalle.trim().length < OPINION_DETALLE_MIN_LENGTH) {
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

  /**
   * Cambia el estado de un pedido. La validación de la máquina de estados
   * (transiciones permitidas, estados finales) se delega al modelo Pedido.
   * El servicio solo verifica autorización (pertenencia) y el guard
   * específico de cancelación sobre estado ENTREGADO.
   */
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

    if (
      nuevoEstado === EstadoPedido.CANCELADO &&
      pedido.estado === EstadoPedido.ENTREGADO
    ) {
      throw new AppError(
        'No se puede cancelar un pedido que ya ha sido entregado.',
        400
      );
    }

    pedido.actualizarEstado(nuevoEstado, usuario);
    return this.pedidoRepo.actualizar(pedido);
  }
}
