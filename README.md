# BOOKSHARE - INTERCAMBIO DE LIBROS ENTRE ESTUDIANTES

## Documentación Técnica

Para información técnica completa, consulta los documentos en la carpeta `/docs`:

- [Documentación de API](docs/API_DOCUMENTATION.md) - Referencia completa de endpoints REST
- [Guía de Contribución](docs/CONTRIBUTION_GUIDE.md) - Setup local y proceso de desarrollo
- [Decisiones Arquitectónicas (ADRs)](docs/ADR.md) - Decisiones técnicas del proyecto
- [Estrategia de Backup/Rollback](docs/BACKUP_ROLLBACK_STRATEGY.md) - Plan de operaciones

---

## Visión General

BOOKSHARE es una plataforma digital diseñada específicamente para estudiantes de la Universidad Laica Eloy Alfaro de Manabí (ULEAM) que facilita el intercambio, préstamo y compartición de libros de texto, reduciendo significativamente los costos asociados a materiales académicos especializados.

## Descripción del Problema

Los estudiantes universitarios adquieren libros de texto costosos que generalmente se utilizan únicamente durante un semestre académico. Una vez concluido el período de estudio, estos libros permanecen sin uso, representando una inversión económica ineficiente y un desperdicio de recursos. Las alternativas actuales para resolver este problema presentan limitaciones significativas: plataformas genéricas como Facebook Marketplace carecen de verificación académica, los préstamos informales entre amigos son lentos e imprecisos, y recurrir a descargas de fuentes no verificadas expone a los estudiantes a riesgos de seguridad y virus.

## Audience Objetivo

Estudiantes activos de la ULEAM que requieren libros especializados para sus carreras pero disponen de recursos económicos limitados para adquirir estas publicaciones.

## Hipótesis de Valor

Creemos que los estudiantes de la ULEAM utilizarán una plataforma para intercambiar libros físicos porque les permite ahorrar dinero significativamente y reduce el tiempo de búsqueda de días (mediante consultas en grupos de WhatsApp y contacto directo con compañeros) a minutos a través de una interfaz centralizada y verificada.

## Estrategia de MVP

### Propuesta de MVP

Se implementará una landing page que permita a estudiantes de la ULEAM visualizar libros disponibles, registrar su interés en títulos específicos y completar solicitudes de intercambio. Este enfoque permite validar la demanda del mercado antes de invertir recursos en sistemas complejos de chat y acuerdos de préstamo.

### Validación Inicial

El MVP busca resolver el caso de uso más crítico: un estudiante publica un libro disponible, otros estudiantes lo buscan, lo encuentran mediante la plataforma, y se conectan directamente para coordinar el intercambio.

### Criterio de Pivote

Si después de dos meses de operación, menos del 15% de usuarios activos completa una solicitud de intercambio exitosa, se evaluará pivotar el sistema de conexión entre estudiantes, simplificar el proceso de acuerdo, o explorar modelos alternativos de interacción.

### Usuarios Iniciales (Primeros 10)

El MVP será validado inicialmente con los siguientes usuarios clave de la comunidad ULEAM:

1. Alan - Compañero de clase
2. Pedro - Amigo de carrera
3. Eddu - Conocido de facultad
4. Patricia - Amiga de medicina
5. Mateo - Amigo de carrera
6. Deny - Compañero de proyecto
7. Anahi - Amiga de odontología
8. Lema - Compañero de semestre
9. Derly - Amigo de facultad
10. Steven - Amigo de facultad

Estos usuarios representan una muestra heterogénea de distintas carreras y facultades dentro de la ULEAM, permitiendo una validación multidisciplinaria de la hipótesis.

## Requisitos Funcionales

La plataforma BOOKSHARE implementa los siguientes requisitos funcionales principales:

- **Registro de Usuarios con Perfil Estudiantil**: Sistema de autenticación que permite a los estudiantes crear cuentas con información personal y académica.
- **Publicación de Libros Disponibles**: Funcionalidad para que los usuarios publiquen libros con detalles como título, autor, materia, estado de conservación, descripción y fotografía.
- **Búsqueda de Libros**: Motor de búsqueda que permite filtrar libros por título, autor o materia.
- **Sistema de Solicitudes de Intercambio o Préstamo**: Mecanismo para que los usuarios soliciten intercambios o préstamos de libros publicados por otros estudiantes.
- **Calificación y Comentarios sobre Intercambios Realizados**: Sistema de retroalimentación que permite a los usuarios calificar y comentar sus experiencias con intercambios completados.
- **Chat Simple entre Usuarios**: Comunicación en tiempo real para coordinar entregas y acuerdos entre estudiantes.

## Tecnologías Utilizadas

### Backend
- **Node.js**: Entorno de ejecución para JavaScript en el servidor.
- **Express.js**: Framework web para la construcción de la API REST.
- **Supabase**: Plataforma de base de datos (PostgreSQL) y autenticación.
- **Firebase Admin SDK**: Para el envío de notificaciones push.
- **Multer**: Middleware para el manejo de archivos multipart/form-data (subida de imágenes).
- **Joi**: Librería para validación de datos.
- **JWT (jsonwebtoken)**: Para autenticación basada en tokens.
- **Jest**: Framework de pruebas unitarias.
- **ESLint**: Herramienta de linting para mantener la calidad del código.

