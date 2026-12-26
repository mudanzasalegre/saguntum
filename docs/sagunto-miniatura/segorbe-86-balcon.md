# Segorbe 86: conservar sólo el balcón central visible

Puerto B09. La [foto de Catastro 8441822YJ3984A](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=8441822YJ3984A), sin fecha declarada, y [dos observaciones a pie de mayo de 2017 y agosto de 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=39.6615194%2C-0.22173565&heading=348&pitch=15&fov=100) identifican el número, el paño y el único balcón de losa sobre la puerta central. Los laterales tienen rejas rasantes. No se extrae geometría métrica de las fotos, no se incorporan las imágenes ni se afirma que sus acabados sean actuales.

La variante se limita a `cat-8441822YJ3984A_part1-0`, arista 5, siete vértices, ritmo fpf de tres vanos; extremos [8334.6,1114.8] y [8341.5,1119.0]. Conserva literalmente la instancia de balcón central (j1, nivel1) y omite únicamente los accesorios salientes de otros vanos. Se mantienen los huecos genéricos, la envolvente, la puerta, cubierta, Classic y recorridos. Queda una fila de ventanas genéricas por contrastar: no es restitución completa de la fachada.

## Controles

- CPU en 77 partes: cuatro losas de balcón a una, 42 instancias menos, matrices/colores restantes exactos; cinco negativos (ID, extremo, clase, ritmo, Classic) idénticos. Control del perfil v91 2→1 losas sólo como diagnóstico, no aplicado a main. Ninguna alteración de la malla de colisión o del acceso.
- Atlas progresivo y Simulador en WebKit/WebGL2 por software: ocho capturas desde dos sentidos, módulo 200, misma cámara, cero errores. En las capturas a pie queda pendiente carga de algunas capas, documentada; la diferencia local coincide entre visores. El mapa 2D queda idéntico por visor en cuatro capturas.
- Control adicional con patrimonio desactivado sólo durante la prueba, cámara [8334,9.2,1120] hacia [8338.05,10.6,1116.9], FOV78: cuatro capturas ready y pending 0, geometrías82 y texturas21 constantes, 2460730→2459218 triángulos. La comparación confirma el balcón central y las ventanas adyacentes, sin modificar fachadas vecinas. No se certifica todo el recorrido, Safari físico ni WebGPU.

[Comparativa Atlas y Simulador](segorbe-86-balcon-visores.webp). Integrado sólo en rama de recopilación sobre 40ead132a0aae25dd668dd08174542f0b73cfac2; Site público sin cambios.
