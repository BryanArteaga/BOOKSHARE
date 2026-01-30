# ADRs - Architectural Decision Records

## Introducción

Este documento registra las decisiones arquitectónicas importantes tomadas en el proyecto BookShare. Cada decisión incluye el contexto, opciones consideradas, la decisión tomada y las consecuencias.

**Formato:** Para cada ADR seguimos: Contexto → Opciones → Decisión → Consecuencias

---

## ADR-001: Stack Tecnológico Principal
**Estado:** Aceptado  

### Contexto

Se necesitaba elegir tecnologías principales para:
- Servidor backend (API REST)
- Interfaz frontend (web)
- Base de datos
- Autenticación y almacenamiento

BookShare es una plataforma de intercambio de libros que requiere:
- Escalabilidad moderada
- Desarrollo rápido
- Bajo costo inicial
- Comunidad activa para soporte

### Opciones Consideradas

| Opción | Backend | Frontend | BD | Ventajas | Desventajas |
|--------|---------|----------|----|---------|----|
| **A (Elegida)** | Node.js + Express | React + TypeScript | Supabase | Full JavaScript, fácil de aprender, serverless | Menos typed en backend |
| B | Django + Python | Vue.js | PostgreSQL self-hosted | Muy typed, ORM robusto | Lenguajes mixtos, más overhead |
| C | Next.js fullstack | Next.js | Supabase | Monorepo simple, SSR | Menos separación de concerns |
| D | Java Spring | Angular | SQL Server | Enterprise-ready, muy typed | Curva de aprendizaje alta, lento |

### Decisión

**Elegimos la opción A:**
- Backend: **Node.js 18+ con Express.js**
- Frontend: **React 18+ con TypeScript**
- Base de datos: **PostgreSQL (via Supabase)**
- Hosting: **Azure App Service** (Backend + Frontend)

### Consecuencias

**Positivas:**
-  Todo el equipo conoce JavaScript
-  Desarrollo rápido de APIs REST
-  TypeScript en frontend para type-safety
-  Supabase maneja infraestructura de BD y auth
-  Comunidad de React es muy grande
-  ESLint y Prettier para consistencia de código

**Negativas:**
-  Backend es débilmente tipado (JavaScript vanilla)
-  No hay ORM (queries manuales con `postgres` client)
-  Escalabilidad horizontal requiere planning
-  Node.js single-threaded (requiere clustering para CPU-bound)

---

## ADR-002: Autenticación con Supabase

**Estado:** Aceptado

### Contexto

Se necesita un sistema de autenticación robusto que:
- Maneje registros y logins
- Proteja endpoints de la API
- Gestione tokens JWT
- Sea fácil de mantener

### Opciones Consideradas

| Opción | Implementación | Ventajas | Desventajas |
|--------|---|----------|-------|
| **A (Elegida)** | Supabase Auth | OAuth2 integrado, JWTs, simple | Vendor lock-in, límites de API |
| B | Auth0 | Muy flexible, workflows complejos | Caro, curva de aprendizaje |
| C | JWT manual con bcrypt | Control total, bajo costo | Mantener seguridad es complejo |
| D | Firebase Auth | Simple, escalable | Google dependency, menos control |

### Decisión

**Usamos Supabase Auth:**
- JWT tokens con expiración 24h
- Validación en middleware `verifySupabaseToken`
- Almacenamiento seguro de contraseñas
- Recovery de password vía email

### Consecuencias

**Positivas:**
-  No necesitamos gestionar contraseñas directamente
-  Email verification out-of-the-box
-  Password reset automático
-  Integrado con Supabase DB

**Negativas:**
-  Si Supabase cae, la autenticación falla
-  Limited customization de workflows
-  Costo aumenta con más usuarios

---

## ADR-003: Real-time con WebSockets

**Estado:** Aceptado

### Contexto

El sistema de mensajería y notificaciones requiere:
- Chat en tiempo real entre usuarios
- Notificaciones inmediatas
- Actualización de estado de intercambios
- Conexiones persistentes

### Opciones Consideradas

| Opción | Tecnología | Ventajas | Desventajas |
|--------|---|----------|-------|
| **A (Elegida)** | Supabase Realtime | Incluido, auth integrada | Performance limitada con muchos usuarios |
| B | Socket.io | Muy maduro, fallbacks | Otra dependencia a mantener |
| C | Polling HTTP | Simple | Ineficiente, latencia alta |
| D | Server-Sent Events | Eficiente | Solo unidireccional |

### Decisión

**Usamos Supabase Realtime:**
- WebSocket via `realtimeService.js`
- Listeners en tablas de chat y notificaciones
- Actualizaciones automáticas cuando cambian datos

### Consecuencias

**Positivas:**
-  No necesitamos server WebSocket adicional
-  Sincronización automática con DB
-  Auth integrada (solo usuarios autenticados)
-  Baja latencia para chats

**Negativas:**
-  Performance degrada con >5000 conexiones simultáneas
-  Difícil debuggear comparado con Socket.io
-  Dependencia en Supabase uptime

---

## ADR-004: Testing Strategy

**Estado:** Aceptado

### Contexto

