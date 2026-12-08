# Sector 21 · Tanda oeste: Sant Ramon y n’Amàlia Danés

Se revisaron los doce candidatos de B4/C4 contra las mismas ventanas ICV 2025 y PNOA 2021/2024. Se recuperan tres cubiertas de Atlas, dos en Sant Ramon/Travessa y una detrás de n’Amàlia Danés. Las tres constaban en el Simulador. No se dibujan fachadas nuevas ni se ajustan alturas o patios a partir de sombras.

| Pieza | Huella en plano Atlas | Fuente de altura | MDSnE histórico, celdas íntegras del **anillo de Atlas** (rango/mediana) |
| --- | ---: | --- | --- |
| `cat-3258716YJ3935G_part1-0` | 12,826 m² | Dos plantas en Atlas, 6,1 m en Simulador; sin modificar | 5; 5,37–5,82 / 5,51 m |
| `cat-3258720YJ3935G_part3-0` | 15,835 m² | Dos plantas en Atlas, 6,1 m en Simulador; sin modificar | 7; 5,31–8,72 / 5,47 m |
| `cat-3458301YJ3935G_part2-0` | 13,366 m² | 10,0 m en ambos, sin modificar | 4; 9,31–10,07 / 9,59 m |

El grupo de Sant Ramon separa el primer paño claro de la zona abierta contigua, y el cuerpo trasero de su cubierta baja ya recuperada. La cubierta de n’Amàlia Danés está detrás del frente ya recuperado, no constituye otro alzado de calle. Se mantienen los tres conjuntos de máscaras: `3258712 part1` (0,086629 %), `3258721 part1` y `3258722 part2` (1,280812 %, aproximadamente 0,20 m² de contacto conjunto), y `3458306 part1` (0,069948 %) de Santa Maria. Se registran exclusivamente los pares de contornos exactos del [cribado](sector21-exclusiones-cribado.tsv).

**Nueve casos quedan pendientes de evidencia**, no parados por la tanda: las dos piezas de `3258713` y `3358419 part2` tienen 0–2 celdas íntegras; `3258717 part2` tiene mediana histórica 1,03 m frente a 8 m del Simulador y parece una zona abierta; `3258719 part2` y `3458202 part2` tienen 2–4 celdas útiles y cotas discordantes; `3458208 part1` y `3458302 part2` precisan separar cubierta de patio/terraza y una discrepancia mayor de 2 m; `3458303 part1` tiene nueve de catorce celdas históricas a cero. No se han rellenado.

## Calles y plazas en la misma ronda

Se cruzaron cuatro ejes ICV de prioridad alta, en tres celdas, con ortofoto y con la red que sirve el Simulador. No se interpretó la distancia entre líneas como metros de calle que faltan:

| Punto | Resultado de contraste |
| --- | --- |
| D4, Miguel de Cervantes (`12034250`) | El eje cruza el espacio de plaza que ya está construido como terrazas y tramos de escalera cerca de Santa Maria. [Paño y cuatro conexiones en el modelo](../../dist/js/santa-maria-public-realm.js); vista local comprobada en ambos visores. No insertar una calzada ni un paso continuo solo por seguir el eje rojo. |
| D4, Berenguer (`12035483`) | La L del callejero y el borde representado no coinciden. El recorte deja una esquina en sombra; requiere contraste a pie de acceso y rasante, no se mueve el eje. |
| C1, Doctor Palos (`11825546` y secciones laterales) | Ambos trazados longitudinales están en la misma avenida. La red `78286154` queda al sur y el mejor cruce del cribado `733184156:1` es Benifairó, no una sección paralela de Doctor Palos. Se revisarán pasos y anchura por separado, sin añadir otra calzada. |
| C3, Plaça de l’Hospital (`12027459`) | El recorrido ICV va por el espacio peatonal interior, distinto de la diagonal de calzada. La [mejora anterior de 148 m²](sector21-hospital-pavimento.md) ya cubre una parte de ese interior. No duplicar el pavimento; los límites y cotas restantes requieren otra comprobación. |

En C1 y C3 fue un contraste de planta y datos; no un nuevo recorrido a pie. El recuento >4 m se usa para ordenar el trabajo, no para dictar cambios de geometría.

## Fuentes y comprobación

- [ICV 2025, recorte de la tanda oeste](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733154,4395609,733302,4395694&WIDTH=987&HEIGHT=567&FORMAT=image/jpeg). PNOA 2021/2024 del [servicio histórico IGN](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&REQUEST=GetCapabilities) con el mismo recorte; no se usan como texturas.
- [Relieve normalizado ICV 2015, hoja 0668](https://descargas.icv.gva.es/dcd/03_mde/05_mdsn/2015_PVAL_0100/21_MallaEdif/01_25830_01_Hoja_CV50_03_TIF/030521_MDSnE_2015PVAL0100_25830_01_Hoja_CV50_0668.tif). Se proyectó el anillo exacto de Atlas independientemente de la tesela de Simulador, en EPSG:25830. La muestra histórica no certifica una altura actual.
- [Callejero contrastado](sector21-ejes-vs-red.tsv) y [red servida](../../dist/assets/network/3_-1.json). [Cervantes y Berenguer en ICV 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733292,4395622,733370,4395715&WIDTH=780&HEIGHT=930&FORMAT=image/jpeg).

[Comparativa Atlas](sector21-oeste-sant-ramon-amalia-comparacion.webp): las dos manzanas en vista aérea, sin modificar la plaza de Cervantes. Cada pieza se comprueba una sola vez en la malla base, sin recuperar las cuatro máscaras. Simulador comprobado con WebGL2 (`6_-2` y red `3_-1`), sin cambios. 119 pruebas de regresión; sin errores de página en las sesiones locales.

33 de 64 omisiones recuperadas; 31 en revisión. Es una cuenta de casos, no de cierre del sector. Sector 21 abierto; sector 20 en pausa; `main` y el Site intactos.
