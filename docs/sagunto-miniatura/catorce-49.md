# Puerto · Catorce de Abril 49: supresión de dos huecos altos genéricos

Base `916257c78da33f54e6c8ec4d0236171d8801befb`; control de producción v91 `135e0abf64cab3ed1169c412b163d8a2b34328e3`. Parte `cat-8541311YJ3984B_part1-0`, ordinal 1857 de b/16_2, e6 [8436,9,1026,4]→[8430,2,1022,3], longitud 7,855 m. No es el n.º 51 ni el garaje n.º 53.

## Evidencia
- Dos observaciones manuales de agosto 2022 [desde el 48](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=39.662381%2C-0.220555&heading=195&pitch=14&fov=90) y [desde el 51](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=39.662439%2C-0.220645&heading=195&pitch=14&fov=90) muestran un frente de una planta, sin ventanas altas; los planos altos pertenecen a los laterales. El vecino de arcos y la bajante/cambio de color de la siguiente crujía son las anclas.
- [Foto catastral del vecino 51](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=8541310YJ3984B), con el 49 parcialmente visible; la ortofoto ICV definitiva 2025 confirma cubierta hacia el frente y medianeras, no la altura del alzado. La foto propia del 49 no respondió. No se copian imágenes; no se certifica el estado de 2026.

Se retiran sólo los dos huecos genéricos altos en el visor territorial de detalle. Se preserva la envolvente Y6,988→12,988 y el alero/techo, no porque sean alturas medidas sino para no introducir una corrección sin evidencia suficiente. Se mantienen los huecos bajos, fábrica, color, acera y navegación. La altura del paño y la carpintería real continúan pendientes. El Atlas Classic no cambia: su cálculo de fila es diferente y no se lo presenta como validado aquí.

## Pruebas sobre la base exacta
- CPU worker: el frente pasa de cuatro huecos a dos; cuatro triángulos de trasdós inferior idénticos, 36 vecinos y Wide exactos, cuatro mutaciones negativas. Se conservan las 4 aberturas/345 índices de Libertad y 87/5019 de Vives. La selección de las dos instancias superiores usa el gancho compartido, conserva Segorbe j1 nivel1 (matrices y color en tres poses), y no altera los accesorios bajos.
- [Comparativa](catorce-49-visores.webp) en WebKit de nube y WebGL2; misma cámara por par. A: [8428,8,7,1016] hacia [8433,55,10,6,1024,35], FOV60. Atlas ready, tejido asentado, una petición de fondo en candidato; Sim ready ambos, pendientes cero, 14.473 píxeles >10 confinados a x339–528/y89–346. 40 edificios y 490→488 aberturas.
- B: [8440,8,61,1022] hacia [8433,55,10,6,1024,35], FOV60. Ambos visores normales muestran la retirada localizada. Atlas base aún cargaba tejido de fondo; Sim tejido asentado, pero pendientes3→1 de fondo. En Sim la diferencia son 50.777 píxeles >10, x56–572/y62–383, ninguno a x≥580. El diagnóstico aislado con patrimonio desactivado sólo para la prueba devuelve el mismo cambio local, en ambos visores listos, pendientes 0 y sin errores, con 42 edificios y 536→534 aberturas. En el diagnóstico aislado la diferencia coincide exactamente (50.777 píxeles >10 y límites x56–572/y62–383) para Atlas y Simulador.
- Alternativa plano 2D: cuatro capturas ready, sin errores, igualdad binaria antes/después en Atlas y Simulador por separado. Sin pruebas de dispositivo físico Safari/WebGPU ni de calle completa.

Sólo rama de recopilación, sin main ni publicación.
