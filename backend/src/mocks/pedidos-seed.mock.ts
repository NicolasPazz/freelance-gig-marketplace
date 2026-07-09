import { EstadoPedido } from '../models/EstadoPedido';

export type SeedStep =
  | { type: 'mensaje'; usuarioId: string; texto: string }
  | { type: 'transicion'; estado: EstadoPedido; autorId: string }
  | { type: 'opinion'; texto: string; puntuacion: number };

export interface PedidoSeed {
  id: string;
  clienteId: string;
  gigId: string;
  paqueteIdx: number;
  requerimientos: string;
  pasos: SeedStep[];
}

export const PEDIDOS_SEED: PedidoSeed[] = [
  {
    id: 'pedido-carlos-pendiente',
    clienteId: 'user-2',
    gigId: 'gig-2',
    paqueteIdx: 0,
    requerimientos: 'Necesito una landing para una academia online.',
    pasos: [
      {
        type: 'mensaje',
        usuarioId: 'user-2',
        texto: 'Hola Ana, ¿podés incluir un formulario de consulta?',
      },
      {
        type: 'mensaje',
        usuarioId: 'user-1',
        texto: 'Sí, lo dejo preparado con validaciones básicas.',
      },
    ],
  },
  {
    id: 'pedido-carlos-confirmado',
    clienteId: 'user-2',
    gigId: 'gig-5',
    paqueteIdx: 1,
    requerimientos: 'Quiero piezas cortas para Reels y TikTok.',
    pasos: [
      {
        type: 'mensaje',
        usuarioId: 'user-2',
        texto: 'Necesito subtítulos quemados y música suave.',
      },
      {
        type: 'transicion',
        estado: EstadoPedido.CONFIRMADO,
        autorId: 'user-1',
      },
      {
        type: 'mensaje',
        usuarioId: 'user-1',
        texto: 'Confirmado, arranco hoy y te paso un avance mañana.',
      },
      {
        type: 'mensaje',
        usuarioId: 'user-2',
        texto: 'Genial, quedo atento al primer corte.',
      },
    ],
  },
  {
    id: 'pedido-carlos-en-revision',
    clienteId: 'user-2',
    gigId: 'gig-8',
    paqueteIdx: 0,
    requerimientos: 'Necesito traducir una hoja técnica de una página.',
    pasos: [
      {
        type: 'transicion',
        estado: EstadoPedido.CONFIRMADO,
        autorId: 'user-1',
      },
      {
        type: 'mensaje',
        usuarioId: 'user-2',
        texto: 'Por favor, respetá la terminología original.',
      },
      { type: 'transicion', estado: EstadoPedido.ENTREGADO, autorId: 'user-1' },
      {
        type: 'mensaje',
        usuarioId: 'user-1',
        texto: 'Te lo entregué. Si querés, lo revisamos juntos.',
      },
      {
        type: 'transicion',
        estado: EstadoPedido.EN_REVISION,
        autorId: 'user-2',
      },
      {
        type: 'mensaje',
        usuarioId: 'user-2',
        texto: 'Encontré un término que prefiero ajustar.',
      },
    ],
  },
  {
    id: 'pedido-carlos-entregado',
    clienteId: 'user-2',
    gigId: 'gig-2',
    paqueteIdx: 1,
    requerimientos:
      'Landing con foco en captación de leads. Te dejo libertad creativa.',
    pasos: [
      {
        type: 'transicion',
        estado: EstadoPedido.CONFIRMADO,
        autorId: 'user-1',
      },
      {
        type: 'mensaje',
        usuarioId: 'user-2',
        texto: 'Perfecto, me gusta la idea general.',
      },
      { type: 'transicion', estado: EstadoPedido.ENTREGADO, autorId: 'user-1' },
      {
        type: 'mensaje',
        usuarioId: 'user-1',
        texto: 'Te entregué la versión final.',
      },
    ],
  },
  {
    id: 'pedido-maria-video',
    clienteId: 'user-3',
    gigId: 'gig-5',
    paqueteIdx: 0,
    requerimientos: 'Pedido de prueba para edición de video para redes.',
    pasos: [
      {
        type: 'transicion',
        estado: EstadoPedido.CONFIRMADO,
        autorId: 'user-1',
      },
      {
        type: 'mensaje',
        usuarioId: 'user-3',
        texto: 'Dejo referencias y espero una primera versión para validar.',
      },
      { type: 'transicion', estado: EstadoPedido.ENTREGADO, autorId: 'user-1' },
      {
        type: 'mensaje',
        usuarioId: 'user-1',
        texto: 'Trabajo entregado. Quedo atento a tu devolución.',
      },
      {
        type: 'opinion',
        texto:
          'La entrega de edición de video para redes estuvo muy bien resuelta y a tiempo.',
        puntuacion: 5,
      },
      {
        type: 'mensaje',
        usuarioId: 'user-3',
        texto:
          'Dejé una evaluación de 5 estrellas. Ya no es posible solicitar revisión.',
      },
    ],
  },
  {
    id: 'pedido-juan-landing',
    clienteId: 'user-4',
    gigId: 'gig-2',
    paqueteIdx: 0,
    requerimientos: 'Pedido de prueba para landing page para tu negocio.',
    pasos: [
      {
        type: 'transicion',
        estado: EstadoPedido.CONFIRMADO,
        autorId: 'user-1',
      },
      {
        type: 'mensaje',
        usuarioId: 'user-4',
        texto: 'Dejo referencias y espero una primera versión para validar.',
      },
      { type: 'transicion', estado: EstadoPedido.ENTREGADO, autorId: 'user-1' },
      {
        type: 'mensaje',
        usuarioId: 'user-1',
        texto: 'Trabajo entregado. Quedo atento a tu devolución.',
      },
      {
        type: 'opinion',
        texto:
          'La entrega de landing page para tu negocio estuvo muy bien resuelta y a tiempo.',
        puntuacion: 4,
      },
      {
        type: 'mensaje',
        usuarioId: 'user-4',
        texto:
          'Dejé una evaluación de 4 estrellas. Ya no es posible solicitar revisión.',
      },
    ],
  },
  {
    id: 'pedido-laura-traduccion',
    clienteId: 'user-5',
    gigId: 'gig-8',
    paqueteIdx: 0,
    requerimientos: 'Pedido de prueba para traducción profesional en-es.',
    pasos: [
      {
        type: 'transicion',
        estado: EstadoPedido.CONFIRMADO,
        autorId: 'user-1',
      },
      {
        type: 'mensaje',
        usuarioId: 'user-5',
        texto: 'Dejo referencias y espero una primera versión para validar.',
      },
      { type: 'transicion', estado: EstadoPedido.ENTREGADO, autorId: 'user-1' },
      {
        type: 'mensaje',
        usuarioId: 'user-1',
        texto: 'Trabajo entregado. Quedo atento a tu devolución.',
      },
      {
        type: 'opinion',
        texto:
          'La entrega de traducción profesional en-es estuvo muy bien resuelta y a tiempo.',
        puntuacion: 5,
      },
      {
        type: 'mensaje',
        usuarioId: 'user-5',
        texto:
          'Dejé una evaluación de 5 estrellas. Ya no es posible solicitar revisión.',
      },
    ],
  },
];
