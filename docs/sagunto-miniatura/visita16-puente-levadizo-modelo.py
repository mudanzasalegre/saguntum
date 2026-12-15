from math import sin,cos,pi,sqrt
from pathlib import Path
root=Path('dist/assets/visitas/castle/modelos')
faces=[]
def prism(poly,z0,z1,mat):
  n=len(poly);lo=[(*p,z0) for p in poly];hi=[(*p,z1) for p in poly]
  faces.append((lo,mat[0]));faces.append((hi[::-1],mat[1]))
  for i in range(n):
    j=(i+1)%n;faces.append(([lo[i],lo[j],hi[j],hi[i]],mat[2+i%2]))
def box(x0,y0,z0,x1,y1,z1,m):
  prism([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],z0,z1,m)
stone=('#9b8869','#bea68a','#9a8265','#d0b998')
light=('#b2a288','#d0ba9a','#ac9979','#dbcbad')
rock=('#695b4d','#8b7763','#6b5c51','#958075')
timber=('#594030','#825b40','#694a33','#9b6f4f')
deck=('#856d50','#b99b71','#8e7658','#c7aa82')
back=('#6e7870','#a0a092','#7d8275','#aeb0a3')
backrim=('#72847d','#bcc6b9','#829787','#c1ccbc')
chain=('#282b29','#39443c','#444643','#55554a')
def arch(cx,y,z0,z1,w,spring,outer,h,m,ring,pointed=False):
  # Kept open: two jambs, arc wedges and separate top fill.
  half=w/2; low=-outer/2; high=outer/2
  box(cx+low,y,z0,cx-half,y+spring,z1,m)
  box(cx+half,y,z0,cx+high,y+spring,z1,m)
  def rise(t): return sin(t)*(1-.24*abs(cos(t))) if pointed else sin(t)
  for i in range(14):
    a=pi*i/14;b=pi*(i+1)/14
    r=[(cx+half*cos(t),y+spring+h*rise(t)) for t in (a,b)]
    s=[(cx+(half+.21)*cos(t),y+spring+(h+.19)*rise(t)) for t in (b,a)]
    prism(r+s,z0,z1,ring if i%2 else m)
    x1,ya=s[1];x2,yb=s[0]
    prism([(x2,yb),(x1,ya),(x1,y+spring+h+.4),(x2,y+spring+h+.4)],z0,z1,m)
  box(cx+low,y+spring,z0,cx-half-.21,y+spring+h+.4,z1,m)
  box(cx+half+.21,y+spring,z0,cx+high,y+spring+h+.4,z1,m)
def near():
  # Approach walls stop at the entrance. No hidden or rear spaces.
  prism([(-2.6,-.42),(-1.22,-.42),(-1.22,.41),(-2.6,.41)],-.6,2.7,rock)
  prism([(1.22,-.3),(2.6,-.3),(2.6,1.05),(1.22,1.05)],-.6,2.7,rock)
  box(-1.18,-.21,.23,1.18,-.08,2.77,deck)
  for j in range(11):
    z=.26+j*.222
    box(-1.13,-.08,z,1.13,-.057,z+.174,deck if j%3 else light)
  arch(0,.01,-.40,.26,1.85,1.59,3.54,.47,stone,light)
  box(-1.77,2.4,-.4,-1.34,2.66,.26,stone);box(1.34,2.4,-.4,1.77,2.66,.26,stone)
  # Visible timber arms shown as stationary forms, no motion model.
  for x in (-.81,.81):
    prism([(x-.056,1.60),(x+.056,1.60),(x+.056,1.72),(x-.056,1.72)],.27,.34,timber)
    face_before=len(faces)
    box(x-.056,1.60,.33,x+.056,1.72,1.48,timber)
    for i in range(face_before,len(faces)):
      poly,mat=faces[i];faces[i]=([(a,b+.385*(c-.33)/1.15,c) for a,b,c in poly],mat)
    box(x-.022,.04,1.42,x+.022,1.99,1.46,chain)
  box(-.84,1.67,.43,.84,1.75,.54,timber)
def contextual():
  near()
  box(-5.3,-1.3,-5.7,4.7,-.48,3.05,rock)
  box(-5.3,-.48,-5.7,4.7,1.38,-1.89,rock)
  box(-5.3,1.38,-5.7,4.7,2.05,-2.75,back)
  # Distant Almenara is deliberately schematic (only frontal silhouette).
  arch(-2.28,2.05,-5.2,-4.68,1.15,.85,2.53,.39,back,backrim,pointed=True)
  prism([(-3.55,3.69),(-3.55,3.9),(-2.28,4.25),(-1.015,3.9),(-1.015,3.69)],-5.2,-4.68,backrim)
def dot(a,b): return sum(x*y for x,y in zip(a,b))
def cross(a,b): return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
def unit(a):
 k=sqrt(dot(a,a));return [x/k for x in a]
def svg(kind):
 faces.clear()
 if kind=='wide':
  contextual(); direction=unit((5.6,5.1,10.5))
  labels=[(1,(-.95,2.53,.32)),(2,(-.05,.08,2.83)),(3,(-2.28,4.40,-4.59))]
 else:
  near(); direction=unit((1.9,1.9,9.5))
  labels=[(1,(-1.05,2.53,.32)),(2,(.20,.12,2.83)),(4,(.85,1.89,1.59))]
 right=unit(cross((0,1,0),direction)); up=cross(direction,right)
 def raw(p):return dot(p,right),-dot(p,up)
 raw_points=[raw(p) for f,c in faces for p in f]+[raw(p) for _,p in labels]
 xl,xh=min(x for x,y in raw_points),max(x for x,y in raw_points);yl,yh=min(y for x,y in raw_points),max(y for x,y in raw_points)
 w,h=820,510;scale=min(715/(xh-xl),416/(yh-yl))
 def project(p):
  x,y=raw(p);return w/2+(x-(xh+xl)/2)*scale,h/2+12+(y-(yh+yl)/2)*scale
 def key(face):return sum(dot(v,direction) for v in face[0])/len(face[0])
 # A diagram, not a reconstruction of terrain area or scale.
 result=['<svg xmlns="http://www.w3.org/2000/svg" width="820" height="510" viewBox="0 0 820 510" role="img">',
  '<title>'+('Tres referencias de la subida histórica' if kind=='wide' else 'La entrada levadiza de cerca')+'</title>',
  '<rect width="820" height="510" rx="16" fill="#263e3c"/>']
 for verts,color in sorted(faces,key=key):
  pts=' '.join(f'{x:.2f},{y:.2f}' for x,y in map(project,verts))
  result.append(f'<polygon points="{pts}" fill="{color}" stroke="#423e33" stroke-width=".58" stroke-linejoin="round"/>')
 if kind=='wide':
  # The two contrasting marks identify the scanned elevation, not drilled holes.
  for x in (-2.94,-1.62):
   a,b=project((x,3.54,-4.664))
   result.append(f'<ellipse cx="{a:.2f}" cy="{b:.2f}" rx="4" ry="4.7" fill="#48544e"/>')
 for n,point in labels:
  x,y=project(point)
  result.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="16" fill="#eed394" stroke="#182f30" stroke-width="2"/><text x="{x:.2f}" y="{y+5.5:.2f}" text-anchor="middle" fill="#182f30" font-family="system-ui,sans-serif" font-weight="700" font-size="16">{n}</text>')
 result.append('</svg>')
 return '\n'.join(result)+'\n'
for k in ('wide','detail'):
 (root/f'puente-levadizo-{k}.svg').write_text(svg(k))
