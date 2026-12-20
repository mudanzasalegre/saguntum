# Santa María · Subida virtual desde la Plaça dels Tarongers

Las tres huellas ya estaban dibujadas y se distinguen en la [vista desde la plaza publicada en 2021](https://s0.wklcdn.com/image_43/1302911/90374033/59018409.jpg) y la [foto de Joanbanjo de 2011](https://commons.wikimedia.org/wiki/File:Fa%C3%A7ana_dels_peus_de_l%27esgl%C3%A9sia_de_santa_Maria_de_Sagunt.JPG). El fallo estaba en el apoyo del modo a pie: seguía el suelo de la plaza debajo de los peldaños, y la colisión del primer tramo frenaba el avance.

Ahora el apoyo toma la altura de las caras superiores de esas tres huellas y el rellano. Sólo el propio lote de la escalerilla usa las nuevas alturas al calcular su colisión. No cambia la malla visible, no se reetiqueta el interior, no se toca la hoja cerrada y las barreras externas conservan sus segmentos. Las alturas indicadas son relativas al modelo, no mediciones de obra.

![Perfil virtual antes y después](visita01-umbral-tarongers.svg)

En Atlas progresivo y Simulador (WebKit emulado) se cerró el corte al entrar en modo a pie, tres avances terminaron delante de la hoja cerrada y tres descensos volvieron a la plaza. Los recorridos usaron el motor real de movimiento con una entrada de avance controlada en la prueba local. No se añadió un itinerario, ni se afirma acceso presencial. En CPU se comprobó también el retorno del corte y la igualdad de las consultas y segmentos fuera del tramo.
