import cors from 'cors';
import express from 'express';
import { CORS_ORIGIN, IN_MEMORY_SEEDING_ENABLED } from './config';
import { GigController } from './controllers/gig.controller';
import { PedidoController } from './controllers/pedido.controller';
import { errorHandler } from './middlewares/errorHandler';
import { errorLogger } from './middlewares/errorLogger';
import { notFoundHandler } from './middlewares/notFoundHandler';
import { InMemoryCategoriaRepository } from './repositories/implementations/in-memory-categoria.repository';
import { InMemoryGigRepository } from './repositories/implementations/in-memory-gig.repository';
import { InMemoryPedidoRepository } from './repositories/implementations/in-memory-pedido.repository';
import { InMemoryUsuarioRepository } from './repositories/implementations/in-memory-usuario.repository';
import { crearGigRouter } from './routes/gig.routes';
import { crearPedidoRouter } from './routes/pedido.routes';
import { seedInMemoryData } from './seeders/in-memory-seed';
import { GigService } from './services/gig.service';
import { PedidoService } from './services/pedido.service';

const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());
// Express 5 leaves req.body undefined when no JSON body is sent; controllers destructure it
app.use((req, _res, next) => {
  req.body ??= {};
  next();
});

const gigRepo = new InMemoryGigRepository();
const categoriaRepo = new InMemoryCategoriaRepository();
const usuarioRepo = new InMemoryUsuarioRepository();
const pedidoRepo = new InMemoryPedidoRepository();

const gigService = new GigService(gigRepo, categoriaRepo, usuarioRepo);
const gigController = new GigController(gigService);

const pedidoService = new PedidoService(pedidoRepo, gigRepo, usuarioRepo);
const pedidoController = new PedidoController(pedidoService);

if (IN_MEMORY_SEEDING_ENABLED) {
  await seedInMemoryData({ gigRepo, pedidoRepo, usuarioRepo, categoriaRepo });
}

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/gigs', crearGigRouter(gigController));
app.use('/api/pedidos', crearPedidoRouter(pedidoController));

// --- Middlewares de Manejo de Errores ---
app.use(notFoundHandler);
app.use(errorLogger);
app.use(errorHandler);

export default app;
