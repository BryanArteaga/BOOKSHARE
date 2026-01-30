# Documentación de API - BookShare

## Descripción General

La API REST de BookShare proporciona endpoints para gestionar libros, usuarios, intercambios, chats y notificaciones. Todos los datos se comunican en formato JSON.

**Métodos HTTP Soportados:** GET, POST, PUT, DELETE, PATCH

---

## Autenticación

### Requisito
La mayoría de endpoints requieren un **token JWT de Supabase** que debe enviarse en el header:

```
Authorization: Bearer {token}
```

### Obtener Token
Los tokens se obtienen automáticamente después de:
- `POST /auth/register` - Registro nuevo
- `POST /auth/login` - Inicio de sesión

El token se valida mediante el middleware `verifySupabaseToken` en endpoints protegidos.

---

## Recursos de API

### 1. AUTENTICACIÓN

#### `POST /auth/register`
Registra un nuevo usuario en el sistema.

**No requiere autenticación**

**Body:**
```json
{
  "email": "usuario@example.com",
  "password": "contraseña123",
  "nombre": "Juan Pérez",
  "ciudad": "Madrid"
}
```

**Respuesta exitosa (200):**
```json
{
  "id": "user-uuid",
  "email": "usuario@example.com",
  "nombre": "Juan Pérez",
  "ciudad": "Madrid",
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### `POST /auth/login`
Inicia sesión con credenciales existentes.

**No requiere autenticación**

**Body:**
```json
{
  "email": "usuario@example.com",
  "password": "contraseña123"
}
```

**Respuesta exitosa (200):**
```json
{
  "id": "user-uuid",
  "email": "usuario@example.com",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "usuario": { /* datos del usuario */ }
}
```

#### `POST /auth/cambiar-password`
Cambia la contraseña del usuario autenticado.

**Requiere autenticación**

**Body:**
```json
{
  "contraseña_actual": "antigua123",
  "contraseña_nueva": "nueva456"
}
```

**Respuesta exitosa (200):**
```json
{ "mensaje": "Contraseña actualizada exitosamente" }
```

#### `PUT /auth/actualizar-email`
Actualiza el email del usuario autenticado.

**Requiere autenticación**

**Body:**
```json
{
  "email_nuevo": "nuevo@example.com"
}
```

**Respuesta exitosa (200):**
```json
{ "mensaje": "Email actualizado", "email": "nuevo@example.com" }
```

---

### 2. LIBROS

#### `GET /libros`
Obtiene lista de libros disponibles con filtros opcionles.

**Requiere autenticación**

**Query Parameters:**
- `titulo` (string) - Filtrar por título
- `autor` (string) - Filtrar por autor
- `genero` (string) - Filtrar por género
- `disponible` (boolean) - Solo libros disponibles

**Respuesta exitosa (200):**
```json
{
  "libros": [
    {
      "id": "libro-1",
      "titulo": "Cien Años de Soledad",
      "autor": "Gabriel García Márquez",
      "genero": "Ficción",
      "año_publicacion": 1967,
      "disponible": true,
      "usuario_id": "user-uuid",
      "foto_url": "https://...",
      "condicion": "bueno"
    }
  ],
  "total": 42
}
```

#### `GET /libros/:id`
Obtiene detalles de un libro específico.

**Requiere autenticación**

**Parámetros URL:**
- `id` (string) - ID del libro

**Respuesta exitosa (200):**
```json
{
  "id": "libro-1",
  "titulo": "Cien Años de Soledad",
  "autor": "Gabriel García Márquez",
  "descripcion": "Una novela magicorrealista...",
  "genero": "Ficción",
  "año_publicacion": 1967,
  "disponible": true,
  "condicion": "bueno",
  "usuario": { /* datos del usuario dueño */ },
  "calificacion_promedio": 4.5
}
```

#### `POST /libros`
Crea un nuevo libro en el catálogo del usuario.

**Requiere autenticación**

**Content-Type:** `multipart/form-data`

**Body (form):**
- `titulo` (string) - Título del libro *
- `autor` (string) - Autor del libro *
- `genero` (string) - Género literario *
- `año_publicacion` (number) - Año de publicación
- `descripcion` (text) - Descripción del libro
- `condicion` (string) - Estado: "como nuevo", "bueno", "aceptable"
- `foto` (file) - Portada del libro (imagen)

**Respuesta exitosa (201):**
```json
{
  "id": "libro-nuevo",
  "titulo": "Nuevo Libro",
  "mensaje": "Libro creado exitosamente"
}
```

#### `PUT /libros/:id`
Actualiza información de un libro.

**Requiere autenticación** + Debe ser dueño del libro

**Content-Type:** `multipart/form-data`

**Parámetros URL:**
- `id` (string) - ID del libro

**Body:** Mismo que POST. Todos los campos son opcionales

**Respuesta exitosa (200):**
```json
{
  "id": "libro-1",
  "mensaje": "Libro actualizado"
}
```

#### `DELETE /libros/:id`
Elimina un libro del catálogo.

**Requiere autenticación** + Debe ser dueño del libro

**Parámetros URL:**
- `id` (string) - ID del libro

**Respuesta exitosa (200):**
```json
{ "mensaje": "Libro eliminado exitosamente" }
```

---

### 3. USUARIOS

#### `GET /usuarios/:id`
Obtiene información pública del perfil de un usuario.

**No requiere autenticación**

**Parámetros URL:**
- `id` (string) - ID del usuario

**Respuesta exitosa (200):**
```json
{
  "id": "user-uuid",
  "nombre": "Juan Pérez",
  "email": "juan@example.com",
  "ciudad": "Madrid",
  "foto_perfil_url": "https://...",
  "fecha_registro": "2024-01-15T10:30:00Z",
  "total_intercambios": 12,
  "calificacion_promedio": 4.7
}
```

#### `GET /usuarios/:id/perfil-completo`
Obtiene perfil completo con historial de calificaciones.

**No requiere autenticación**

**Parámetros URL:**
- `id` (string) - ID del usuario

**Respuesta exitosa (200):**
```json
{
  "usuario": { /* datos del usuario */ },
  "calificaciones": [
    {
      "id": "cal-1",
      "calificacion": 5,
      "comentario": "Excelente intercambio",
      "fecha": "2024-01-20",
      "calificador": { /* datos quien califica */ }
    }
  ],
  "libros": [ /* libros del usuario */ ],
  "intercambios_completados": 12
}
```

#### `PUT /usuarios/:id`
Actualiza información del perfil del usuario autenticado.

**Requiere autenticación** + Debe ser el mismo usuario

**Body:**
```json
{
  "nombre": "Nuevo Nombre",
  "ciudad": "Barcelona",
  "biografia": "Amante de la lectura...",
  "foto_perfil_url": "https://..."
}
```

**Respuesta exitosa (200):**
```json
{
  "id": "user-uuid",
  "mensaje": "Perfil actualizado"
}
```

#### `DELETE /usuarios/:id`
Elimina la cuenta del usuario.

**Requiere autenticación** + Debe ser el mismo usuario

**Parámetros URL:**
- `id` (string) - ID del usuario

**Respuesta exitosa (200):**
```json
{ "mensaje": "Cuenta eliminada exitosamente" }
```

---

### 4. INTERCAMBIOS

#### `POST /intercambio`
Crea una solicitud de intercambio de libros.

**Requiere autenticación**

**Body:**
```json
{
  "libro_solicitado_id": "libro-1",
  "libro_ofrecido_id": "libro-2",
  "usuario_destino_id": "user-uuid"
}
```

**Respuesta exitosa (201):**
```json
{
  "id": "intercambio-1",
  "estado": "pendiente",
  "mensaje": "Solicitud de intercambio creada"
}
```

#### `GET /intercambio/enviadas`
Obtiene solicitudes de intercambio enviadas por el usuario autenticado.

**Requiere autenticación**

**Query Parameters:**
- `estado` (string) - Filtrar por estado: "pendiente", "aceptado", "rechazado"

**Respuesta exitosa (200):**
```json
{
  "solicitudes": [
    {
      "id": "intercambio-1",
      "estado": "pendiente",
      "libro_ofrecido": { /* datos del libro */ },
      "libro_solicitado": { /* datos del libro */ },
      "usuario_destino": { /* datos del usuario */ },
      "fecha_solicitud": "2024-01-20T14:30:00Z"
    }
  ],
  "total": 3
}
```

#### `GET /intercambio/recibidas`
Obtiene solicitudes de intercambio recibidas por el usuario autenticado.

**Requiere autenticación**

**Query Parameters:**
- `estado` (string) - Filtrar por estado

**Respuesta exitosa (200):**
```json
{
  "solicitudes": [ /* similar a enviadas */ ],
  "total": 5
}
```

#### `GET /intercambio/:id`
Obtiene detalles de un intercambio específico.

**Requiere autenticación**

**Parámetros URL:**
- `id` (string) - ID del intercambio

**Respuesta exitosa (200):**
```json
{
  "id": "intercambio-1",
  "estado": "aceptado",
  "libro_ofrecido": { /* datos */ },
  "libro_solicitado": { /* datos */ },
  "usuario_origen": { /* datos */ },
  "usuario_destino": { /* datos */ },
  "fecha_solicitud": "2024-01-20T14:30:00Z",
  "fecha_aceptacion": "2024-01-20T15:00:00Z"
}
```

#### `PUT /intercambio/:id/estado`
Acepta o rechaza una solicitud de intercambio.

**Requiere autenticación**

**Parámetros URL:**
- `id` (string) - ID del intercambio

**Body:**
```json
{
  "estado": "aceptado"  // o "rechazado"
}
```

**Respuesta exitosa (200):**
```json
{
  "id": "intercambio-1",
  "estado": "aceptado",
  "mensaje": "Solicitud aceptada"
}
```

#### `PUT /intercambio/:id/completar`
Marca un intercambio como completado.

**Requiere autenticación**

**Parámetros URL:**
- `id` (string) - ID del intercambio

**Respuesta exitosa (200):**
```json
{
  "id": "intercambio-1",
  "estado": "completado",
  "mensaje": "Intercambio completado"
}
```

#### `DELETE /intercambio/:id`
Cancela una solicitud de intercambio.

**Requiere autenticación**

**Parámetros URL:**
- `id` (string) - ID del intercambio

**Respuesta exitosa (200):**
```json
{ "mensaje": "Intercambio cancelado" }
```

---

### 5. CHATS

#### `GET /chat`
Obtiene lista de chats del usuario autenticado.

**Requiere autenticación**

**Respuesta exitosa (200):**
```json
{
  "chats": [
    {
      "id": "chat-1",
      "usuario_otro": { /* datos del otro usuario */ },
      "ultimo_mensaje": "¿Puedo ofrecerte otro libro?",
      "fecha_ultimo_mensaje": "2024-01-20T10:30:00Z",
      "mensajes_no_leidos": 2
    }
  ],
  "total": 4
}
```

#### `POST /chat`
Crea un nuevo chat entre dos usuarios.

**Requiere autenticación**

**Body:**
```json
{
  "usuario_id": "otro-user-uuid"
}
```

**Respuesta exitosa (201):**
```json
{
  "id": "chat-1",
  "mensaje": "Chat creado"
}
```

#### `GET /chat/:id`
Obtiene mensajes de un chat específico.

**Requiere autenticación**

**Parámetros URL:**
- `id` (string) - ID del chat

**Respuesta exitosa (200):**
```json
{
  "id": "chat-1",
  "usuario_otro": { /* datos */ },
  "mensajes": [
    {
      "id": "msg-1",
      "remitente_id": "user-uuid",
      "contenido": "Hola, ¿qué tal?",
      "fecha": "2024-01-20T10:30:00Z",
      "leido": true
    }
  ]
}
```

#### `DELETE /chat/:id`
Elimina un chat.

**Requiere autenticación**

**Parámetros URL:**
- `id` (string) - ID del chat

**Respuesta exitosa (200):**
```json
{ "mensaje": "Chat eliminado" }
```

#### `GET /chat/buscar?usuario_id=:id`
Busca o obtiene un chat existente entre el usuario autenticado y otro usuario.

**Requiere autenticación**

**Query Parameters:**
- `usuario_id` (string) - ID del otro usuario

**Respuesta exitosa (200):**
```json
{
  "id": "chat-1",
  "usuario_otro": { /* datos */ }
}
```

---

### 6. MENSAJES

#### `GET /mensaje`
Obtiene mensajes del usuario autenticado con filtros.

**Requiere autenticación**

**Query Parameters:**
- `chat_id` (string) - Filtrar por chat
- `estado` (string) - "leido" o "no_leido"

**Respuesta exitosa (200):**
```json
{
  "mensajes": [
    {
      "id": "msg-1",
      "chat_id": "chat-1",
      "remitente": { /* datos del remitente */ },
      "contenido": "Mensaje de ejemplo",
      "fecha": "2024-01-20T10:30:00Z",
      "leido": false
    }
  ],
  "total": 15
}
```

#### `POST /mensaje`
Envía un nuevo mensaje.

**Requiere autenticación**

**Body:**
```json
{
  "chat_id": "chat-1",
  "contenido": "¿Te interesa este libro?"
}
```

**Respuesta exitosa (201):**
```json
{
  "id": "msg-1",
  "mensaje": "Mensaje enviado"
}
```

#### `PUT /mensaje/:id/marcar-leido`
Marca un mensaje como leído.

**Requiere autenticación**

**Parámetros URL:**
- `id` (string) - ID del mensaje

**Respuesta exitosa (200):**
```json
{ "mensaje": "Mensaje marcado como leído" }
```

#### `DELETE /mensaje/:id`
Elimina un mensaje.

**Requiere autenticación**

**Parámetros URL:**
- `id` (string) - ID del mensaje

**Respuesta exitosa (200):**
```json
{ "mensaje": "Mensaje eliminado" }
```

---

### 7. CALIFICACIONES

#### `POST /calificacion`
Califica a un usuario después de un intercambio.

**Requiere autenticación**

**Body:**
```json
{
  "usuario_calificado_id": "otro-user-uuid",
  "intercambio_id": "intercambio-1",
  "calificacion": 5,
  "comentario": "Excelente experiencia"
}
```

**Respuesta exitosa (201):**
```json
{
  "id": "cal-1",
  "mensaje": "Calificación registrada"
}
```

#### `GET /calificacion/usuario/:id`
Obtiene todas las calificaciones de un usuario.

**No requiere autenticación**

**Parámetros URL:**
- `id` (string) - ID del usuario

**Respuesta exitosa (200):**
```json
{
  "calificaciones": [
    {
      "id": "cal-1",
      "calificacion": 5,
      "comentario": "Perfecto",
      "fecha": "2024-01-20",
      "calificador": { /* datos de quien califica */ }
    }
  ],
  "promedio": 4.7,
  "total": 8
}
```

#### `GET /calificacion/verificar-puede-calificar/:intercambio_id`
Verifica si el usuario puede calificar en un intercambio específico.

**Requiere autenticación**

**Parámetros URL:**
- `intercambio_id` (string) - ID del intercambio

**Respuesta exitosa (200):**
```json
{
  "puede_calificar": true,
  "razon": "Intercambio completado hace 3 días"
}
```

---

### 8. NOTIFICACIONES

#### `GET /notificaciones`
Obtiene notificaciones del usuario autenticado.

**Requiere autenticación**

**Query Parameters:**
- `no_leidas` (boolean) - Solo notificaciones sin leer

**Respuesta exitosa (200):**
```json
{
  "notificaciones": [
    {
      "id": "notif-1",
      "tipo": "intercambio_aceptado",
      "titulo": "Tu intercambio fue aceptado",
      "descripcion": "Juan ha aceptado tu solicitud",
      "relacionado_id": "intercambio-1",
      "leida": false,
      "fecha": "2024-01-20T10:30:00Z"
    }
  ],
  "total": 3
}
```

#### `PUT /notificaciones/:id/marcar-leida`
Marca una notificación como leída.

**Requiere autenticación**

**Parámetros URL:**
- `id` (string) - ID de la notificación

**Respuesta exitosa (200):**
```json
{ "mensaje": "Notificación marcada como leída" }
```

#### `DELETE /notificaciones/:id`
Elimina una notificación.

**Requiere autenticación**

**Parámetros URL:**
- `id` (string) - ID de la notificación

**Respuesta exitosa (200):**
```json
{ "mensaje": "Notificación eliminada" }
```

---

## Códigos de Respuesta HTTP

| Código | Significado |
|--------|-------------|
| 200 | OK - Solicitud exitosa |
| 201 | Created - Recurso creado exitosamente |
| 400 | Bad Request - Datos inválidos o faltantes |
| 401 | Unauthorized - Token no válido o faltante |
| 403 | Forbidden - Permiso denegado |
| 404 | Not Found - Recurso no encontrado |
| 409 | Conflict - Conflicto (ej: usuario ya existe) |
| 500 | Internal Server Error - Error del servidor |

---

## Manejo de Errores

Todas las respuestas de error siguen este formato:

```json
{
  "error": "nombre_error",
  "mensaje": "Descripción del error",
  "statusCode": 400,
  "detalles": {} // Opcional, información adicional
}
```

### Ejemplos:

**Error de validación (400):**
```json
{
  "error": "validacion_fallida",
  "mensaje": "El campo email es requerido",
  "statusCode": 400
}
```

**Error de autenticación (401):**
```json
{
  "error": "no_autenticado",
  "mensaje": "Token no válido o expirado",
  "statusCode": 401
}
```

**Error de permiso (403):**
```json
{
  "error": "permiso_denegado",
  "mensaje": "No tienes permisos para realizar esta acción",
  "statusCode": 403
}
```

---

## Rate Limiting

No hay límites de tasa configurados actualmente, pero se recomienda implementar en producción:
- 100 requests/minuto por IP
- 50 requests/minuto por usuario autenticado

---

## CORS

La API acepta requests desde dominios configurados en `CORS_ORIGINS`:
- En desarrollo: `http://localhost:5173`
---

## WebSockets - Real-time

La API también soporta conexiones WebSocket en tiempo real para:
- Mensajes de chat
- Notificaciones en vivo
- Actualizaciones de intercambios

Conexión: `wss://bookshare-backen-fccjambubrbwhshp.eastus-01.azurewebsites.net`

---

## Validaciones Comunes

### Campos de Usuario
- `email`: Formato válido, único en BD
- `password`: Mínimo 8 caracteres
- `nombre`: Máximo 100 caracteres, requerido
- `ciudad`: Máximo 50 caracteres

### Campos de Libro
- `titulo`: Máximo 200 caracteres, requerido
- `autor`: Máximo 150 caracteres, requerido
- `genero`: Máximo 50 caracteres, requerido
- `condicion`: Una de: "como nuevo", "bueno", "aceptable"
- `foto`: Máximo 5MB, formatos: JPG, PNG, WEBP

### Campos de Calificación
- `calificacion`: Número entre 1 y 5
- `comentario`: Máximo 500 caracteres

---

