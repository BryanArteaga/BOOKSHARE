# ADRs - Architectural Decision Records

## Introducción

Este documento registra las decisiones arquitectónicas importantes tomadas en el proyecto BookShare. Cada decisión incluye el contexto, opciones consideradas, la decisión tomada y las consecuencias.

**Formato:** Para cada ADR seguimos: Contexto → Opciones → Decisión → Consecuencias

---
# ADR 001: Uso de supabase como base de datos y autenticacion

Se necesita una base de datos relacional y un sistema de autenticacion seguro que pueda integrarse facilmente con el backend y frontend.

## Decision
Se decidio utilizar supabase que esta basado en postgreSQL para el manejo de datos y autenticacion.

## Consecuencias
- Autenticacion integrada y segura.
- Reduccion del tiempo de desarrollo.
- Dependencia de un proveedor externo.

# ADR 002: Uso de React con TypeScript en el frontend

La aplicacion requiere una interfaz moderna, mantenible y con menor probabilidad de errores.

## Decision
Se decidio utilizar React junto con TypeScript para el desarrollo del frontend.

## Consecuencias
- Codigo mas seguro y mantenible.
- Mejor experiencia de desarrollo.
- Curva de aprendizaje moderada.

# ADR 003: Uso de Node.js y Express para el backend

El proyecto requiere un backend eficiente y flexible para exponer una API REST.

## Decision
Se decidio utilizar Node.js como entorno de ejecución y Express.js como framework web para la creación del backend.

## Consecuencias
- Desarrollo rápido y modular.
- Gran ecosistema de librerías.
- Requiere buenas prácticas de seguridad.

# ADR 004: Autenticacion basada en JWT

La API debe proteger sus endpoints y validar la identidad del usuario en cada solicitud.

## Decision
Se decidio utilizar JSON Web Tokens (JWT) para autenticar usuarios mediante middleware.

## Consecuencias
- Arquitectura stateless.
- Escalabilidad mejorada.
- Manejo obligatorio de expiración de tokens.

# ADR 005: Uso de Vite como herramienta de desarrollo

Se requiere una herramienta rápida para desarrollo y construcción del frontend.

## Decision
Se utilizara Vite como bundler y servidor de desarrollo para React.

## Consecuencias
- Arranque y recarga rápida.
- Configuración sencilla.
- Menor compatibilidad con herramientas antiguas.

# ADR 006: Uso de arquitectura REST para la API

Se necesita una arquitectura clara y estandarizada para la comunicación entre frontend y backend.

## Decision
Se implementara una API REST siguiendo buenas prácticas de endpoints y métodos HTTP.

## Consecuencias
- API clara y predecible.
- Fácil consumo desde el frontend.
- Requiere buena documentación.

# ADR 007: Uso de Firebase para notificaciones push

La aplicación necesita enviar notificaciones en tiempo real a los usuarios.

## Decision
Se Utilizara Firebase Cloud Messaging mediante Firebase Admin SDK.

## Consecuencias
- Envío confiable de notificaciones.
- Comunicación en tiempo real.
- Dependencia de servicios de Google.

# ADR 008: Validación de datos con Joi

Es necesario validar los datos enviados por los clientes para evitar errores y vulnerabilidades.

## Decisióon
Se utilizara Joi para definir esquemas de validación en el backend.

## Consecuencias
- Datos consistentes y seguros.
- Menos errores en ejecución.
- Código adicional de validación.

---