Necesitamos cobertura de tests para:
- Endpoints de la API
- Componentes React
- Lógica de negocio

Restricciones:
- Nuevos desarrolladores necesitan entender fácilmente
- CI/CD requiere tests automáticos
- SonarCloud para quality gate

### Opciones Consideradas

| Opción | Framework | Ventajas | Desventajas |
|--------|---|----------|-------|
| **A (Elegida)** | Jest (Backend) + Vitest (Frontend) | Ambos similares, rápidos | Configuración inicial |
| B | Mocha + Chai | Tradicional | Más verboso |
| C | AVA | Concurrente | Menos usado |
| D | Solo E2E con Cypress | Prueba real | Lentos, frágiles |

### Decisión

**Usamos unittest + integration tests:**
- Backend: **Jest** con `supertest`
- Frontend: **Vitest** con `@testing-library/react`
- No E2E (sería muy complejo de mantener)
- Coverage thresholds realistas (25-30%)

### Consecuencias

**Positivas:**
-  Tests corren en <2 minutos
-  Fácil de escribir y entender
-  Integrado en CI/CD
-  Detecta regressions rápidamente

**Negativas:**
-  No prueba flows reales de usuario (sería E2E)
-  Requiere mocking (puede no reflejar realidad)
-  Coverage al 25-30% es bajo (no es exhaustivo)

---

## ADR-005: CORS y Seguridad de Dominio

**Estado:** Aceptado (con fix Enero 2026)

### Contexto

BookShare tiene frontend y backend en dominios separados:
- Frontend: `bookshare-enathcaeb6ejhncv.eastus-01.azurewebsites.net`
- Backend: `bookshare-backen-fccjambubrbwhshp.eastus-01.azurewebsites.net`

Browsers bloquean requests cross-origin → necesitamos CORS configurado correctamente.

### Opciones Consideradas

| Opción | Config CORS | Ventajas | Desventajas |
|--------|---|----------|-------|
| A | `origin: "*"` | Simple, permite todo | Inseguro en producción |
| **B (Elegida)** | Whitelist de dominios | Seguro, controlado | Requiere mantenimiento |
| C | `origin: req.header('origin')` | Flexible | Posible header spoofing |
| D | JSONP | Funciona sin CORS | Deprecated, inseguro |

### Decisión

**Whitelist de dominios en `securityMiddleware.js`:**
```javascript
const allowedOrigins = [
  'https://bookshare-enathcaeb6ejhncv.eastus-01.azurewebsites.net',
  'https://bookshare-backen-fccjambubrbwhshp.eastus-01.azurewebsites.net',
  'http://localhost:5173'
];
```

### Consecuencias

**Positivas:**
-  Solo dominios autorizados pueden hacer requests
-  Previene ataques CSRF
-  Credenciales (cookies) protegidas
-  Cumple estándares de seguridad

**Negativas:**
-  Requiere actualizar whitelist si agregan dominios
-  Error "CORS policy blocked" confunde usuarios
-  Necesita protocolo https:// en dominio (ajuste hecho Enero 2026)

---

## ADR-006: Storage de Imágenes

**Estado:** Aceptado

### Contexto

Necesitamos almacenar:
- Portadas de libros
- Fotos de perfil de usuarios
- Imágenes en chat (opcional)

Requisitos:
- Rápido
- Escalable
- Fácil de eliminar (cuando se borra usuario/libro)
- Acceso público para mostrar en frontend

### Opciones Consideradas

| Opción | Servicio | Ventajas | Desventajas |
|--------|---|----------|-------|
| **A (Elegida)** | Supabase Storage | Integrado con BD, fácil ACL | Pricing por GB |
| B | AWS S3 | Maduro, escalable | Complejo de configurar |
| C | Almacenamiento local `/uploads` | Gratis | No escalable, backup manual |
| D | Cloudinary | Image optimization automático | Otro vendor, caro |

### Decisión

**Usamos Supabase Storage:**
- Bucket `libros-portadas` para imágenes de libros
- Bucket `perfiles` para fotos de usuarios
- URLs públicas para acceso desde frontend
- Eliminación automática cuando se borra registro

### Consecuencias

**Positivas:**
-  No manejamos archivos en filesystem
-  URLs persistentes y rápidas
-  Integrado con Supabase auth

**Negativas:**
-  Dependencia en Supabase para todas las imágenes
-  Si Supabase cae, imágenes no se cargan
-  Costo aumenta con volumen de imágenes

---

## ADR-007: Coverage Thresholds

**Estado:** Aceptado

### Contexto

SonarCloud inicialmente requería 80% coverage en nuevo código. Esto es muy alto para un proyecto de tamaño medio.

Análisis:
- 80% coverage requiere ~500+ tests (proyecto pequeño)
- Tiempo de desarrollo se quintuplica
- Retorno en calidad es bajo comparado al esfuerzo

### Opciones Consideradas

| Opción | Threshold | Esfuerzo | Calidad | Realismo |
|--------|---|----------|---------|---------|
| A | 80% (SonarCloud default) | Muy Alto | Alto | Bajo |
| **B (Elegida)** | 25-30% | Bajo-Medio | Medio-Alto | Alto |
| C | 50% | Alto | Alto | Medio |
| D | 0% (sin coverage) | Muy Bajo | Bajo | Alto |

