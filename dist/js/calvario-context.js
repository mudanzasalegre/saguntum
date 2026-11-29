import {createJuderiaContext} from './juderia-context.js';

// The ordinary houses share the source-preserving renderer used by the
// neighbouring quarter. Selection, paving, boundaries and resource ownership
// are independent. The Calvario enclosure belongs exclusively to calvario.js.
export function createCalvarioContext(options={}){
 // The rose street elevation is visible in the 2016 views of the plaza.
 const data=options.contextData;
 const buildings=data?.buildings?.map(b=>b.parentId==='3457201YJ3935G'?{...b,facadeColor:'#c99581'}:b);
 const context=createJuderiaContext(buildings?{...options,contextData:{...data,buildings}}:options);
 const normalize=()=>{
  context.group.name='Calvario · caserío y accesos exteriores';
  context.group.userData.id='calvario-context';
  context.group.userData.stats.preservedJuderia=true;
  context.group.traverse(object=>{
   if(object.userData.component==='juderia-pavimento')object.userData.component='calvario-pavimento-exterior';
   if(!object.isMesh)return;
   delete object.userData.juderiaContext;
   object.userData.calvarioContext=true;
  });
 };
 const bindGround=context.bindGround;
 context.bindGround=ground=>{bindGround(ground);normalize();return context;};
 normalize();
 return context;
}
