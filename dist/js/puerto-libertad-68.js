// Libertad 68, Puerto de Sagunto. Only the two documented material fields.
// Tints and the model's existing storey break are interpretive; no photo texels.
export const LIBERTAD68_PART='cat-8339922YJ3983G_part1-0';
const LOW='#bc956b',HIGH='#677073';
export function libertad68Bands([a,b,c,d],y,emit){
 if(Math.max(a[1],b[1],c[1],d[1])<=y){emit([a,b,c,d],LOW);return true;}
 if(Math.min(a[1],b[1],c[1],d[1])>=y){emit([a,b,c,d],HIGH);return true;}
 // Do not guess if the original quad is no longer bounded by two verticals.
 if(Math.max(a[1],b[1])>=y||Math.min(c[1],d[1])<=y)return false;
 const at=(p,q)=>p.map((v,i)=>i===1?y:v+(q[i]-v)*(y-p[1])/(q[1]-p[1]));
 const l=at(a,d),r=at(b,c);
 emit([a,b,r,l],LOW);emit([l,r,c,d],HIGH);return true;
}
