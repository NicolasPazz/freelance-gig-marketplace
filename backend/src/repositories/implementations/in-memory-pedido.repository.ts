import type { PedidoRepository } from '../pedido.repository';
import type { Pedido } from '../../models/Pedido';

export class InMemoryPedidoRepository implements PedidoRepository {
  private pedidos: Pedido[] = [];

  async crear(pedido: Pedido): Promise<Pedido> {
    this.pedidos.push(pedido);
    return pedido;
  }

  async obtenerPorId(id: string): Promise<Pedido | null> {
    return this.pedidos.find((p) => p.id === id) ?? null;
  }

  async obtenerPorCliente(clienteId: string): Promise<Pedido[]> {
    return this.pedidos.filter((p) => p.cliente.id === clienteId);
  }

  async obtenerPedidosPorGig(gigId: string): Promise<Pedido[]> {
    return this.pedidos.filter((p) => p.gig.id === gigId);
  }

  async obtenerPedidosPorVendedor(vendedorId: string): Promise<Pedido[]> {
    return this.pedidos.filter((p) => p.gig.vendedor.id === vendedorId);
  }

  async actualizar(pedido: Pedido): Promise<Pedido> {
    const index = this.pedidos.findIndex((p) => p.id === pedido.id);
    if (index === -1) {
      throw new Error('Pedido no encontrado');
    }
    this.pedidos[index] = pedido;
    return pedido;
  }
}
