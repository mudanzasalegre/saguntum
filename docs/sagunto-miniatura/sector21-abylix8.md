# Sector 21 · Cuerpo de calle en Abylix 8 (E4)

Se recupera en Atlas la pieza `cat-3558505YJ3935H_part1-0`, 58,716 m². Su borde norte aporta unos 6,44 m de frente a Abylix; el cuerpo estrecho al este, `part2-0`, ya estaba representado. El nombre y número proceden de la ficha histórica, no se usan para generar portales u otros detalles actuales.

La ortofoto ICV 2025 muestra cubierta construida en el frente, alineada con el perímetro. En la prolongación trasera hay una superficie de aspecto distinto; no se atribuye material, uso ni forma específica al fondo a partir del color. El MDSnE ICV 2015 da 33 píxeles íntegros de 1 m dentro del anillo: 5,81–7,40 m, mediana 6,71 m, ninguno a cero. La cota de entrada de la pieza sigue siendo 7 m en los dos modelos. Atlas ya registraba diez muestras, cobertura 100 % y P95 de 7,5 m. No se convierte el campo urbanístico de 6 m de la ficha en una medición de altura actual.

El contacto de ~0,0234 m² (0,039915 %) con la máscara sur `cat-3558510YJ3935H_part1-0` se exceptúa solo si coinciden el identificador de la pieza y los dos anillos. No se toca el cuerpo este, el vecino, la geometría de cubierta, la calle ni el Simulador. La fachada queda con el tratamiento de contexto: la foto histórica no acredita la distribución actual de los huecos.

## Fuentes

- [Ortofoto verdadera ICV 2025, RGB de 15 cm](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733472,4395650,733499,4395680&WIDTH=540&HEIGHT=600&FORMAT=image/jpeg). Referencia, no textura.
- [MDSnE ICV 2015, hoja 0668](https://descargas.icv.gva.es/dcd/03_mde/05_mdsn/2015_PVAL_0100/21_MallaEdif/01_25830_01_Hoja_CV50_03_TIF/030521_MDSnE_2015PVAL0100_25830_01_Hoja_CV50_0668.tif), ventana E733471–733500, N4395649–4395681 (EPSG:25830). [Método de muestreo](../../research/geospatial/audit_roof_heights.py) sobre la tesela `6_-2`.
- [Ficha municipal 35585-05, Tomo I, PDF p. 166](https://aytosagunto.es/media/y1zhyqmy/04-95pl_tomoi_opt.pdf#page=166), Abylix 8. La ficha de la página 167, Abylix 10, es de la parcela 06, no de la máscara sur (parcela 10).

- [Foto catastral de la misma parcela](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3558505YJ3935H), con fecha EXIF de 30/06/2014. Muestra enfoscado claro, zócalo oscuro y rejas, pero no identifica por sí sola el reparto entre los dos cuerpos ni los acabados actuales. No se ha usado como textura.

Sector 21 en curso; sector 20 en pausa. Sin cambios en `main` ni en el Site.

## Comprobación local

[Comparación aérea de Atlas antes y después](sector21-abylix8-comparacion.webp). Un encuadre peatonal adicional permite ver el paramento recuperado; por la estrechez de la calle no muestra la fachada entera. Se comprobó el Simulador WebGL2, sin cambios, en las vistas peatonal y aérea con tesela `6_-2` y red `3_-1`. No hubo errores de página. Pasaron 64 pruebas de regresión de los sectores 20 y 21.

Once de los 64 candidatos del cribado han sido recuperados y comprobados; quedan 53. El cribado no mide el porcentaje completado del sector.
