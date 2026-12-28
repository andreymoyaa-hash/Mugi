# Estado de Gemini — Mugi Aprende Japonés

## Estado de acceso
- **Acceso confirmado** al proyecto en `C:\workspace\Mugi-Compartido`.
- Se revisaron únicamente los nombres de las carpetas del proyecto:
  - `app/` (`art/`, `css/`, `js/`)
  - `assets/` (`animaciones_v14/`, `aprobados/`, `originales/`, `propuestas/`)
  - `entregas/`
  - `instrucciones/`
  - `pruebas/` (`demo-animaciones-v14/`)
  - `respaldos/`

## Función asignada
- **Gemini:** Creación de propuestas visuales y fondos.
- **Claude:** Programación.
- **ChatGPT:** Dirección y revisión de arte.

## Reglas de trabajo confirmadas
1. **No modificar** `app/`, `pruebas/`, `assets/animaciones_v14/`, `assets/originales/` ni `assets/aprobados/`.
2. **Guardar todas las futuras propuestas** exclusivamente en `assets/propuestas/`, siempre con **nombres nuevos** para conservar las versiones anteriores.
3. **No sustituir ilustraciones** por dibujos hechos con código (SVG, Canvas, CSS, etc.).

## Herramientas disponibles para generar y guardar imágenes reales
- **Generación y edición de imágenes reales:** Subagente `image-generator` (impulsado por Nano Banana), capaz de generar o editar imágenes reales a partir de un brief y referencias visuales, entregando archivos de imagen reales.
- **Guardado y verificación en el proyecto:** Herramientas de archivos y terminal (`run_command`, `read_file`, `write_file`) para guardar/copiar las imágenes reales en `assets/propuestas/` respetando el versionado de nombres e inspeccionar visualmente cada archivo generado.

## Estado actual
Acceso verificado y archivo de estado creado. Listo para recibir el primer brief de arte.
