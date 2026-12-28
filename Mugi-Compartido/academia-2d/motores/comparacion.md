# Comparación de tecnologías para Mugi (sin migrar nada)

| | Canvas 2D (actual en la demo) | PixiJS 8 | Phaser 3/4 | Godot 4 (exportación web) |
| --- | --- | --- | --- | --- |
| Qué es | API del navegador | Render 2D WebGL/WebGPU | Framework de juegos completo | Motor completo con editor |
| Peso | 0 KB | ~200–450 KB | ~1 MB | 20–40 MB (wasm) |
| Animación de sprites | Propia | `AnimatedSprite` con duración por fotograma | `anims.create`, eventos de fin | `AnimatedSprite2D`, `AnimationTree` |
| Física | Propia | No incluye | Arcade y Matter | Incluida |
| Integración con la app Next.js | Directa | Directa | Directa (componente) | Iframe; integración más difícil |
| Shaders y efectos | Limitado | Filtros y shaders | Pipelines y FX | Shaders completos |
| Riesgo de cambio | — | Bajo | Medio | Alto |

**Recomendación (sin aplicar):** seguir con Canvas 2D mientras el juego sea una serie de escenas
cortas dentro de la app. Si los efectos crecen (tinta líquida, iluminación, muchas partículas), el
paso natural es **PixiJS**, porque se integra sin reescribir la lógica y mantiene el control del
bucle. Phaser conviene si se quiere física y escenas ya hechas. Godot solo si el juego pasa a ser
una aplicación aparte. Todo esto se basa en documentación, no en prototipos comparados.
