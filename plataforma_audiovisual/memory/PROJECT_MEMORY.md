# Memoria del proyecto — Plataforma audiovisual

> Esta memoria resume el plan de trabajo que compartió el usuario. No sustituye el repositorio ni implica que las propuestas técnicas estén aprobadas.

## Identidad y visión

- **Producto:** plataforma web audiovisual; nombre definitivo por definir.
- **Propósito:** permitir descubrir, consultar y reproducir videos, películas y series.
- **Propuesta central:** cada producción tiene portada y ficha; las series reúnen sus temporadas y episodios; las colecciones agrupan contenidos vinculados por saga, universo o temática; las fichas muestran calificación de los internautas.
- **Documento de referencia:** “Plan de trabajo para el diseño y desarrollo de una plataforma audiovisual”, versión 1.0, fecha 23 de noviembre de 2026, 10 páginas.

## Público y roles

| Rol | Capacidades previstas |
|---|---|
| Visitante | Explorar catálogo, fichas, tendencias y calificaciones públicas. |
| Usuario registrado | Reproducir, guardar favoritos, continuar viendo y calificar/comentar. |
| Editor/creador autorizado | Rol opcional; cargar y administrar producciones asignadas si se habilita. |
| Administrador | Gestionar usuarios, publicaciones, colecciones, categorías, moderación y estadísticas. |

La política exacta de quién puede subir contenido aún está pendiente.

## Alcance del MVP

1. Página principal: contenido destacado, tendencias, series populares, mejor calificados, videos recientes y recomendaciones básicas.
2. Catálogo y búsqueda: películas, series y videos; filtros por género, tipo, fecha y popularidad.
3. Ficha de contenido: portada, título, descripción, género, año, duración cuando aplique, promedio y cantidad de valoraciones, reproducción y elementos relacionados.
4. Series y colecciones: serie → temporadas → episodios ordenados; colecciones temáticas/sagas.
5. Reproductor: reproducción en línea, pausa, volumen, pantalla completa, progreso y continuar viendo.
6. Usuarios: registro, inicio/cierre de sesión, perfil básico y recuperación de acceso.
7. Calificaciones: una valoración por usuario y contenido, promedio y número de votos; comentarios opcionales moderables.
8. Administración: panel protegido para publicar, editar, organizar, desactivar contenido y moderar comentarios.

## Experiencia y pantallas

### Inicio

Orden propuesto: barra superior fija (logotipo, Inicio, Series, Películas, Categorías, buscador, perfil); banner panorámico destacado con título/resumen/calificación/acción; tendencias; series populares; mejor calificadas; novedades; continuar viendo y Mi lista para usuarios registrados.

### Ficha de película o video

Portada, título, descripción, género, año, duración cuando aplique, promedio, cantidad de valoraciones, reproducción y contenidos similares/relacionados.

### Ficha de serie

Portada de la serie, información general, selector de temporadas y episodios con miniatura, título, número, duración y descripción breve. Cada episodio puede tener miniatura individual.

### Navegación

Inicio, Catálogo, Detalle, Reproductor, Mi perfil y Panel administrativo.

## Reglas de negocio confirmadas por el plan

- Una serie tiene una o varias temporadas (1:N).
- Una temporada contiene muchos episodios (1:N); los episodios conservan su número/orden.
- Una colección puede incluir muchos contenidos y un contenido puede estar en varias colecciones (N:M).
- Un contenido puede tener varias categorías y una categoría puede clasificar varios contenidos (N:M).
- Los vínculos de trama/saga/universo se administran editorialmente; no se deben inferir ni crear agrupaciones automáticas incorrectas.
- La calificación repetida de un usuario debe actualizar su voto anterior, no crear duplicados.
- Los comentarios son opcionales y están sujetos a moderación.
- El promedio debe presentarse junto con el número de valoraciones.

## Tendencias

La lista debe medir popularidad reciente, no solo reproducciones históricas. Señales sugeridas: reproducciones válidas, tiempo de reproducción, calificaciones, favoritos/actividad si están habilitados y recencia. El documento menciona una ventana de siete días solo como ejemplo. La fórmula exacta y los pesos deben definirse y probarse con datos reales; incluir controles contra bots, duplicados y manipulación.

## Modelo de datos inicial propuesto

Entidades que aparecen en el plan:

