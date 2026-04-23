# 🛒 ShopApp (Class Project, Archived)

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white)
![Fastify](https://img.shields.io/badge/Fastify-000000?logo=fastify&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?logo=prisma&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?logo=mysql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

---

## Overview

**ShopApp** is a **full-stack e-commerce application** built as a class project to practice scalable modern web development:

- **Fastify + tRPC API** with Prisma + MySQL
- **Next.js frontend** with ShadCN UI and TailwindCSS
- **Seeder using Puppeteer + Cheerio** to scrape realistic product data
- **Dockerized dev environment** with MySQL, Redis, MinIO

> ⚠️ **Archived:** This project is no longer maintained. You can still explore or fork for learning.

---

## ✨ Features

✅ **Backend (`api/`)**

- Fastify + tRPC with Zod validation
- Prisma + MySQL
- Redis caching
- Clean **DDD-inspired architecture**
- MinIO for image uploads (presigned URLs)

✅ **Frontend (`web/`)**

- Next.js (App Router) + ShadCN UI + TailwindCSS
- tRPC client + TanStack Query
- Full admin panel: manage products, categories, brands, users, orders
- Customer shop: cart, checkout, profile, orders
- Auth: register, login, reset password, email verification

✅ **Seeder (`seed/`)**

- Uses **Puppeteer + Cheerio** for scraping real product data
- Seeds categories, brands, products, users

✅ **Dev Container (`.devcontainer/`)**

- Docker Compose for MySQL, Redis, MinIO
- Nginx reverse proxy

✅ **`.http` test files** for endpoint testing

---

## 🛠️ Tech Stack

- **Frontend:** Next.js, TypeScript, ShadCN UI, TailwindCSS, tRPC
- **Backend:** Fastify, Prisma, tRPC, Zod
- **Database:** MySQL, Redis
- **Storage:** MinIO
- **Seeding:** Puppeteer, Cheerio
- **Tooling:** Docker, Dev Containers, Prettier, ESLint

---

## 🚀 Quick Start

> Reference only, as the project is archived.

```bash
git clone https://github.com/your-username/shopapp.git
cd shopapp

docker-compose up -d

pnpm install

pnpm --filter seed dev     # Seed DB using Puppeteer + Cheerio

pnpm --filter api dev      # Start API

pnpm --filter web dev      # Start Web
```

📂 Project Structure
.
├── api/ # Fastify + tRPC backend
├── web/ # Next.js frontend with ShadCN UI
├── seed/ # Puppeteer + Cheerio seeding
├── .devcontainer/ # Dev container configs
├── pnpm-workspace.yaml
└── README.md

🤝 Contributing
This project is archived and does not accept further contributions.
Fork freely for learning, experiments, or extracting reusable patterns.

📌 Status
✅ Archived for reference
✅ Useful for studying DDD, tRPC, Prisma, Puppeteer scraping pipelines with Next.js + MySQL
