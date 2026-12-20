# Teatro Romano · Volver a la parada al cambiar de época

Al pulsar dos veces **Antes de la reforma** mientras se cargaba la maqueta histórica, la visita podía olvidar la parada desde la que se había abierto. También podía perderla si el visitante pulsaba **Actual** antes de terminar la carga o si el modelo histórico no llegaba a cargar.

Atlas progresivo y Simulador conservan ahora la parada, su enlace y la lectura abierta. Si la carga se interrumpe antes de mostrar la maqueta anterior, se queda en la vista actual sin volver a encuadrarla. Si completa la visita histórica, **Actual** recupera la parada y su encuadre. No se modifica la geometría, los accesos ni el Atlas clásico.

[Pruebas](visita15-regreso-summa-cavea-prueba.json): 14 casos dirigidos en Summa cavea, con teclado real, una carga de ortofoto retenida o un fallo de carga provocado en el entorno de prueba. En la base se reprodujo la pérdida de parada; con el cambio se recupera. También se ensayó la vuelta normal y el cambio superó seis sesiones con el resto de la rama. WebKit emulado, no comprobación en Safari físico ni prueba de tiempos de carga.
