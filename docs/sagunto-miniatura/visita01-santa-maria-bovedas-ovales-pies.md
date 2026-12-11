# Visita 01 · Santa María de Sagunt: dos bóvedas ovaladas a los pies

La maqueta repetía una crucería en todo el primer tramo de las naves laterales. En la planta de Cabrera de 1987 y en la de Juan Gomis reproducida por Zaragozá se distinguen **dos óvalos**, uno en cada nave lateral, y se separan de los recintos que llegan hasta el muro de los pies. La bóveda central conserva su crucería.

## Qué se ha reconstruido

- Dos paños ovalados, uno en el Evangelio y otro en la Epístola, con una moldura al pie del óvalo. Cada paño se integra en la bóveda de su tramo y mantiene los arcos de perímetro. Se retiran solo las dos crucerías de ese tramo que el modelo había repetido por defecto.
- Cabrera documenta un florón en la cúpula del Evangelio; se representa como una pequeña roseta esquemática, no como copia de su talla. El óvalo de la Epístola se deja liso al no disponer de detalle equivalente.
- Se conserva la cubierta exterior y las dos linternas. El modelo no crea un hueco de paso o de luz entre la bóveda y la linterna: esta conexión no está suficientemente documentada. Los semiejes y la altura del arranque son aproximaciones de la maqueta, no mediciones del templo ni prueba de acceso público.

## Referencias

- [Valentín Cabrera Fombuena, *La iglesia parroquial de Santa María de Sagunto*, ARSE 22 (1987)](https://www.centroarqueologicosaguntino.es/uploads/descargas/295_23_La_Iglesia_parroquial_de_Santa_Maria_de_Sagunto_22.pdf), planta en p. impresa 32 y [descripción de la cúpula del Evangelio en la transcripción parroquial](https://santamariasagunto.wordpress.com/historia/).
- [Arturo Zaragozá, *Arquitectura gótica valenciana* (2000)](https://s7c2544f157bee7c3.jimcontent.com/download/version/1585397517/module/11331708594/name/2000._Arquitectura_Gotica_Valenciana.pdf), p. impresa 74, planta y sección según Juan Gomis. Las dos plantas sirven para reconocer el tipo y la posición, no para deducir decoración ni forma de los huecos actuales.
- [Vista hacia los pies, Joanbanjo, 31 agosto 2011](https://commons.wikimedia.org/wiki/File:Església_de_santa_Maria_de_sagunt,_vista_cap_als_peus.JPG). Referencia del encuentro entre naves y tono de los paños, no prueba de nuevos ornamentos.

## Validación

- [Antes y después en Atlas y Simulador](./visita01-santa-maria-bovedas-ovales-pies-visores.webp), mismas cámaras interior norte y sur; WebGL2; fila Atlas capturada desde el constructor 3D del visor, fila Simulador desde la ruta de visita.
- Se compararon 115 lotes ajenos a la intervención, 25 vanos registrados, 16 paradas y las dos linternas exteriores, sin cambios. Catorce rayos desde debajo alcanzan el paño en la malla. La separación mínima comprobada con el perfil superior modelado supera 0,93 m en ambos lados. **Corte** retira los paños y conserva los arcos de perímetro.
- El worker de producción devuelve los dos paños interiores. No se altera la miniatura móvil exterior, el Site ni Unreal. Quedan por revisar la geometría de cada capilla y el entorno de la iglesia.
