# Brief de Producto — BOOKSHARE

> Documento de producto: problema, hipótesis y estrategia de MVP.
> La implementación técnica está en [`README.md`](../README.md) y [`API_DOCUMENTATION.md`](./API_DOCUMENTATION.md).

## Problema

Los estudiantes universitarios adquieren libros de texto costosos que generalmente se utilizan
durante un solo semestre académico. Concluido el período, esos libros permanecen sin uso,
representando una inversión económica ineficiente.

Las alternativas actuales tienen limitaciones claras:

- **Plataformas genéricas** (Facebook Marketplace): sin verificación académica.
- **Préstamos informales entre compañeros**: lentos e imprecisos.
- **Descargas de fuentes no verificadas**: riesgo de archivos maliciosos.

## Audiencia objetivo

Estudiantes activos de la ULEAM que requieren libros especializados para sus carreras pero
disponen de recursos económicos limitados para adquirirlos.

## Hipótesis de valor

Los estudiantes de la ULEAM usarán una plataforma para intercambiar libros físicos porque
les permite ahorrar dinero significativamente y reduce el tiempo de búsqueda de días
(consultas en grupos de WhatsApp y contacto directo con compañeros) a minutos, a través de
una interfaz centralizada y verificada.

## Estrategia de MVP

### Propuesta

Una plataforma que permita a los estudiantes visualizar libros disponibles, publicar los suyos
y completar solicitudes de intercambio. Este enfoque valida la demanda antes de invertir
recursos en sistemas complejos de chat y acuerdos de préstamo.

### Validación inicial

El MVP resuelve el caso de uso más crítico: un estudiante publica un libro disponible, otro
lo busca, lo encuentra en la plataforma y se conecta con él para coordinar el intercambio.

### Criterio de pivote

Si después de dos meses de operación menos del 15% de los usuarios activos completa una
solicitud de intercambio exitosa, se evalúa pivotar el sistema de conexión entre estudiantes,
simplificar el proceso de acuerdo o explorar modelos alternativos de interacción.

### Muestra de validación

El MVP se valida con usuarios de distintas carreras y facultades de la ULEAM, con el fin de
obtener una validación multidisciplinaria de la hipótesis. *(Los datos de los participantes
se mantienen fuera del repositorio por privacidad.)*

## Requisitos funcionales

- **Registro de usuarios con perfil estudiantil**: autenticación con información personal y académica.
- **Publicación de libros**: título, autor, materia, estado de conservación, descripción y fotografía.
- **Búsqueda de libros**: filtros por título, autor y materia.
- **Solicitudes de intercambio o préstamo**: entre usuarios de la plataforma.
- **Calificación y comentarios**: retroalimentación sobre intercambios completados.
- **Chat entre usuarios**: comunicación para coordinar entregas y acuerdos.
- **Notificaciones push**: avisos de solicitudes, mensajes y eventos relevantes.
