# Santa Anna: los dos alzados también en Simulador

Continuación de la [tanda de Santa Anna y Plaça del Pi](sector20-santa-anna-tanda.md). Se reutiliza el mismo modelo de fachada del Atlas; no hay dos alzados dibujados por separado.

| Alzado | Atlas | Simulador |
| --- | --- | --- |
| Iglesia, `cat-3059414YJ3935G_part5-0` | Arista 3 | Arista 3, vértices 3 → 0 |
| Ala de la plaza, `cat-3059414YJ3935G_part2-0` | Arista 5 | Aristas 6 y 7, vértices 6 → 8 |

El Simulador conserva el muro, la huella y la cubierta. Suprime las ventanas y balcones genéricos solo en las aristas de esos dos frentes; la fachada del ala se emite una sola vez. Su vértice intermedio se separa unos 7 cm de la línea entre extremos. El pequeño desplazamiento gráfico evita que la fachada y el muro compitan por el mismo píxel, sin mover el perímetro. Se mantienen los vanos de la espadaña y la forma redonda del óculo. No se toca la navegación ni la representación lejana simplificada.

![Comparación desde Plaça del Pi en Simulador](sector20-santa-anna-simulador.jpg)

**Verificación:** tres cámaras fijas en Simulador WebGL2 (dos desde la plaza y una aérea), con las teselas de contexto activas. El contraste de imágenes se limita a los alzados: se capturaron en distintos momentos de carga del pavimento y los árboles. La prueba automatizada ejecuta la construcción normal y refinada con las dos huellas reales y sus fichas de tesela: comprueba que conservan las paredes, suprimen los huecos repetidos y generan las mismas caras de revoco, mirando hacia la plaza. No equivale a certificar WebGPU, móviles, interiores o un recorrido a pie. El sector 20 sigue en revisión.
