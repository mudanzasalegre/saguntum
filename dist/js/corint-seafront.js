import {streetHouse} from './street-house.js';

// North face and returns beside the Corint turning circle. ICV 2025,
// inspection from the public sidewalk in September 2026. Volumes within
// the garden are estimates. This stays part of the ordinary street.
export const corintLot={
  origin:[10172.98,-3645.33],bearing:.278,id:'corint',name:'Corint · Frente de levante',
  path:[[-5.28,.05],[37.34,.27],[38.1,17.41],[39.59,17.47],[39.8,34.03],[26.24,41.83],
        [26.91,45.98],[-1.59,46.56]]
};
const stone=0xe6e1d3,pale=0xf2eee6,canopy=0xd6cdb9,slate=0x5b625e,grass=0x858f61;

function yucca(b,x,z,h,r,seed){
  const {face,tube,compact}=b;
  tube([x,-.3,z],[x+.114,h,z-.14],.14*r,0x89704d,.092*r,7);
  const n=compact?16:37;
  for(let i=0;i<n;i++){
    const a=seed+i*2.3999,s=Math.sin(a),c=Math.cos(a),q=i/n;
    const dx=.18*r*(.6+.4*q),radius=r*(.26+Math.sin(q*2.89)*.92);
    const mid=h+r*(.61-q*.606),end=h+r*(1.12-q*1.77);
    const p=(u,v,y)=>[x+.114+u*c-v*s,y,z-.14+u*s+v*c];
    const left=p(radius*.48,dx,mid),right=p(radius*.48,-dx,mid);
    const tip=p(radius,0,end),base=p(.03,0,h-.204);
    const col=[0x718147,0x677340,0x4a6539,0x43623c][(i+seed)%4];
    face(col,base,left,tip);face(col,base,tip,right);
  }
}

export function buildCorintHouse(options,site){
  const b=streetHouse(options,site);
  const {box,wall,pv,section,basin,roof,compact}=b;
  roof(site.path,.018,grass);
  box(11.727,3.126,20.83,12.85,8.068,15.46,stone);
  box(10.593,3.13,31.82,9.54,8.08,6.53,canopy);
  box(15.852,3.132,10.804,15.66,8.092,4.846,pale);
  box(16.527,3.141,7.23,7.825,8.118,2.351,stone);
  // A pair of tall voids in the frame catches the sun through the roof.
  box(18.562,6.879,6.074,11.67,.898,.362,stone);
  box(23.98,2.745,9.554,.824,7.985,7.262,stone);
  box(22.13,6.99,9.886,4.14,.533,7.09,pale);
  box(15.963,6.993,13.191,16.0,.48,.42,pale);
  box(5.781,2.96,9.41,.63,8.35,7.87,stone);
  box(7.481,6.838,7.046,4.025,.679,3.06,stone);
  box(4.44,1.203,14.61,2.78,4.222,20.773,canopy);
  box(1.47,1.198,7.83,4.07,4.317,12.177,stone);
  const east=wall(18.151,21.03,0,-1),sea=wall(15.373,31.8,0,-1);
  const south=wall(10.593,35.085,1,0),north=wall(15.85,8.366,-1,0);
  for(const [w,n] of [[east,6],[south,3],[sea,2],[north,4]]){
    const W=w===east?2.36:w===north?2.18:2.673;
    for(let i=0;i<n;i++)for(let floor=0;floor<2;floor++){
      const u=(i+.5-n/2)*W,v=floor*3.342;
      w.pane(u,v+1.605,.039,W-.09,2.952,9+(i*3+floor)%8,0xcacfd0);
      w.bar(u+W*.5-.035,v+1.6,.096,.088,3.14,.182,slate);
    }
    w.bar(0,3.316,.307,n*W+.15,.318,.941,pale);
    w.bar(0,6.841,.18,n*W+.24,.657,.597,pale);
  }
  pv(11.85,7.283,19.471,10,5);
  pv(10.526,7.305,29.571,7,5);
  pv(18.2,7.399,10.578,8,2);
  section('casa');
  // Drip groove, fluted wall and gate. Slender returns cast narrow shadows.
  for(let k=0;k<site.path.length;k++){
    const [x,z]=site.path[k],[u,v]=site.path[(k+1)%site.path.length];
    const edge=wall((x+u)/2,(z+v)/2,x-u,z-v);
    edge.bar(0,-.309,0,edge.L+.107,2.949,.206,0xd1c7b5);
    edge.bar(0,1.628,0,edge.L+.076,1.15,.184,pale);
    if(k===0||k===1||k===7){
      const count=Math.floor(edge.L/(compact?.56:.421));
      for(let j=0;j<count;j++){
        const w=edge.L/count,a=w*(j+.5-count/2);
        edge.bar(a,1.61,.135,w*.82,1.239,.091,j%3===0?0xe1decb:pale);
        if(!compact)edge.plane(a,.586,.107,w*.872,1.18,j%4===0?0xd9cfbe:stone);
      }
    }
    if(!k){
      edge.bar(10.841,1.114,.227,5.431,2.362,.132,pale);
      for(const u of [8.262,9.554,10.842,12.13,13.42])edge.plane(u,1.098,.298,.047,2.236,lineColour);
    }
  }
  section('tapia');
  box(23.2,.049,22,10.024,.103,30.75,pale);
  box(27.27,.058,20.81,10.576,.121,30.049,stone);
  box(21.54,.06,33.046,12.94,.127,8.193,stone);
  basin([[26.91,6.74],[32.06,6.74],[32.06,13.71],[30.51,13.71],
         [30.51,20.8],[29.36,20.8],[29.36,29.24],[28.13,29.24],
         [28.13,34.65],[23.41,34.65],[23.41,29.24],[24.46,29.24],
         [24.46,20.8],[25.64,20.8],[25.64,13.71],[26.91,13.71]],.172);
  for(const [i,p] of [[32.8,4,3.67,1.31],[34.56,3.58,3.87,1.29],[27.7,3.87,3.49,1.48],
                        [25.64,4.97,4.12,1.34],[9.46,2.946,5.192,1.734],[30.97,34.826,3.281,1.522]].entries())
    yucca(b,...p,i);
  section('patio');
  return b.finish();
}
const lineColour=0x909286;
