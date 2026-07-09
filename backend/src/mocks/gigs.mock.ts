import { Gig } from '../models/Gig';
import { Paquete } from '../models/Paquete';
import { CATEGORIAS_MOCK } from './categorias.mock';
import { USUARIOS_MOCK } from './usuarios.mock';

const ana = USUARIOS_MOCK[0];

const cat2 = CATEGORIAS_MOCK[1];
const cat4 = CATEGORIAS_MOCK[3];
const cat5 = CATEGORIAS_MOCK[4];

export const GIGS_MOCK: Gig[] = [
  new Gig(
    'gig-2',
    'Landing Page para tu Negocio',
    'Diseño y desarrollo de landing page responsiva con formulario de contacto y optimización SEO básica.',
    cat2,
    [
      new Paquete('pkg-2a', 'Simple', '1 sección, HTML + CSS', 15000, 5),
      new Paquete(
        'pkg-2b',
        'Profesional',
        'Hasta 5 secciones + formulario',
        35000,
        10
      ),
    ],
    ana
  ),
  new Gig(
    'gig-5',
    'Edición de Video para Redes',
    'Edición profesional de videos cortos optimizados para TikTok, Reels y YouTube Shorts.',
    cat5,
    [
      new Paquete(
        'pkg-5a',
        'Clip Rápido',
        'Video de hasta 30 segundos',
        10000,
        2
      ),
      new Paquete(
        'pkg-5b',
        'Video Completo',
        'Video de hasta 2 minutos con transiciones',
        22000,
        4
      ),
    ],
    ana
  ),
  new Gig(
    'gig-8',
    'Traducción Profesional EN-ES',
    'Traducción precisa de documentos técnicos y comerciales del inglés al español.',
    cat4,
    [new Paquete('pkg-8a', 'Por palabra', 'Traducción estándar', 150, 1)],
    ana
  ),
];

GIGS_MOCK[0].fechaPublicacion = new Date('2026-06-20');
GIGS_MOCK[1].fechaPublicacion = new Date('2026-07-03');
GIGS_MOCK[2].fechaPublicacion = new Date('2026-07-07');
