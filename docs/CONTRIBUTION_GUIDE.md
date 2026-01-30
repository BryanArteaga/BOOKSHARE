# Guía de Contribución - BookShare

¡Gracias por tu interés en contribuir a BookShare! Este documento describe cómo configurar tu entorno, seguir las convenciones de código y contribuir cambios al proyecto.

---

## 1. Requisitos Previos

### Software Necesario
- **Node.js** 18.x o superior, descargar de [nodejs.org](https://nodejs.org/)
- **Git**, descargar de [git-scm.com](https://git-scm.com/)
- **Docker** y **Docker Compose** para desarrollo local
- **PostgreSQL** 14+ como alternativa a Docker

### Cuentas Requeridas
- Cuenta de GitHub (para fork y pull requests)
- Acceso a Supabase (para credenciales de BD)
- Token Firebase (para notificaciones)

### Verificar Instalaciones
```bash
node --version 
npm --version 
git --version 
docker --version
```

---

## 2. Setup Inicial

### Paso 1: Fork y Clonar el Repositorio

```bash
git clone https://github.com/BryanArteaga/BOOKSHARE.git
cd BOOKSHARE

git remote add upstream https://github.com/original-owner/BOOKSHARE.git
```

### Paso 2: Instalar Dependencias

```bash
# Backend
cd backend
npm install

# Frontend en otra terminal
cd Frontend
npm install
```
### Paso 4: Inicia el Servidor

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd Frontend
npm run dev
```

Accede a:
- **Frontend:** http://localhost:5173
- **Backend:** http://localhost:3000

---

## 3. Estructura de Ramas (Git Workflow)

### Ramas Principales

```
main (producción)
└── develop (staging/preproducción)
    └── feature/feature-name (tu rama de desarrollo)
```

### Crear una Nueva Rama de Feature

```bash
# Actualiza develop con los cambios remotos
git checkout develop
git pull upstream develop

# Crea una rama nueva para tu feature
git checkout -b feature/descripcion-breve

# Ejemplo:
git checkout -b feature/agregar-filtro-libros
```
---
## 4. Convenciones de Código

### JavaScript/Node.js (Backend)

**Estilo de Código:**
- Usa 2 espacios para indentación
- Punto y coma al final de líneas
- camelCase para variables y funciones
- PascalCase para clases
- UPPERCASE para constantes

**Ejemplo:**
```javascript
//  Incorrecto
function getUserData(userid){
  const user_data = db.query('SELECT * FROM users WHERE id=' + userid)
  return user_data
}

//  Correcto
function getUserData(userId) {
  const userData = db.query('SELECT * FROM users WHERE id = ?', [userId]);
  return userData;
}
```

**ESLint Rules:**
- Sin `any` types (eslint: `no-explicit-any`)
- Sin variables no usadas (eslint: `no-unused-vars`)
- Sin console.log en producción
- Sin comentarios comentados

**Archivos de Controladores:**
```javascript

// Importar dependencias
import { supabase } from '../config/supabaseAdmin.js';

// Funciones nombradas (no arrow functions por defecto)
export async function obtenerDatos(req, res) {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase
      .from('tabla')
      .select('*')
      .eq('id', id);
    
    if (error) {
      return res.status(400).json({ error: error.message });
    }
    
    return res.json(data);
  } catch (err) {
    console.error('Error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
```

### TypeScript/React (Frontend)

**Estilo de Código:**
- Usa tipos específicos, evita `any` (ESLint: `no-explicit-any`)
- Usa `type` para tipos TypeScript-only
- PascalCase para componentes
- camelCase para funciones y variables

**Ejemplo Componente:**
```tsx
import { ReactElement } from 'react';

interface UserProps {
  userId: string;
  onUserUpdate?: (data: User) => void;
}

export function UserProfile({ userId, onUserUpdate }: UserProps): ReactElement {
  const [user, setUser] = useState<User | null>(null);
  
  return <div>{user?.nombre}</div>;
}
```

**Tipos Específicos en Tests:**
```typescript
//  Correcto - tipos específicos
const mockFetch = vi.fn() as typeof fetch;

//  Incorrecto - usar any
const mockFetch = vi.fn() as any;
```

### Archivos y Carpetas

```
backend/
  src/
    controllers/     # Lógica de negocio
    routes/          # Definición de endpoints
    middlewares/     # Middleware de Express
    schemas/         # Validación con Joi
    service/         # Servicios y utilidades
    config/          # Configuración

Frontend/
  src/
    components/      # Componentes reutilizables
    pages/           # Páginas de la aplicación
    api/             # Llamadas a API
    hooks/           # Custom React hooks
    store/           # Estado global (Zustand)
    assets/          # Imágenes, fuentes, etc
```

---

## 5. Testing

### Requisitos de Coverage

- **Frontend:** 25% lines, 25% functions, 10% branches
- **Backend:** 22% lines, 20% functions, 5% branches

### Ejecutar Tests

```bash
# Backend - tests unitarios
cd backend
npm test

# Frontend - tests de componentes
cd Frontend
npm run test

# Con coverage
cd Frontend
npm run test:coverage
```

### Escribir Tests

**Backend (Jest):**
```javascript
import request from 'supertest';
import app from '../app';

describe('GET /api/libros', () => {
  it('debería obtener lista de libros', async () => {
    const response = await request(app)
      .get('/api/libros')
      .set('Authorization', `Bearer ${token}`);
    
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('libros');
    expect(Array.isArray(response.body.libros)).toBe(true);
  });
  
  it('debería fallar sin token', async () => {
    const response = await request(app).get('/api/libros');
    expect(response.status).toBe(401);
  });
});
```

**Frontend (Vitest):**
```typescript
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import UserCard from './UserCard';

describe('UserCard', () => {
  it('debería mostrar nombre del usuario', () => {
    render(<UserCard user={{ nombre: 'Juan', id: '1' }} />);
    expect(screen.getByText('Juan')).toBeInTheDocument();
  });
  
  it('debería llamar onClick cuando se hace click', async () => {
    const handleClick = vi.fn();
    render(<UserCard user={{ nombre: 'Juan', id: '1' }} onClick={handleClick} />);
    
    await userEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalled();
  });
});
```

---

## 6. Pull Request (PR)

### Crear un Pull Request

1. **Pushea tu rama:**
```bash
git push origin feature/tu-feature
```

2. **Abre un PR en GitHub:**
   - Ve a tu fork en GitHub
   - Haz click en "New Pull Request"
   - Selecciona `upstream:develop` como base
   - Selecciona tu rama como compare

3. **Completa el template:**

```markdown
## Descripción
Breve descripción de los cambios

## Tipo de cambio
- [ ] Nueva funcionalidad
- [ ] Bugfix
- [ ] Documentación
- [ ] Refactoring

## Cambios realizados
- Cambio 1
- Cambio 2

## Testing
- [ ] Tests unitarios agregados
- [ ] Tests backend pasando
- [ ] Tests frontend pasando
- [ ] Coverage mantenido/mejorado

## Checklist
- [ ] Seguí convenciones de código
- [ ] Actualicé documentación relacionada
- [ ] Sin console.log en código de producción
- [ ] ESLint pasando (npm run lint)
```

### Revisión de PR

- Espera feedback de los maintainers
- Responde a los comentarios
- Realiza cambios y pushea actualizaciones
- Un PR requiere al menos 1 aprobación

### Merging

Los PRs se mergean a `develop`. Periódicamente, `develop` se mergea a `main` para producción.

---

## 7. Verificación Antes de Pushear

### Checklist Pre-Push

```bash
# 1. Ejecutar linter
npm run lint

# 2. Ejecutar tests
npm test

# 3. Verificar tipos (frontend)
npm run build

# 4. Verificar que no hay console.log
grep -r "console\." src/ --include="*.ts" --include="*.tsx" --include="*.js"

# 5. Actualizar branch con cambios remotos
git pull upstream develop

# 6. Si hay conflictos, resolverlos
# Editar archivos en conflicto
git add .
git commit -m "Resolved merge conflicts"
```

### Script Rápido

```bash
#!/bin/bash
# guardar como pre-push.sh

cd backend
echo "Linting backend..."
npm run lint || exit 1

echo " Testing backend..."
npm test || exit 1

cd ../Frontend
echo "🧹 Linting frontend..."
npm run lint || exit 1

echo " Building frontend..."
npm run build || exit 1

echo " ¡Todo listo para pushear!"
```

---

## 8. Issues y Bugreports

### Reportar un Bug

1. Abre un Issue en GitHub
2. Completa el template:

```markdown
## Descripción
Descripción clara del bug

## Pasos para Reproducir
1. Paso 1
2. Paso 2
3. Paso 3

## Comportamiento Esperado
Qué debería pasar

## Comportamiento Actual
Qué está pasando

## Entorno
- SO: [Windows/Mac/Linux]
- Node: [versión]
- Browser: [Firefox/Chrome/Safari]

## Logs/Screenshots
[Pegar logs o screenshots relevantes]
```
