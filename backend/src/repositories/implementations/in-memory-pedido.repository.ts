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
}
