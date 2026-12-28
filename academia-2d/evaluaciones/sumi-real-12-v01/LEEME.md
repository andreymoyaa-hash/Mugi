# Examen de la caminata real de Sumi (12 poses v01) y de Mugi v14 · 28 dic 2026

Arte leído de la rama `respaldo/asagao-karakasa` (commit de Andy del 28 dic), sin tocarla:
`Mugi-Compartido/assets/propuestas/sumi_caminata_12_v01/poses/` y
`Mugi-Compartido/assets/animaciones_v14/04_Capas_Mugi_Movimiento/originales/walk/frames/`.
Comando: `node herramientas/cli/analizar-carpeta.cjs <carpeta> --fps 12.5` (80 ms por cuadro, como indica el manifiesto).
Informes completos: `informe-ciclo.md` / `.json` en esta carpeta y en `../mugi-v14-caminata/`.

## Sumi · 12 poses v01
| Comprobación | Analizador | Lo que vi en las hojas (imagen fija, no en movimiento) |
| --- | --- | --- |
| Alternancia | ✗ la misma pata adelante en los dos contactos (01 y 09) | 01 y 09 tienen casi la misma pose; no encuentro un contacto con la otra pierna adelante |
| Ritmo de pasos | contactos en 01 y 09 (8 cuadros y luego 4) | Parece haber apoyos amplios en 01, 05 y 09: tres pasos en 12 cuadros no pueden alternar en bucle |
| Cabeza | ✓ 0,5 % | Se ve estable |
| Suelo | ✓ (1 px en 05, 08, 11) | Pies sobre la línea 362 |
| Enlace 12 → 01 | ✓ | — |
| Rebote | ✓ dos subidas por ciclo | — |
| Patinaje | no medible: los pies se superponen en 02–08 y 10–11 | — |
| Identidad | — | Haori verde, túnica crema, cola corta sin anillos, puntero en la derecha anatómica, libro en la izquierda: coincide |

**Conclusión**: el hueco real es la estructura del ciclo, no el estilo. Hace falta un ciclo con **dos** pasos
(contacto con la pierna cercana en 01 y con la lejana en 07), con la pierna lejana 15–20 % más oscura para que se lea.
Lo demás (cabeza, suelo, enlace, rebote e identidad) está bien.

## Mugi v14 (diseño aprobado, no se toca)
El analizador marca cabeza 5,8 % (cuadros 03–05), suelo hasta 4 px (02–04 y 07) y rebote de una sola onda.
En la hoja, la cabeza se ve del mismo tamaño: el cambio de ancho puede venir del giro de la cabeza y las orejas,
no de la escala. Lo dejo como dato, sin propuesta de cambio, porque Mugi v14 está aprobado.

## Cadencia para caminar juntos
Con los pies de Sumi superpuestos no se puede medir su avance por cuadro; hasta tener el ciclo con dos contactos,
el laboratorio v02 usa la fase por distancia (`pruebas/mugi-sumi-laboratorio-v02`), que no depende de esa medida.
