# San Fernando · El talud al norte de la cubierta no pide un rebaje uniforme

![Ortofoto del tramo y diferencias con el terreno ICV 2015 en los tres cálculos de malla](visita16-san-fernando-talud-norte-controles-icv2015.webp)

Se comprobó la franja E733190–733204 / N4395309–4395314 (ETRS89, huso 30), al norte de la cubierta de cuatro paños. Queda fuera del marco, de la reja y de la rampa alta. Los [ensayos previos](visita16-san-fernando-ladera-norte-cubierta.md) detectaron un exceso de altura en algunos puntos; al recorrer toda la franja se ven también **celdas donde la malla queda baja**.

## Qué rectificaría cada visor, y qué no

De 70 celdas, se conservaron 44 en las que las superficies MDT y MDS del ICV de 2015 difieren como máximo 0,12 m. El filtro evita muchas lecturas mixtas, pero no identifica por sí solo suelo desnudo; ambos productos proceden de la misma campaña. Entre las 44, **cinco** quedan por encima del MDT en más de 0,25 m en los tres cálculos de malla y **trece** quedan por debajo en más de 0,25 m. La sobrealtura común se concentra al sureste. Doce de las trece celdas bajas comunes están en las dos filas más septentrionales.

- En **E733201,5 / N4395309,5** el MDT da **138,40 m** y los cálculos de malla dan **139,54 / 139,55 / 139,80 m** (Atlas, Atlas con densidad móvil y Simulador).
- En **E733192,5 / N4395312,5** el MDT da **141,46 m** y los mismos cálculos dan **141,16 / 141,20 / 141,20 m**. La malla ya queda baja en ese lado.
- Como contraprueba numérica, **restar 0,30 m a toda la muestra** empeoraría el RMS de **0,58 / 0,52 / 0,53 m** a **0,69 / 0,66 / 0,64 m**. No se aplicó ese rebaje en el visor. No conviene extender al norte la corrección del punto alto.

## Cómo se obtuvo la comparación

Se usaron ventanas de 1 m de los rásteres [MDT](https://descargas.icv.gva.es/dcd/03_mde/02_mdt/2015_PVAL_0100/01_Malla/01_25830_01_Hoja_CV50_03_TIF/030201_MDT_2015PVAL0100_25830_01_Hoja_CV50_0668.tif) y [MDS](https://descargas.icv.gva.es/dcd/03_mde/04_mds/2015_PVAL_0100/01_Malla/01_25830_01_Hoja_CV50_03_TIF/030401_MDS_2015PVAL0100_25830_01_Hoja_CV50_0668.tif), hoja 0668. La [tabla de las 70 celdas](visita16-san-fernando-talud-norte-controles-icv2015.csv) separa las cotas base, la consulta analítica y la malla, para que la interpolación de las caras no se confunda con la cota del terreno de origen. El MDT de 2015 es también el origen de la banda occidental promediada que ya incluye la maqueta; el contraste mide cómo se representa esa fuente a otra resolución, no valida el terreno con una campaña independiente.

Se reprodujo la construcción local del relieve con los módulos de terreno de la rama b431c671, sus rejillas de elevación, la densidad móvil de Atlas y los rayos sobre la malla local del Simulador. La prueba está acotada al terreno: no carga el resto de la escena ni comprueba acabados, caminos, controles o un teléfono físico. La ortofoto ICV 2025 sitúa la franja y la cubierta, no mide desniveles. La siguiente prueba útil es repetir estos **mismos centros** con el [MDT/MDS PNOA de 2023](visita16-san-fernando-cubierta-rampa-perfiles.md) y, si coinciden los signos, ensayar sólo el contacto respaldado. La maqueta y el Site siguen intactos. No se abre ningún paso.

Cartografía y datos: [Institut Cartogràfic Valencià, vuelo 2015 y ortofoto 2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es). Gráfico y anotaciones propios.
