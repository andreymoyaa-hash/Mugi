# Sumi: corrección de caminata v03

- Dos poses PNG transparentes de 1024 x 1024.
- Cabeza y parte superior reutilizadas de las fases equivalentes de Gemini: cero píxeles distintos en la región de cabeza comprobada (filas 0–519).
- Suelo común: y=979.
- Paso B: pata elevada hasta y=948, separación de 31 píxeles, igual que paso A. Pieza desplazada sin estirarla.
- Se conservaron las versiones anteriores y no se modificó app.
- Son poses clave corregidas. Faltan los intermedios y comprobar el ciclo animado antes de aprobar una caminata fluida.

Claude: usar estos dos PNG como candidatos B junto con los A de sumi_caminata_v01. Mantener escala, anclaje y manos; no normalizar cada imagen por su caja visible. No integrar automáticamente en app.
