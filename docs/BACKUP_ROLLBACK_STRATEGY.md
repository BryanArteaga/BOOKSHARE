# Estrategia de Backup y Rollback - BOOKSHARE

## Descripcion General

Este documento define los procedimientos para respaldar y restaurar el proyecto BOOKSHARE, incluyendo base de datos, código fuente y configuración.

---

## 1. ESTRATEGIA DE BACKUP

### 1.1 Alcance de Backup

**Base de Datos:**
- Datos de usuarios (Supabase PostgreSQL)
- Historial de intercambios
- Mensajes y chats
- Calificaciones y comentarios
- Metadatos de libros

**Código Fuente:**
- Backend (Node.js/Express)
- Frontend (React/TypeScript)
- Configuración de CI/CD
- Archivos de configuración

**Infraestructura:**
- Variables de entorno
- Secrets y credenciales
- Archivos de configuración de Docker

### 1.2 Frecuencia de Backup

| Componente | Frecuencia | Retención |
|-----------|-----------|-----------|
| Base de Datos | Diaria (2:00 AM UTC) | 30 días |
| Código Fuente | Por commit (Git) | Infinito |
| Configuración | Semanal | 90 días |
| Logs | Diaria | 7 días |

### 1.3 Herramientas de Backup

**Base de Datos (Supabase):**
```bash
# Backup manual con pg_dump
pg_dump postgresql://user:password@db.supabase.co:5432/postgres > backup_$(date +%Y%m%d).sql

# Backup automatizado (Script)
#!/bin/bash
BACKUP_DIR="/backups/database"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
pg_dump postgresql://$DB_USER:$DB_PASSWORD@$DB_HOST:5432/postgres | \
  gzip > $BACKUP_DIR/backup_$TIMESTAMP.sql.gz
echo "Backup completado: backup_$TIMESTAMP.sql.gz"
```

**Código Fuente (Git):**
```bash
# Backup del repositorio completo
git clone --mirror https://github.com/BryanArteaga/BOOKSHARE bookshare.git

# Backup incremental
cd bookshare.git
git remote update

# Backup a almacenamiento externo
tar -czf bookshare_$(date +%Y%m%d).tar.gz bookshare.git
```

**Configuración:**
```bash
# Respaldar variables de entorno
cp .env .env.backup_$(date +%Y%m%d)
cp .env.production .env.production.backup_$(date +%Y%m%d)

# Respaldar configuración Docker
tar -czf docker_config_$(date +%Y%m%d).tar.gz docker-compose.yml Dockerfile*
```

### 1.4 Almacenamiento de Backups

**Ubicacion en la Nube:**
- Supabase Storage: Backups automáticos
---

## 2. ESTRATEGIA DE ROLLBACK

### 2.1 Niveles de Rollback

**Nivel 1: Rollback de Código (Git)**
- Aplicable para: Cambios de código, bugs en deploy
- Tiempo de recuperación: 5-15 minutos
- Procedimiento: Git revert / reset

**Nivel 2: Rollback de Base de Datos**
- Aplicable para: Errores en migración, datos corruptos
- Tiempo de recuperación: 15-30 minutos
- Procedimiento: Restore desde backup SQL

**Nivel 3: Rollback Completo**
- Aplicable para: Fallos críticos, compromiso de seguridad
- Tiempo de recuperación: 30-60 minutos
- Procedimiento: Restaurar toda la infraestructura

### 2.2 Rollback de Código

**Opción A: Git Revert (Mantiene historial)**
```bash
# Identificar el commit problemático
git log --oneline -n 10

# Revertir commit específico
git revert <commit-hash>

# Revertir últimos N commits
git revert HEAD~2..HEAD

# Push al repositorio
git push origin main

# Redeploy en GitHub Actions (automático)
# El workflow de CI/CD se ejecuta automáticamente
```

**Opción B: Git Reset (Limpia historial)**
```bash
# SOLO en casos críticos
# Resetear a commit específico (LOCAL)
git reset --hard <commit-hash>

# Resetear a commit específico (REMOTO)
git push origin main --force-with-lease

# ADVERTENCIA: Usar solo con coordinación del equipo
```

**Opción C: Branch Rollback (Más seguro)**
```bash
# Crear rama de rollback
git checkout -b rollback/<issue-number> <commit-hash>

# Push y crear Pull Request
git push origin rollback/<issue-number>

# Merge después de revisión
# Esto mantiene auditoria de cambios
```

### 2.3 Rollback de Base de Datos

