# Hoja de ruta — MVP de la plataforma audiovisual

El plan original estima diez semanas para un equipo pequeño. Es una referencia inicial, no una garantía de duración.

| Semana | Etapa | Actividades | Entregable / hito |
|---|---|---|---|
| 1 | Análisis | Requisitos, roles, reglas de negocio, alcance y prioridades. | Documento de requisitos y alcance aprobado. |
| 2 | Diseño UX/UI | Mapa de navegación, wireframes, prototipo y diseño adaptable. | Prototipo navegable y guía visual aprobados. |
| 3 | Datos y arquitectura | Modelo entidad-relación, API, repositorios y ambientes. | Modelo de datos y arquitectura validados. |
| 4–5 | Frontend | Inicio, catálogo, fichas, búsqueda, perfil y panel visual. | Interfaz conectada a datos de prueba. |
| 6 | Backend | Usuarios, autenticación, permisos, catálogo y administración. | API y operaciones principales. |
| 7 | Video | Carga, almacenamiento, procesamiento y reproducción. | Flujo completo de publicación/reproducción. |
| 8 | Descubrimiento/social | Tendencias, colecciones, calificaciones y comentarios. | Módulos de descubrimiento y valoración. |
| 9 | Pruebas | Funcionalidad, seguridad básica, rendimiento y correcciones. | Informe de pruebas y correcciones. |
| 10 | Implementación | Despliegue, configuración, documentación y capacitación. | Primera versión publicada. |

## Hitos de control

- Final semana 2: aprobar navegación y prototipo antes de desarrollar todas las pantallas.
- Final semana 3: validar datos y reglas de agrupación.
- Final semana 7: subir y reproducir un video autorizado de principio a fin.
- Final semana 9: cerrar errores críticos y verificar criterios de aceptación.

## Criterios de aceptación del MVP

- El administrador inicia sesión y publica contenido autorizado con metadatos y portada; las operaciones administrativas están protegidas por roles.
- Inicio muestra destacado, tendencias y catálogo; búsqueda y filtros localizan contenido.
- Las series muestran temporadas y episodios en orden; las colecciones agrupan contenido relacionado.
- El contenido publicado se reproduce en navegador compatible y conserva progreso del usuario.
- Usuarios registrados califican y consultan promedio y número de votos.
- La plataforma funciona en computador y teléfono y registra errores relevantes.

## Reglas para adaptar la hoja de ruta

- Reestima al conocer el repositorio, tamaño del equipo, proveedor de video y alcance real.
- No comiences transcodificación/HLS avanzada sin un caso vertical probado y costes entendidos.
- Mantén fuera del MVP pagos, apps nativas y recomendaciones avanzadas, salvo aprobación.
