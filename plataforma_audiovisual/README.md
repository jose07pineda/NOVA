# NOVA — Plataforma audiovisual (MVP visual)

NOVA es una primera versión web navegable basada en el plan de trabajo compartido. Está construida con HTML5, CSS3 y JavaScript vanilla, sin dependencias ni proceso de compilación.

## Inicio rápido en Windows

1. Descomprime la carpeta `plataforma_audiovisual`.
2. Haz doble clic en `INICIAR_NOVA.bat`.
3. Se abrirá el navegador en `http://localhost:8000`.

El iniciador requiere Python 3 instalado. Como alternativa, abre una terminal dentro de la carpeta y ejecuta:

```bash
python -m http.server 8000
```

Después visita `http://localhost:8000`.

También puedes abrir `index.html` directamente, pero se recomienda usar el servidor local para evitar restricciones de almacenamiento del navegador.

## Funcionalidades incluidas

- Inicio con banner destacado, tendencias de demostración, series, estrenos y mejor valorados.
- Catálogo con búsqueda, filtros por tipo y género, y ordenamiento.
- Fichas de películas, videos y series.
- Organización de series por temporadas y episodios.
- Colecciones temáticas con contenidos vinculados.
- Sección **Internautas**: cualquier visitante puede explorar el catálogo público, abrir fichas y consultar series, temporadas y episodios sin iniciar sesión.
- Interfaz de cuenta: registro e inicio de sesión local para usuarios; la cuenta permite guardar favoritos y calificar.
- Lista personal y calificaciones de 1 a 5 estrellas guardadas en el navegador.
- Panel privado de propietario: en el primer acceso se configura un correo y contraseña elegidos por el dueño; solo esa sesión muestra el panel administrativo.
- Gestión completa del catálogo: crear, editar y eliminar películas, series y videos; editar o eliminar episodios.
- Selector de episodios alimentado dinámicamente con los nombres de las series que se hayan agregado al catálogo.
- Portadas locales incluidas: el diseño no depende de servicios externos de imágenes.
- Diseño adaptable a computador, tableta y celular.
- Configuración del agente de desarrollo en `AGENTS.md`, `memory/` y `.agents/skills/` (11 skills especializadas).
- Esquema inicial PostgreSQL en `database/schema.sql`, aún no conectado al frontend.
- Los metadatos añadidos desde el panel se guardan en el almacenamiento local del navegador.

## Datos de demostración

El catálogo inicial, nombres, descripciones, cifras de popularidad y calificaciones son ficticios y sirven para probar la interfaz. Las tendencias iniciales se ordenan por reproducciones de muestra; no son métricas reales ni una fórmula de tendencias productiva.

## Límites de esta entrega

Esta es una **versión MVP frontend para ejecutar y probar localmente**, no un servicio de streaming multiusuario listo para publicar en internet. No incluye todavía:

- Backend/API ni base de datos PostgreSQL/MySQL.
- Autenticación multiusuario segura en servidor ni permisos de producción. Las cuentas y el acceso de propietario son una simulación local del navegador; no protegen un sitio publicado en internet.
- Almacenamiento de video remoto o compartido entre usuarios.
- Procesamiento de video con FFmpeg, streaming adaptativo HLS ni CDN.
- Moderación, analítica de producción o prevención robusta de fraude en votos.
- Persistencia remota de calificaciones o listas entre dispositivos.

Los archivos de video seleccionados en el panel se reproducen en la sesión actual y no se suben a un servidor. Los metadatos, las modificaciones del catálogo de muestra, favoritos, cuentas de demostración y valoraciones se guardan localmente en el navegador. Si se limpia el almacenamiento del navegador, esos datos locales se pierden.

## Para convertirlo en producción

La siguiente fase técnica es implementar una API, autenticación y autorización real por roles (visitante, usuario y propietario administrador), PostgreSQL, almacenamiento de objetos compatible con S3, tareas de procesamiento de video, HLS/CDN, registro de actividad y pruebas de carga/seguridad. El propietario real debe crearse mediante un flujo seguro de bootstrap en el backend; nunca debe confiarse en un rol guardado únicamente en localStorage. Antes de elegir proveedor y desplegar, se deben definir presupuesto, reglas de publicación, derechos audiovisuales y políticas de privacidad.

## Estructura

```text
plataforma_audiovisual/
├── index.html
├── INICIAR_NOVA.bat
├── README.md
├── AGENTS.md
├── PROMPT_INICIAL.md
├── AGENT_README.md
├── memory/               # Memoria y hoja de ruta del agente
├── .agents/skills/       # 11 skills especializadas
├── database/             # Esquema PostgreSQL propuesto
├── assets/
│   └── posters/          # Portadas locales de demostración
└── src/
    ├── app.js
    ├── data.js
    └── styles.css
```

## Derechos de contenido

Publica únicamente material audiovisual propio o para el que tengas autorización de distribución. El contenido de muestra incluido es ficticio.


## Ventana privada del propietario

- También puedes abrir el archivo **ABRIR_PANEL_PROPIETARIO.html** y pulsar «Abrir panel privado». Se abrirá una ventana independiente sin solicitar cuenta ni contraseña.
- Desde la ventana principal también puedes usar **Ctrl + Alt + P** para abrir ese panel.
- El panel permite publicar películas, series y videos; agregar episodios; consultar el resumen; editar y eliminar publicaciones.
- La navegación pública no muestra un acceso de administrador y los visitantes solo pueden explorar y visualizar el catálogo.
- La barra lateral tiene desplazamiento vertical cuando sus opciones no caben en pantalla.

**Aviso importante:** este acceso sin contraseña es una separación de interfaz para el prototipo local, no una protección de seguridad. Si el sitio se publica en internet, cualquier persona que conozca la dirección `#propietario` podría abrir el panel. Para proteger contenido y permisos de verdad, se debe implementar autenticación y autorización en el servidor.


## Entrega de mejora visual
Consulta `MEJORAS_Y_LIMITES.md` para los cambios de accesibilidad, las verificaciones y los límites pendientes antes de producción.


## Límite de carga de video
La selección de archivos de video tiene un límite de 500 MB por archivo para videos y episodios. En esta versión de demostración, el archivo no se sube a un servidor ni queda guardado de forma persistente; su reproducción depende de la sesión actual del navegador. Un límite de 500 MB no garantiza que todos los navegadores o equipos puedan manejar archivos de ese tamaño.

## Organización de archivos subidos

Se agregó `uploads/videos/` y `uploads/portadas/`, con una subcarpeta de plantilla para cada contenido. La estructura prevista es `uploads/videos/<id-del-contenido>/` y `uploads/portadas/<id-del-contenido>/`. En esta demo estática las subidas todavía no se escriben físicamente en esas carpetas; para ello se requiere un backend de almacenamiento.