### Frontend
- **React**: Librería para la construcción de interfaces de usuario.
- **TypeScript**: Superset de JavaScript que añade tipado estático.
- **Vite**: Herramienta de construcción y desarrollo rápido.
- **React Router DOM**: Para el enrutamiento de la aplicación de una sola página (SPA).
- **Supabase Client**: Cliente para interactuar con la base de datos y autenticación de Supabase.
- **Firebase**: Para mensajería en tiempo real y notificaciones push.
- **React Icons**: Conjunto de iconos para la interfaz de usuario.
- **React Toastify**: Para notificaciones en la interfaz.
- **Zustand**: Librería de gestión de estado.
- **CSS**: Para el estilizado de componentes.

### Infraestructura y Servicios
- **Supabase**: Base de datos PostgreSQL, autenticación, almacenamiento de archivos y tiempo real.
- **Firebase Cloud Messaging (FCM)**: Servicio de notificaciones push.

## Arquitectura de la Aplicación

La aplicación sigue una arquitectura cliente-servidor:

- **Backend (API REST)**: Gestiona la lógica de negocio, autenticación, operaciones CRUD sobre libros, usuarios e intercambios, y comunicación con servicios externos como Supabase y Firebase.
- **Frontend (SPA)**: Interfaz de usuario responsiva que consume la API del backend, maneja el estado local y proporciona una experiencia interactiva al usuario.
- **Base de Datos**: Supabase proporciona una base de datos PostgreSQL con funcionalidades adicionales como autenticación integrada y almacenamiento de archivos.
- **Notificaciones**: Firebase maneja el envío de notificaciones push a dispositivos móviles y web.

## Instalación y Ejecución

### Configuración del Backend
1. Navegar al directorio `backend`:
   ```
   cd backend
   ```
2. Instalar dependencias:
   ```
   npm install
   ```
3. Configurar variables de entorno: Crear un archivo `.env` con las claves necesarias para Supabase, Firebase y otros servicios.
4. Ejecutar en modo desarrollo:
   ```
   npm run dev
   ```
5. Para producción:
   ```
   npm start
   ```
6. Ejecutar pruebas:
   ```
   npm test
   ```

### Configuración del Frontend
1. Navegar al directorio `Frontend`:
   ```
   cd Frontend
   ```
2. Instalar dependencias:
   ```
   npm install
   ```
3. Configurar variables de entorno: Crear un archivo `.env` con las claves de Supabase y Firebase.
4. Ejecutar en modo desarrollo:
   ```
   npm run dev
   ```

### Despliegue con Docker
Ambos directorios (`backend` y `Frontend`) incluyen archivos `Dockerfile` para contenedorización. Utilizar Docker Compose para orquestar los servicios si es necesario.

## Funcionalidades Implementadas

### Gestión de Usuarios
- Registro y autenticación de usuarios mediante Supabase Auth.
- Recuperación de contraseña.
- Perfiles de usuario con información personal y académica.
- Verificación de cuentas por correo electrónico.

### Gestión de Libros
- Publicación de libros con subida de imágenes a Supabase Storage.
- Visualización de libros en una interfaz de cuadrícula responsiva.
- Edición y eliminación de libros propios.
- Búsqueda y filtrado por título, autor o materia.

### Sistema de Intercambios
- Solicitudes de intercambio o préstamo entre usuarios.
- Gestión de solicitudes pendientes, aceptadas y rechazadas.
- Historial de intercambios realizados.

### Calificaciones y Comentarios
- Sistema de calificación con estrellas para intercambios completados.
- Comentarios textuales asociados a calificaciones.
- Visualización de calificaciones en perfiles de usuario.

### Comunicación
- Chat en tiempo real entre usuarios utilizando Supabase Realtime.
- Notificaciones push vía Firebase para eventos como nuevas solicitudes o mensajes.

### Interfaz de Usuario
- Diseño responsivo adaptable a dispositivos móviles y de escritorio.
- Navegación intuitiva con barra lateral y enrutamiento.
- Pantallas de carga y manejo de errores.
- Página de presentación para usuarios no registrados.

## Estructura del Proyecto

```
BOOKSHARE/
├── backend/
│   ├── src/
│   │   ├── app.js
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── schemas/
│   │   └── service/
│   ├── test/
│   ├── package.json
│   └── Dockerfile
├── Frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/
│   │   └── ...
│   ├── public/
│   ├── package.json
│   └── Dockerfile
└── README.md
```

## Consideraciones de Seguridad

- Autenticación basada en JWT con tokens de acceso y refresco.
- Validación de entrada de datos en el backend utilizando Joi.
- Almacenamiento seguro de archivos en Supabase Storage con URLs firmadas.
- Protección contra ataques comunes como inyección SQL mediante el uso de consultas parametrizadas en Supabase.

## Pruebas

El backend incluye pruebas unitarias utilizando Jest y Supertest para validar endpoints de la API. Ejecutar `npm test` en el directorio backend para correr las pruebas.