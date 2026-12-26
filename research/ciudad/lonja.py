"""Survey check and 2023 bed reconstruction of the Canal de la Lonja.

EPSG:25830. Coordinates are local X=E-730000, Z=4395000-N. Heights in metres.
Only the 2023 class 2 returns determine the terrain. The municipality's 2022
cross-sections and the ICV 2025 orthophoto independently constrain its extent.
"""
from cnig import *
import subprocess
from collections import Counter
from PIL import Image
from scipy.spatial import cKDTree
from scipy.optimize import least_squares
from scipy.interpolate import RegularGridInterpolator
from scipy.ndimage import gaussian_filter
DIR=QA/'tmp/pdfs'
SURVEY='https://www.miteco.gob.es/content/dam/miteco/images/es/_proyecto_basico_compressed_tcm30-540426.pdf'
WMS='https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&SRS=EPSG%3A25830&BBOX=739218%2C4393510%2C739374%2C4393594&WIDTH=1040&HEIGHT=560&LAYERS=2025PVAL0015_RGB&STYLES=&FORMAT=image%2Fjpeg'
SOURCES=[(SURVEY,DIR/'lonja.pdf','5cf692b103c66bc902ef371ce60d65d531b74167dd7bea0b9a86be9ed22812fe'),
         (WMS,QA/'icv-lonja.jpg','b6fee61f2e05638c3a1b26ed8cdc177dcbdb02a4a81f2b2d98c8bec2ca244f08')]
# Graphic readings of sheets 4.1-4.5 in order of station. Values are
# left, centreline and right. The first 21 ordinates are relative to -2 m.
# Station 103.387's grid is instead explicitly referenced to 0 m.
CONTROL=[
(1.088,.937,1.809),(1.719,.877,1.564),(1.754,.818,1.440),(1.812,.702,1.346),(1.818,.657,1.259),
(1.870,.660,1.419),(1.960,.633,1.556),(1.996,.651,1.584),(1.994,.607,1.618),(1.826,.583,1.667),
(1.767,.572,1.698),(1.869,.724,1.701),(2.412,.725,1.695),(2.682,.773,1.752),(2.494,1.274,1.609),
(2.256,1.537,1.455),(2.318,1.381,1.446),(2.324,1.201,1.570),(2.097,1.206,1.972),(1.654,1.139,2.154),
(1.550,1.425,1.984),(1.698,1.538,1.776)]
STA=np.array([i*5. for i in range(21)]+[103.387])
TILE='739-4394'
LOCAL_BOX=(9225,1406,9374,1490)
def retrieve(refresh=False):
    for url,target,expected in SOURCES:
        target.parent.mkdir(parents=True,exist_ok=True)
        if not target.exists() and refresh:
            subprocess.run(['curl','--http1.1','-fsSL','--max-time','60',url,'-o',str(target)],check=True)
        if not target.is_file() or digest(target)!=expected:raise ValueError('Verify the official source version '+str(target))
    if refresh or not (DIR/'perfil-25.png').is_file():
        subprocess.run(['pdftoppm','-f','19','-l','25','-scale-to','3305','-png',str(DIR/'lonja.pdf'),str(DIR/'perfil')],check=True)
def profiles(verbose=False):
    readings=[];per_sheet=[]
    for pg in range(21,26):
        photo=np.asarray(Image.open(DIR/f'perfil-{pg}.png'),dtype=np.int16)
        assert photo.shape[:2]==(2337,3305)
        r,g,b=photo.transpose(2,0,1)
        green=(g>r+58)&(g>b+58)
        orange=(r>g+18)&(g>b+60)&(b<190)
        dark=np.max(photo,axis=2)<187
        y=np.flatnonzero(green[:,:1600].sum(axis=1)>2)
        groups=[(max(0,f[0]-75),f[-1]+90) for f in np.split(y,np.flatnonzero(np.diff(y)>18)+1) if len(f)]
        calibrate=[]
        for col in ([0] if pg==25 else [0,1]):
            for lo,hi in groups[:2 if col or pg==25 else 3]:
                lft,rgt=(1590,3100) if col else (210,1590)
                yi,xi=np.where(green[lo:hi,lft:rgt]);xi+=lft;yi+=lo
                if len(xi)<120:raise ValueError((pg,len(xi)))
                axis=lft+np.argmax(orange[max(0,lo-70):hi+70,lft:rgt].sum(axis=0))
                x=np.unique(xi)
                y=np.array([np.median(yi[xi==k]) for k in x])
                # The datum line spans the full profile; the black ticks are
                # only a few pixels high. Ignore the lower numeric legend.
                first=int(y.max()+18)
                datum=first+np.argmax(dark[first:first+173,lft:rgt].sum(axis=1))
                i=len(readings);origin=0 if i==21 else -2
                controls=CONTROL[i]
                coord=datum-np.interp([x.min(),axis,x.max()],x,y)
                pxm=coord/(np.array(controls)-origin)
                calibrate.extend(pxm)
                readings.append([pg,x-axis,datum-y,origin,coord])
        per_sheet.append(np.median(calibrate))
    out=[]
    for i,(pg,t,Y,origin,coord) in enumerate(readings):
        pxm=per_sheet[pg-21];u=t/pxm;h=Y/pxm+origin
        err=np.array(CONTROL[i])-(coord/pxm+origin)
        if np.max(abs(err))>.065:raise ValueError(('Plot ordinate check',i+1,err.tolist()))
        cross=np.arange(np.ceil(u.min()*2),np.floor(u.max()*2)+1)*.5
        row=np.column_stack((np.full(len(cross),STA[i]),cross,np.interp(cross,u,h)))
        if verbose:print(i+1,round(pxm,2),np.round((u.min(),u.max()),1),np.round(err,3),round(min(h),2))
        out.append(row)
    assert len(out)==22
    return np.vstack(out)
