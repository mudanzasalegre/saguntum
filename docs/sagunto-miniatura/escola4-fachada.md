# Sector 21-B · Carrer de l’Escola 4, fachada del contexto Berenguer

Corrección focal de la cara este de RC3458212YJ3935G, parte 3, arista 6 (7,719 m modelados). El frente nativo dibujaba un portal genérico central, muro vacío al sur y balcón saliente que no correspondía a los testimonios. Ahora se distinguen persiana ancha cerrada al sur, puerta peatonal de madera al norte, dos filas de dos huecos con persianas y cercos alternos; no se añade acceso ni se altera la planta, cubierta, cornisa o calle.

## Fuentes y límites
- [Catastro, foto de fachada 30/06/2014](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3458212YJ3935G).
- [Vista a pie julio 2018](https://www.google.com/maps?layer=c&cbll=39.6785873,-0.2793884) y [agosto 2022](https://www.google.com/maps?layer=c&cbll=39.6785699,-0.2793933), contraste visual, no medición. No se reutiliza ninguna imagen como textura.
- Orden, tipo y disposición observados; proporciones normalizadas, tonos y rebajes interpretativos. No hay foto reciente posterior a 2022 que confirme estado actual ni medidas de carpinterías.

## QA
Único código cambiado: `dist/js/berenguer-context.js`, módulo nativo del entorno Berenguer, con guarda de propietario/ID/arista, orientación, geometría y altura. CPU inicial y tras bindGround: 11.335 triángulos exactamente preservados, +142 netos, 8 mallas iguales, 361 rayos con fondo cerrado y 12 testigos por estado; cinco guardas negativas. Huella, límites, ruta, materiales/estratos, cubierta y colisión de huella preservados.

Comparativas WebKit en nube, WebGL2 progresivo, 800×600, sin afirmar prueba física iPhone ni Classic/WebGPU. Cámaras fijas y misma base de recopilación `6ec6ff4652651b176904fca94fd4961692b4aea6`, con las mismas capas; única diferencia el módulo nativo. A sur y B norte, todas listas, pending=0 y fabric settled, sin errores; máscaras de cambio iguales Atlas/Sim (265207 y 249200 píxeles). C alta: ambos pares visibles; base Atlas tenía carga de otros sectores pendiente (4), no se certifica carga global; cambio de píxeles en región del paño y huecos y=62–516 idéntico en ambos (295841 píxeles). Los cuatro casos de plano 2D quedaron exactos sin diferencias. No se modifica la publicación pública ni main.

[Comparativa renderizada de las tres vistas en ambos visores](escola4-visores.webp).
