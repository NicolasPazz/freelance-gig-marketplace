import type { Pedido } from '../models/Pedido';

/** Puerto de persistencia para la gestión de pedidos. */
export interface PedidoRepository {
  /** Crea un nuevo pedido y lo persiste. */
  crear(pedido: Pedido): Promise<Pedido>;
  /** Obtiene un pedido por su ID, o null si no existe. */
  obtenerPorId(id: string): Promise<Pedido | null>;
  /** Obtiene todos los pedidos realizados por un cliente. */
  obtenerPorCliente(clienteId: string): Promise<Pedido[]>;
  /** Obtiene todos los pedidos asociados a un gig. */
  obtenerPedidosPorGig(gigId: string): Promise<Pedido[]>;
  /** Obtiene todos los pedidos de los gigs de un vendedor. */
  obtenerPedidosPorVendedor(vendedorId: string): Promise<Pedido[]>;
  /** Actualiza un pedido existente. Lanza error si no se encuentra. */
  actualizar(pedido: Pedido): Promise<Pedido>;
}