**Procedimiento de Restauración:**
```bash
# 1. Verificar backups disponibles
ls -lah /backups/database/

# 2. Seleccionar backup a restaurar
BACKUP_FILE="/backups/database/backup_20260129_020000.sql.gz"

# 3. Crear conexión a la base de datos
# NOTA: Previamente hacer un backup del estado actual
pg_dump postgresql://$DB_USER:$DB_PASSWORD@$DB_HOST:5432/postgres | \
  gzip > /backups/database/backup_before_restore_$(date +%Y%m%d_%H%M%S).sql.gz

# 4. Descomprimir backup
gunzip -c $BACKUP_FILE > backup_restore.sql

# 5. Restaurar base de datos
psql postgresql://$DB_USER:$DB_PASSWORD@$DB_HOST:5432/postgres < backup_restore.sql

# 6. Verificar restauración
# - Conectarse a la BD y verificar datos
# - Validar integridad de relaciones
# - Comprobar índices y constraints

# 7. Notificar a usuarios
# - Comunicar downtime
# - Confirmar que servicios están activos
```

**Script Automatizado de Restauración:**
```bash
#!/bin/bash
# restore_database.sh

set -e

BACKUP_FILE=$1
DB_USER=$2
DB_HOST=$3
DB_PORT=5432

if [ -z "$BACKUP_FILE" ] || [ -z "$DB_USER" ] || [ -z "$DB_HOST" ]; then
  echo "Uso: ./restore_database.sh <backup_file> <db_user> <db_host>"
  exit 1
fi

echo "Iniciando restauración de base de datos..."
echo "Archivo: $BACKUP_FILE"

# Crear backup de seguridad
echo "Creando backup de seguridad actual..."
pg_dump postgresql://$DB_USER@$DB_HOST:$DB_PORT/postgres | \
  gzip > /backups/database/backup_safety_$(date +%Y%m%d_%H%M%S).sql.gz

# Descomprimir si es necesario
if [[ $BACKUP_FILE == *.gz ]]; then
  gunzip -c "$BACKUP_FILE" > /tmp/restore.sql
else
  cp "$BACKUP_FILE" /tmp/restore.sql
fi

# Restaurar
echo "Restaurando base de datos..."
psql postgresql://$DB_USER@$DB_HOST:$DB_PORT/postgres < /tmp/restore.sql

# Limpiar
rm /tmp/restore.sql

echo "Restauración completada exitosamente"
```

### 2.4 Rollback de Infraestructura

**Contenedores Docker:**
```bash
# Regresar a versión anterior de imagen Docker
docker pull myregistry/bookshare-backend:v1.2.3
docker stop bookshare-backend
docker rm bookshare-backend
docker run -d --name bookshare-backend myregistry/bookshare-backend:v1.2.3

# Con docker-compose
docker-compose down
# Editar docker-compose.yml para usar versión anterior
vim docker-compose.yml
docker-compose up -d
```

**Variables de Entorno:**
```bash
# Restaurar desde backup
cp .env.backup_20260129 .env

# Recargar servicios
docker-compose restart backend frontend

# Validar cambios
curl http://localhost:3000/api/health
```

---

## 3. PROCEDIMIENTOS DE RECUPERACION

### 3.1 Escenario: Bug en Deploy de Backend

**Tiempo de respuesta esperado: 10 minutos**

1. Detectar el problema
```bash
# Revisar logs
docker logs bookshare-backend -f

# Verificar endpoints
curl http://localhost:3000/api/health
```

2. Aplicar rollback de código
```bash
# Opción rápida: Revert del último commit
git revert HEAD --no-edit
git push origin main

# GitHub Actions ejecutará automáticamente
# el nuevo deploy con el código revertido
```

3. Monitorear el deploy
```bash
# Ver logs de GitHub Actions
# Ver estado del servicio
curl http://localhost:3000/api/health
```

4. Comunicación
```
Notificar al equipo del rollback en Slack/Teams
Documentar la razón del rollback en el repositorio
```

### 3.2 Escenario: Corrupción de Base de Datos

**Tiempo de respuesta esperado: 20 minutos**

1. Detener escrituras en la BD
```bash
# Actualizar la aplicación a modo read-only
# Modificar variables de entorno
DATABASE_MODE=readonly
docker-compose restart backend
```

2. Crear backup de emergencia
```bash
pg_dump postgresql://$DB_USER:$DB_PASSWORD@$DB_HOST:5432/postgres | \
  gzip > /backups/database/emergency_backup_$(date +%Y%m%d_%H%M%S).sql.gz
```

3. Identificar último backup válido
```bash
ls -lh /backups/database/ | grep -E "backup_[0-9]{8}"
# Seleccionar el backup anterior al problema
```

4. Restaurar base de datos
```bash
./scripts/restore_database.sh \
  /backups/database/backup_20260129_020000.sql.gz \
  postgres \
  db.supabase.co
```

5. Validar restauración
```bash
# Conectarse a la BD
psql postgresql://postgres@db.supabase.co/postgres

# Verificar datos críticos
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM libros;
SELECT COUNT(*) FROM intercambios;
```

