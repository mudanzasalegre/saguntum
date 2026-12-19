from pathlib import Path
import sys
a,b=map(Path,sys.argv[1:])
s=a.read_text()
def repl(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
anchor='  function frame(now){'
code="""  let qaEpoch=0,qaMoved=false,qaFollow=false,qaTransitions=0;
  window.__qaArm=()=>{qaMoved=true;};
  window.__qaEvents=[];
  window.__qaRead=()=>({ratio:renderer.getPixelRatio(),buffer:[renderer.domElement.width,renderer.domElement.height],target:!!renderer.getRenderTarget(),tier,pixelScale});
  function qaPixel(){
    const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,tmp=new Uint8Array(4);
    return {shape:[w,h],target:!!renderer.getRenderTarget(),glLost:gl.isContextLost(),rgba:[[.42,.64],[.25,.78],[.72,.35]].map(([x,y])=>{gl.readPixels(Math.floor(x*w),Math.floor(y*h),1,1,gl.RGBA,gl.UNSIGNED_BYTE,tmp);return Array.from(tmp);})};
  }
  function frame(now){"""
repl(anchor,code)
anchor='    const ms=now-last,dt='
repl(anchor,'    qaEpoch++;\n'+anchor)
anchor='    markRendered();if(ms>0)'
repl(anchor,"    if(qaFollow){qaFollow=false;window.__qaEvents.push({kind:'next',frame:qaEpoch,draw:qaPixel()});}\n"+anchor)
line='        const result=qualityStep({tier,scale:pixelScale,penalty:peripheralPenalty,slow},{median,p95:status.frameP95Ms,target:mobile?33.4:16.7,pending,maxTier:graphics.autoLimit});'
repl(line,'''        const qaForce=qaMoved&&qaTransitions===0;
        const result=qualityStep({tier,scale:pixelScale,penalty:peripheralPenalty,slow:qaForce?2:slow},{median:qaForce?140:median,p95:qaForce?170:status.frameP95Ms,target:mobile?33.4:16.7,pending,maxTier:graphics.autoLimit});
        const qaBefore=qaForce&&result.scale!==pixelScale?qaPixel():null;''')
anchor='      }\n      samples=[];prevStats=now;'
repl(anchor,"        if(qaBefore){qaFollow=true;qaTransitions++;window.__qaEvents.push({kind:'transition',frame:qaEpoch,before:qaBefore,after:qaPixel(),applied:window.__qaRead()});}\n"+anchor)
b.write_text(s)
