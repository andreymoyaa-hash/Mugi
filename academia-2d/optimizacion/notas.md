# Notas de rendimiento

- Presupuesto a 60 Hz: 16,7 ms por fotograma; apuntar a < 8 ms de lógica + dibujo en Android medio.
- Pools para partículas y proyectiles (el experimento de game feel reutiliza objetos).
- Las páginas de laboratorio crean lienzos por fotograma para simplificar: **no copiar a producción**.
  En el juego, prerenderizar cada fotograma una vez (atlas) y reutilizarlo.
- Atlas en WebP sin pérdida; un lienzo por capa estática.
- Medir en el teléfono real con Chrome DevTools (remoto). No medido esta noche.
