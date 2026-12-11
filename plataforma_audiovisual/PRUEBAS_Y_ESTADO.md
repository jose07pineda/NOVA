# Pruebas y estado de la entrega

## Verificaciones realizadas en esta entrega

- Sintaxis de `src/app.js` comprobada con `node --check`.
- Sintaxis de `src/data.js` comprobada con `node --check`.
- Servidor HTTP local de Python respondió correctamente con HTTP 200 para la página principal.
- Prueba DOM automatizada en Chromium (DOM y datos de demostración) para:
  - render de catálogo, tendencias y series;
  - apertura de ficha de serie;
  - cambio entre temporadas y render de episodios;
  - añadir una calificación de usuario;
  - guardar un título en Mi lista;
  - búsqueda del catálogo;
  - alta de una serie desde el panel;
  - alta de episodio vinculado a la serie.

La ejecución del navegador de pruebas se hizo con un DOM de prueba y un almacenamiento simulado, porque el entorno de ejecución bloquea por política el acceso del navegador automatizado a archivos/orígenes locales. No equivale a una prueba de despliegue en hosting real.

## Pendiente antes de producción

- Pruebas de integración con backend y base de datos reales.
- Seguridad de autenticación, sesiones, autorización y carga de archivos.
- Persistencia remota y pruebas con varios usuarios/dispositivos.
- Transcodificación, HLS, CDN y pruebas de rendimiento de video.
- Pruebas de accesibilidad y compatibilidad en dispositivos físicos.


## Ampliación: Internautas, cuentas y propietario

- Se agregó una sección pública **Internautas** para consultar el catálogo sin autenticarse.
- Se agregó interfaz local de registro e inicio de sesión para usuarios; los usuarios pueden guardar favoritos y emitir valoraciones.
- El primer acceso al panel permite configurar la cuenta del propietario; las siguientes entradas requieren esas credenciales.
- El propietario puede crear, modificar y eliminar cualquier película, serie o video, además de modificar y eliminar episodios.
- El selector de series para agregar episodios se reconstruye desde el catálogo actual, por lo que incorpora las series nuevas.
- Las modificaciones y eliminaciones del catálogo inicial se conservan localmente mediante sobrescrituras y una lista de elementos ocultos.

**Límite de seguridad:** estas credenciales y permisos son solo una demostración frontend almacenada en el navegador. Un visitante con conocimientos técnicos puede manipular localStorage o el código. No publicar el panel como sistema seguro hasta implementar sesiones y autorización en backend; el propietario debe asignarse en la base de datos mediante un proceso de configuración controlado.


## Banner principal dinámico (2026-11-25)
- El banner muestra hasta tres series ordenadas por calificación promedio, de mayor a menor.
- Cambia automáticamente cada 7 segundos y permite navegar con anterior/siguiente.
- Los botones Ver ahora y Más información actúan sobre la serie visible.
- La lista se vuelve a calcular al renderizar el catálogo tras cambios de contenido o calificaciones.
- Validación ejecutada: `node --check src/app.js` sin errores.


## Límite de carga de video
La selección de archivos de video tiene un límite de 500 MB por archivo para videos y episodios. En esta versión de demostración, el archivo no se sube a un servidor ni queda guardado de forma persistente; su reproducción depende de la sesión actual del navegador. Un límite de 500 MB no garantiza que todos los navegadores o equipos puedan manejar archivos de ese tamaño.
