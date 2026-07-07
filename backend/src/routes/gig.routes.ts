import { Router } from 'express';
import type { GigController } from '../controllers/gig.controller';

export function crearGigRouter(gigController: GigController): Router {
  const router = Router();

  router.post('/', gigController.crearGig);
  router.get('/', gigController.listarGigs);
  router.get('/:id', gigController.obtenerGig);

  return router;
}
