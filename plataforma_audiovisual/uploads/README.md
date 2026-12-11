# Archivos subidos

Estructura prevista para almacenar los archivos del catálogo cuando NOVA tenga un backend con permisos de escritura:

- `videos/<id-del-contenido>/video.ext`
- `portadas/<id-del-contenido>/portada.ext`

Cada contenido tendrá su propia subcarpeta en ambas ubicaciones. Los archivos de esta carpeta son marcadores para conservar la estructura en el proyecto.

**Importante:** la versión actual de NOVA es una demo estática ejecutada en el navegador. El navegador no puede escribir automáticamente dentro de las carpetas del proyecto. Actualmente los videos se usan como URL temporal de sesión y las portadas se guardan como datos locales del navegador. Para guardar los archivos físicamente en estas subcarpetas, se debe implementar un backend de carga/almacenamiento y asociar sus rutas al contenido.
