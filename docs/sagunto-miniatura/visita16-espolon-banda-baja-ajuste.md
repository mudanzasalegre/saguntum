# Visita 16 · La banda baja al pie del Espolón

El [LiDAR original del ICV y el MDT de 1 m](visita16-espolon-retorno-retornos-2015.md) distinguen el terreno bajo el retorno angular del borde alto junto a la fábrica. La maqueta alisaba demasiado la primera franja. Este ajuste recupera parte del desnivel relativo sin mover la plataforma, los muros ni la senda inferior; no recrea cimientos ni añade un acceso.

![Comparación con la misma cámara en Atlas y perfiles en Simulador](visita16-espolon-banda-baja-ajuste.webp)

| Error cuadrático medio frente al ICV | Atlas | Simulador |
| --- | ---: | ---: |
| Ladera exterior, 12 retornos | 1,81 → 1,68 m | 1,91 → 1,76 m |
| Banda baja, 9 retornos | 3,89 → 3,26 m | 3,91 → 3,34 m |
| Borde alto, 7 retornos | 1,22 → 1,22 m | 1,26 → 1,26 m |

En el control C (E 732975,35 / N 4395418,25), con referencia MDT de **152,50 m**, la cota renderizada pasa de **156,85 a 155,85 m en Atlas** y de **156,85 a 156,07 m en Simulador**. La banda aún queda demasiado alta: no se fuerza toda la diferencia, porque un ensayo más agresivo causaba una concavidad artificial debajo del retorno.

El ajuste se limita también con la distancia a la senda. Se controlaron siete cortes separados 1 m con muestras cada 25 cm: no aparece una nueva inversión superior a 6 cm entre muestras consecutivas en la banda exterior examinada. Las siete muestras de eje y las siete del pie permanecen dentro de un centímetro en ambos visores; el cambio nunca se aplica a la fábrica. Se usó la malla visible, no el terreno grueso descartado por el material. Coordenadas, cotas y controles en el [CSV](visita16-espolon-banda-baja-ajuste.csv).

Se verificaron Atlas 3D emulado, Simulador 3D en escritorio y el plano móvil emulado. No es una comprobación en un iPhone físico. Sin publicación del Site.
