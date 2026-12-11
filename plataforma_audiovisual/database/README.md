# Base de datos PostgreSQL

`schema.sql` contiene una propuesta inicial del modelo relacional de NOVA y debe ejecutarse una sola vez en una base de datos PostgreSQL vacía.

El modelo contempla usuarios y roles, contenidos, temporadas, episodios, archivos multimedia, colecciones, categorías, calificaciones, comentarios, reproducciones, favoritos/lista personal y progreso de visualización.

**Importante:** el frontend actual no se conecta a este esquema. Antes de producción se debe crear la API y añadir validaciones de negocio en el backend (por ejemplo, comprobar que cada temporada pertenezca a un contenido cuyo tipo sea `series`).
