"""Short parking strip along the Cavallers windows, west of Tarongers.
2025 ICV flight. Local distance along the wall and offset into the street.
"""
from math import atan2, cos, sin, pi
from shapely.geometry import Polygon

A = atan2(-3.12,28.98)
C,S = cos(A),sin(A)


def point(u,v):
    return 3280.33+C*u+S*v,-700.73+S*u-C*v


def coords(x,z):
    a,b=x-3280.33,z+700.73
    return C*a+S*b,S*a-C*b


def verge(a,b,low,high):
    return Polygon([point(a,low),point(b,low),point(b,high),point(a,high)])


def roadway():
    return Polygon([point(u,v) for u,v in [
        (-1.68,3.54),(-.21,.85),(1.54,.59),(26.53,.59),(29.27,.62),(30.64,1.21),
        (31.22,4.15),(25.41,4.59),(6.28,5.08),(3.36,5.411),(.45,5.622)]])


def edging(layers,items,clean):
    def keep(row):
        k,x,z,a=row
        if not (3271<x<3322 and -716<z<-692):
            return True
        u,v=coords(x,z)
        if k=='light-lantern':
            return not (-2.77<u<32 and -.25<v<7.7)
        if k=='bollard':
            return not (-1.73<u<33.7 and -.19<v<7.01)
        return k!='drain' or not (-.74<u<30.67 and 0<v<6.11)
    items[:]=[row for row in items if keep(row)]
    def add(k,u,v,a):
        items.append((k,*point(u,v),a))
    for u in (3.08,8.06,13.07,18.05,23.21,28.268):
        add('park',u,1.784,A+pi)
    for u in (.586,19.445):
        add('light-lantern',u,.021,A-pi/2)
    for u in (5.17,24.71):
        add('drain',u,.805,A)
    layers['joint']=clean(layers['joint'].difference(verge(-1.75,30.23,.03,4.29)))
    layers['brickStripe']=clean(layers['brickStripe'].union(verge(1.47,28.75,.655,.837).intersection(layers['sett'])))
