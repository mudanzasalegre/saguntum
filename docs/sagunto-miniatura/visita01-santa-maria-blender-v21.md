# Santa María · V21 · Contexto: Mossèn Gaspar Batalla 4

Estudio Blender georreferenciado de una fachada y su cubierta, conservando el edificio monumental, los interiores y edificios vecinos de V20. No es una publicación del Atlas, ni un certificado topográfico. V21 sigue siendo un estudio editable de la visita 01.

## Referencias

- Ayuntamiento de Sagunto, [PEPCHAS, tomo III, p. 187 (numeración impresa 797)](https://aytosagunto.es/media/vdtfmsam/04-95pl_tomoiii_opt.pdf#page=187), ficha asociada a la parcela 3558209YJ3935H (SIG municipal FID 1196); referencia histórica, no levantamiento actual.
- Catastro/INSPIRE, parte 2 y arista 2 del edificio, coordenadas EPSG:25830, frente 8,845 m. Se conserva planta.
- CNIG LiDAR 2023, retornos clasificados, 197 posiciones interiores únicas de clase 6 para parte 2. Plano de cubierta pendiente al 29,83 %, alero norte medido alrededor de 63,87–63,94 m; sur 65,95–65,96 m.
- Observación manual de Street View septiembre 2022, pano jx0OXTEnfdysFZvFELm_Ew, orientación hacia el frente, sin copiar imágenes ni extraer texturas. Se distingue muro claro, portal ancho de madera, entrada estrecha, dos balcones independientes primera planta, otro pequeño superior y hueco horizontal con persiana. Proporciones aproximadas; no se atribuye actualidad de 2026 a una vista histórica. Los ornamentos de hierro son modelado interpretativo propio.
- Cota de calle: ajuste local de 55 retornos clase 2, RMS 0,018 m.

## Cambios y comprobaciones

Únicamente la fachada de la parte 2, su faldón y encuentro de cornisa, y una pieza genérica de ventana que sobresalía por encima de la cubierta corregida. Los huecos se reproducen por observación, no por medidas de foto. No se toca el interior de la iglesia ni otros edificios. 6.923 caras de fachada nuevas. En la vista de calle se ve el resultado integrado y el vecino opuesto oculta parte de la fachada en la vista aérea, como corresponde al callejón. El render de trabajo a 10 muestras no es la iluminación definitiva.

- Directos LiDAR sobre cubierta, RMS anterior 1,64338 m → 0,06748 m; P95 2,19649 → 0,04468 m; mediana 1,65124 → 0,00102 m. Otras 6.828 posiciones de control exactamente iguales.
- 623 mallas no intervenidas idénticas, incluidos todos los interiores. 3.735 caras fuente protegidas conservan posiciones exactas; UV, color, materiales de todas las caras retenidas y transformaciones exactos.
- [Comparativa de las mismas cámaras](visita01-santa-maria-v21-gaspar4.webp) · [QA de geometría, retornos y regresión](visita01-santa-maria-v21-gaspar4-qa.json).
- Partes 1 y 3 del mismo inmueble, y el resto de vecinos, todavía requieren comprobación y ajuste. No se afirma que la fachada lateral genérica corresponda al estado real, ni que el interior y exterior estén certificados métricamente. El estudio anterior y las fuentes de Santa María se conservan.

El flujo Blender no sustituye todavía a los propietarios nativos, colisiones, LOD ni recorridos de Atlas/Simulador; se integrará en una fase de pruebas propia.
