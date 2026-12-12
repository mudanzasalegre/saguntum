// Present-day rock exposures traced on the PNOA orthophoto; their fissures,
// small lips and individual stones are a visual interpretation. The ICV
// bare-earth surface already carries the major scarps and the western ditch.
const exposures = {
  ciudadela: [
    [[-0.2821775,39.6762606],[-0.2821659,39.6762389],[-0.2821308,39.676228]],
    [[-0.2821168,39.6762153],[-0.2820958,39.6761972],[-0.2820911,39.6761791]],
    [[-0.2820865,39.6762226],[-0.2820725,39.6761936]],
    [[-0.2820398,39.6761574],[-0.2820117,39.6761629],[-0.2819954,39.6761448]],
    [[-0.2819954,39.6761249],[-0.281979,39.6761013],[-0.2819697,39.6760887]],
    [[-0.2818833,39.6761393],[-0.2818413,39.6761448],[-0.2818202,39.6761357]],
    [[-0.2818179,39.6761321],[-0.2817852,39.6761375],[-0.2817572,39.6761357]],
    [[-0.2817432,39.6761321],[-0.2817081,39.6761393]],
    [[-0.2816778,39.6761321],[-0.2816521,39.676143],[-0.2816101,39.6761411]],
    [[-0.281589,39.6761448],[-0.2815587,39.676143],[-0.2815237,39.6761484]],
    [[-0.2815026,39.6761502],[-0.281484,39.6761538],[-0.2814629,39.6761484]],
    [[-0.2814419,39.6761448],[-0.2814069,39.676152]],
    [[-0.2813555,39.6761466],[-0.2813228,39.6761556]],
    [[-0.2812457,39.6761411],[-0.2812201,39.6761448]],
    [[-0.2817081,39.6760615],[-0.2816731,39.676067],[-0.2816404,39.6760597]],
    [[-0.2816054,39.6760651],[-0.2815704,39.6760742]],
    [[-0.2814956,39.6760633],[-0.2814676,39.676067]],
  ],
  'san-fernando': [
    [[-0.2819487,39.6759258],[-0.281902,39.6759204],[-0.281874,39.6758824]],
    [[-0.2818599,39.6759113],[-0.2818436,39.675895],[-0.2818202,39.6758896]],
    [[-0.2818156,39.6758806],[-0.2817805,39.675877],[-0.2817549,39.6758589]],
    [[-0.2818086,39.6758462],[-0.2817782,39.6758353]],
    [[-0.2817058,39.6757684],[-0.2816801,39.675763],[-0.2816568,39.675743]],
    [[-0.2816101,39.6757177],[-0.2815914,39.6757014]],
    [[-0.2816194,39.6756381],[-0.281582,39.6756435],[-0.2815447,39.6756417]],
    [[-0.2815493,39.6756544],[-0.281519,39.6756616]],
    [[-0.281505,39.6756073],[-0.281484,39.6755947]],
    [[-0.2814723,39.6757105],[-0.2814559,39.6756888]],
    [[-0.2813438,39.6756182],[-0.2813322,39.6755929],[-0.2813135,39.6755784]],
  ]
};
const noise = n => {
  const f=Math.sin(n*31.71+.48)*7391.53;
  return f-Math.floor(f);
};

// Each narrow lens beds into the measured slope on both ends. Gaps allow
// soil to show through. Sample every vertex against the final render mesh.
export function buildWestRock({batch,keyFor,project,heightAt,detail='full',qa={}}) {
  const compact=detail!=='full';
  let count=0,triangleCount=0;
  for(const [region,lines] of Object.entries(exposures)){
    const key=keyFor(region,'afloramientos-occidentales','unknown','east-rock');
    lines.forEach((line,index)=>{
      if(compact && index%3===2)return;
      const points=line.map(p=>project(...p));
      for(let j=1;j<points.length;j++){
        const a=points[j-1],b=points[j],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
        const seed=index*7+j,nx=-dz/len,nz=dx/len;
        const crown=.16+noise(seed+1)*.33,width=.33+noise(seed+2)*.43;
        // Clockwise, looking down on x/east and z/south (upper face normal +Y).
        const outline=[[.05,.12],[.13,.67],[.61,.82],[.93,.39],[.96,-.15],[.64,-.51],[.17,-.58]];
        function at(t,side,height){
          const x=a.x+t*dx+side*width*nx,z=a.z+t*dz+side*width*nz;
          return [x,heightAt(x,z)+height,z];
        }
        const base=outline.map(([t,n])=>at(t,n,-.15));
        const lift=outline.map((_,k)=>.3+.55*noise(seed*11+k));
        const top=outline.map(([t,n],k)=>at(.49+(t-.49)*.9,n*.83,crown*lift[k]));
        const mid=at(.45,-.05,crown),faces=[],layers=[];
        const tint=.88+noise(seed+4)*.2;
        // A paler lip and subdued lower fractures in the exposures below
        // Ciudadela. This is a material gradient, not a traced geologic seam.
        const applyLayers=region==='ciudadela';
        const low=-.15/crown;
        const shade=(height,x)=>{
          const light=Math.max(0,Math.min(1,(height-.06)/.83));
          const stratum=.97+.033*Math.sin(height*9.5+noise(seed+12)*1.6+x*.38);
          const base=tint*(.81+.27*light)*stratum;
          return [base*(1+.026*light),base,base*(.962+.018*light)];
        };
        for(let k=0;k<top.length;k++){
          const m=(k+1)%top.length;
          faces.push(...mid,...top[k],...top[m],...base[k],...base[m],...top[m],...base[k],...top[m],...top[k]);
          if(applyLayers)layers.push(...shade(1,mid[0]),...shade(lift[k],top[k][0]),...shade(lift[m],top[m][0]),
            ...shade(low,base[k][0]),...shade(low,base[m][0]),...shade(lift[m],top[m][0]),
            ...shade(low,base[k][0]),...shade(lift[m],top[m][0]),...shade(lift[k],top[k][0]));
        }
        batch.raw(key,faces,tint);
        if(applyLayers){
          const c=batch.parts.get(key).c,first=c.length-layers.length;
          for(let k=0;k<layers.length;k++)c[first+k]=layers[k];
        }
        count++;triangleCount+=faces.length/9;
      }
    });
  }
  qa.westRock={outcrops:count,triangles:triangleCount};
  return qa.westRock;
}
