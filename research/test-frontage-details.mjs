import test from 'node:test';
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {axes} from '../dist/js/frontage-axes.js';
import {streetAt,locateStreet,withShops} from '../dist/js/frontage-street.js';
import {frontageBounds,groundLevel} from '../dist/js/frontage-details.js';
import {openingBounds,buildingStyle} from '../dist/js/territory-building-style.js';
registerThreeTestLoader();
const T=await import('three');
const {nearFacades}=await import('../dist/js/territory-facades.js');
const {smallFittings}=await import('../dist/js/frontage-hardware.js');

test('El frente mira hacia su calle en las dos proyecciones, incluyendo las esquinas',()=>{
  let found=0,rejected=0;
  // In a median the opposite normal can face a second carriageway of the
  // same avenue. Assert rejection only if there really is no axis ahead.
  const behind=(lines,u,v,a,b)=>lines.every(line=>{
    for(let i=2;i<line.length;i+=2){
      const x=line[i-2]/10,z=line[i-1]/10,dx=line[i]/10-x,dz=line[i+1]/10-z;
      const t=Math.max(0,Math.min(1,((u-x)*dx+(v-z)*dz)/(dx*dx+dz*dz)));
      const p=x+t*dx-u,q=z+t*dz-v;
      if(p*a+q*b>0&&p*p+q*q<=23*23)return false;
    }
    return true;
  });
  for(const [id,lines] of Object.entries(axes)){
    let matches=0;
    for(const line of lines)for(let i=2;i<line.length;i+=2){
      const x=line[i-2]/10,z=line[i-1]/10,dx=line[i]/10-x,dz=line[i+1]/10-z,l=Math.hypot(dx,dz);
      if(l<1)continue;
      const a=dz/l,b=-dx/l,u=x+dx/2+3.3*a,v=z+dz/2+3.3*b;
      if(streetAt(u,v,-a,-b)!==id)continue;
      matches++;found++;
      const local=locateStreet(0,0,(p,q)=>({x:u+q,z:v-p}));
      assert.equal(local(0,0,b,-a),id);
      if(behind(lines,u,v,a,b)){
        assert.notEqual(streetAt(u,v,a,b),id);
        rejected++;
      }
    }
    assert.ok(matches>0,id);
  }
  assert.ok(found>700&&rejected>300);
  assert.equal(streetAt(0,0,1,0),'');
});
test('La persiana respeta el hueco y el portal queda libre en la calle y en la cuesta',()=>{
  for(const classic of [true,false])for(const style of [0,1,2,4,5])for(const kind of ['p','f']){
    const row={classic,style,storey:3.26,type:'urban',floor:23.1,domestic:false,seed:12};
    const {w,sill,head,mid}=frontageBounds(row,kind,3.8,23.41,29);
    const [l,h,a,b]=openingBounds(style,kind==='p'?2:3);
    const y=classic?23.47:23.41,span=classic?3.22:23.1+3.26-y;
    assert.ok(Math.abs((h-l)*3.8*(classic?.974:1)-w)<.001);
    assert.ok(Math.abs(sill-y-a*span)+Math.abs(head-y-b*span)<.001);
    const boxes=[],fittings=[];
    groundLevel({row,kind,j:2,seed:12,width:3.8,base:23.41,top:29,distance:8,sign:-1,p:{colours:[]},
      free:()=>false,box:(...a)=>boxes.push(a),put:(...a)=>fittings.push(a),axis:'cami'});
    if(kind==='p')for(const [x,y,,width,height]of boxes){
      assert.ok(Math.abs(x-mid)>=(width+w)/2||y-height/2>=head);
    }
    assert.ok(boxes.every(b=>b[2]<.5));
    assert.ok(!fittings.some(f=>f[0]==='flower'));
  }
});
test('La planta baja depende del uso y de la calle sin cambiar el hueco del portal',()=>{
  const main=axes.cami[0].slice(0,2).map(p=>p/10),side=[3380,-635];
  assert.ok(withShops(...main)&&!withShops(...side));
  const count=[0,0,0];
  for(let i=0;i<220;i++){
    const b={id:'cat-'+(3459200+i)+'YJ3935G_part4-0',usage:'residential'};
    const classify=(site,h,usage=b.usage,year=1978)=>buildingStyle({...b,usage},...site,h,year);
    if(classify(main,10).domestic)count[0]++;
    if(classify(side,18).domestic)count[1]++;
    if(classify(side,10).domestic)count[2]++;
    for(const usage of ['retail','publicServices','office','industrial','detached'])
      assert.equal(classify(side,10,usage).domestic,false);
    assert.equal(classify(side,10,'residential',1930).family,0);
    assert.equal(classify(side,10,'residential',1930).domestic,false);
  }
  assert.ok(count[0]>0&&count[0]<count[1]&&count[1]<count[2]&&count[2]<220);
  for(const classic of [true,false])for(const axis of ['major','gilet','cami'])for(const kind of ['p','f','s','c'])
    for(const domestic of [true,false])for(const style of [1,5]){
      const row={classic,style,storey:3.26,type:'urban',floor:0,eaves:9.78,domestic,seed:1};
      const fittings=[];
      groundLevel({row,kind,j:2,seed:1,width:3.4,base:0,top:9.78,distance:11,sign:1,
        p:{colours:[0]},free:()=>false,box:()=>{},put:(...a)=>fittings.push(a),axis});
      const gate=fittings.filter(a=>['greenDoor','stable','garage'].includes(a[0]));
      assert.equal(gate.length,Number(style===1&&!domestic&&kind==='f'&&axis!=='cami'));
      for(const [,x,y,,width,height]of gate){
        const {head,w}=frontageBounds(row,kind,3.4,0,9.78);
        assert.ok(y+height/2>=head&&y-height/2>=0&&width>=w&&Math.abs(x)+width/2<1.7);
      }
    }
});
for(const compact of [false,true])test('Accesorios cercanos con capacidad limitada y ocultación · '+(compact?'táctil':'completa'),()=>{
  globalThis.matchMedia=()=>({matches:compact});
  const group=new T.Group(),update=nearFacades(group),fixtures=smallFittings(group,compact);
  const a={style:0,type:'urban',floor:0,eaves:9.6,outerEdges:[true,false,false,false],edgeKinds:['fpf','ss','ss','ss'],
    storey:3.2,seed:4,spacing:3,rings:[[[0,0],[9,0],[9,8],[0,8]]],bounds:[0,0,9,8]};
  const live=new Map([['q',{rows:[a]}]]),show=()=>true;
  assert.ok(update(4,-3,5,2,live,show,0));
  const parts=group.children[0],hardware=group.children[1];
  assert.ok(parts.count>72&&hardware.children.length>0);
  assert.ok(parts.geometry.attributes.facadeFinish.array.every(Number.isFinite));
  const before=parts.instanceMatrix.array.slice(0,parts.count*16);
  update(4,-3,212,2,live,show,0);
  assert.ok(!parts.visible&&!hardware.visible);
  update(8,-5,18,2,live,show,2);
  assert.deepEqual(parts.instanceMatrix.array.slice(0,parts.count*16),before);
  update(4,-3,6,2,live,()=>false,3);
  assert.ok(!parts.count&&hardware.children.every(o=>!o.count));
  for(const id of ['line','knee','ice','flower','lozenge','grid','greenDoor','stable','garage']){
    for(let i=0;i<200;i++)fixtures.place(id,i,4,0,.4);
  }
  fixtures.flush();
  assert.equal(fixtures.root.children.length,9);
  for(const piece of fixtures.root.children){
    assert.equal(piece.count,piece.instanceMatrix.count);
    assert.ok(piece.visible&&piece.count<200&&piece.instanceMatrix.array.every(Number.isFinite));
    const a=piece.geometry.attributes;
    assert.ok(a.position.count===a.normal.count&&a.position.count===a.color.count);
    assert.ok(a.position.array.every(Number.isFinite));
  }
  fixtures.reset();fixtures.flush();
  assert.ok(fixtures.root.children.every(o=>!o.visible));
});

test('Rodamilans · el ladrillo bajo el alféizar sólo aparece en el frente del primer bloque',()=>{
  globalThis.matchMedia=()=>({matches:false});
  const group=new T.Group(),update=nearFacades(group);
  const x=3883,z=-923;
  const a={id:'cat-4061801YJ3946A_part1-0',style:2,type:'urban',floor:42,eaves:67.6,
    storey:3.2,seed:4,spacing:3,outerEdges:[true,false,false,false],edgeKinds:['fpf','ss','ss','ss'],
    rings:[[[x,z],[x+9,z+2],[x+9,z+8],[x,z+8]]],bounds:[x,z,x+9,z+8]};
  const live=new Map([['q',{rows:[a]}]]),parts=group.children[0],shade=new T.Color();
  function count(v){
    update(x+4,z-6,9,2,live,()=>true,v);
    let buff=0;
    assert.ok(parts.instanceMatrix.array.every(Number.isFinite));
    for(let i=0;i<parts.count;i++){
      parts.getColorAt(i,shade);
      if(shade.getHex()===0xd7b88c)buff++;
    }
    return buff;
  }
  assert.ok(count(1)>5);
  a.id='cat-4061802YJ3946A_part6-0';
  assert.equal(count(2),0);
});
