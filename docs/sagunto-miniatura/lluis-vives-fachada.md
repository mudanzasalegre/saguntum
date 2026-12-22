# Lluís Vives: acabado y altura visual de un paño

Candidato de recopilación, Puerto B10, parcela 8441912YJ3984A. La [foto de Catastro](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=8441912YJ3984A) (sin fecha declarada) y [observación a pie de agosto de 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=39.662178%2C-0.221640&heading=218&pitch=33&fov=105) coinciden en la transición del dintel y la banda superior clara sobre dos niveles de ladrillo. Geometría de huella contrastada con ICV 2025 y Catastro; las imágenes no se incorporan al modelo. El acabado actual no se ha fechado de nuevo.

La ficha de stock de `cat-8441912YJ3984A_part1-0` declara tres niveles, altura de modelo 13 m. Únicamente la arista 31, 35 vértices de anillo, extremos [8344.5,1050.4] y [8326.9,1039.9], cambia: tres filas genéricas en vez de cuatro, dos bandas inferiores en ladrillo y una superior clara, sin accesorios salientes falsos. No se altera planta, cubierta, portal de otros lados ni navegación. No se representan número exacto, tamaño o tipo de carpinterías reales.

## Comprobaciones

- CPU con terreno regional: Street 169→171 triángulos; Fine 1743→1673; overview 325 igual. Se conservan otros paños, 7 negativos de partes vecinas, envolvente, cubierta, aleros, posición, UV y metadatos de los elementos no afectados. No se certifica colisión en vivo.
- Atlas progresivo y Simulador WebKit/WebGL2 por software: dos poses a pie, ocho capturas listas, misma cámara, módulo y recursos 200; cero errores de página. Las diferencias locales coinciden entre visores. El streaming de patrimonio quedó pendiente en algunas capturas; no es prueba de asentamiento completo.
- Control adicional con patrimonio desactivado sólo durante la prueba, cámara elevada [8330,13.2,1037.2] hacia [8340.628,13.2,1048.09], FOV86: cuatro capturas listas, pending 0, geometrías 81 y texturas 22 constantes; triángulos 2309719→2304649. Se aprecian las tres filas y el cambio de acabado sin alterar las fachadas vecinas. Cuatro comprobaciones de plano 2D con igualdad exacta por visor. No se verificó Safari físico, WebGPU ni la ruta completa; no se modifican los ajustes de usuario.

[Comparativa Atlas/Simulador](lluis-vives-fachada-visores.webp). Cambio sólo en la rama de trabajo, sobre 89ed00ad4c60e46e93ed76fb0106f9e9b7b1c778; no es publicación.
