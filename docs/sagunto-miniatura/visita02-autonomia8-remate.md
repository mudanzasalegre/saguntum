# Visita 02 · remate de la esquina de Autonomia 8

La esquina salmón ya no termina en una pared lisa y alta. El tramo de cubierta sobre la parte catastral 4 sigue una vertiente contrastada y deja un hueco cubierto hacia la calle y la plaza. Se distinguen el antepecho, el techo de madera y el remate de teja. No se toca la cornisa de la unidad contigua, la galería del suelo ni las cuatro puertas de balcón. La logia alta no se ofrece como interior visitable.

## Evidencia y límites

- [Ficha municipal 132](https://aytosagunto.es/media/y1zhyqmy/04-95pl_tomoi_opt.pdf#page=132), [foto de Joanbanjo de 2018](https://commons.wikimedia.org/wiki/File:Pla%C3%A7a_Major_%28Sagunt%29.jpg) y [ortofoto verdadera ICV 2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion): permiten separar el remate cubierto de la esquina de las otras crujías. No se reutiliza ninguna imagen.
- [LiDAR ICV 2015, hoja 732-4396](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2015_PVAL_0005/01_Nube/01_25830_05_CP_03_IRG_13_LAZ/030101_2015PVAL0005_25830_CP_IRG_732-4396.laz): cinco retornos de clase edificio en el interior de la pieza estrecha ajustan una vertiente descendente al este. Los rayos sobre esa malla reproducen esos cinco retornos con residuales de hasta 1,4 cm. Es un ajuste a sus propios datos históricos, no una medición actual ni una precisión certificada.
- La pieza 3 contiene retornos altos y bajos muy cercanos en planta; no autoriza a darle la misma cubierta. El perfil del antepecho, la sección del hueco y el acabado son interpretaciones visuales, no un levantamiento interior.

## Comprobaciones

- [Antes y después en Atlas y Simulador](visita02-autonomia8-remate-visores.webp), misma cámara dentro de cada pareja.
- Pruebas de los dos vanos, antepechos, cubierta, conservación del soportal y su recorrido y las 16 paradas. El modo ligero no incorpora este detalle de contexto.

```bash
node research/validation-plaza-sur/autonomia8/validate-autonomia8-roof.mjs
node research/validation-plaza-sur/autonomia8/validate-autonomia8-porch.mjs
```
