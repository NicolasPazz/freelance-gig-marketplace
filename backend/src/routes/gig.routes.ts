import { Router } from 'express';
import type { GigController } from '../controllers/gig.controller';

/**
 * Crea el router del recurso /api/gigs.
 *
 * @param gigController - Instancia de {@link GigController} con los handlers.
 * @returns Router de Express con las rutas de gigs.
 */
export function crearGigRouter(gigController: GigController): Router {
  const router = Router();

  /** GET /api/gigs — Buscar gigs con filtros opcionales (?query, ?categoria, ?ordenar, ?vendedor) */
  router.get('/', gigController.buscarGigs);

  /** GET /api/gigs/:id — Obtener un gig por su ID, incluyendo paquetes, opiniones y datos del vendedor/categoría */
  router.get('/:id', gigController.obtenerGig);

  /** POST /api/gigs — Crear un nuevo gig con al menos un paquete */
  router.post('/', gigController.crearGig);

  return router;
}
