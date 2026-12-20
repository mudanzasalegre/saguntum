# Visita 31 · Cierre visual entre los aros de la escalera de la Tolva

En [IMG4478 del Ayuntamiento](https://aytosagunto.es/media/te1bkezc/img_4478-c.jpg) las varillas naranjas finas se distinguen contra el cielo, uniendo los aros de la escalera junto a la tolva. En la vista contraria [IMG4474](https://aytosagunto.es/media/dzub0bxf/img_4474-c.jpg) se reconoce el mismo cierre exterior, parcialmente detrás del brazo y la palmera. Son fotos de la apertura del 19.07.2024. Las dos permiten distinguir las varillas de los propios peldaños, pero no medir su sección, comprobar todos los enganches ni contar el total.

Se añaden cuatro varillas esquemáticas entre los cuatro aros existentes en la **Tolva recuperada actual**. No cambian los peldaños, las cotas, la cinta, las ruedas ni los elementos industriales de la fase histórica. No se recrean sujeciones ocultas ni un acceso jugable.

`COSTA_TEST_TERRAIN=1 node research/validate-costa-paseo-jaula-tolva.mjs acba86fd`: cuatro elementos, dieciséis contactos con los aros del modelo y 48 triángulos en la malla naranja existente; misma envolvente, plano, 13.079 segmentos de barrera y geometría nativo/worker.

## Comprobación en los dos visores

Con `acba86fd` como base y sólo el constructor candidato superpuesto: cuatro sesiones 3D A/B y dos en plano, sin errores JavaScript ni recursos ausentes. Ambos visores pasan de 2.032 a 2.080 triángulos en la pieza naranja, con un solo modelo detallado residente y la misma cámara en cada par. Desde cerca en el segundo ángulo se distinguen los perfiles detrás del brazo; en el primer ángulo del Simulador, el fotograma es idéntico porque quedan ocultos. La máscara cian de la comparación sólo destaca píxeles que pasan a naranja; no pretende mostrar ni medir los enganches que ocultan la palmera y el bastidor.

[Comparativa Atlas y Simulador](visita31-jaula-tolva-visores.webp) · [Registro WebKit emulado](../../research/mobile-atlas/costa-jaula-tolva-webkit.json). No es una prueba en un iPhone real ni un levantamiento de la escalera.
