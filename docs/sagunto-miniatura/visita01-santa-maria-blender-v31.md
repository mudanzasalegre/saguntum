# Santa María · V31 · Cubierta menor del Sagrari (RC3558304 P2)

Continuación de [V30](visita01-santa-maria-blender-v30.md). Corrección acotada de una cubierta de 9,132 m² del caserío inmediato; 18 retornos directos de clase 6 CNIG 2023 respaldan una cubierta sensiblemente plana. El plano de prueba reservado tiene RMS 0,00706 m. Se conserva la planta y la fachada original, ajustando solamente los vértices superiores de 8 triángulos de muro y los 2 de cubierta, sin crear un pretil o elementos no documentados.

[Render comparativo de igual cámara](visita01-santa-maria-v31-sagrari.webp) · [Control exacto de regresión](visita01-santa-maria-v31-sagrari-qa.json).

El error RMS de las intersecciones contra los 18 retornos baja de 0,24590 a 0,01018 m; P95 absoluto de 0,29432 a 0,01527 m. Se modifican exclusivamente las caras originales 458–467 del lote 167, sin solapar las intervenciones V21, V22, V24 o V30. Desplazamiento vertical máximo de 0,334 m. Se conservan 1.692 vértices del lote, las coordenadas XY, UV, colores y topología; 695 mallas ajenas son idénticas. Los 7.007 rayos de control exteriores conservan exactamente propietarios y coordenadas de intersección. Se verifica la comparación visual desde la misma cámara en Blender; no se ha simplificado el resto de la escena.

**Límites:** precisión local del ajuste de estos puntos, no certificación topográfica del conjunto, ni representación exacta de los interiores privados. Santa María sigue en elaboración, en particular la correspondencia métrica del interior con el exterior y el contexto. El editable V31 se conserva separado de los activos de producción (SHA-256 `bf6dae62b7444f57c1cf7dbdbff0b6e74e5cdaa619ab4f41734ca7d627ae4208`). No se han publicado estos cambios en Atlas o Simulador.
