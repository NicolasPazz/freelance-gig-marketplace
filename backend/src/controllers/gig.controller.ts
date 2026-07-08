import type { NextFunction, Request, Response } from 'express';
import type { CrearGigDto } from '../dtos/crear-gig.dto';
import { AppError } from '../errors/app-error';
import type { GigService } from '../services/gig.service';
import type { OrdenarPor } from '../repositories/gig.repository';

/**
 * Handlers HTTP para el recurso /api/gigs.
 * Validan el input de entrada y delegan la lógica de negocio a GigService.
 */
export class GigController {
  constructor(private readonly gigService: GigService) {}

  crearGig = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const dto: CrearGigDto = req.body;

      if (!dto.nombre || typeof dto.nombre !== 'string') {
        throw new AppError('El nombre del Gig es obligatorio', 400);
      }
      if (!dto.descripcion || typeof dto.descripcion !== 'string') {
        throw new AppError('La descripción del Gig es obligatoria', 400);
      }
      if (!dto.idCategoria || typeof dto.idCategoria !== 'string') {
        throw new AppError('La categoría es obligatoria', 400);
      }
      if (!dto.idVendedor || typeof dto.idVendedor !== 'string') {
        throw new AppError('El vendedor es obligatorio', 400);
      }
      if (!Array.isArray(dto.paquetes) || dto.paquetes.length === 0) {
        throw new AppError('Debe proporcionar al menos un paquete', 400);
      }

      for (let i = 0; i < dto.paquetes.length; i++) {
        const p = dto.paquetes[i];
        if (!p.nombre || typeof p.nombre !== 'string') {
          throw new AppError(`El paquete ${i + 1} debe tener un nombre`, 400);
        }
        if (typeof p.precio !== 'number' || p.precio <= 0) {
          throw new AppError(
            `El paquete ${i + 1} debe tener un precio válido mayor a 0`,
            400
          );
        }
        if (typeof p.diasEntrega !== 'number' || p.diasEntrega <= 0) {
          throw new AppError(
            `El paquete ${i + 1} debe tener días de entrega válidos mayor a 0`,
            400
          );
        }
      }

      const gig = await this.gigService.crearGig(dto);
      res.status(201).json(gig);
    } catch (error) {
      next(error);
    }
  };

  obtenerGig = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = String(req.params.id);
      const gig = await this.gigService.obtenerGig(id);
      res.json(gig);
    } catch (error) {
      next(error);
    }
  };

  listarGigs = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const gigs = await this.gigService.listarGigs();
      res.json(gigs);
    } catch (error) {
      next(error);
    }
  };

  buscarGigs = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const query =
        typeof req.query.query === 'string' ? req.query.query : undefined;
      const idCategoria =
        typeof req.query.categoria === 'string'
          ? req.query.categoria
          : undefined;
      const ordenarPor =
        typeof req.query.ordenar === 'string'
          ? (req.query.ordenar as OrdenarPor)
          : undefined;
      const idVendedor =
        typeof req.query.vendedor === 'string' ? req.query.vendedor : undefined;

      const gigs = await this.gigService.buscarGigs(
        query,
        idCategoria,
        ordenarPor,
        idVendedor
      );
      res.json(gigs);
    } catch (error) {
      next(error);
    }
  };
}
