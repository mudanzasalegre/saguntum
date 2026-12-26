# Calvari — candidato Blender V7 (25/12/2026)

**Estado:** estudio editable entregado para revisión, no integración ni publicación. Base v95, `8f3331a2c1fa3fd70c91f26eaa95915ad69834fd`. El archivo original del conjunto se conserva.

## Reconstrucción y medición
- Importación original: 286 mallas, 234.621 triángulos; 156 cuerpos catastrales de 60 parcelas, 11 estaciones interpretativas, tres hornacinas en fachada, 19 grupos de árboles, terreno, terrazas, muros y pavimentos.
- Cubierta alta: cumbrera desplazada 1,565 m respecto al original; dos pendientes y faldón posterior contrastados en fotografía y LiDAR. Cinco paños geométricos y 924 tejas curvas, remates y cuatro contrafuertes; cierre superior y ábside revisados.
- Comprobación vertical separada del ajuste sobre 177 celdas MDS: RMS 1,673 → 0,057 m. En 184 puntos altos directos: RMS 1,646 → 0,062 m. 47 puntos traseros: RMS 1,945 → 0,078 m. La [documentación CNIG del MDS50cm de tercera cobertura](https://centrodedescargas.cnig.es/CentroDescargas/modelo-digital-superficies-mds50cm-tercera-cobertura) aclara que el raster se interpola desde la nube LiDAR PNOA. Es, por tanto, un contraste de muestras diferente, no una segunda campaña de medición independiente. Los RMS corresponden sólo al tejado y a las muestras ensayadas, no a la precisión de todo el conjunto ni a una tolerancia de levantamiento arquitectónico.
- El perímetro propuesto es hipótesis visual: 283 vértices salen del antiguo anillo OSM hasta 0,652 m. No se altera propiedad, navegación o acceso del producto.
- Cuatro cipreses ajustados en altura mediante retornos clase 5 y ortofoto; los demás y todos los XZ se conservan.
- Terreno 0,5 m: RMS contextual frente a MDT 0,781 → 0,539 m. Sin alteración de contactos protegidos; 703.863 comprobaciones de vértices originales. Pavimento aclarado según ortofoto sin cambiar forma.
- Coordenadas y datación de referencia: LiDAR CNIG 2023, MDT/MDS 50 cm, Catastro y PNOA/IGN. Ortofoto contextual PNOA (CC BY 4.0); texturas de la ermita procedurales/originales, no copia fotografías.

## Escenas del archivo maestro
1. Exterior georreferenciado: 379 mallas (incluidos originales conservados).
2. Soledad, interior documentado marzo de 2022: 93 mallas. Capillas laterales, bóveda, presbiterio, altar y tono visibles; medidas internas e iconografía no levantadas.
3. Siete Dolores: 30 mallas, cuatro piezas con remate a dos aguas y tres bajas como hipótesis visual independiente; aún sin coordenadas comprobadas. No confundir con el viacrucis: esta escena explora tipologías, no acredita siete emplazamientos físicos adicionales. La [Cofradía, libro de 2012, pp. 158–159](https://semanasantasagunto.com/wp-content/libros/llibre_2012_opt.pdf) documenta la sustitución cerámica del tercer dolor (pérdida del Niño), distinto de la estación III del viacrucis; la fuente GeoSanctus también relaciona los dolores sexto y séptimo con estaciones XIII y XIV. Identificar cada panel y su entorno antes de asignar posiciones.

[Fuente visual del interior y Siete Dolores](https://geosanctus.wordpress.com/2026/06/22/ruta-de-los-siete-dolores-de-la-virgen-maria-en-sagunto/), [interior 27/03/2022](https://geosanctus.wordpress.com/wp-content/uploads/2026/06/20220327_171101.jpg?w=1024). Fotografías usadas como referencia, no texturas.

Maestro `Saguntum-Calvari-piloto-Blender.blend`, 19.216.103 bytes, SHA-256 `d9e0739df8528742c2c4e160eb2dfeda72ddf1bc44bd43420d7e86c0f4d0c007`. Reapertura Blender 4.3.2 verificada, exterior como escena inicial, las tres escenas accesibles, ninguna imagen FILE sin empaquetar. GLB candidato de ermita 2.919.720 bytes, SHA-256 `efd0f9d245676f0f230c876bcb9e0b108357d6ace1bb5cc22629c31cbfc99aea`, 74 mallas, 23.582 triángulos. Artefactos guardados para el propietario.

## Puertas de aceptación antes de integrar
- Validar contorno de contacto, accesos, posiciones exactas de estaciones y Siete Dolores; medir interior cuando haya evidencia. No presentar fidelidad absoluta.
- Modelo ligero reconocible desde lejos y detalle progresivo; conservar todas las visitas, paradas, capas temporales y materiales; mismo foco tras cambios de capa.
- Presupuesto de publicación: el archivo de v95 deja 772.096 bytes hasta 256 MiB. Añadir sin sustituir el GLB de 2.919.720 bytes consumiría al menos 2.920.448 bytes de TAR, unos 2,05 MiB por encima del límite antes de otros cambios. Es una estimación, no un paquete construido; medir tamaño real de un reemplazo optimizado, no asumir que ocultar la geometría vieja ahorra bytes ni que hace falta almacenamiento externo de inmediato.
- Incorporar GLB/GLTF/KTX2 en manifiesto offline y empaquetado. Probar reapertura offline, transición cerca/lejos/regreso en Atlas y Simulador, Classic completo/seguro, móvil físico Safari.
- Integración de la geometría georreferenciada en rama de trabajo y publicación exclusivamente tras validación y revisión del propietario. No se modifican archivos del motor ni Site en este commit.
