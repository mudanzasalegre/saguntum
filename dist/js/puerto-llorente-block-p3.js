// RC8240511YJ3984A P3, Llorente: CNIG paired 50 cm 2023–24
// 22 interior samples support a flat rear volume y24.70–24.77m; one lower
// boundary transition is excluded. Public 2017/22 views and ICV25 corroborate
// the tall plain body. Preserve all lower facade apertures, sibling bodies,
// holes and claims, and avoid reintroducing a native-owned aerial duplicate.
const id='cat-8240511YJ3984A_part3-0',target=24.735,ring=[[[8225.1,1158.8],[8225.4,1159.1],[8229.1,1153.3],[8226.3,1151.5],[8222.8,1157.3],[8224.1,1158.2]]],fabric=["cat-8240511YJ3984A_part3-0","s/s/c/s/c/s",null,null,1971,"cve5cl"],natives={"cat-8240511YJ3984A_part1-0":{"coord":[[-0.222991,39.661174],[-0.2230202,39.6611898],[-0.2230027,39.6612114],[-0.2229735,39.6611959],[-0.222991,39.661174]],"holes":[],"h":3.1,"levels":1,"color":"#a4988a","date":"2026-08-21"},"cat-8240511YJ3984A_part2-0":{"coord":[[-0.2230202,39.6611898],[-0.223038,39.6611989],[-0.2229631,39.6612849],[-0.2229953,39.6613022],[-0.2229626,39.6613409],[-0.2228796,39.6612981],[-0.2229129,39.6612616],[-0.2228906,39.6612496],[-0.2228581,39.6612873],[-0.2228123,39.6612638],[-0.2229258,39.6611397],[-0.2229516,39.6611532],[-0.2229334,39.6611745],[-0.2229735,39.6611959],[-0.2230027,39.6612114],[-0.2230202,39.6611898]],"holes":[[[-0.2229573,39.6612606],[-0.2229748,39.6612402],[-0.222939,39.6612214],[-0.2229216,39.661241],[-0.2229573,39.6612606]]],"h":16.0,"levels":5,"color":"#b4a091","date":"2026-08-21"},"cat-8240511YJ3984A_part3-0":{"coord":[[-0.223038,39.6611989],[-0.2230687,39.6612153],[-0.2230256,39.6612668],[-0.2229934,39.6612498],[-0.223038,39.6611989]],"holes":[],"h":11.4,"levels":6,"color":"#ac9f90","date":"2026-08-21"},"cat-8240511YJ3984A_part4-0":{"coord":[[-0.2229516,39.6611532],[-0.222991,39.661174],[-0.2229735,39.6611959],[-0.2229334,39.6611745],[-0.2229516,39.6611532]],"holes":[],"h":18.0,"levels":6,"color":"#afa698","date":"2026-08-21"},"cat-8240511YJ3984A_part5-0":{"coord":[[-0.2228581,39.6612873],[-0.2228906,39.6612496],[-0.2229129,39.6612616],[-0.2228796,39.6612981],[-0.2228581,39.6612873]],"holes":[],"h":18.0,"levels":6,"color":"#b69f92","date":"2026-08-21"}};
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
export function llorenteP3Near(b,rings,floor,f,oldTop){
 return b.id===id&&b.height===8.6&&b.heightSource==='lidar'&&b.levels===6&&b.usage==='residential'&&b.roofColor==='#b2a494'&&same(rings,ring)&&same(f,fabric)&&Number.isFinite(floor)&&floor>=6&&floor<=8&&Math.abs(oldTop-floor-8.6)<.01?target:null;
}
export function llorenteP3Native(row,all,outer,ground,stockTop){
 const valid=(v,k)=>v?.id===k&&v.parentId==='8240511YJ3984A'&&same(v.coordinates,natives[k].coord)&&same(v.holes,natives[k].holes)&&v.displayHeightM===natives[k].h&&v.levels===natives[k].levels&&v.roofColor===natives[k].color&&v.sourceDate===natives[k].date;
 return row.id===id&&valid(row,id)&&Object.keys(natives).every(k=>all.filter(v=>valid(v,k)).length===1)&&all.filter(v=>v.parentId==='8240511YJ3984A').length===5&&outer.length===4&&outer.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z))&&Number.isFinite(ground)&&ground>=6&&ground<=8&&Math.abs(stockTop-ground-11.4)<.05?target:null;
}

