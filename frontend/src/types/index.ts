export interface Gig {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: Categoria;
  paquetes: Paquete[];
  vendedor: Usuario;
  puntaje: number;
  opiniones: Opinion[];
  fechaPublicacion: string;
  multimedia: string[];
}

export interface Categoria {
  id: string;
  nombre: string;
  descripcion: string;
}

export interface Paquete {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  diasEntrega: number;
}

export interface Usuario {
  id: string;
  nombre: string;
  apellido: string;
}

export interface Pedido {
  id: string;
  cliente: Usuario;
  gig: Gig;
  paquete: Paquete;
  total: number;
  _estado: string;
  requerimientos: string;
  fechaCreacion: string;
  historialEstados: CambioEstadoPedido[];
  mensajes: Mensaje[];
  opinion?: Opinion;
}

export enum EstadoPedido {
  PENDIENTE = 'PENDIENTE',
  CONFIRMADO = 'CONFIRMADO',
  EN_REVISION = 'EN_REVISION',
  ENTREGADO = 'ENTREGADO',
  CANCELADO = 'CANCELADO',
}

export interface CambioEstadoPedido {
  id: string;
  estado: EstadoPedido;
  quien: Usuario;
  fecha: string;
}

export interface Mensaje {
  id: string;
  usuario: Usuario;
  mensaje: string;
  enviado: string;
}

export interface Opinion {
  id: string;
  cliente: Usuario;
  gig: { id: string };
  detalle: string;
  puntuacion: number;
  fecha: string;
}
