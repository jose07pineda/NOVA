# Kit del agente IA — Plataforma audiovisual

Este paquete contiene una configuración inicial para que un agente de programación trabaje de forma consistente en el proyecto audiovisual.

## Contenido

- `AGENTS.md`: instrucciones generales y reglas de trabajo del agente.
- `memory/PROJECT_MEMORY.md`: memoria estable del producto basada en el plan compartido.
- `memory/DECISIONS.md`: registro de decisiones confirmadas y pendientes.
- `memory/ROADMAP.md`: etapas y entregables del MVP.
- `memory/PROGRESS.md`: bitácora inicial para registrar avances reales.
- `.agents/skills/*/SKILL.md`: skills especializadas que el agente debe consultar según la tarea.
- `PROMPT_INICIAL.md`: prompt corto para activar el agente en una conversación nueva.

## Cómo instalarlo

1. Descomprime el ZIP en la carpeta raíz del repositorio de la plataforma.
2. Comprueba que `AGENTS.md` quede en la raíz y que la carpeta `.agents/skills/` no quede anidada accidentalmente dentro de otra carpeta.
3. Mantén los archivos `memory/` versionados en el repositorio si no contienen secretos ni datos personales.
4. Abre el repositorio con tu agente de IA. Indícale que lea `AGENTS.md`, la memoria y la skill pertinente antes de trabajar.
5. En cada sesión, proporciona una tarea concreta y pide que inspeccione el estado real del repositorio antes de modificarlo.

## Compatibilidad

La estructura usa instrucciones Markdown y skills con formato `SKILL.md`, pensada para ser portable y fácil de adaptar. La detección automática de `AGENTS.md` y `.agents/skills/` depende de la herramienta de IA. En otra herramienta, copia el contenido de `AGENTS.md` a sus instrucciones de proyecto y registra la carpeta de skills en su mecanismo equivalente.

## Importante

El documento de trabajo propone React/Next.js, Node.js con Express o NestJS, PostgreSQL, almacenamiento tipo S3, FFmpeg, HLS y CDN. Son recomendaciones del plan, no elecciones aprobadas. El agente debe inspeccionar el repositorio y registrar la decisión final antes de iniciar una migración o crear una arquitectura paralela.

El paquete es una configuración de agente y documentación de proyecto; no contiene el código de la plataforma ni credenciales de servicios externos.