- `usuarios`: id, nombre, correo, contraseña_hash, rol, estado, fecha_creacion.
- `contenidos`: id, tipo, titulo, descripcion, portada_url, fecha_lanzamiento, estado, creador_id.
- `temporadas`: id, serie_id, numero, titulo, descripcion.
- `episodios`: id, temporada_id, numero, titulo, descripcion, miniatura_url, archivo_video_id, duracion.
- `archivos_video`: id, referencia a contenido o episodio, ruta_almacenamiento, formato, duracion, estado_procesamiento.
- `colecciones`: id, nombre, descripcion, portada_url, tipo.
- `coleccion_contenidos`: coleccion_id, contenido_id, orden.
- `categorias`: id, nombre, descripcion.
- `contenido_categoria`: contenido_id, categoria_id.
- `calificaciones`: id, usuario_id, contenido_id, puntuacion, fecha.
- `comentarios`: id, usuario_id, contenido_id, texto, estado, fecha.
- `reproducciones`: usuario_id, referencia a contenido o episodio, inicio, segundos_vistos, fecha.
- `progreso_usuario`: usuario_id, referencia a contenido o episodio, posicion_segundos, actualizado_en.

### Precauciones de modelado

- El plan es una propuesta inicial; debe convertirse en un diagrama entidad-relación antes de migraciones.
- Define claramente si `contenidos` representa películas, videos independientes y series; no dupliques metadatos sin motivo.
- Evita referencias polimórficas sin integridad (por ejemplo, dos FKs opcionales sin restricción). Para archivos, reproducciones y progreso, decide una estrategia clara para apuntar a una película/video o a un episodio.
- Añade restricciones únicas para números de temporada/episodio, votos por usuario-contenido y pertenencia a colecciones/categorías.
- Usa claves primarias y foráneas; define borrado lógico/físico según retención e integridad.

## Arquitectura técnica recomendada (no aprobada)

| Capa | Alternativas del plan | Responsabilidad |
|---|---|---|
| Frontend | React o Next.js, HTML5, CSS3, JavaScript/TypeScript | Pantallas, navegación, catálogo, reproductor y panel. |
| Backend/API | Node.js con Express o NestJS | Autenticación, permisos, catálogo, calificaciones, tendencias y administración. |
| Base de datos | PostgreSQL | Usuarios, relaciones, metadatos, progreso y actividad. |
| Archivos | Almacenamiento de objetos compatible con S3 | Videos, portadas, miniaturas y subtítulos. |
| Procesamiento | FFmpeg o servicio administrado | Variantes, miniaturas y formatos de reproducción. |
| Entrega | HLS y CDN | Distribución adaptativa del video. |

El agente debe revisar el stack existente, presupuesto y capacidades del equipo antes de seleccionar una alternativa.

## Flujo de publicación de video

1. Editor registra título, descripción, tipo, categorías y portada.
2. Archivo se carga a almacenamiento especializado mediante proceso seguro.
3. Backend registra archivo y crea tarea de procesamiento.
4. Procesador valida y genera formatos/miniaturas.
5. Publicar solo cuando el procesamiento termina y las validaciones se cumplen.
6. Reproductor consume el manifiesto desde almacenamiento/CDN con autorización si aplica.

Los videos no se almacenan como blobs en PostgreSQL; la base conserva metadatos y referencias.

## Restricciones y riesgos

- Solo contenido propio o con autorización de distribución.
- Controlar tamaño, formato y duración de cargas.
- Procesar videos en segundo plano.
- Proteger contenido no público con autorización/URLs firmadas.
- Respaldos y monitoreo de almacenamiento, ancho de banda y errores.
- Costos importantes: almacenamiento, transcodificación y CDN; medir minutos vistos, catálogo, calidad y crecimiento.
- Riesgos: derechos de contenido, archivos pesados/incompatibles, manipulación de rankings/votos, crecimiento de costos y acceso indebido al panel.

## Elementos que NO están definidos

Nombre y marca; quién puede publicar; web solamente o apps; escala de valoración definitiva; modelo de acceso/monetización; reglas de privacidad y edad mínima; presupuesto de infraestructura; stack final; fórmula de tendencias; proveedores de almacenamiento/CDN.

## Fuera del MVP (posibles versiones posteriores)

Perfiles infantiles y controles parentales, pistas de audio/subtítulos avanzados, listas compartidas, recomendaciones personalizadas, apps móviles/TV, suscripciones/pagos, analítica avanzada y monetización.
