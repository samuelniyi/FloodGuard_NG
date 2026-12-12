# FloodGuard NG

Hyperlocal flood risk for Nigerian neighbourhoods.

Stack: Node.js (ESM), Express, PostgreSQL (Neon), Prisma 6, JWT, Open-Meteo.

## Why Prisma 6, not Prisma 8

`npm install prisma@latest` currently installs Prisma 8 release candidate. That CLI removed:

- `npx prisma generate`
- `npx prisma migrate dev`
- the generated `PrismaClient` class

This repo pins Prisma 6.19.0.

## Setup

```bash
cd floodguard-ng
cp .env.example .env