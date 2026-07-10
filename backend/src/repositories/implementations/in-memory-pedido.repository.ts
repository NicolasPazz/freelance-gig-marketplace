import type { PedidoRepository } from '../pedido.repository';
import type { Pedido } from '../../models/Pedido';

/** Implementación en memoria de PedidoRepository para desarrollo y pruebas. */
export class InMemoryPedidoRepository implements PedidoRepository {
  /** Almacén interno de pedidos en un array. */
  private pedidos: Pedido[] = [];

  /** Agrega un pedido al array y lo retorna. */
  async crear(pedido: Pedido): Promise<Pedido> {
    this.pedidos.push(pedido);
    return pedido;
  }

  /** Busca un pedido por ID; retorna null si no existe. */
  async obtenerPorId(id: string): Promise<Pedido | null> {
    return this.pedidos.find((p) => p.id === id) ?? null;
  }

  /** Filtra y retorna todos los pedidos de un cliente. */
  async obtenerPorCliente(clienteId: string): Promise<Pedido[]> {
    return this.pedidos.filter((p) => p.cliente.id === clienteId);
  }

  /** Filtra y retorna todos los pedidos asociados a un gig. */
  async obtenerPedidosPorGig(gigId: string): Promise<Pedido[]> {
    return this.pedidos.filter((p) => p.gig.id === gigId);
  }

  /** Filtra y retorna todos los pedidos de los gigs de un vendedor. */
  async obtenerPedidosPorVendedor(vendedorId: string): Promise<Pedido[]> {
    return this.pedidos.filter((p) => p.gig.vendedor.id === vendedorId);
  }

  /** Reemplaza un pedido existente por ID. Lanza Error si no se encuentra. */
  async actualizar(pedido: Pedido): Promise<Pedido> {
    const index = this.pedidos.findIndex((p) => p.id === pedido.id);
    if (index === -1) {
      throw new Error('Pedido no encontrado');
    }
    this.pedidos[index] = pedido;
    return pedido;
  }
}
