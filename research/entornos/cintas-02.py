"""Perfiles agregados del adoquinado de la Plaça Major.

Ortoimagen verdadera de ICV 2025 y PNOA anual 2021. Solo se consulta
una ventana en memoria. Ningún píxel se incorpora al juego. La escala
de salida del WMS no modifica la resolución nominal del vuelo.
"""
from io import BytesIO
import math
from urllib.request import Request, urlopen
from PIL import Image
from scipy.ndimage import gaussian_filter
import numpy as np
limits = (733370,4395680,733410,4395740)
params = ("?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&SRS=EPSG:25830&BBOX="
          + ",".join(map(str, limits)) + "&WIDTH=640&HEIGHT=960&LAYERS=")
sources = {
    "ICV 2025": ("https://terramapas.icv.gva.es/0202_2025PVAL0015" + params
                 + "2025PVAL0015_RGB&STYLES=&FORMAT=image/jpeg"),
    "PNOA 2021": ("https://www.ign.es/wms/pnoa-historico" + params
                  + "PNOA2021&STYLES=default&FORMAT=image/jpeg")
}

def load(key):
    req = Request(sources[key], headers={"User-Agent": "SAGUNTUM geospatial review"})
    with urlopen(req, timeout=15) as result:
        image = np.asarray(Image.open(BytesIO(result.read())).convert("L")).astype(float)
    assert image.shape == (960,640)
    return image

def profile(data,theta,a0,a1,b0,b1,along):
    co,si=math.cos(theta),math.sin(theta)
    test=np.arange(a0,a1,1/16)
    a,b=np.meshgrid(test,np.arange(b0,b1,1/16))
    if along:
        a,b=b,a
    x,y=733400+a*co-b*si,4395720-a*si-b*co
    px=np.int32((x-limits[0])*16)
    py=np.int32((limits[3]-y)*16)
    m=np.median(data[py,px],axis=0)
    return test, m

def centers(image,along):
    # Discard extremes caused by cars and shaded walls before taking
    # the median along each course.
    data=np.clip(image-gaussian_filter(image,4),-12,12)
    if along:
        axis,signal=profile(data,.117,-14,8,-3.5,4,True)
        near=[-12.5,-8.6,-4.65,-.65,3.2,7.15]
    else:
        axis,signal=profile(data,.117,-6,1,-14,6,False)
        near=[-4.1,-.05]
    out=[]
    for estimate in near:
        zone=np.abs(axis-estimate)<.35
        minimum=np.min(signal[zone])
        edges=axis[zone & (signal<=minimum+.24)]
        value=float(np.median(edges))
        out.append((round(value,2),round(float(-minimum),1)))
    return out

if __name__=="__main__":
    for key in ["ICV 2025","PNOA 2021"]:
        im=load(key)
        print(key,sources[key])
        print("longitudinal",centers(im,False))
        print("transversal",centers(im,True))
