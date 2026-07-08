import type { Pedido } from '../models/Pedido';

export interface PedidoRepository {
  crear(pedido: Pedido): Promise<Pedido>;
  obtenerPorId(id: string): Promise<Pedido | null>;
  obtenerPorCliente(clienteId: string): Promise<Pedido[]>;
  obtenerPedidosPorGig(gigId: string): Promise<Pedido[]>;
  obtenerPedidosPorVendedor(vendedorId: string): Promise<Pedido[]>;
  actualizar(pedido: Pedido): Promise<Pedido>;
}
