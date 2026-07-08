import { randomUUID } from 'node:crypto';
import { Gig } from '../models/Gig';
import { Paquete } from '../models/Paquete';
import type { CrearGigDto } from '../dtos/crear-gig.dto';
import { AppError } from '../errors/app-error';
import type { GigRepository, OrdenarPor } from '../repositories/gig.repository';
import type { CategoriaRepository } from '../repositories/categoria.repository';
import type { UsuarioRepository } from '../repositories/usuario.repository';

export class GigService {
  constructor(
    private readonly gigRepo: GigRepository,
    private readonly categoriaRepo: CategoriaRepository,
    private readonly usuarioRepo: UsuarioRepository
  ) {}

  async crearGig(dto: CrearGigDto): Promise<Gig> {
    const vendedor = await this.usuarioRepo.obtenerPorId(dto.idVendedor);
    if (!vendedor) {
      throw new AppError('El vendedor especificado no existe', 404);
    }

    const categoria = await this.categoriaRepo.obtenerPorId(dto.idCategoria);
    if (!categoria) {
      throw new AppError('La categoría especificada no existe', 404);
    }

    if (!dto.paquetes || dto.paquetes.length === 0) {
      throw new AppError('El Gig debe tener al menos un paquete', 400);
    }

    for (const p of dto.paquetes) {
      if (p.precio <= 0) {
        throw new AppError(
          `El precio del paquete "${p.nombre}" debe ser mayor a 0`,
          400
        );
      }
      if (p.diasEntrega <= 0) {
        throw new AppError(
          `Los días de entrega del paquete "${p.nombre}" deben ser mayor a 0`,
          400
        );
      }
    }

    const paquetes = dto.paquetes.map(
      (p) =>
        new Paquete(
          randomUUID(),
          p.nombre,
          p.descripcion,
          p.precio,
          p.diasEntrega
        )
    );

    const gig = new Gig(
      randomUUID(),
      dto.nombre,
      dto.descripcion,
      categoria,
      paquetes,
      vendedor
    );

    if (dto.multimedia) {
      gig.multimedia = dto.multimedia;
    }

    return this.gigRepo.crear(gig);
  }

  async obtenerGig(id: string): Promise<Gig> {
    const gig = await this.gigRepo.obtenerPorId(id);
    if (!gig) {
      throw new AppError('Gig no encontrado', 404);
    }
    return gig;
  }

  async listarGigs(): Promise<Gig[]> {
    return this.gigRepo.obtenerTodos();
  }

  async buscarGigs(
    query?: string,
    idCategoria?: string,
    ordenarPor?: OrdenarPor,
    idVendedor?: string
  ): Promise<Gig[]> {
    return this.gigRepo.buscar(query, idCategoria, ordenarPor, idVendedor);
  }
}
