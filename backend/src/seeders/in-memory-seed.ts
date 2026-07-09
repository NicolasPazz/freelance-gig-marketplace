import { randomUUID } from 'node:crypto';
import { Mensaje } from '../models/Mensaje';
import { Opinion } from '../models/Opinion';
import { Pedido } from '../models/Pedido';
import { EstadoPedido } from '../models/EstadoPedido';
import type { GigRepository } from '../repositories/gig.repository';
import type { PedidoRepository } from '../repositories/pedido.repository';
import type { UsuarioRepository } from '../repositories/usuario.repository';
import type { CategoriaRepository } from '../repositories/categoria.repository';
import { GIGS_MOCK } from '../mocks/gigs.mock';
import { USUARIOS_MOCK } from '../mocks/usuarios.mock';
import { CATEGORIAS_MOCK } from '../mocks/categorias.mock';
import { PEDIDOS_SEED, type PedidoSeed } from '../mocks/pedidos-seed.mock';

interface SeedContext {
  gigRepo: GigRepository;
  pedidoRepo: PedidoRepository;
  usuarioRepo: UsuarioRepository;
  categoriaRepo: CategoriaRepository;
}

export async function seedInMemoryData({
  gigRepo,
  pedidoRepo,
  usuarioRepo,
  categoriaRepo,
}: SeedContext): Promise<void> {
  for (const usuario of USUARIOS_MOCK) {
    await usuarioRepo.crear(usuario);
  }
  for (const categoria of CATEGORIAS_MOCK) {
    await categoriaRepo.crear(categoria);
  }
  for (const gig of GIGS_MOCK) {
    await gigRepo.crear(gig);
  }

  for (const seed of PEDIDOS_SEED) {
    await seedPedido(seed, pedidoRepo, gigRepo, usuarioRepo);
  }
}

async function seedPedido(
  seed: PedidoSeed,
  pedidoRepo: PedidoRepository,
  gigRepo: GigRepository,
  usuarioRepo: UsuarioRepository
): Promise<void> {
  if (await pedidoRepo.obtenerPorId(seed.id)) return;

  const cliente = await usuarioRepo.obtenerPorId(seed.clienteId);
  if (!cliente) throw new Error(`Cliente no encontrado: ${seed.clienteId}`);

  const gig = await gigRepo.obtenerPorId(seed.gigId);
  if (!gig) throw new Error(`Gig no encontrado: ${seed.gigId}`);

  const paquete = gig.paquetes[seed.paqueteIdx];

  const pedido = new Pedido(
    seed.id,
    cliente,
    gig,
    paquete,
    paquete.precio,
    EstadoPedido.PENDIENTE
  );
  pedido.requerimientos = seed.requerimientos;

  for (const paso of seed.pasos) {
    if (paso.type === 'transicion') {
      const autor = await usuarioRepo.obtenerPorId(paso.autorId);
      if (!autor) throw new Error(`Autor no encontrado: ${paso.autorId}`);
      pedido.actualizarEstado(paso.estado, autor);
    } else if (paso.type === 'mensaje') {
      const usuario = await usuarioRepo.obtenerPorId(paso.usuarioId);
      if (!usuario) throw new Error(`Usuario no encontrado: ${paso.usuarioId}`);
      pedido.agregarMensaje(new Mensaje(randomUUID(), usuario, paso.texto));
    } else if (paso.type === 'opinion') {
      const opinion = new Opinion(
        randomUUID(),
        cliente,
        gig,
        paso.texto,
        paso.puntuacion
      );
      pedido.opinion = opinion;
      gig.opiniones.push(opinion);
    }
  }

  await pedidoRepo.crear(pedido);
  await gigRepo.actualizar(gig);
}
