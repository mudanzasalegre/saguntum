# Visita 31 · Cinco postes de la torre de Juegos

La [foto municipal del 19 de julio de 2024](https://aytosagunto.es/media/tdejlqvr/img_4509-c.jpg) permite distinguir los apoyos curvos de la cápsula y su contacto con los dos anillos. El [presupuesto del proyecto, partida FH.K.01_BIM, p. 74](https://upcommons.upc.edu/server/api/core/bitstreams/a0a42619-745d-4c12-90b8-b7d28ccc9df2/content#page=74) describe cinco postes curvos en una torre tipo SkyTwister Physical o equivalente. La [ficha KOMPAN COR29900](https://www.kompan.com/es/es/p/cor29900) ofrece planta y alzado comparables, no un replanteo ni la confirmación de la variante montada. Las ortofotos ICV de 2024 y 2025 no separan todos los pies bajo la sombra.

La versión anterior usaba cuatro tubos rectos. Ahora hay cinco postes de curvatura suave que convergen en los anillos. No se desplazan los cuatro pies de partida ni se amplía la envolvente de los postes. El quinto se sitúa de forma interpretativa dentro de esa envolvente. Diámetro, giro y pies son aproximaciones para la maqueta; el catálogo no se usa como medición de lo instalado.

No se modifica el resto del juego (cápsula, paneles, redes, tobogán y apoyos de éste), ni el plano, las superficies de marcha, la escollera o el estado industrial. No se incorporan imágenes o archivos de producto.

`node research/validate-costa-paseo-torre-juegos.mjs 3d130858`: compara con la rama anterior. Son 1.200 triángulos en los postes frente a 192; mismos buffers de los postes en nativo y worker. Las barreras de navegación, el pavimento y el perfil transitable coinciden byte a byte; el modo `COSTA_TEST_TERRAIN=1` usa el terreno distribuido, sin descargar datos. La prueba CPU no sustituye la comparación visual en los dos visores.

![Antes y después de los postes, desde las dos caras de la torre](visita31-juegos-postes-visores.webp)

[Comprobación de los visores](../../research/validation-v22/costa-juegos-postes-webkit.json): 6/6 sesiones (Atlas progresivo y Simulador WebKit móvil con la versión anterior y la nueva, y sus dos modos plano). Se capturaron dos encuadres con la misma cámara en cada par. Las colisiones coinciden con 13.079 segmentos usando el terreno distribuido. Las cámaras de esta comparación no son nuevas paradas. No se midió una mejora de velocidad ni se probó en teléfono físico.
