# Visita 31 · Paseo del Pantalán · revisión de cierre

**Abierta. Revisión: 19 de diciembre de 2026. Cobertura: 73,5/100.** El corte auditado es `561b8aa`. Cada control vale 1 si está comprobado a la escala declarada, ½ si queda parcial y 0 si sigue pendiente. Los controles pesan igual dentro de cada bloque. La puntuación no mide parecido físico, precisión centimétrica ni accesibilidad pública.

| Bloque | Inventario y estado | Puntos |
| --- | --- | ---: |
| Arquitectura · 7 | **4 completos:** eje y escala general; siete pérgolas y sus grupos; silueta exterior de la tolva; huella de la tarima y disposición del mobiliario. **2 parciales:** juegos y piezas de estancia; acabados, farolas y barandillas. **1 pendiente:** vuelos y rellanos de la escalinata principal. | 25/35 |
| Entorno · 5 | **1 completo:** traza y continuidad del carril en los puntos contrastados. **4 parciales:** relación de la escalera de escollera con arena y talud; llegada peatonal y rampa interior; vegetación y frentes portuarios; diferencia de nivel y borde entre el mirador y la plaza. | 15/25 |
| Estratos · 4 | **3 completos:** separación paseo actual/fase industrial; eje del tablero histórico documentado en planta; doce apoyos terrestres y su sección tipo. **1 parcial:** cubierta, encuentros y cotas de esa fase fuera de los apoyos documentados. | 17,5/20 |
| Documentación · 5 | **4 completos:** catálogo y álbumes; distinción de fotos actuales, archivos y esquemas; existencia y crédito de los activos locales; registro de fuentes de cada parada. **1 parcial:** evidencia final de accesos, graderío y remate. | 9/10 |
| QA · 5 | **3 completos en su alcance:** coherencia geométrica y de plano en los puntos comprobados; paridad de galerías y enlaces en plano; separación de los estados actual e histórico en los casos probados. **1 parcial:** 3D de cambios representativos en ambos visores; falta recorrido secuencial de las diez paradas con la llegada corregida. **1 pendiente:** recorrido completo en Atlas clásico y Safari de iPhone físico. | 7/10 |
| **Cobertura** | **26 controles: 15 completos, 9 parciales y 2 pendientes. Sólo completos: 54/100.** | **73,5/100** |

La cifra ajusta el 75/100 orientativo anterior al desglosar los parciales y los límites de QA. No indica que se haya perdido geometría.

## Evidencia y límites

- [Catálogo](../../dist/assets/data/pantalan-paseo-visit.json): 10/10 paradas con álbum, 36 entradas externas (28 URLs distintas), 31 fuentes referenciadas en el registro. Las [pruebas de archivo](../../research/validate-costa-paseo-archivo.mjs) verifican crédito, licencia, tipo y los activos locales: cuatro ortos ICV distintas y un esquema propio, seis apariciones contando la repetición de una orto. No se repitió la descarga de los 28 enlaces externos.
- [Plano estático](../../dist/assets/data/pantalan-paseo-plan.json) y nativo: coinciden 10 IDs de parada y 23 de componentes/modos. [Pérgolas](../../research/validate-costa-paseo-pergolas.mjs) verifica también los enlaces. [Escollera](../../research/validate-costa-paseo-escalera-mar.mjs) conserva 111 rayos de control, que no certifican cotas reales. [Aperturas de fichas en plano](visita31-paseo-accesos-vistas-qa.json), Atlas, Simulador y emulación móvil.
- [Capturas del carril](visita31-paseo-carril-juntas-qa.json) y [de la escalera de la escollera](visita31-paseo-pantalan-escalera-escollera-visores.webp) corresponden a cambios concretos en los dos visores. [Cinta industrial](../../research/validate-costa-paseo-cinta-apoyos.mjs) contrasta doce pares de apoyos y 48 sondeos. El [banco contemporáneo](visita31-paseo-banco-remate.md) no se muestra en la fase industrial.
- [Accesos y perfiles](visita31-paseo-accesos-y-niveles-icv.md), [graderío](visita31-paseo-pantalan-graderio-evidencia.md) y [remate](visita31-paseo-remate-video-comsa.md): el expediente exige planos finales pero no se ha localizado la sección ejecutada de los vuelos y la rampa paralela ni las cotas del primer rellano. También faltan los apoyos del graderío y el encuentro real entre plaza, tarima y escollera.

No hay salas visitables que reconstruir. El bloque de estratos se dedica al tramo industrial terrestre de 1984–87; la costa moderna sigue como contexto. No se puntúan interiores ocultos de la máquina, fondos sumergidos ni la visita 32. La [pasarela propuesta al norte de la glorieta](visita31-enlace-propuesto-paseos.md) no se cuenta como obra construida. La visita 31 no pasa a la siguiente.
