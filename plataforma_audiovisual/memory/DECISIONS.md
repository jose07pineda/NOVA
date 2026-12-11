# Registro de decisiones del proyecto

Usa este archivo como registro auditable. No marques una opción como aprobada hasta que el usuario la confirme o exista una decisión explícita en el repositorio.

## Decisiones confirmadas

| ID | Decisión | Estado | Fecha | Evidencia / notas |
|---|---|---|---|---|
| D-000 | La visión de producto y el alcance inicial se basan en el plan de trabajo audiovisual compartido. | Confirmada como documento base | 2026-11-23 | Plan de trabajo, versión 1.0. |

## Decisiones pendientes

| ID | Tema | Opciones / recomendación provisional | Impacto |
|---|---|---|---|
| P-001 | Nombre e identidad visual | Por definir. | Marca, dominio y sistema visual. |
| P-002 | Quién puede publicar | Solo administradores / administradores + creadores autorizados / usuarios. Recomendación MVP: administradores y, si se necesita, creadores aprobados. | Roles, permisos, moderación y cargas. |
| P-003 | Plataforma inicial | Web responsive / web + móvil / móvil. El plan prioriza plataforma web. | Arquitectura, coste y cronograma. |
| P-004 | Escala de calificación | 1–5 estrellas / 1–10. Recomendación del plan: 1–5 para MVP. | UX, validación, datos y tendencias. |
| P-005 | Modelo de acceso | Gratis / suscripción / publicidad / mixto. | Pagos, derechos, infraestructura y modelo comercial. |
| P-006 | Stack final | React o Next.js; Express o NestJS; PostgreSQL; S3 compatible; FFmpeg; HLS/CDN. No seleccionar sin revisar repositorio, equipo y presupuesto. | Toda la arquitectura. |
| P-007 | Fórmula de tendencias | Señales recientes: vistas válidas, tiempo visto, valoraciones, favoritos y recencia. Ventana de 7 días es un ejemplo, no una decisión. | Ranking y analítica. |
| P-008 | Gestión de derechos | Definir registro de licencias/autorizaciones, territorio y vigencia según catálogo. | Cumplimiento y publicación. |
| P-009 | Privacidad, edad mínima y moderación | Reglas pendientes de análisis y validación legal. | Registro, comentarios y acceso a contenido. |
| P-010 | Infraestructura y presupuesto | Proveedor de hosting, almacenamiento, transcodificación y CDN por definir. | Costos y disponibilidad. |

## Plantilla para nuevas decisiones

```md
### D-XXX — Título de la decisión
- Estado: Propuesta / Aprobada / Rechazada / Sustituida
- Fecha:
- Contexto:
- Opciones consideradas:
- Decisión:
- Razones:
- Consecuencias técnicas/producto:
- Responsable o fuente de aprobación:
```

## Regla de actualización

Cuando una decisión pendiente se resuelva, conserva el registro histórico, cambia su estado y crea una nueva entrada D-XXX con la decisión aprobada. No borres el contexto anterior.