6. Restaurar operación normal
```bash
# Remover modo read-only
unset DATABASE_MODE
docker-compose restart backend

# Validar que la aplicación funciona
curl http://localhost:3000/api/usuarios/profile
```

### 3.3 Escenario: Compromiso de Seguridad

**Tiempo de respuesta esperado: 30 minutos**

1. Contención inmediata
```bash
# Detener todos los servicios
docker-compose down

# Aislar la infraestructura
# (No aceptar nuevas conexiones)
```

2. Análisis forense
```bash
# Guardar logs para investigación
tar -czf logs_forensics_$(date +%Y%m%d_%H%M%S).tar.gz \
  $(docker inspect --format='{{.LogPath}}' bookshare-backend) \
  /var/log/nginx/ \
  /var/log/auth.log
```

3. Rotación de credenciales
```bash
# Cambiar todas las credenciales:
# - Claves API
# - Contraseñas de BD
# - Tokens de autenticación
# - Claves SSH

# Guardar en gestor de secretos (AWS Secrets Manager)
aws secretsmanager update-secret \
  --secret-id bookshare/database/password \
  --secret-string "$NEW_PASSWORD"
```

4. Rollback a versión conocida segura
```bash
# Usar versión anterior de código confirmada como segura
git checkout v1.2.1
docker build -t bookshare-backend:v1.2.1 -f backend/Dockerfile ./backend
docker run -d --name bookshare-backend bookshare-backend:v1.2.1
```

5. Restauración de base de datos
```bash
# Usar backup anterior a la fecha de compromiso
./scripts/restore_database.sh \
  /backups/database/backup_20260128_020000.sql.gz \
  postgres \
  db.supabase.co
```

6. Verificación de integridad
```bash
# Ejecutar suite de seguridad
npm audit
npm run security-check

# Validar firmas de código
git verify-commit -v HEAD
```

---

## 4. TESTING Y VALIDACION

### 4.1 Plan de Testing de Backups

**Mensual:**
```bash
# Restaurar backup a entorno de staging
# Validar que todos los datos se restauran correctamente
# Verificar integridad de relaciones
# Ejecutar suite de tests

./scripts/test_restore.sh staging backup_20260101.sql.gz
```

**Código de Validación:**
```bash
#!/bin/bash
# test_restore.sh

ENVIRONMENT=$1
BACKUP_FILE=$2

# Restaurar en staging
./scripts/restore_database.sh "$BACKUP_FILE" postgres staging-host

# Ejecutar tests
cd backend && npm test
cd ../Frontend && npm test

# Validar datos críticos
psql postgresql://user@staging-host/postgres -c \
  "SELECT COUNT(*) as users FROM users"
psql postgresql://user@staging-host/postgres -c \
  "SELECT COUNT(*) as books FROM libros"

echo "Validación completada"
```

### 4.2 Documentación de Validacion Post-Restauracion

Después de cualquier restauración, verificar:

1. Conectividad de Base de Datos
```bash
psql postgresql://user@host/postgres -c "SELECT version();"
```

2. Integridad de Datos
```bash
psql postgresql://user@host/postgres << EOF
SELECT COUNT(*) as total_users FROM users;
SELECT COUNT(*) as total_books FROM libros;
SELECT COUNT(*) as total_exchanges FROM intercambios;
EOF
```

3. Funcionalidad de API
```bash
curl http://localhost:3000/api/health
curl http://localhost:3000/api/usuarios
curl http://localhost:3000/api/libros
```

4. Tests Automatizados
```bash
npm run test
npm run test:coverage
```

---

## 5. DOCUMENTACION DE CAMBIOS

### 5.1 Log de Rollbacks Realizados

```markdown
## Rollback Log

### 2026-01-29 - Rollback de Backend
- Motivo: Error en nueva función de calificaciones
- Commit Revertido: abc123def456
- Duración del Downtime: 8 minutos
- Estado Final: Servicio restaurado correctamente
- Acciones Post-Rollback: Revisión de código, fixing de bug

### 2026-01-28 - Restauración de BD
- Motivo: Datos corruptos en tabla de mensajes
- Backup Restaurado: backup_20260128_020000.sql.gz
- Duración del Downtime: 18 minutos
- Datos Perdidos: Últimos 2 horas de mensajes
- Acciones Post-Rollback: Validación de integridad, comunicación a usuarios
```

### 5.2 Lecciones Aprendidas

Después de cada incidente, documentar:
- Qué salió mal
- Por qué pasó
- Cómo se detectó
- Cómo se resolvió
- Cómo prevenirlo en el futuro

---

## 6. RECURSOS Y CONTACTOS

### 6.1 Herramientas Necesarias

- PostgreSQL client (psql)
- Docker y Docker Compose
- Git
- Gestor de secretos

### 6.2 Documentación Relacionada

- [README.md](../README.md) - Guía general del proyecto
