# Sector 21 · Plaça de l’Hospital: continuidad norte

Se prolonga **12,63 m²** la malla de [enlosado interior](sector21-hospital-pavimento.md), de 148,09 a 160,72 m². Sólo se cambia el perímetro, en la franja E733238,8–733248,7. Se conserva el material procedural, el origen de las losas y su adaptación al terreno. No cambia la rasante, la colisión, la navegación ni la calzada diagonal.

## Registro de la franja

- Contraste a la misma extensión EPSG:25830, E733225–733273 / N4395775–4395819, con [PNOA 2021](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=PNOA2021&STYLES=&SRS=EPSG:25830&BBOX=733225,4395775,733273,4395819&WIDTH=320&HEIGHT=293&FORMAT=image/jpeg), [PNOA 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=PNOA2024&STYLES=&SRS=EPSG:25830&BBOX=733225,4395775,733273,4395819&WIDTH=320&HEIGHT=293&FORMAT=image/jpeg) e [ICV 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733225,4395775,733273,4395819&WIDTH=320&HEIGHT=293&FORMAT=image/jpeg). En las tres se aprecia una banda clara al norte de la copa principal; en la de 2025 las sombras ocultan parte del extremo este. El contorno es conservador, no una restitución de los bordillos.
- La [vista a pie de diciembre de 2021](https://s1.wklcdn.com/image_43/1302911/90373989/59017984.400x300.jpg) distingue las losas y el borde de ladrillo. No permite fijar la planta o altura de ese borde ni todos los alcorques. No se copian píxeles de las fotos al modelo.
- La franja queda íntegra en la plaza cartografiada por [OSM 674644214](https://www.openstreetmap.org/way/674644214), a más de 2,18 m de su límite, 2,25 m de las huellas servidas y 12,46 m del eje diagonal más cercano. Son distancias de contraste del modelo, no límites catastrales ni levantamientos de campo.

## Comprobación y transferencia

El [anillo en coordenadas reales](../../dist/js/sagunto-hospital-paving.js) permite trasladar esta corrección a otro visor. La referencia de cámara local es E733242,8 / N4395798,0, a 15 m sobre la superficie de cada visor, mirando a E733243,9 / N4395801,5. El material y la adaptación al terreno son específicos del render web: trasladar el contorno no equivale a verificar una compilación nativa de Unreal.

En las pruebas locales, E733240/N4395801,70 y E733245/N4395802,80 dejan de mostrar sólo la superficie base bajo el enlosado: la nueva malla queda a 0,105 m de la cota de apoyo en Atlas y en el Simulador WebGL2. Quedan intactos el interior previo, los dos puntos fuera de esta franja, la calle diagonal y el cruce de Doctor Palos. Pasan 130 pruebas de los sectores 20/21 y no hubo errores de página. Los bordes bajos, los alcorques y el resto de la plaza quedan pendientes de referencias más precisas.

![Antes y después desde la misma cámara en cada visor](sector21-hospital-pavimento-norte-comparacion.webp)