def field(station,cross,pose):
    X,Z,theta=pose
    a,b=np.cos(theta),np.sin(theta)
    return X+a*station-b*cross,Z+b*station+a*cross
def to_frame(x,z,pose):
    X,Z,theta=pose
    a,b=np.cos(theta),np.sin(theta)
    return a*(x-X)+b*(z-Z),a*(z-Z)-b*(x-X)
def register(profiles,verbose=False):
    pts=select(LOCAL_BOX,(2,))
    X=pts['x']*.001;Z=pts['z']*.001;Y=pts['y']*.001
    index=cKDTree(np.column_stack((X,Z)))
    S,T,H=profiles.T
    initial=np.array([9245.,1435.5,.356])
    def error(p):
        x,z=field(S,T,p)
        dist,j=index.query(np.column_stack((x,z)),k=20)
        w=np.exp(-dist**2/.42)
        y=(w*Y[j]).sum(axis=1)/w.sum(axis=1)
        return y-H
    # Fit only the odd profiles, not the intervening sections used to report
    # agreement. Height is never a free registration parameter.
    train=(S%10==0)
    result=least_squares(lambda p:error(p)[train],initial,loss='soft_l1',f_scale=.105,
                         bounds=(initial-[2.4,2.4,.046],initial+[2.4,2.4,.046]),diff_step=2e-6,max_nfev=70)
    pose=result.x
    if verbose:
        print('Pose',pose,'end',field(STA[-1],0,pose))
        residual=error(pose)
        print('validation abs m',np.percentile(abs(residual[~train]),[25,50,75,90]))
        print('station | difference m',np.round([np.median(residual[S==s]) for s in STA],3))
    return pose,error(pose),~train



def footprint(profiles,s,t):
    # The 2022 survey documented broad wings but a progressively narrower
    # outlet, not a U-shaped concrete culvert. Keep the approach clear.
    bounds=np.array([[np.min(profiles[profiles[:,0]==v,1]),np.max(profiles[profiles[:,0]==v,1])] for v in STA])
    left=np.interp(s,STA,bounds[:,0])
    right=np.interp(s,STA,bounds[:,1])
    # Also sample the outer, wind-shaped dune shoulder in the 2023 cloud.
    # The extra fade stays clear of the promenade and narrows at both ends.
    extra=np.clip(np.minimum((s-.2)/3.2,(STA[-1]-s)/2.),0.,3.75)
    q=np.minimum.reduce([(s-.1)/2.8,(STA[-1]-s)/2.3,(t-left+extra)/(2.3+extra),(right-t+extra)/(2.3+extra)])
    return np.clip(q,0.,1.),bounds

def interpolate(local,y,target):
    # Local tangent planes retain the two banks better than an average
    # including the neighbouring gully. No interpolation over wide gaps.
    index=cKDTree(local);d,nb=index.query(target,k=18)
    xyz=np.concatenate((np.ones(d.shape+(1,)),local[nb]-target[:,None,:]),axis=2)
    W=np.exp(-d**2/.78);Y=y[nb];regular=np.diag([.001,.05,.05])
    w=W
    for i in range(3):
        at=xyz.transpose(0,2,1)*w[:,None,:]
        fit=np.linalg.solve(at@xyz+regular,at@Y[:,:,None])[:,:,0]
        e=(xyz@fit[:,:,None])[:,:,0]-Y
        w=W/(1+(e/.16)**2)**1.5
    return fit[:,0],d[:,0]
def met(err):
    return {'samples':len(err),'maeM':round(float(np.mean(abs(err))),4),
        'rmseM':round(float(np.sqrt(np.mean(err**2))),4),
        'medianAbsM':round(float(np.median(abs(err))),4),'p90AbsM':round(float(np.quantile(abs(err),.90)),4)}

