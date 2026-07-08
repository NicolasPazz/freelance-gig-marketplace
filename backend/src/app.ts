import express from 'express';
import cors from 'cors';
import type { Request, Response, NextFunction } from 'express';
import { AppError } from './errors/app-error';
import { PORT, CORS_ORIGIN } from './config';
import { InMemoryGigRepository } from './repositories/implementations/in-memory-gig.repository';
import { InMemoryCategoriaRepository } from './repositories/implementations/in-memory-categoria.repository';
import { InMemoryUsuarioRepository } from './repositories/implementations/in-memory-usuario.repository';
import { InMemoryPedidoRepository } from './repositories/implementations/in-memory-pedido.repository';
import { GigService } from './services/gig.service';
import { GigController } from './controllers/gig.controller';
import { PedidoService } from './services/pedido.service';
import { PedidoController } from './controllers/pedido.controller';
import { crearGigRouter } from './routes/gig.routes';
import { crearPedidoRouter } from './routes/pedido.routes';

/**
 * Composition root: crea todas las dependencias y las conecta.
 * Sigue el principio de Inversión de Dependencias — los Services conocen
 * interfaces, no implementaciones concretas.
 */
const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

const gigRepo = new InMemoryGigRepository();
const categoriaRepo = new InMemoryCategoriaRepository();
const usuarioRepo = new InMemoryUsuarioRepository();
const pedidoRepo = new InMemoryPedidoRepository();

const gigService = new GigService(gigRepo, categoriaRepo, usuarioRepo);
const gigController = new GigController(gigService);

const pedidoService = new PedidoService(pedidoRepo, gigRepo, usuarioRepo);
const pedidoController = new PedidoController(pedidoService);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/gigs', crearGigRouter(gigController));
app.use('/api/pedidos', crearPedidoRouter(pedidoController));

/** Middleware global de errores: transforma AppError en responses JSON. */
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
  } else {
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

app.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`));

export default app;
