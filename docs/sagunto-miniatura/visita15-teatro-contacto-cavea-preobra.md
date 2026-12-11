# Visita 15 · encuentro de la ladera con las gradas anteriores a 1990

La capa de terreno de la vista **Antes de la reforma** asomaba entre algunas filas, por encima de la piedra. En una vista baja del Simulador se comprobó que la primera superficie histórica de cuatro sondas era la malla de terreno, no la huella o su frente. Es un cruce de dos mallas del modelo, no una franja de pavimento documentada.

Se ajusta sólo **el apoyo visual debajo de las gradas interiores**. Para cada triángulo de la malla de terreno se calcula qué parte se solapa con una huella o una franja radial de la cávea modelada. Cuando el terreno queda por encima, se rebaja ese triángulo y sus vértices compartidos lo necesario, con 4,5 cm de margen visual. No se suprime la ladera y no se modifica ni una grada. Quedan fuera el anillo alto, los flancos, la orchestra, el museo y los caminos de llegada. Tampoco se rectifican el MDT ni la ortofoto y no se abre un recorrido a pie.

La planimetría y las secciones de [Antonio Almagro (Real Academia de Bellas Artes de San Fernando)](https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_02) siguen siendo la referencia para leer el perfil. El rebaje evita que el terreno digital tape las huellas en los visores; no se presenta como una medida arqueológica.

## Pruebas

- Posición y triangulación de la cávea intactas. En las dos rejillas de ensayo cambian sólo alturas de vértices del terreno bajo la piedra y el límite inmediato de sus caras compartidas; repetir el ajuste no vuelve a bajar el terreno.
- Nueve rayos de control en la vista baja del Simulador. En la revisada, la malla de terreno histórico ya no se interpone en ese encuadre. La malla general recortada por el motor no se cuenta como superficie visible.
- En el Simulador se ajustan 392 vértices de la malla histórica, con un rebaje máximo de 0,81 m en ese modelo, no en el terreno medido.
- El selector vuelve al modelo Actual y restaura el terreno original al salir de la vista histórica.

[Comparar el encuentro con el terreno](./visita15-teatro-contacto-cavea-preobra-visores.webp).