### Decisión

**Lowered thresholds:**
- Frontend: 25% lines, 25% functions, 10% branches
- Backend: 22% lines, 20% functions, 5% branches
- Enfoque en happy path y error cases críticos

### Consecuencias

**Positivas:**
-  Tests escritos rápidamente
-  CI/CD no bloquea por coverage
-  Nuevos tests incentivados sin presión
-  Equilibrio entre desarrollo y calidad
-  Realista para equipo pequeño

**Negativas:**
-  No todos los edge cases están cubiertos
-  Bugs en código no testeado pueden pasar
-  Requiere code review riguroso como compensación

---

## ADR-008: Convención de Nombres en Base de Datos

**Estado:** Aceptado

### Contexto

PostgreSQL con Supabase necesita convención consistente para:
- Nombres de tablas
- Nombres de columnas
- Claves foráneas
- Índices

Objetivo: Consistencia, legibilidad, escalabilidad

### Decisión

**Convención snake_case:**
- Tablas: singular en snake_case (ej: `usuario`, `libro`, `intercambio`)
- Columnas: snake_case (ej: `usuario_id`, `fecha_creacion`)
- Claves primarias: `id` (UUID)
- Timestamps: `created_at`, `updated_at` (UTC)
- Booleanos: prefijo `is_` o `has_` (ej: `is_activo`, `has_calificacion`)

**Ejemplo tabla:**
```sql
CREATE TABLE usuario (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR UNIQUE NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  ciudad VARCHAR(50),
  es_verificado BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Consecuencias

**Positivas:**
-  SQL queries consistentes
-  Fácil de entender para nuevos developers
-  Migración de datos más simple
-  Estándar en PostgreSQL

**Negativas:**
-  Requiere atención en queries (snake_case)
-  En JavaScript se convierte a camelCase (mapeo necesario)

---

## ADR-009: Logs y Observabilidad

**Estado:** Propuesto

### Contexto

Actualmente usamos `console.log` para debugging. Para producción, necesitamos:
- Logs estructurados
- Niveles de severidad
- Trazabilidad de requests
- Alertas automáticas para errores

### Opciones Consideradas

| Opción | Librería | Ventajas | Desventajas |
|--------|---|----------|-------|
| **A (Propuesta)** | Winston | Maduro, flexible | Setup inicial |
| B | Pino | Rápido, JSON | Comunidad más pequeña |
| C | Bunyan | Muy estructurado | Abandonado |
| D | Console default | Fácil | No escalable |

### Decisión Propuesta

**Implementar Winston para logging estructurado:**
- Niveles: error, warn, info, debug, trace
- Output: JSON para producción, text para desarrollo
- File rotation para no llenar disco
- Integración con Azure Monitor (opcional)

### Próximos Pasos

1. Implementar logger wrapper
2. Reemplazar console.log en código crítico
3. Evaluar Azure Monitor para alertas
4. Documentar convención de logs

---

## ADR-010: CI/CD Pipeline con GitHub Actions

**Estado:** Aceptado

### Contexto

BookShare usa GitHub Actions para:
- Ejecutar tests automáticamente
- Análisis de calidad con SonarCloud
- Deploy automático a Azure App Service

### Decisión

**Dos workflows:**

1. **PR Checks** (en cada PR):
   - ESLint lint
   - TypeScript build (frontend)
   - Tests backend + coverage
   - Tests frontend + coverage
   - SonarCloud analysis

2. **Deploy Pipeline** (en merge a main):
   - Build Docker images
   - Push a registry
   - Deploy a Azure App Service
   - Run smoke tests

### Consecuencias

**Positivas:**
-  Nadie puede mergear PR si falla algo
-  Deploy automático = sin error manual
-  Visibilidad en GitHub de status
-  Rollback automático si deploy falla

**Negativas:**
-  Workflows pueden ser lentos (3-5 minutos)
-  Debugging de falla en CI es tedioso
-  GitHub Actions pricing para runners grandes

---

## Resumen de Decisiones Activas

| ADR | Decisión | Estado | Revisión |
|-----|----------|--------|----------|
| ADR-001 | Node/React/Supabase |  Activo | Cada 12 meses |
| ADR-002 | Autenticación Supabase |  Activo | Cada 12 meses |
| ADR-003 | Real-time WebSockets |  Activo | Reevaluar >5k usuarios |
| ADR-004 | Testing Strategy |  Activo | Cada 6 meses |
| ADR-005 | CORS Security |  Activo | Cada vez que se agregue dominio |
| ADR-006 | Supabase Storage |  Activo | Reevaluar costos anualmente |
| ADR-007 | Coverage Thresholds |  Activo | Cada 6 meses |
| ADR-008 | DB Naming Convention |  Activo | Nunca cambiar (datos históricos) |
| ADR-009 | Logging |  Propuesto | Implementar Q2 2026 |
| ADR-010 | CI/CD GitHub Actions |  Activo | Cada 6 meses |

---