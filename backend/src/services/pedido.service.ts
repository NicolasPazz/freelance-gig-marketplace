import { randomUUID } from 'node:crypto';
import {
  MENSAJE_TEXTO_MIN_LENGTH,
  OPINION_DETALLE_MIN_LENGTH,
  PUNTUACION_MAX,
  PUNTUACION_MIN,
} from '../config';
import { ESTADOS_ACTIVOS } from '../config/estado-maquina';
import { AppError } from '../errors/app-error';
import { EstadoPedido } from '../models/EstadoPedido';
import { Mensaje } from '../models/Mensaje';
import { Opinion } from '../models/Opinion';
import { Pedido } from '../models/Pedido';
import type { GigRepository } from '../repositories/gig.repository';
import type { PedidoRepository } from '../repositories/pedido.repository';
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
    pedido.agregarMensaje(
      new Mensaje(
        randomUUID(),
        pedido.cliente,
        `${pedido.cliente.nombre} ${pedido.cliente.apellido} dejó una evaluación de ${puntuacion} estrellas. Ya no es posible solicitar una revisión.`
      )
    );

    await this.pedidoRepo.actualizar(pedido);
    await this.gigRepo.actualizar(pedido.gig);

    return pedido;
  }

  /**
   * Cambia el estado de un pedido validando la máquina de estados:
   *
   *   PENDIENTE  → freelancer: CONFIRMADO | CANCELADO
   *              → cliente:    CANCELADO
   *   CONFIRMADO → freelancer: ENTREGADO  | CANCELADO
   *              → cliente:    CANCELADO
   *   ENTREGADO  → cliente:    EN_REVISION
   *   EN_REVISION → freelancer: ENTREGADO
   *
   * Cada transición queda registrada como un mensaje de sistema en el chat.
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

    if (pedido.esEstadoFinal) {
      throw new AppError('El pedido ya se encuentra en un estado final.', 400);
    }

    if (
      pedido.estado === EstadoPedido.ENTREGADO &&
      nuevoEstado === EstadoPedido.EN_REVISION &&
      pedido.opinion
    ) {
      throw new AppError(
        'No se puede solicitar revisión después de evaluar el pedido.',
        400
      );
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

    const esCliente = usuario.id === pedido.cliente.id;
    const esFreelancer = usuario.id === pedido.gig.vendedor.id;
    const estadoActual = pedido.estado;

    if (
      !this.validarTransicion(
        estadoActual,
        nuevoEstado,
        esCliente,
        esFreelancer
      )
    ) {
      throw new AppError('Transición de estado no permitida.', 400);
    }

    pedido.actualizarEstado(nuevoEstado, usuario);

    const textoMensaje = this.generarMensajeTransicion(
      `${usuario.nombre} ${usuario.apellido}`,
      estadoActual,
      nuevoEstado,
      esFreelancer
    );
    const mensaje = new Mensaje(randomUUID(), usuario, textoMensaje);
    pedido.agregarMensaje(mensaje);

    return this.pedidoRepo.actualizar(pedido);
  }

  private validarTransicion(
    actual: EstadoPedido,
    nuevo: EstadoPedido,
    esCliente: boolean,
    _esFreelancer: boolean
  ): boolean {
    switch (actual) {
      case EstadoPedido.PENDIENTE:
        if (nuevo === EstadoPedido.CONFIRMADO && _esFreelancer) return true;
        if (nuevo === EstadoPedido.CANCELADO) return true;
        return false;

      case EstadoPedido.CONFIRMADO:
        if (nuevo === EstadoPedido.ENTREGADO && _esFreelancer) return true;
        if (nuevo === EstadoPedido.CANCELADO) return true;
        return false;

      case EstadoPedido.ENTREGADO:
        if (nuevo === EstadoPedido.EN_REVISION && esCliente) return true;
        return false;

      case EstadoPedido.EN_REVISION:
        if (nuevo === EstadoPedido.ENTREGADO && _esFreelancer) return true;
        return false;

      default:
        return false;
    }
  }

  private generarMensajeTransicion(
    nombreCompleto: string,
    actual: EstadoPedido,
    nuevo: EstadoPedido,
    esFreelancer: boolean
  ): string {
    if (nuevo === EstadoPedido.CANCELADO) {
      if (actual === EstadoPedido.PENDIENTE && esFreelancer) {
        return `${nombreCompleto} rechazó el pedido.`;
      }
      return `${nombreCompleto} canceló el pedido.`;
    }
    if (nuevo === EstadoPedido.CONFIRMADO) {
      return `${nombreCompleto} confirmó el pedido.`;
    }
    if (nuevo === EstadoPedido.ENTREGADO) {
      return `${nombreCompleto} entregó el trabajo.`;
    }
    if (nuevo === EstadoPedido.EN_REVISION) {
      return `${nombreCompleto} solicitó revisión.`;
    }
    return `${nombreCompleto} cambió el estado del pedido.`;
  }
}