// Low territorial shell of the same P3. Native Barrio owns the entire parcel
// context and will replace it through the ordinary resident-group swap. This
// is a visual-ID claim only: no footprint/road/vegetation/collision claim.
const barrioRecord={"date":"2026-11-21","anchor":[-0.2254082,39.661704],"footprint":[[-0.22616038,39.66252697],[-0.22423655,39.66150936],[-0.22417044,39.66158339],[-0.22298728,39.66095755],[-0.2232385,39.66067623],[-0.22442166,39.66130207],[-0.22483155,39.66084307],[-0.22618784,39.66156049],[-0.2259829,39.66178999],[-0.22655043,39.66209019]],"coreIds":["8040502YJ3984A","8040503YJ3984A","8040504YJ3984A","8040505YJ3984A","8040506YJ3984A","8040507YJ3984A","8041601YJ3984A","8041602YJ3984A","8041608YJ3984A","8041609YJ3984A","8041610YJ3984A","8041611YJ3984A","8041612YJ3984A","8041613YJ3984A","8041614YJ3984A","8041615YJ3984A","8041616YJ3984A","8041617YJ3984A","8041701YJ3984A","8041704YJ3984A","8041705YJ3984A","8041706YJ3984A","8041707YJ3984A","8041708YJ3984A","8041709YJ3984A","8041710YJ3984A","8041711YJ3984A","8041712YJ3984A","8041713YJ3984A","8041714YJ3984A","8041715YJ3984A","8041716YJ3984A","8041717YJ3984S","8140501YJ3984A","8140502YJ3984A","8140503YJ3984A","8140504YJ3984A","8140505YJ3984A","8140506YJ3984A","8140507YJ3984A","8140508YJ3984A","8140509YJ3984A","8140510YJ3984A","8140511YJ3984A","8140512YJ3984A","8140513YJ3984A","8140514YJ3984A","8140901YJ3984A","8140902YJ3984A","8140903YJ3984A","8140904YJ3984A","8140905YJ3984A","8140906YJ3984A","8140907YJ3984A","8140908YJ3984A","8140909YJ3984A","8140910YJ3984A","8140911YJ3984A","8140912YJ3984A","8140913YJ3984A","8140914YJ3984A","8140915YJ3984A","8140916YJ3984A","8141705YJ3984A","8141706YJ3984A","8141707YJ3984A","8141708YJ3984A","8141709YJ3984A","8141710YJ3984A","8141711YJ3984A","8141712YJ3984A","8141713YJ3984A","8141714YJ3984A","8141715YJ3984A","8240601YJ3984A","8240602YJ3984A","8240603YJ3984A","8240604YJ3984S","8240605YJ3984A","8240606YJ3984A","8240607YJ3984A","8240608YJ3984A","8240609YJ3984A","8240610YJ3984A","8240611YJ3983G","8240612YJ3984A","8240613YJ3984A","8240614YJ3984A","8240615YJ3984A","8240616YJ3984A","8240617YJ3984A","8240618YJ3984A","8240619YJ3984A","8240620YJ3984A","8240621YJ3984A"]};
const nativeCorners=[ring[0][1],ring[0][4],ring[0][3],ring[0][2]];
export function llorenteP3Silhouette(THREE,record,place,project,heightAt){
 if(!record||record.id!=='barrio-obrero'||place?.id!==record.id||record.region!=='puerto'||record.stateAsOf!==barrioRecord.date||
    !same(record.coordinate,barrioRecord.anchor)||!same(record.footprint,barrioRecord.footprint)||record.scene||
    !same(record.catastroBuildingIds,barrioRecord.coreIds))return null;
 const geo=natives[id].coord.slice(0,-1);
 if(geo.length!==nativeCorners.length||!geo.every((ll,i)=>{const p=project(...ll),q=nativeCorners[i];return Math.hypot(p.x-q[0],p.z-q[1])<.12;}))return null;
 const outer=ring[0],ground=outer.map(([x,z])=>heightAt(x,z));
 if(!ground.every(y=>Number.isFinite(y)&&y>=6&&y<=8))return null;
 const positions=[],colors=[],wall=new THREE.Color('#c9bdaa'),roof=new THREE.Color(natives[id].color);
 const tri=(A,B,C,want,c)=>{
  const U=B.map((v,i)=>v-A[i]),V=C.map((v,i)=>v-A[i]),N=[U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]];
  if(Math.hypot(...N)<1e-8)return;
  if(N.reduce((s,v,i)=>s+v*want[i],0)<0)[B,C]=[C,B];
  for(const p of [A,B,C]){positions.push(...p);colors.push(c.r,c.g,c.b);}
 };
 const top=outer.map(([x,z])=>[x,target,z]),base=outer.map(([x,z],i)=>[x,ground[i]-.2,z]);
 const area=outer.reduce((s,[x,z],i)=>{const q=outer[(i+1)%outer.length];return s+x*q[1]-q[0]*z;},0),sign=Math.sign(area);
 for(let i=0;i<outer.length;i++){
  const j=(i+1)%outer.length,dx=outer[j][0]-outer[i][0],dz=outer[j][1]-outer[i][1],N=[sign*dz,0,-sign*dx];
  tri(base[i],base[j],top[j],N,wall);tri(base[i],top[j],top[i],N,wall);
 }
 const t=THREE.ShapeUtils.triangulateShape(outer.map(p=>new THREE.Vector2(...p)),[]);
 for(const p of t)tri(top[p[0]],top[p[1]],top[p[2]],[0,1,0],roof);
 if(positions.length!==144)return null;
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88}));
 mesh.name='Teodoro Llorente · volumen posterior P3';mesh.castShadow=true;mesh.receiveShadow=true;
 const group=new THREE.Group();group.add(mesh);group.userData.visualClaimIds=[id];group.userData.claims=[];
 group.userData.sourceId=id;group.userData.contextRoofY=target;return group;
}
