# Puerto · Carrer del General Prim / América · paso A62
24/12/2026. Revisión acotada a OSM13375956773 y arco157369640:9, tesela8_1. PNOA/IGN ortofoto 0,25 m (fecha de vuelo no determinada) deja ver cuatro bandas; panorama histórico agosto 2022 corrobora ubicación, no cotas de pintura actual. Las cuatro bandas conservadoras se ajustan a los intervalos visibles en la fuente; no constituyen levantamiento de señalización en 2026.

El modelo genérico tenía cinco bandas y parcialmente se enterraban. Se recorta cada nueva banda al soporte de los triángulos existentes de la calzada, sin modificar la carretera, recorridos, mobiliario, bordillos, colisión ni vegetación. Contacto nominal 6 mm, no altura física medida. No se toca el paso de Gerencia ni otro cruce.

## Validación
- CPU geometría original 86.104 vértices/280.485 índices exactos; 34 triángulos de pintura, 201 contactos interiores + 34 centroides; rango de separación 0,005997–0,006002 m, 86 controles sin propietario patrimonial. Conservación de otro mobiliario y perfiles.
- V1 falló visualmente aunque los rayos/indicadores de visibilidad pasaban: la pintura estaba detrás del sesgo de profundidad del asfalto. V2 iguala exclusivamente el factor polygonOffset a −2 del asfalto (unidades −2; profundidad activa y separación geométrica igual). No se fuerza ninguna máscara ni visibilidad.
- Atlas progresivo y Simulador WebGL2 real: 16 capturas (dos estados, cuatro poses y ambos visores), alejamiento/desalojo y retorno correctos; 4 capturas 2D idénticas. Primera prueba V2 del Simulador abortó por cámara de estado atrasada; repetición completa verificó explícitamente cámara real, sin suprimir ninguna pose. La revisión visual y prueba de píxeles por cada banda rechazan la salida V1 y confirman V2 visible (fracción de pintura 99,97–100% en polígonos interiores muestreados, incremento de luminancia mediana 45–54, calzada adyacente sin diferencia mediana). No certifica WebGPU ni Safari físico.
- Otros dos pasos con propietario patrimonial y el caso de adoquín Isabel Cuello siguen fuera de esta intervención.

[Comparativa Atlas y Simulador](puerto-general-prim-paso-visores.webp). No cambia el inventario de cobertura ni la web pública.
