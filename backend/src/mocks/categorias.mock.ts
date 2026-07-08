import { Categoria } from '../models/Categoria';

export const CATEGORIAS_MOCK: Categoria[] = [
  new Categoria('cat-1', 'Diseño Gráfico', 'Diseño de logos, banners y más'),
  new Categoria('cat-2', 'Programación', 'Desarrollo de software y sitios web'),
  new Categoria(
    'cat-3',
    'Marketing Digital',
    'SEO, redes sociales y publicidad'
  ),
  new Categoria('cat-4', 'Redacción', 'Redacción de contenidos y traducciones'),
  new Categoria('cat-5', 'Video & Animación', 'Edición de video y animaciones'),
];
