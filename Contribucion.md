# Guia de constribucion para desarrolladores

Este archivo permitira ver alguna de las cosas que se pueden constribuir a futuro para el proyecto, por lo que se deja algunos puntos importantes.

Para la constribucion de este proyecto se pueden aceptar:

- Correcciones de bugs/errores.
- Una mejora para la seguridad ejemplo:
    - Ya sea en validacion de datos de entrada.
    - Proteccion de archivos al momento de subirlas.
    - Monitoreo y registros de eventos de seguridad.
    - Autenticacion basada en tokens con una verificacion obligatoria.
- Nuevas funcionalidades para las APIS:
    - Al momento de hacer una nueva funcionalidad en las APIS se tiene que documentar con swagger.
- Mejora del codigo ya existente si se quiere cambiar algo.
    - Si se cambia algo en el codigo existente se tendria que testear si llega a funcionar como:
        - Pruebas unitarias y integracion.
- No subir archivos .env al repositorio.

## Requisitos para el proyecto

- npm
- Node.js
- Tener experiencia con Express.js
- acceso de supabase
- Proyecto firebase configurado

## Documentacion para el proyecto
 
- Si se agrega un endpoint, se necesita actualizar el swagger.
- Mantener la documentacion actualizada/sincronizada con el codigo.

## Restricciones para el proyecto

- No se debe modificar el despliegue del proyecto.
- No romper la compatibilidad con clientes existentes.
