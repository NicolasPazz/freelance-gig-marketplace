import { Gig } from '../models/Gig';
import { Paquete } from '../models/Paquete';
import { USUARIOS_MOCK } from './usuarios.mock';
import { CATEGORIAS_MOCK } from './categorias.mock';

const user1 = USUARIOS_MOCK[0];
const user2 = USUARIOS_MOCK[1];
const user3 = USUARIOS_MOCK[2];

const cat1 = CATEGORIAS_MOCK[0];
const cat2 = CATEGORIAS_MOCK[1];
const cat3 = CATEGORIAS_MOCK[2];
const cat4 = CATEGORIAS_MOCK[3];
const cat5 = CATEGORIAS_MOCK[4];

export const GIGS_MOCK: Gig[] = [
  new Gig(
    'gig-1',
    'Diseño de Logo Profesional',
    'Creación de logo único y moderno para tu marca. Incluye archivos vectoriales, tipografía personalizada y hasta 3 revisiones.',
    cat1,
    [
      new Paquete('pkg-1a', 'Básico', 'Logo simple en formato PNG', 5000, 3),
      new Paquete(
        'pkg-1b',
        'Estándar',
        'Logo + variantes de color + PDF',
        12000,
        5
      ),
      new Paquete(
        'pkg-1c',
        'Premium',
        'Logo completo + manual de marca',
        25000,
        10
      ),
    ],
    user2
  ),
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
    user1
  ),
  new Gig(
    'gig-3',
    'Community Management',
    'Gestión de redes sociales para potenciar tu presencia online. Incluye calendario editorial y reportes mensuales.',
    cat3,
    [
      new Paquete(
        'pkg-3a',
        'Bronce',
        '8 publicaciones/mes + stories',
        20000,
        7
      ),
      new Paquete(
        'pkg-3b',
        'Plata',
        '12 publicaciones/mes + stories + respuestas',
        35000,
        7
      ),
      new Paquete(
        'pkg-3c',
        'Oro',
        '16 publicaciones/mes + ads básicos',
        55000,
        7
      ),
    ],
    user3
  ),
  new Gig(
    'gig-4',
    'Redacción de Artículos SEO',
    'Artículos optimizados para buscadores con investigación de palabras clave incluida.',
    cat4,
    [
      new Paquete('pkg-4a', 'Corto', 'Artículo de 500 palabras', 8000, 3),
      new Paquete(
        'pkg-4b',
        'Medio',
        'Artículo de 1000 palabras + keywords',
        15000,
        5
      ),
      new Paquete(
        'pkg-4c',
        'Extenso',
        'Artículo de 2000 palabras + título SEO',
        25000,
        7
      ),
    ],
    user2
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
    user1
  ),
  new Gig(
    'gig-6',
    'Desarrollo de API REST',
    'API REST escalable con Node.js, TypeScript y base de datos. Incluye documentación con Swagger.',
    cat2,
    [
      new Paquete(
        'pkg-6a',
        'CRUD Básico',
        '3 endpoints + documentación',
        40000,
        7
      ),
      new Paquete(
        'pkg-6b',
        'CRUD Avanzado',
        'Hasta 10 endpoints + auth + docs',
        80000,
        14
      ),
    ],
    user3
  ),
  new Gig(
    'gig-7',
    'Diseño de Packaging',
    'Diseño de packaging atractivo para tu producto. Incluye mockups 3D y archivo listo para imprenta.',
    cat1,
    [
      new Paquete(
        'pkg-7a',
        'Caja simple',
        'Diseño de 1 cara + mockup',
        12000,
        5
      ),
      new Paquete(
        'pkg-7b',
        'Pack completo',
        'Diseño multicara + etiqueta + mockups',
        25000,
        8
      ),
    ],
    user2
  ),
  new Gig(
    'gig-8',
    'Traducción Profesional EN-ES',
    'Traducción precisa de documentos técnicos y comerciales del inglés al español.',
    cat4,
    [new Paquete('pkg-8a', 'Por palabra', 'Traducción estándar', 150, 1)],
    user1
  ),
];

GIGS_MOCK[0].puntaje = 4.8;
GIGS_MOCK[0].fechaPublicacion = new Date('2026-06-15');
GIGS_MOCK[1].puntaje = 4.5;
GIGS_MOCK[1].fechaPublicacion = new Date('2026-06-20');
GIGS_MOCK[2].puntaje = 4.2;
GIGS_MOCK[2].fechaPublicacion = new Date('2026-06-25');
GIGS_MOCK[3].puntaje = 4.9;
GIGS_MOCK[3].fechaPublicacion = new Date('2026-07-01');
GIGS_MOCK[4].puntaje = 4.0;
GIGS_MOCK[4].fechaPublicacion = new Date('2026-07-03');
GIGS_MOCK[5].puntaje = 0;
GIGS_MOCK[5].fechaPublicacion = new Date('2026-07-05');
GIGS_MOCK[6].puntaje = 4.6;
GIGS_MOCK[6].fechaPublicacion = new Date('2026-07-06');
GIGS_MOCK[7].puntaje = 0;
GIGS_MOCK[7].fechaPublicacion = new Date('2026-07-07');
