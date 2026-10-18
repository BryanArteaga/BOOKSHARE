<div align="center">

# 📚 BOOKSHARE

**Plataforma de intercambio y préstamo de libros entre estudiantes de la ULEAM**

[![Backend CI](https://github.com/BryanArteaga/BOOKSHARE/actions/workflows/Backend-ci.yml/badge.svg)](https://github.com/BryanArteaga/BOOKSHARE/actions/workflows/Backend-ci.yml)
[![Frontend CI](https://github.com/BryanArteaga/BOOKSHARE/actions/workflows/Frontend-ci.yml/badge.svg)](https://github.com/BryanArteaga/BOOKSHARE/actions/workflows/Frontend-ci.yml)
[![Security Audit](https://github.com/BryanArteaga/BOOKSHARE/actions/workflows/security-audit.yml/badge.svg)](https://github.com/BryanArteaga/BOOKSHARE/actions/workflows/security-audit.yml)
[![Node](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![Tests](https://img.shields.io/badge/tests-106%20passed-brightgreen)](#-pruebas)

</div>

---

## 📖 Acerca del proyecto

BOOKSHARE conecta a estudiantes que tienen libros que ya no usan con compañeros que los
necesitan. Resuelve un problema concreto: los textos universitarios son caros, se usan un solo
semestre y después quedan guardados.

A diferencia de los grupos de WhatsApp o el marketplace genérico, BOOKSHARE ofrece **verificación
académica**, búsqueda por materia e historial de intercambios con calificaciones.

> El análisis completo de problema, hipótesis y estrategia de MVP está en
> [`docs/PRODUCT_BRIEF.md`](docs/PRODUCT_BRIEF.md).

## ✨ Funcionalidades

| Módulo | Descripción |
|---|---|
| 🔐 **Autenticación** | Registro con perfil estudiantil, login, recuperación de contraseña y verificación por correo |
| 📖 **Gestión de libros** | Publicar, editar y eliminar libros con fotos (Supabase Storage) |
| 🔍 **Búsqueda** | Filtros por título, autor y materia |
| 🔄 **Intercambios** | Solicitudes de préstamo o intercambio: pendientes, aceptadas, rechazadas, devueltas |
| ⭐ **Calificaciones** | Sistema de estrellas y comentarios sobre intercambios completados |
| 💬 **Chat** | Mensajería en tiempo real con propuestas de intercambio embebidas |
| 🔔 **Notificaciones** | Push vía Firebase Cloud Messaging + canal realtime en Supabase |
| 📊 **Métricas** | Endpoint `/api/metrics` con estadísticas de uso de la API |

## 🛠️ Stack tecnológico

**Backend** — Node.js · Express 5 · PostgreSQL (Supabase) · JWT · Joi · Helmet ·
express-rate-limit · Multer · Firebase Admin · Swagger

**Frontend** — React 19 · TypeScript · Vite · Zustand · React Router · Supabase JS ·
Firebase Messaging · Toastify

**Infraestructura & DevOps** — Docker Compose · GitHub Actions (CI, CD, auditoría diaria) ·
SonarCloud · Render (API) · Vercel (web)

**Calidad** — Jest + Supertest (backend) · Vitest + Testing Library (frontend) · ESLint

## 🏗️ Arquitectura

```
┌──────────────┐      ┌──────────────────┐      ┌─────────────────┐
│   Frontend   │ ───▶ │   Backend API    │ ───▶ │    Supabase     │
│ React + Vite │ HTTP │  Express + JWT   │      │ PostgreSQL/Auth │
│    (SPA)     │      │                  │      │    Storage      │
└──────┬───────┘      └────────┬─────────┘      └────────┬────────┘
       │                       │                         │
       │      ┌────────────────┴───────────┐             │
       └────▶ │  Firebase Cloud Messaging  │ ◀───────────┘
              │  (notificaciones push)     │   realtime
              └────────────────────────────┘
```

## 📁 Estructura del repositorio

```
BOOKSHARE/
├── backend/                  # API REST (Node + Express)
│   ├── src/
│   │   ├── app.js            # Punto de entrada + middleware global
│   │   ├── config/           # Clientes Supabase / realtime
│   │   ├── controllers/      # Lógica de cada recurso
│   │   ├── middlewares/      # Auth JWT, rate limit, CORS, métricas
│   │   ├── routes/           # 8 routers · ~50 endpoints
│   │   ├── schemas/          # Validación con Joi
│   │   ├── service/          # Notificaciones, storage, realtime
│   │   ├── swagger.js        # OpenAPI 3.0
│   │   └── utils/            # Logger, métricas
│   ├── test/                 # Tests de integración (Jest + Supertest)
│   ├── Dockerfile
│   └── .env.example
├── Frontend/                 # SPA (React + TypeScript + Vite)
│   ├── src/
│   │   ├── api/              # Capa de llamadas HTTP
│   │   ├── components/       # UI reutilizable (BookCard, Sidebar, Modal…)
│   │   ├── pages/            # 17 vistas (Login, Chats, MisIntercambios…)
│   │   ├── store/            # Estado global con Zustand
│   │   └── hooks/            # Hooks personalizados
│   ├── Dockerfile
│   └── .env.example
├── docs/                     # Documentación técnica y de producto
├── .github/workflows/        # 6 pipelines de CI/CD
└── docker-compose.yml
```

## 🚀 Puesta en marcha

**Requisitos:** Node.js 18+, npm y (opcional) Docker.

### 1. Backend

```bash
cd backend
cp .env.example .env       # completa Supabase y Firebase
npm install
npm run dev                # http://localhost:3000
```

### 2. Frontend

```bash
cd Frontend
cp .env.example .env       # completa Supabase, Firebase y VITE_API_URL
npm install
npm run dev                # http://localhost:5173
```

### 3. Con Docker

```bash
docker compose up --build
```

Levanta backend y frontend en red aislada. Cada servicio tiene su `.env.example`
documentado con todas las variables requeridas.

> 📌 **Las credenciales nunca se commitean.** Si `FIREBASE_SERVICE_ACCOUNT` no está definida,
> el servidor arranca igual y solo quedan deshabilitadas las notificaciones push.

## 🧪 Pruebas

| Suite | Herramienta | Resultado |
|---|---|---|
| Backend | Jest + Supertest | **16/16 ✅** |
| Frontend | Vitest + Testing Library | **90/90 ✅** |

```bash
# Backend (incluye cobertura)
cd backend  && npm test

# Frontend
cd Frontend && npm run test
```

## 📡 API

La API expone **~50 endpoints** documentados con OpenAPI 3.0:

```
/api/auth          registro, login, recuperación de contraseña
/api/usuarios      perfiles y gestión de usuarios
/api/libros        CRUD de libros + búsqueda
/api/intercambio   solicitudes, aceptar, rechazar, devolver
/api/calificacion  estrellas y comentarios
/api/chat          mensajería y propuestas
/api/mensaje       mensajes individuales
/api/notificaciones  envío y consulta de notificaciones
/api/metrics       métricas de uso
```

- Swagger UI: `GET /api-docs`
- Referencia completa: [`docs/API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md)

## ⚙️ CI/CD

Seis pipelines en GitHub Actions:

| Pipeline | Trigger | Qué hace |
|---|---|---|
| **Backend CI** | push/PR en `backend/**` | `npm ci` → lint → tests con cobertura → comenta el % en el PR |
| **Frontend CI** | push/PR en `Frontend/**` | build (`tsc -b`) → lint → tests |
| **Security Audit** | push/PR + **diario 02:00 UTC** | `npm audit` en ambos paquetes, falla solo con vulnerabilidades **críticas** |
| **SonarCloud** | push/PR en `main`, `develop` | Análisis estático y de seguridad |
| **Deploy Backend** | push en `main` | Deploy a staging en **Render** + health check |
| **Deploy Frontend** | push en `main` | Deploy a staging en **Vercel** + health check |

## 🔒 Seguridad

- **JWT** con tokens de acceso y refresco
- **Helmet** (headers HTTP seguros) + **CORS** con allowlist
- **Rate limiting** global y límite estricto en `login`/`register`
- **Joi** en todas las rutas de escritura (validación de entrada)
- Consultas parametrizadas vía Supabase (sin concatenación SQL)
- **Auditoría automática diaria** de dependencias con `npm audit`
- Credenciales solo por variables de entorno, con `.env.example` versionado

## 📚 Documentación

| Documento | Contenido |
|---|---|
| [PRODUCT_BRIEF.md](docs/PRODUCT_BRIEF.md) | Problema, hipótesis y estrategia de MVP |
| [API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) | Referencia completa de endpoints |
| [ADR.md](docs/ADR.md) | Decisiones arquitectónicas |
| [CONTRIBUTION_GUIDE.md](docs/CONTRIBUTION_GUIDE.md) | Setup local y flujo de desarrollo |
| [BACKUP_ROLLBACK_STRATEGY.md](docs/BACKUP_ROLLBACK_STRATEGY.md) | Plan de operaciones y recuperación |

---

<div align="center">

📌 **Proyecto académico** — Universidad Laica Eloy Alfaro de Manabí (ULEAM).
Desarrollado con fines educativos. Todos los derechos reservados.

</div>
