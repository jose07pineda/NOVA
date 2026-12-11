# NOVA — entrega de mejora visual y accesibilidad

## Incluido en esta entrega
- Enlace de salto al contenido principal para navegación por teclado.
- Foco visible y consistente en controles interactivos.
- Respeto de la preferencia del sistema para reducir movimiento.
- Ajustes de adaptación en pantallas pequeñas y anchas.
- Estados visuales más claros para controles deshabilitados y campos.
- Se conserva la estructura y funcionalidad existente del prototipo.

## Verificación
- `node --check src/app.js`: correcto.
- No se realizó una prueba de navegador real ni una prueba con usuarios en esta entrega.

## Límites importantes
Esta entrega no convierte el prototipo en un servicio de producción. No se añadieron backend, base de datos conectada, autenticación segura, almacenamiento remoto de videos ni permisos verificados en servidor. La cuenta y el panel local siguen siendo demostrativos. No publicar el panel del propietario como privado mientras no exista autenticación y autorización del lado servidor.

## Siguiente etapa recomendada
1. Acordar el modelo de contenido y derechos de publicación.
2. Definir API y base de datos persistente.
3. Implementar autenticación y roles en servidor.
4. Implementar almacenamiento y procesamiento de video.
5. Probar integración, seguridad, accesibilidad y dispositivos reales.


## Límite de carga de video
La selección de archivos de video tiene un límite de 500 MB por archivo para videos y episodios. En esta versión de demostración, el archivo no se sube a un servidor ni queda guardado de forma persistente; su reproducción depende de la sesión actual del navegador. Un límite de 500 MB no garantiza que todos los navegadores o equipos puedan manejar archivos de ese tamaño.
