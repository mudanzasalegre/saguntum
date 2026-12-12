# Teatro · una malla más cerrada en la pasarela 04-A

La pasarela 04-A del Carrer Vell ya no se ve como una chapa lisa: la rejilla tiene aberturas más pequeñas y pletinas más anchas. No es el mismo despiece que el de [la pasarela 04-B](https://github.com/mudanzasalegre/saguntum/blob/5c6aba4c509d891a5153c2a06cb60f65b8f9de35/docs/sagunto-miniatura/visita15-carrer-vell-rejilla-04b.md). La forma de la pasarela, el murete, el firme y los apoyos siguen en su sitio.

![Antes y después de la plataforma aislada](visita15-carrer-vell-rejilla-04a.webp)

*Prueba WebGL del componente con fondo de ensayo y cámara fija. No es una foto ni la vista del Site público.*

## Qué está documentado

- [Mediciones RACONS D02, p. 110](https://contrataciondelestado.es/FileSystem/servlet/GetDocumentByIdServlet?DocumentIdParam=LBScvu%2Bq54EtpNKsRhxlqZuYpVoTeYQqHSzHKWlTsMVmI4TGVlFETH60pU2%2FlFMt97ssx%2F3w9SL7UAfbjRQ8pZyaszU4cHalid1z3RnQ8CAC1%2FzDIE0Kw%2FPWNnLS0Z0z&cifrado=QUC1GjXXSiLkydRHJBmbpw%3D%3D#page=110): la partida 5.9 especifica malla galvanizada nominal de **34 × 38 mm** para la 04-A, frente a los **35 × 70 mm** de la 04-B en la partida 5.8. La 04-A usa pletina portante descrita como 70 × 5 mm. La orientación de la malla, los extremos de paño y el tono del metal son representaciones de proyecto, no un levantamiento de la obra terminada.
- La [nota municipal de marzo de 2026](https://aytosagunto.es/es/actualidad/2026-03-30-el-ayuntamiento-de-sagunto-finaliza-las-obras-para-mejorar-el-entorno-monumental-del-castillo-y-del-teatro-romano/) confirma que se sustituyeron las pasarelas provisionales, pero no identifica el suministro instalado ni prueba la apertura de un itinerario concreto. No se toca la pasarela oeste 08 ni se extrapolan las cotas del proyecto a la obra.

## Qué se comprobó

- El casco de la 04-A conserva posiciones y cotas; la transparencia visual de la rejilla no retira la superficie de apoyo del modelo. Se eliminan 1.200 triángulos de las antiguas barras decorativas. En 996 rayos por cada visor, la diferencia queda por debajo de 1,7 cm, incluidos los antiguos relieves decorativos. El plano, las barandillas y todos los envíos del componente exterior ajenos a la 04-A coinciden.
- La máscara de la 04-B conserva su resolución y los mismos bytes. La de la 04-A se transmite por el Worker, y las dos capturas de la nueva 04-A coinciden píxel a píxel en la prueba WebGL.
- En la primera parada se verificó el enlace que distingue las dos mallas en los paneles de Atlas y Simulador, a 390 y 980 px. Se conservan las 16 paradas. Es QA de componente, no una prueba integral del Site ni un certificado de acceso presencial.