def tuft_groups(pose,profiles,grid):
    # Low vegetation only. In the 2025 dark centre limit isolated new
    # growth to detections that are also green in the airborne RGBI data.
    pts=select(LOCAL_BOX,(3,))
    X,Z=pts['x']*.001,pts['z']*.001
    S,T=to_frame(X,Z,pose)
    R,G,B,N=pts['rgbn'].astype(float).T
    ndvi=(N-R)/(N+R+.1)
    weight,_=footprint(profiles,S,T)
    H=pts['y']*.001-grid((T,S))
    view=np.asarray(Image.open(QA/'icv-lonja.jpg')).astype(float)
    cols=np.clip(((X-9218)/.15).astype(int),0,view.shape[1]-1)
    rows=np.clip(((Z-1406)/.15).astype(int),0,view.shape[0]-1)
    rgb=view[rows,cols]
    active=(weight>.99)&(H>=.15)&(H<=.97)&(S>5.)&(S<100.)&((ndvi>.105)|(rgb[:,1]-rgb[:,0]>3))&((rgb.mean(axis=1)>77)|(ndvi>.22))
    ij=np.column_stack((S[active],T[active]))
    h=H[active]
    cells={};used=set()
    # One tuft represents a patch; never present the blade pattern as a census.
    for i in np.argsort(-h):
        s,t=ij[i];key=math.floor(s/1.1),math.floor(t/1.1)
        if key in cells:continue
        if any(np.linalg.norm(ij[j]-ij[i])<.72 for j in used):continue
        cells[key]=i;used.add(i)
    choices=sorted(cells.items(),key=lambda it:((it[0][0]*378551+it[0][1]*4527943)&65535,it[0]))
    return [[round(ij[i,0]*100),round(ij[i,1]*100),round(h[i]*100)] for key,i in choices]
def prepare(verbose=False):
    from ajuste import split
    profiles22=profiles(verbose);raw,err,test=register(profiles22,verbose)
    pose=np.array([round(raw[0],2),round(raw[1],2),round(raw[2],5)])
    pts=select(LOCAL_BOX,(2,))
    X,Z=pts['x']*.001,pts['z']*.001
    S,T=to_frame(X,Z,pose)
    Y=pts['y']*.001
    check=split(X,Z)==2
    # Freeze all validation blocks. No random pointwise splitting.
    s0,t0,step=0.,-18.75,.625
    s=np.arange(s0,104.1,step);t=np.arange(t0,13.8,step)
    ss,tt=np.meshgrid(s,t)
    w,bounds=footprint(profiles22,ss,tt)
    anchor=np.column_stack((ss.ravel(),tt.ravel()))
    local=np.column_stack((S,T))
    field_h,d=interpolate(local[~check],Y[~check],anchor)
    h=gaussian_filter(field_h.reshape(ss.shape),sigma=.47)
    c=np.rint(h*100).astype(int)
    valid,_=footprint(profiles22,S,T)
    audit=(valid>.999)&check
    grid=RegularGridInterpolator((t,s),c*.01,bounds_error=False,fill_value=np.nan)
    testerr=Y[audit]-grid((T[audit],S[audit]))
    assert np.all(np.isfinite(testerr)) and np.quantile(abs(testerr),.9)<.19
    assert np.all(np.isfinite(c)) and np.max(d[w.ravel()>0])<2.1
    patches=tuft_groups(pose,profiles22,grid)
    # Row-wise delta coding of orthometric centimetres. No raw LiDAR.
    packed={'v':1,'pose':pose.tolist(),'step':step,'t0':t0,'cols':len(s),'rows':len(t),
            'bounds':bounds.tolist(),'h':np.diff(c,axis=1,prepend=0).ravel().tolist(),'tufts':patches}
    dest=ASSET/'lonja.bin';ASSET.mkdir(exist_ok=True,parents=True)
    # Keep the optional signed delta corrections on a channel-only rebuild.
    if dest.exists():
        field=load(dest).get('field')
        if field:packed['field']=field
    dest.write_bytes(gzip.compress(json.dumps(packed,separators=(',',':'),allow_nan=False).encode(),mtime=0,compresslevel=9))
    summary={'schema':1,'sources':[{ 'url':url,'sha256':sha} for url,_,sha in SOURCES],
             'pnoa':{'tile':TILE,'source':sources()[TILE]['url'],'date':load(files(TILE)[2])['utc']},
             'survey':{'control':len(STA)//2,'test':len(STA)//2,'holdout':met(err[test]),'chainageM':float(STA[-1]),
                       'fit':pose.tolist(),'end':list(field(STA[-1],0,pose))},
             'ground':{'holdout':met(testerr),'counts':[len(active) for active in (X[valid>0],X[valid>.999])],
                       'envelopeH':[int(c[w>.99].min())*.01,int(c[w>.99].max())*.01],
                       'supportMaxM':round(float(d[w.ravel()>0].max()),3),'areaM2':round(float((w>0).sum()*step*step),1),
                       'tufts':len(patches),'bytes':dest.stat().st_size,'sha256':digest(dest)}}
    save(QA/'lonja-resumen.json',summary,2)
    save(QA/'lonja-test.json',np.column_stack((X[audit],Z[audit],Y[audit])).round(3).tolist())
    print(summary['survey']);print(summary['ground'])
if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--fuentes',action='store_true',help='Obtener comprobaciones de MITECO e ICV')
    cli.add_argument('--perfiles',action='store_true',help='Mostrar calibración de perfiles')
    args=cli.parse_args()
    retrieve(args.fuentes)
    prepare(args.perfiles)
