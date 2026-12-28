# Notas de rendimiento

- Presupuesto a 60 Hz: 16,7 ms por fotograma; apuntar a < 8 ms de lógica + dibujo en Android medio.
- Pools para partículas y proyectiles (el experimento de game feel reutiliza objetos).
- Las páginas de laboratorio crean lienzos por fotograma para simplificar: **no copiar a producción**.
  En el juego, prerenderizar cada fotograma una vez (atlas) y reutilizarlo.
- Atlas en WebP sin pérdida; un lienzo por capa estática.
- Medir en el teléfono real con Chrome DevTools (remoto). No medido esta noche.

## Cómo medir en el teléfono (Chrome DevTools, documentación oficial consultada)
1. Abrir la página en una ventana de incógnito, DevTools → pestaña **Performance**.
2. Activar **CPU throttling**: 4× para un teléfono medio, 20× para uno de gama baja.
3. **Record**, jugar 10 segundos (caminar, escribir un kana, impacto con partículas), **Stop**.
4. Leer: barra roja sobre FPS = caída que se nota; CPU llena = hay que hacer menos trabajo; triángulos rojos
   = tareas largas; eventos de Layout violeta con aviso = reflujo forzado (leer posiciones después de cambiar estilos).
5. Repetir en el teléfono real con depuración remota de Android y anotar en esta tabla:

| Fecha | Dispositivo | Escena | FPS mínimo | Tarea más larga (ms) | Qué se cambió |
| --- | --- | --- | --- | --- | --- |
| — | — | — | — | — | — |

Fuente: developer.chrome.com/docs/devtools/performance (consultada el 26 dic 2026).
