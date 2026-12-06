# Sector 20 · Doctor Palos frente a Ereta de Porriti

Se incorporan a Atlas y Simulador **dos envolventes** de la manzana al sur de la avenida. Antes se veía la ortofoto de esos tejados pegada al suelo. El lote recupera la presencia del edificio a escala de calle y la diferencia entre las dos cubiertas. **No reconstruye el alzado real**: conserva paredes neutras, sin inventar balcones, puertas, ventanas, comercios ni alturas interiores. Los dos cuerpos no afirman dos fincas, dos comunidades o determinada numeración.

![Frente vacío y envolventes en los dos visores](sector20-doctor-palos-render.webp)

## Delimitación y altura

Las plantas se interpretaron sobre ICV 2025 y se contrastaron con PNOA 2015/2021. Se mantuvo la plaza pública del otro lado, el corredor posterior y las plantas vecinas. El [contraste previo por manzanas](sector20-frentes-manzanas.md) conserva la ventana en la que Catastro INSPIRE 2026 no aporta huellas. Los nuevos contornos **no son parcelas catastrales** ni un replanteo. Los vértices ilustrativos en el código tienen decimales para evitar fisuras, no precisión de centímetros.

| Envolvente | Huella interpretada | Cota absoluta de cubierta adoptada |
|---|---:|---:|
| Esquina oeste, hacia Sant Cristòfol | ~218 m² | 60,78 m |
| Cuerpo central hacia Doctor Palos | ~638 m² | 66,55 m |

En el ICV 2015 de 1 m se sumó MDT a la superficie normalizada de edificios en centros de píxel a más de 1,25 m del perímetro interpretado. La parte oeste tiene 149 muestras con mediana absoluta de 60,77 m. La central tiene 503, mediana 66,54 m, y zonas más altas y más bajas. Se representa su nivel dominante, no se extrapola a casetones, desniveles posteriores o terrazas. Las cotas están en el datum de las fuentes de relieve y la base de las paredes sigue la malla de cada visor. No se toca el relieve ni se habilitan pasos ni se cambian colisiones.

![Dibujo de ambas huellas sobre el ICV 2025 y contraste histórico de elevación](sector20-doctor-palos-planta.webp)

**Control:** las dos huellas no solapan ninguna de las 38 partes candidatas de las dos cartografías Atlas y las teselas territoriales consultadas, ni cruzan los ejes viales cercanos. Comparten una sola arista y en ella solo se dibuja el desnivel de cubierta. Pruebas Node: cotas, normales, ausencia del muro interior duplicado y exclusión cuando el recorte o el suelo no son válidos. Se repitieron cámaras de calle y aéreas en ambos visores con Chromium/WebGL sin errores de página. Esto no valida WebGPU, móviles ni el sistema de navegación.

**Fuentes:** [ICV 2025, ortofoto real RGBI 15 cm, CC BY](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), WMS 0202_2025PVAL0015; [PNOA histórico IGN/CNIG 2015/2021, CC BY 4.0](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities); [ICV MDSn/MDT 1 m de 2015, hoja 0668](sector20-petres-cubiertas.md). Ninguna foto de calle se copió como textura. Quedan por contrastar el alzado de Doctor Palos frente a la plaza, el giro hacia Sant Cristòfol y la fachada trasera. El sector 20 sigue abierto.

## Comprobación de las referencias de alzado, 6 de diciembre de 2026

- La [Sede de Catastro](https://www1.sedecatastro.gob.es/CYCBienInmueble/OVCListaBienes.aspx?rc1=3061601&rc2=YJ3936A) identifica la parcela **3061601YJ3936A** como avenida Doctor Palos 25. Las fichas de [25](https://www.fotocasa.es/es/maps/valencia-provincia/sagunto-sagunt/avenida-doctor-palos/25/mn) y [27](https://www.fotocasa.es/es/maps/valencia-provincia/sagunto-sagunt/avenida-doctor-palos/27/mn) apuntan a la misma [foto catastral de junio de 2014](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3061601YJ3936A), no a dos tomas. La ortofoto ICV 2025 muestra el corredor entre los bloques; es compatible con una vista hacia el nordeste desde Sant Cristòfol, pero no se ha registrado todavía con precisión ni acredita un paso público. Las fotos vecinas de 3061001 y 3062607 no muestran los huecos buscados.
- La [reforma de un bajo en el 27 en 2019](https://www.elperiodic.com/sagunto/justicia-pone-funcionamiento-nuevo-juzgado-primera-instancia-instruccion-sagunto_647578) no demuestra qué elementos exteriores cambiaron. Hace falta otra toma, frontal a la avenida y posterior a esa fecha, antes de modelar sus accesos.
- El [acta de permiso de 2001](https://aytosagunto.es/media/0wfnwlev/pv010927.pdf#page=13), expediente 65/01-C, menciona un garaje en la esquina. No da parcela ni acceso: no se asigna a la rampa fotografiada ni al aparcamiento posterior bajo la plaza.
- El juzgado del **24** sí tiene [parcela oficial 3162604YJ3936A](https://dogv.gva.es/datos/2026/06/05/pdf/2026_15701_es.pdf#page=2) y [foto municipal de su fachada](https://aytosagunto.es/media/pvwjpiko/28-juzgados_0042-602.jpg). Sus tres piezas existentes en Atlas y Simulador se encuentran al este (E 733066–733097), en el **sector 21**, no son los volúmenes del 25/27 aquí reconstruidos. La imagen se reserva para revisar el 21 y no se reutiliza como textura.

No se han añadido huecos, rampa ni equipamiento a partir de estas comprobaciones.
