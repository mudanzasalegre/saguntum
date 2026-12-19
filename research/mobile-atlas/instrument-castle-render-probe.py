"""Write an isolated territory.js for QA; never use the overlay in Site or dist."""
from pathlib import Path
import sys
source,out=map(Path,sys.argv[1:3])
assert source.resolve()!=out.resolve()
text=source.read_text()
i=text.index('\n',text.index('  const sea=createTerritorySea('))+1
text=text[:i]+'  // Test instrumentation, not application code.\n  let qaShadowOutside=0,qaShadowInside=0,qaWater=0,qaReflectionDepth=0;\n  let qaPasses=[];\n  const oldShadow=renderer.shadowMap?.render;\n  if(oldShadow)renderer.shadowMap.render=function(...args){\n    const t=renderer.info.render.triangles;\n    try{return oldShadow.apply(this,args);}finally{\n      if(qaReflectionDepth)qaShadowInside+=renderer.info.render.triangles-t;\n      else qaShadowOutside+=renderer.info.render.triangles-t;\n    }\n  };\n  const oldWater=sea.water?.onBeforeRender;\n  if(oldWater)sea.water.onBeforeRender=function(...args){\n    const t=renderer.info.render.triangles;\n    if(qaReflectionDepth)return oldWater.apply(this,args);\n    qaReflectionDepth++;\n    try{return oldWater.apply(this,args);}finally{\n      qaWater+=renderer.info.render.triangles-t;\n      qaReflectionDepth--;\n    }\n  };\n  window.__qaTakePasses=()=>qaPasses.splice(0,qaPasses.length);\n'+text[i:]
a='renderer.info.reset();gpuTimer.begin();'
assert text.count(a)==1
text=text.replace(a,'qaShadowOutside=qaShadowInside=qaWater=0;'+a)
a='    finally{gpuTimer.end();}\n    markRendered();'
assert text.count(a)==1
text=text.replace(a,'    finally{gpuTimer.end();}\n    const qaTotal=renderer.info.render.triangles;\n    qaPasses.push({total:qaTotal,shadowOutside:qaShadowOutside,shadowInside:qaShadowInside,water:qaWater,other:qaTotal-qaShadowOutside-qaWater});\n    if(qaPasses.length>240)qaPasses.shift();\n    markRendered();')
out.write_text(text)
