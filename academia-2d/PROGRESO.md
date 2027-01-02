# Progreso de la Academia 2D nocturna

## 2 ene 2027, tarde · rama `claude/musica-sonido-japones` (sale de `claude/osaka-animacion-nocturna`)
Pedido de Andy: música y efectos japoneses sin copyright que cambien por lugar, y qué plugin, agente o extensión usar.
| Hora UTC | Etapa | Estado |
| --- | --- | --- |
| 17:05 | Licencias de 14 fuentes de música y efectos, leídas en cada sitio | hecho |
| 17:05 | 13 herramientas de IA, conectores y plugins del directorio de Claude | hecho |
| 17:15 | Bocetos: 10 lugares de Osaka y tema de jefe en 3 capas, 14 efectos, página de escucha | hecho |
| 17:20 | Investigación 20, motor `sonido/motor/director-musical.js` | hecho |

## Noche del 2 ene 2027 · rama `claude/osaka-animacion-nocturna` (sale de `claude/academia-2d-nocturna`)
Pedido de Andy: investigar caminata, animación, dibujo, pixel art, programación, conectores, addons y Gems; pruebas con
12_Pruebas; mejorar prompts de Gemini (dibujo) y ChatGPT (historia); storyboards de Osaka con 10 lugares y un jefe por lugar.
| Hora UTC | Etapa | Estado |
| --- | --- | --- |
| 09:15 | 12_Pruebas encontrada en Google Drive (no en el repo); leídos storyboards v2, checklist y prompts | hecho |
| 09:20 | Medición: caminata de Mugi sin pincel y caminata nueva de Sumi tienen un solo paso | hecho |
| 09:25 | Investigación 15 a 17 (caminata aplicada, referencias, conectores y Gems) | hecho |
| 09:30 | Laboratorio v03 (caminata, emociones, interfaz) con capturas sin navegador | hecho |
| 09:36 | Storyboards de Osaka: 65 escenas, 10 jefes, currículo y página con bocetos | hecho |
| 09:40 | Prompts v2 de Gemini y ChatGPT, 5 Gems, fondos 026–030 | hecho |
| 09:50 | Investigación 18 (programación) y conversor storyboard → JSON | hecho |

Rama: `claude/academia-2d-nocturna` · Inicio: 2026-12-26 08:29 UTC (02:29 Costa Rica)
Entrega: sábado 26 de diciembre de 2026, 7:00 p. m. de Costa Rica (01:00 UTC del 27; Andy amplió el plazo). Todo quedó listo a las 09:02 UTC.
Entorno: contenedor en la nube (Linux), clon de `andreymoyaa-hash/mugi`. La computadora de Andy no se usa.

| Hora UTC | Etapa | Estado |
| --- | --- | --- |
| 08:35 | Acceso al repositorio comprobado (lectura y escritura), rama creada desde `main` | hecho |
| 08:35 | Inventario: faltan las carpetas de caminata de Mugi v14 y de Sumi (ver PENDIENTES.md) | hecho |

## Herramientas del entorno (verificado)
- Python 3 con Pillow 13 y NumPy 2.5. Node 22. ffmpeg e ImageMagick.
- `@napi-rs/canvas` para dibujar y leer PNG desde Node (sin navegador).
- **No hay navegador**: Playwright no pudo descargar Chromium. Las páginas HTML se prueban con la
  lógica en Node y con imágenes renderizadas, no con un navegador real.
- **Graphify no está instalado** en este entorno. Uso búsquedas puntuales (`git ls-tree`, `grep`).
- **Sin generador de imágenes gratuito** adecuado. No uso servicios de pago.
| 08:40 | Guía de caminata (investigación 01) y analizador de ciclos con maniquí de laboratorio | hecho |
| 08:44 | Animation Studio y prueba de humo sin navegador (jsdom + canvas) | hecho |
| 08:46 | Laboratorio v02: antes/después, caminata conjunta, carga de PNG reales | hecho |
| 08:50 | Analizador probado con el arte real de Mugi; CLI de carpetas; 10 pruebas | hecho |
| 08:52 | Diagnóstico Mugi/Sumi y guía de dibujo de 12 poses | hecho |
| 08:55 | 25 skills en `.claude/skills/` con índice y generador | hecho |
| 08:58 | Experimentos de plataformas y game feel; investigación 02–06; motores | hecho |
| 09:02 | CLAUDE.md, índices, informes finales y Pull Request #3 (sin merge) | hecho |
| 09:10 | Sumi: puntero en la mano derecha (decisión de Andy) | hecho |
| 09:12 | Vara de calidad (Celeste, Cuphead, Octopath), narrativa, 29 skills profundizadas, skills para ChatGPT y Gemini | hecho |
| 09:25 | Diseño de juego, didáctica, producción y pruebas; 32 skills | hecho |
| 09:35 | Relevo completo (prompt maestro y 8 prompts), necesidades, guía de cuotas, mapa de estudio | hecho |
| 09:55 | Prototipo de repaso FSRS, accesibilidad, sonido y registro de licencias; 34 skills | hecho |
| 10:05 | Guion de prueba con jugadores, medición en el teléfono, experimento de luces | hecho |
| 10:20 | Correcciones de la revisión automática del PR: pie sombreado partido en dos, onion skin con más capas que fotogramas, JSON inválido, fase negativa, parallax, desvío que decaía, fotogramas vacíos en Python; 11 pruebas | hecho |
| 10:35 | Segunda tanda de la revisión: fotograma vacío con aviso en Studio, laboratorio y CLI; ángulo del pie sin saltos; 13 pruebas | hecho |
| 17:05 | Prompts de fondos para ChatGPT y Gemini: estilo fijo, 26 lugares con capas, guía de cuotas y `preparar-fondo.py` (`prompts-fondos/`) | hecho |

Las horas son del reloj del contenedor (UTC).
| 28 dic | Examen del arte real (rama de respaldo de Andy): Sumi 12 poses v01 sin segundo paso; Mugi v14 solo como dato; vestuario de Sumi confirmado por su arte | hecho |
