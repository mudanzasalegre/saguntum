// No data texture, shader variant or street fetch until the first dusk.
export function nightLighting(options){
 const stats={ready:false,amount:0,loading:false,error:null};
 let field,controller,disposed=false,clip,mask=15;
 function start(){
   stats.loading=true;stats.error=null;
   controller=new AbortController();
   import('./night-field.js').then(api=>api.lightField({...options,stats,signal:controller.signal})).then(value=>{
     if(disposed){value.dispose();return;}
     field=value;stats.ready=true;stats.loading=false;
     field.update(stats.amount,clip,mask);
     options.changed?.();
   }).catch(error=>{
     if(disposed)return;
     stats.error=error.message;stats.loading=false;
     if(stats.amount>.001)options.unavailable?.();
     console.warn('Se conserva la luz ambiental',error);
   });
 }
 function set(amount,inside){
   if(disposed)return;
   if(inside)clip=inside;
   const entering=stats.amount<=.001;
   stats.amount=Math.max(0,Math.min(1,amount));
   if(field)field.update(stats.amount,clip,mask);
   else if(!stats.loading&&stats.amount>.001&&(!stats.error||entering))start();
 }
 function layers(streets,furniture,heritage,pier=heritage){
   mask=Number(streets)|(Number(furniture)<<1)|(Number(heritage)<<2)|(Number(pier)<<3);
   stats.layers=mask;
   field?.update(stats.amount,clip,mask);
 }
 return {stats,set,layers,dispose(){disposed=true;controller?.abort();field?.dispose();}};
}
