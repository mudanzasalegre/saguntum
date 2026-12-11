# Visita 04 · Pisada a través del arco del Calvario

En el Simulador se caminaba por la rasante general incluso sobre el umbral dibujado. A partir de ahora el personaje pisa la superficie ya representada de la plaza, los peldaños y el enlace corto con el camino. No se han movido ni recrecido los escalones ni se ha abierto un atajo por el muro.

- **Cota del modelo, no medición en la calle:** en el centro del arco la pisada pasa de 70,30 a 70,52 m, coincidiendo con el umbral existente. Los mismos tres puntos de control más allá del recodo continúan bloqueados.
- **Prueba:** el Simulador cruza de fuera adentro y vuelve hacia la plaza con la tecla de avance y sus colisiones normales, partiendo de dos posiciones seleccionadas. La geometría y las 10.240 celdas del pavimento previo permanecen idénticas. La rejilla específica de pisada añade 2.572 celdas a partir de las caras superiores de suelo. [Evidencia](../../research/validation-calvario/umbral-walk-browser.json).
- **Alcance:** se corrige la navegación del modelo, no se certifica la accesibilidad de la escalera real. Sin actualización de Sites ni Unreal.

![Perfil de pisada en el eje del arco](./visita04-calvario-pisada-perfil.svg)
