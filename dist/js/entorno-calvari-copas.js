// Copa de tres vuelos contrastados. LiDAR PNOA 2023, clase 5, mediana
// del 30 % más alto (p70 en adelante). Comprobación en PNOA 2024 e ICV
// 2025. Los dos centros junto a la acera admiten desplazar el tronco hasta
// 23 cm dentro de la propia copa para evitar apoyar la raíz en el pavimento.
// Fuente, cotas y tolerancias en docs/sagunto-miniatura/entornos/04-calvari.md.
const arboles=[
 [18,-210.700,87.235,5.99],
 [20,-184.644,92.691,9.25],
 [24,-231.484,89.381,6.53],
 [26,-241.238,87.401,12.23],
 [30,-228.421,100.889,12.14],
 [32,-199.902,96.374,5.33],
 [42,-237.437,99.103,7.82]
];
// Solo sustituye un candidato interpretativo que el sembrador anterior ya
// había admitido. Se preservan número, identificadores y orden de las ramas.
export function copaCalvari(seed){
 const row=arboles.find(p=>p[0]===seed);
 if(row){
  const [,x,z,height]=row;
  return {x,z,height,lidar:true};
 }
 return null;
}
