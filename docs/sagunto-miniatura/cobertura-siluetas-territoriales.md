# Saguntum · Inventario de formas que se leen a distancia

La prueba construye el registro de reserva del **Atlas progresivo y Simulador** desde el catálogo local. En el árbol `4edbcfa04fd04c49ab3b84d4611cbdd89b1f2294` hay **37 visitas, 34 modelos y 23 siluetas de reserva**. Esas siluetas sirven a **26 visitas**, porque Santa María y Plaça Major, Berenguer y Diana, y las dos visitas del Pantalán comparten forma.

- **20 visitas** tienen una forma dedicada. La cobertura va desde una pieza concreta, como el Portalet, hasta varios cuerpos, como la Casa Consistorial. Una silueta no certifica el resto de la visita, alturas de campo, materiales cercanos ni interiores.
- **2 visitas** se benefician sólo de la silueta compartida de otra: Plaça Major y Diana. No quedan representados por separado el pavimento de la plaza ni el muro arqueológico.
- **4 visitas** se sirven de tres reservas específicas: Castillo, Alto Horno y los dos recorridos del Pantalán. El inventario registra su presencia; la lectura de sus piezas se comprueba por encuadres en las fichas enlazadas.
- **11 visitas** no se deben convertir en un edificio genérico: cuatro ámbitos arqueológicos más los hipogeos, la Glorieta, el Barrio Obrero, el puerto antiguo y los tres paisajes. Quedan por revisar **piezas documentadas** (por ejemplo, un muro bajo, un puente o un observatorio), así como su lectura, sus estratos y el rendimiento en los visores. Que no tengan una masa única no quiere decir que su representación esté terminada.

Repetir: `node research/mobile-atlas/silhouette-coverage.mjs dist`. [Resultado por visita](../../research/mobile-atlas/territorial-silhouette-coverage-current.json). La construcción del registro hizo **cero peticiones adicionales** una vez cargado el catálogo. No es una medición de arranque, tamaño en pantalla, fotogramas, ni una validación de Safari físico. No cambia mallas, rutas, catálogo ni Site.
