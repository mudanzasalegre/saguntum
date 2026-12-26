// Test the minimap hit targets at both sides of each main breakpoint.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const [base='http://127.0.0.1:8000/?assets=vps&modules=packed',engine='chromium',scope='both']=process.argv.slice(2);
const sizes=[
 [320,568],[360,740],[375,667],[390,844],[420,915],[460,798],[540,740],[600,900],
 [640,1024],[700,1024],[701,1024],[768,1024],[800,1280],[820,1180],[900,1080],[1024,1366],
 [1280,974],[1366,768],[1440,900],[1600,900],[1920,1080],[1024,768],[960,620],
 [844,390],[812,375],[736,414],[700,390],[667,375],[640,360],[568,320],[1180,820],[1152,720],
 [900,540],[1024,541],[1280,720],[1080,640],[980,640],[1366,650],
 [360,640],[393,852],[412,892],[600,960],[768,600],[932,430],[1112,834],[1150,680]
];
const browser=await ({chromium,webkit})[engine].launch(engine==='chromium'?{args:process.env.SAGUNTUM_HARDWARE?['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
const collisions=[],errors=[];
try{
 const page=await browser.newPage({viewport:{width:1280,height:974},reducedMotion:'reduce',serviceWorkers:'block'});
 page.on('pageerror',e=>errors.push(String(e).slice(0,200)));
 for(const sim of scope==='atlas'?[false]:scope==='sim'?[true]:[false,true]){
  const u=new URL(base);u.hash=sim?'simulador':'atlas';
  await page.goto(u.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(sim?()=>window.territoryStatus?.ready:()=>window.atlasStatus?.graphics?.triangleCount>0,undefined,{timeout:150000});
  const btn=page.locator(sim?'#sim-map-toggle':'#map-toggle');
  await btn.waitFor({state:'visible'});
  for(const folded of [false,true]){
   if(folded)await btn.click();
   for(const [width,height]of sizes){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    const issues=await btn.evaluate(b=>{
     const sim=b.id.startsWith('sim'),box=b.closest(sim?'.sim-map':'.map-card'),out=[];
     const rect=o=>o.getBoundingClientRect();
     const hit=(a,b)=>a.width&&b.width&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
     const r=rect(box),t=rect(b);
     if(t.width<44||t.height<44||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1||r.left<0)out.push('screen');
     for(const [x,y]of [[3,5],[t.width-4,t.height-6],[t.width/2,t.height/2]]){
      const o=document.elementFromPoint(t.left+x,t.top+y);
      if(!b.contains(o)){out.push('hidden by '+(o?.id||o?.className||o?.tagName));break;}
     }
     for(const e of document.querySelectorAll('.sim-tools button,.sim-bottom,.view-toolbar,#start-tour,.right-tools button[id],.right-tools summary,.right-tools details[open] button,.sim-top,.sim-foot,.topbar')){
      if(!hit(r,rect(e))||getComputedStyle(e).visibility!=='visible')continue;
      out.push('crosses '+(e.id||e.className||e.tagName)+' '+[rect(e).left,rect(e).top,rect(e).width,rect(e).height].map(Math.round));
     }
     if(sim&&hit(rect(document.querySelector('.sim-bottom')),rect(document.querySelector('.sim-foot'))))out.push('footer');
     return out.length?{out,box:[r.left,r.top,r.width,r.height].map(Math.round)}:null;
    });
    if(issues){const row={sim,folded,width,height,...issues};collisions.push(row);console.log(JSON.stringify(row));}
   }
   await page.setViewportSize({width:1280,height:974});
  }
  console.log(sim?'Simulator':'Atlas',2*sizes.length,'layouts inspected');
 }
 assert.deepEqual(errors,[]);
 assert.equal(collisions.length,0);
}finally{await browser.close();}
