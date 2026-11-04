# Freelance Gig Marketplace

Mobile app that connects freelancers with clients: freelancers publish services ("gigs") with pricing packages, and clients browse them, place orders, chat about each order and leave a review when it is delivered.

## Tech stack

| Layer | Technology |
| --- | --- |
| Mobile app | React Native + Expo Router (TypeScript) |
| Backend | Express + TypeScript |
| Persistence | In-memory repositories behind interfaces (ready to swap for a database) |
| Monorepo | npm workspaces |

## Architecture

**Backend** — layered, with services depending on repository interfaces:

```
routes → controllers → services → repositories (interfaces) → in-memory implementations
```

**App** — screens call a typed API layer (`src/api/`) that shares types with the backend (`src/types/`).

## Domain

- **Gig:** service published by a freelancer, with category, packages (price and delivery time) and reviews.
- **Order (pedido):** states `PENDIENTE → CONFIRMADO → EN_REVISION ⇄ ENTREGADO`, plus `CANCELADO`. Every change is recorded with timestamp and author, and final states cannot be changed.
- **Messages:** chat attached to each order.
- **Reviews:** 1–5 rating that updates the gig's average.

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/gigs` | Search gigs (text, category, sorting, seller) |
| `GET` | `/api/gigs/:id` | Gig detail |
| `POST` | `/api/gigs` | Create a gig |
| `POST` | `/api/pedidos` | Create an order |
| `GET` | `/api/pedidos/cliente/:clienteId` | Orders of a client |
| `GET` | `/api/pedidos/vendedor/:vendedorId` | Orders of a seller |
| `GET` | `/api/pedidos/gig/:gigId` | Orders of a gig |
| `GET` | `/api/pedidos/count/:vendedorId` | Order count per gig (optional `?estado=`) |
| `PATCH` | `/api/pedidos/:id/estado` | Change order state |
| `POST` | `/api/pedidos/:id/mensajes` | Send a message |
| `POST` | `/api/pedidos/:id/evaluar` | Review an order |

## Run locally

```bash
npm install
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Set `EXPO_PUBLIC_API_URL` in `frontend/.env` to `http://localhost:3000` (iOS simulator) or `http://10.0.2.2:3000` (Android emulator).

```bash
npm run start:backend    # API on http://localhost:3000
npm run start:frontend   # Expo dev server
```

There is no real authentication: a floating toggle in the app switches between a mock freelancer and a mock client.
