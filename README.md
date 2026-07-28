# Freelance Gig Marketplace

[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)]()
[![Stack](https://img.shields.io/badge/React_Native-Expo_Router_57-6B3FA0?logo=expo)]()
[![Stack](https://img.shields.io/badge/Backend-Express_TypeScript-3178C6?logo=typescript)]()
[![License](https://img.shields.io/badge/license-MIT-green.svg)]()

Plataforma mobile para conectar **freelancers** y **clientes** en la contratación de servicios freelance (diseño, desarrollo, marketing, etc.).

---

## Tabla de Contenidos

- [Freelance Gig Marketplace](#freelance-gig-marketplace)
  - [Tabla de Contenidos](#tabla-de-contenidos)
  - [Stack](#stack)
  - [Arquitectura](#arquitectura)
    - [Backend (capas con DIP)](#backend-capas-con-dip)
    - [Frontend (Expo Router + API tipada)](#frontend-expo-router--api-tipada)
  - [Dominio](#dominio)
  - [Endpoints](#endpoints)
    - [Gigs](#gigs)
    - [Pedidos](#pedidos)
  - [Screens](#screens)
  - [Empezar](#empezar)
  - [Scripts](#scripts)
  - [Mock Auth](#mock-auth)
  - [Features](#features)
  - [Licencia](#licencia)

---

## Stack

| Capa         | Tecnología                                                 |
| ------------ | ---------------------------------------------------------- |
| Frontend     | React Native + Expo Router (SDK 57)                        |
| Backend      | Express.js + TypeScript                                    |
| Persistencia | In-memory (interfaz repositorio preparada para PostgreSQL) |
| Monorepo     | npm workspaces                                             |

## Arquitectura

### Backend (capas con DIP)

```
Routes → Controllers → Services → Repositories (interfaces)
                                        ↓
                              InMemoryPedidoRepository
                              InMemoryGigRepository
                              InMemoryCategoriaRepository
                              InMemoryUsuarioRepository
```

### Frontend (Expo Router + API tipada)

```
Screens → API Layer (src/api/) → HTTP → Backend
            ↕
        Shared Types (src/types/)
            ↕
        Constants (src/constants/)
```

## Dominio

- **Gig** — Servicio publicado por un freelancer con nombre, descripción, categoría, paquetes (precio, plazo) y opiniones.
- **Pedido** — Contratación con 5 estados: `PENDIENTE → CONFIRMADO → EN_REVISION ⇄ ENTREGADO`, más `CANCELADO`.
- **Mensajería** — Chat bidireccional integrado en cada pedido.
- **Opiniones** — Evaluación 1-5 que recalcula el promedio del Gig automáticamente.

## Endpoints

### Gigs

| Método | Ruta            | Descripción                                         |
| ------ | --------------- | --------------------------------------------------- |
| `GET`  | `/api/gigs`     | Listar/buscar (query, categoria, ordenar, vendedor) |
| `GET`  | `/api/gigs/:id` | Detalle del Gig                                     |
| `POST` | `/api/gigs`     | Crear Gig                                           |

### Pedidos

| Método  | Ruta                                | Descripción                        |
| ------- | ----------------------------------- | ---------------------------------- |
| `POST`  | `/api/pedidos`                      | Crear pedido                       |
| `GET`   | `/api/pedidos/cliente/:clienteId`   | Pedidos del cliente                |
| `GET`   | `/api/pedidos/vendedor/:vendedorId` | Pedidos del vendedor               |
| `GET`   | `/api/pedidos/gig/:gigId`           | Pedidos de un Gig                  |
| `GET`   | `/api/pedidos/count/:vendedorId`    | Contar por Gig (?estado= opcional) |
| `PATCH` | `/api/pedidos/:id/estado`           | Cambiar estado                     |
| `POST`  | `/api/pedidos/:id/mensajes`         | Enviar mensaje                     |
| `POST`  | `/api/pedidos/:id/evaluar`          | Evaluar pedido                     |

## Screens

| Ruta               | Pantalla             | Rol        |
| ------------------ | -------------------- | ---------- |
| `/`                | Mis Gigs             | Freelancer |
| `/explore`         | Explorar Gigs        | Cliente    |
| `/crear-gig`       | Nuevo Gig            | Freelancer |
| `/mis-pedidos`     | Mis Pedidos          | Cliente    |
| `/mensajes`        | Mensajes (chat list) | Ambos      |
| `/gig/:id`         | Detalle del Gig      | Ambos      |
| `/gig-pedidos`     | Pedidos del Gig      | Freelancer |
| `/pedido/:id/chat` | Chat del pedido      | Ambos      |

## Empezar

```bash
# 1. Clonar e instalar
git clone <repo-url>
cd freelance-gig-marketplace
npm install

# 2. Configurar variables de entorno
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

> Editar `frontend/.env` según el entorno:
>
> - iOS simulator → `EXPO_PUBLIC_API_URL=http://localhost:3000`
> - Android emulator → `EXPO_PUBLIC_API_URL=http://10.0.2.2:3000`

```bash
# 3. Iniciar backend (http://localhost:3000)
npm run start:backend

# 4. En otra terminal, iniciar frontend
npm run start:frontend
```

## Scripts

```bash
npm run dev           # Backend + frontend en paralelo
npm run build         # Compilar backend (tsc → dist/)
npm start             # Backend en producción
npm run lint          # Lint en ambos proyectos
npm run format        # Prettier en ambos proyectos
npm run fix:all       # Lint + format en ambos proyectos
```

## Mock Auth

La app incluye un **pill flotante** que alterna entre dos usuarios mock:

| Usuario           | Rol        | Acciones                          |
| ----------------- | ---------- | --------------------------------- |
| **Ana López**     | Freelancer | Crea Gigs, recibe pedidos, chatea |
| **Carlos García** | Cliente    | Explora Gigs, contrata, evalúa    |

Toca el pill en cualquier pantalla para cambiar de usuario al instante.

## Features

- Estados con trazabilidad (`historialEstados[]` con timestamp y autor)
- Estados finales inmutables (`ENTREGADO` y `CANCELADO`)
- Búsqueda con filtros por texto, categoría y ordenamiento
- Contador de pedidos pendientes por Gig (badge naranja)
- Evaluación con puntuación 1-5 y promedio automático
- Toast de confirmación y redirección automática
- Tema unificado (colores, espaciado, tipografía)
- Tipos compartidos entre frontend y backend
- Arquitectura SOLID con Inversión de Dependencias

## Licencia

MIT
