// Industrial nave on Teodoro Llorente: RC8240510YJ3984A. Public street
// views 2015, 2017, 2022 show two high barred openings per side, one wide
// closed corrugated metal gate with inset leaf, brown plinth and red fascia.
// Approximate visual proportions only. No logos, lettering or copied photo.
// Existing footprint, roof, physical collision, neighbors and access remain.
const id='cat-8240510YJ3984A_part1-0',ring=[[[8204.6,1145.8],[8208.1,1148.0],[8211.1,1150.0],[8214.7,1152.2],[8217.1,1153.7],[8218.0,1154.3],[8221.5,1156.5],[8222.8,1157.3],[8226.3,1151.5],[8228.8,1147.5],[8231.4,1143.1],[8208.1,1128.6],[8206.0,1131.8],[8202.4,1137.3],[8202.1,1137.9],[8201.1,1139.3],[8200.8,1139.8],[8199.1,1142.4],[8201.6,1144.0]]],fabric=["cat-8240510YJ3984A_part1-0","s/s/s/s/s/s/c/s/c/s/f/s/s/s/s/s/s/s/c",[10,0.536],null,1986,"emeecckvvualuvvmmdd"],native={"coord":[[-0.2230687,39.6612153],[-0.2233385,39.6613562],[-0.2232287,39.6614778],[-0.2229626,39.6613409],[-0.2230687,39.6612153]],"roofColor":"#b5a294","facadeColor":"#c4bcaf"};
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
export function bodegaLlorenteNear(b,rings,f,floor,roof,storeys,style,cover){
 return b.id===id&&b.height===6&&b.heightSource==='lidar'&&b.levels===1&&b.usage==='industrial'&&b.roofColor==='#b2a092'&&same(rings,ring)&&same(f,fabric)&&floor>=6&&floor<=8&&Math.abs(roof-floor-6)<.01&&storeys===1&&style===3&&!cover.rim&&!cover.crest&&!cover.cuts;
}
export function bodegaLlorenteNative(row,outer,i,floor,roof){
 return row.id===id&&row.parentId==='8240510YJ3984A'&&same(row.coordinates,native.coord)&&same(row.holes,[])&&row.displayHeightM===6&&row.levels===1&&row.sourceDate==='2026-08-21'&&row.roofColor===native.roofColor&&row.facadeColor===native.facadeColor&&outer.length===4&&i===2&&floor>=6&&floor<=8&&Math.abs(roof-floor-6)<.01;
}
// Ordered east to west on public frontage, regardless of polygon traversal.
export function emitBodegaLlorente({a,b,nx,nz,gradeA,gradeB,bottomA,bottomB,roof,emit}){
 const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),tx=dx/L,tz=dz/L;
 if(!Number.isFinite(L)||Math.abs(L-27.45)>.16||Math.abs(gradeA-gradeB)>.5||
  Math.min(roof-gradeA,roof-gradeB)<5.4||Math.max(roof-gradeA,roof-gradeB)>6.6||
  Math.abs(Math.hypot(nx,nz)-1)>.001)return false;
 const P=(u,y,d)=>[a[0]+tx*u+nx*d,y,a[1]+tz*u+nz*d],grade=u=>gradeA+(gradeB-gradeA)*u/L,bottom=u=>bottomA+(bottomB-bottomA)*u/L;
 const front=[nx,0,nz],east=[-tx,0,-tz],west=[tx,0,tz],up=[0,1,0],down=[0,-1,0];
 const paint=(points,N,c,k='residential-wall')=>{
  let w=points.map(v=>P(...v));const A=w[0],B=w[1],C=w[2],U=B.map((v,i)=>v-A[i]),V=C.map((v,i)=>v-A[i]),Q=[U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]];
  if(Q.reduce((s,v,i)=>s+v*N[i],0)<0)w=w.slice().reverse();emit(w,c,k);
 };
 const plaster='#d7cfbb',plinth='#756255',red='#995044',rib='#87483e',dark='#343b3c',metal='#657176',gate='#697378',trim='#a0a9a8';
 const H=roof-.72,wt=H-.12,wb=wt-1.10,gateHead=H-.04;
 const rect=(l,r,b0,b1,t0,t1,d,c,k='residential-wall')=>{if(r-l>.0001&&Math.min(t0-b0,t1-b1)>.0001)paint([[l,b0,d],[r,b1,d],[r,t1,d],[l,t0,d]],front,c,k);};
 const flat=(l,r,z0,z1,d,c,k='residential-wall')=>rect(l,r,z0,z0,z1,z1,d,c,k);
 const side=(u,z0,z1,D,N)=>paint([[u,z0,0],[u,z0,-D],[u,z1,-D],[u,z1,0]],N,plaster);
 const horizontal=(l,r,z,D,N)=>paint([[l,z,0],[r,z,0],[r,z,-D],[l,z,-D]],N,plaster);
 const skirt=u=>grade(u)+.63;
 const flank=(l,r,top)=>{rect(l,r,bottom(l),bottom(r),skirt(l),skirt(r),0,plinth);rect(l,r,skirt(l),skirt(r),top,top,0,plaster);};
 // Four visually supported high windows, a single opaque closure. Dimensions
 // approximate, not photogrammetric. Every wall span is partitioned once.
 const window=(c)=>({l:L*c-.94,r:L*c+.94,kind:'window'}),G={l:L*.416,r:L*.644,kind:'gate'};
 const openings=[window(.12),window(.29),G,window(.74),window(.90)];let end=0;
 for(const {l,r,kind}of openings){
  flank(end,l,H);
  if(kind==='window'){
   flank(l,r,wb);flat(l,r,wt,H,0,plaster);
   side(l,wb,wt,.09,west);side(r,wb,wt,.09,east);horizontal(l,r,wb,.09,up);horizontal(l,r,wt,.09,down);
   flat(l,r,wb,wt,-.09,dark,'residential-window');
   // Closed metal bars with a consistent narrow vertical rhythm.
   for(let j=0;j<12;j++){const u=l+.06+j*(r-l-.12)/11;flat(u-.016,u+.016,wb-.025,wt+.025,.018,trim,'residential-frame');}
   flat(l-.025,r+.025,wb+.12,wb+.15,.018,trim,'residential-frame');flat(l-.025,r+.025,wt-.15,wt-.12,.018,trim,'residential-frame');
  }else{
   const lo=Math.max(grade(l),grade(r))+.025,mid=lo+(gateHead-lo)*.62;
   rect(l,r,bottom(l),bottom(r),lo,lo,0,plinth);flat(l,r,gateHead,H,0,plaster);
   side(l,lo,gateHead,.07,west);side(r,lo,gateHead,.07,east);horizontal(l,r,gateHead,.07,down);
   flat(l,r,lo,mid,-.07,gate,'residential-frame');flat(l,r,mid,gateHead,-.07,'#777c7b','residential-frame');
   // Approximate corrugation, not damage/graffiti. Inset pedestrian leaf
   // remains opaque and is indicated by frame only, not a second portal.
   for(let j=0;j<34;j++){const u=l+.035+j*(r-l-.07)/33;flat(u-.013,u+.013,lo+.025,gateHead-.025,-.058,metal,'residential-frame');}
   flat(l,r,mid-.04,mid+.04,-.045,trim,'residential-frame');
   flat(l-.055,l+.055,lo,gateHead+.025,.02,trim,'residential-frame');flat(r-.055,r+.055,lo,gateHead+.025,.02,trim,'residential-frame');
   const c=(l+r)/2,w=.40;flat(c-w-.03,c-w+.03,lo,lo+2.03,-.035,trim,'residential-frame');flat(c+w-.03,c+w+.03,lo,lo+2.03,-.035,trim,'residential-frame');flat(c-w,c+w,lo+2,lo+2.06,-.035,trim,'residential-frame');
  }
  end=r;
 }flank(end,L,H);
 flat(0,L,H,roof,0,red);
 // Neutral red corrugated steel fascia, no commercial identity.
 for(let j=1;j<67;j++){const u=L*j/67;flat(u-.013,u+.013,H+.035,roof-.035,.008,rib);}
 return true;
}
